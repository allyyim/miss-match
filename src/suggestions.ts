import type { Garment, Profile } from './model';
import { interpret, matchesGarment } from './services';

// Each suggested prompt carries at most one garment requirement.
const features: { term: string; phrase: string; fields: (keyof Garment)[] }[] = [
 ...['boots', 'trousers', 'jeans'].map(term => ({term, phrase: term, fields: ['name'] as (keyof Garment)[]})),
 ...['skirt', 'cardigan', 'sweater', 'camisole'].map(term => ({term, phrase: `a ${term}`, fields: ['name'] as (keyof Garment)[]})),
 {term: 'halter', phrase: 'a halter piece', fields: ['name']},
 {term: 'knit', phrase: 'a knit piece', fields: ['name', 'texture']},
 {term: 'satin', phrase: 'satin', fields: ['name', 'texture']},
 {term: 'lace', phrase: 'lace', fields: ['name', 'texture']},
 {term: 'sheer', phrase: 'a sheer piece', fields: ['name', 'texture']},
 {term: 'floral', phrase: 'a floral piece', fields: ['name', 'pattern']},
 {term: 'houndstooth', phrase: 'houndstooth', fields: ['name', 'pattern']},
 {term: 'argyle', phrase: 'argyle', fields: ['name', 'pattern']},
 ...['black', 'chocolate', 'blue', 'green', 'red', 'blush', 'cream', 'butter yellow'].map(term => ({term, phrase: `a ${term} piece`, fields: ['color'] as (keyof Garment)[]}))
];

const occasionLabels: Record<string, string> = {casual: 'a casual day', 'date-night': 'date night', evening: 'an evening out'};
const styleLabels: Record<string, string> = {'90s minimalism': '90s-inspired minimalist', 'scandinavian minimalism': 'Scandinavian-inspired'};

// Each list is one prompt slot; none contains a hard requirement.
const generic = [
 ['Style a relaxed everyday outfit.', 'Put together a polished work look.', 'Create an easy outfit for dinner.'],
 ['Help me rediscover something I own.', 'Suggest a different way to wear my clothes.', 'Try a new combination that feels comfortable.'],
 ['Create a minimalist look that feels like me.', 'Show me a simple, comfortable outfit.', 'Put together a classic, understated look.'],
 ['Help me plan an outfit for a busy day.', 'Suggest a look for a weekend outing.', 'Make me a comfortable outfit for running errands.']
];

const has = (text: string, term: string) => new RegExp(`(^|[^a-z0-9])${term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}($|[^a-z0-9])`, 'i').test(text);
const supports = (g: Garment, feature: typeof features[number]) => feature.fields.some(field => has(String(g[field]), feature.term)) && matchesGarment(g,feature.term);
const mod = (value: number, size: number) => ((value % size) + size) % size;
const hash = (text: string) => [...text].reduce((value, char) => (value * 31 + char.charCodeAt(0)) % 100003, 0);

// Free-text metadata must not introduce requirements or negations.
function isSoft(value: string): boolean {
 const intent = interpret(value);
 return /^[a-z0-9][a-z0-9 -]{1,29}$/i.test(value) && !/\b(no|not|avoid|without|exclude)\b/i.test(value) && !intent.required.length && !intent.excluded.length;
}

export function promptSuggestions(profile: Profile, currentItems: string[] = [], revision = 0, contextPrompt = ''): string[] {
 const {wardrobe, preferences, saved, wears} = profile;
 // An outfit needs all three categories, otherwise any named requirement is premature.
 const complete = (['top', 'bottom', 'shoes'] as const).every(category => wardrobe.some(g => g.category === category));
 const seed = Math.trunc(revision) + saved.length + wears.length +
  (currentItems.length ? hash(currentItems.join('|')) : 0) + (saved.length ? hash(saved[0].items.join('|')) : 0);

 const usage = new Map<string, number>();
 for (const id of [...saved.flatMap(o => o.items), ...wears.flatMap(w => w.items)]) usage.set(id, (usage.get(id) ?? 0) + 1);
 const liked = [preferences.styles, preferences.colors, preferences.patterns, preferences.textures, preferences.silhouettes, preferences.customTags].join(',').toLowerCase().split(',').map(v => v.trim()).filter(Boolean);
 const affinity = (g: Garment) => (usage.get(g.id) ?? 0) + (g.favorite ? 2 : 0) + (profile.feedback[g.id] ?? 0);

 const rank = (items: Garment[], score: (g: Garment, term: string) => number) => features
  .map(feature => ({feature, scores: items.filter(g => supports(g, feature)).map(g => score(g, feature.term))}))
  .filter(entry => entry.scores.length)
  .map(entry => ({...entry.feature, score: Math.max(...entry.scores)}))
  .sort((a, b) => b.score - a.score);
 const preferred = (term: string) => liked.some(value => has(value, term)) ? 5 : 0;

 const tally = (values: (g: Garment) => string[], wanted: string) => {
  const scores = new Map<string, number>();
  for (const g of wardrobe) for (const raw of values(g)) {
   const value = raw.trim().toLowerCase();
   if (isSoft(value)) scores.set(value, Math.max(scores.get(value) ?? 0, affinity(g) + (has(wanted, value) ? 10 : 0)));
  }
  return [...scores].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(([value]) => value);
 };
 const occasions = tally(g => g.occasions, preferences.occasions);
 const styles = tally(g => g.styles, preferences.styles);
 const occasion = (slot: number) => {
  const value = occasions.length ? occasions[mod(seed + slot, occasions.length)] : 'casual';
  return occasionLabels[value] ?? value;
 };

 const used = new Set<string>();
 const featurePrompt = (ranked: ReturnType<typeof rank>, template: (phrase: string) => string) => {
  for (let offset = 0; offset < ranked.length; offset++) {
   const {term, phrase} = ranked[mod(seed + offset, ranked.length)];
   const prompt = template(phrase);
   const intent = interpret(prompt);
   if (used.has(term) || intent.excluded.length || intent.required.some(t => t !== term)) continue;
   used.add(term);
   return prompt;
  }
 };

 const selected = wardrobe.filter(g => currentItems.includes(g.id));
 const anchor = complete ? featurePrompt(
  rank(selected.length ? selected : wardrobe, (g, term) => affinity(g) + preferred(term)),
  phrase => selected.length ? `Show me a different outfit with ${phrase} for ${occasion(0)}.` : `Style an outfit with ${phrase} for ${occasion(0)}.`
 ) : undefined;
 const rediscover = complete ? featurePrompt(
  rank(wardrobe.filter(g => !currentItems.includes(g.id)), (g, term) => preferred(term) - g.wears * 10 - (usage.get(g.id) ?? 0)),
  phrase => `Help me rediscover ${phrase} for ${occasion(1)}.`
 ) : undefined;
 let styled: string | undefined;
 if (complete && styles.length) {
  const style = styles[mod(seed, styles.length)];
  const label = styleLabels[style] ?? style;
  const prompt = `Create ${/^[aeio]/i.test(label) ? 'an' : 'a'} ${label} outfit for ${occasion(2)}.`;
  if (!interpret(prompt).required.length) styled = prompt;
 }
 const accent = complete ? featurePrompt(
  rank(wardrobe, (g, term) => preferred(term) * 2 + affinity(g)),
  phrase => `Build a look around ${phrase} for ${occasion(3)}.`
 ) : undefined;

 const active=interpret(contextPrompt),preferredWeather=interpret(preferences.weather);
 const conditions=active.temperature || active.cold || active.hot || active.rain || active.wind || active.snow ? active : preferredWeather;
 const seasons=active.seasons.length?active.seasons:interpret(preferences.seasons).seasons;
 const climates:Record<string,{weather:string;temperature:string}>={spring:{weather:'sunny',temperature:'18°C'},summer:{weather:'hot',temperature:'28°C'},autumn:{weather:'rainy',temperature:'12°C'},winter:{weather:'cold',temperature:'5°C'}};
 const seasonOptions=seasons.length?seasons:Object.keys(climates);
 return [anchor, rediscover, styled, accent].map((prompt,slot)=>{
  const season=seasonOptions[mod(seed+slot,seasonOptions.length)];
  const weather=conditions.snow?'snowy':conditions.rain?'rainy':conditions.wind?'windy':conditions.hot?'hot':conditions.cold?'cold':climates[season].weather;
  const temperature=conditions.temperature ?? (conditions.snow?'0°C':conditions.hot?'28°C':conditions.cold?'8°C':climates[season].temperature);
  return `${(prompt ?? generic[slot][mod(seed,generic[slot].length)]).replace(/[.!?]+$/, '')}, for a ${weather} ${season} day at ${temperature}`;
 });
}
