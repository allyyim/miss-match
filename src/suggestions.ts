import type { Garment, Profile } from './model';
import { interpret, matchesGarment } from './services';
import type { Conditions } from './weatherContext';

// Each suggested prompt carries at most one garment requirement.
const features: { term: string; phrase: string; fields: (keyof Garment)[] }[] = [
 ...['boots', 'trousers', 'jeans'].map(term => ({term, phrase: `my ${term}`, fields: ['name'] as (keyof Garment)[]})),
 ...['skirt', 'cardigan', 'sweater', 'camisole'].map(term => ({term, phrase: `a ${term}`, fields: ['name'] as (keyof Garment)[]})),
 {term: 'halter', phrase: 'a halter piece', fields: ['name']},
 {term: 'knit', phrase: 'a knit piece', fields: ['name', 'texture']},
 {term: 'satin', phrase: 'satin', fields: ['name', 'texture']},
 {term: 'lace', phrase: 'lace', fields: ['name', 'texture']},
 {term: 'sheer', phrase: 'a sheer piece', fields: ['name', 'texture']},
 {term: 'floral', phrase: 'a floral piece', fields: ['name', 'pattern']},
 {term: 'houndstooth', phrase: 'houndstooth', fields: ['name', 'pattern']},
 {term: 'argyle', phrase: 'argyle', fields: ['name', 'pattern']},
 ...['black', 'chocolate', 'blue', 'green', 'red', 'blush', 'cream', 'butter yellow'].map(term => ({term, phrase: `something ${term}`, fields: ['color'] as (keyof Garment)[]}))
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

const seasons = [
 {name: 'winter', ideas: ['Cozy layers for a winter weekend', 'Something warm and polished for a winter dinner']},
 {name: 'spring', ideas: ['A fresh look for a spring brunch', 'Light layers for a spring day out']},
 {name: 'summer', ideas: ['Something breezy for a summer evening', 'An easy look for a sunny summer day']},
 {name: 'fall', ideas: ['Layers for a crisp fall day', 'A cozy look for a fall coffee date']}
];
const seasonOf = (date: Date) => seasons[Math.floor(((date.getMonth() + 1) % 12) / 3)];

// Holidays are suggested for the three weeks before they arrive.
function upcomingHolidays(now: Date): string[] {
 const today = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
 return [now.getFullYear(), now.getFullYear() + 1].flatMap(year => {
  const thanksgiving = 22 + mod(4 - new Date(year, 10, 22).getDay(), 7);
  return [
   [new Date(year, 1, 14), 'A sweet look for Valentine\u2019s dinner'],
   [new Date(year, 6, 4), 'An easy outfit for a Fourth of July cookout'],
   [new Date(year, 9, 31), 'A playful look for a Halloween party'],
   [new Date(year, 10, thanksgiving), 'A comfy polished look for Thanksgiving dinner'],
   [new Date(year, 11, 25), 'Something festive for a holiday party'],
   [new Date(year, 11, 31), 'Something special for New Year\u2019s Eve']
  ] as [Date, string][];
 }).filter(([date]) => { const days = (date.getTime() - today) / 86400000; return days >= 0 && days <= 21; }).map(([, idea]) => idea);
}

function weatherIdeas(weather?: Conditions): string[] {
 if (!weather) return [];
 const temperature = weather.apparentTemperatureC ?? weather.temperatureC;
 return [
  ...(weather.rain ? ['Stay polished on a rainy day'] : []),
  ...(weather.snow ? ['Bundle up nicely for a snowy day'] : []),
  ...(temperature !== undefined && temperature <= 10 ? ['Warm layers for a chilly day'] : []),
  ...(temperature !== undefined && temperature >= 26 ? ['Something light for a hot day'] : [])
 ];
}

const has = (text: string, term: string) => new RegExp(`(^|[^a-z0-9])${term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}($|[^a-z0-9])`, 'i').test(text);
const supports = (g: Garment, feature: typeof features[number]) => (feature.term==='sweater' || feature.fields.some(field => has(String(g[field]), feature.term))) && matchesGarment(g,feature.term);
const mod = (value: number, size: number) => ((value % size) + size) % size;
const hash = (text: string) => [...text].reduce((value, char) => (value * 31 + char.charCodeAt(0)) % 100003, 0);

// Free-text metadata must not introduce requirements or negations.
function isSoft(value: string): boolean {
 const intent = interpret(value);
 return /^[a-z0-9][a-z0-9 -]{1,29}$/i.test(value) && !/\b(no|not|avoid|without|exclude)\b/i.test(value) && !intent.required.length && !intent.excluded.length;
}

export function promptSuggestions(profile: Profile, currentItems: string[] = [], revision = 0, weather?: Conditions, now = new Date()): string[] {
 const {wardrobe, preferences, saved, wears} = profile;
 // An outfit needs all three categories, otherwise any named requirement is premature.
 const complete = (['top', 'bottom', 'shoes'] as const).every(category => wardrobe.some(g => g.category === category));
 const likedLooks = Object.values(profile.outfitFeedback ?? {}).filter(rating => rating > 0).length;
 // Ideas get more specific as saves, likes and wears show what gets used.
 const engagement = saved.length + wears.length + likedLooks;
 const seed = Math.trunc(revision) + engagement +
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
  phrase => selected.length ? `Try ${phrase} another way for ${occasion(0)}` : `${['Style', 'Make an outfit with', 'Show off'][mod(seed, 3)]} ${phrase} for ${occasion(0)}`
 ) : undefined;
 const rediscover = complete ? featurePrompt(
  rank(wardrobe.filter(g => !currentItems.includes(g.id)), (g, term) => preferred(term) - g.wears * 10 - (usage.get(g.id) ?? 0)),
  phrase => `${['Help me wear', 'Bring back', 'Give me a new way to wear'][mod(seed, 3)]} ${phrase} for ${occasion(1)}`
 ) : undefined;
 let styled: string | undefined;
 if (complete && styles.length) {
  const style = styles[mod(seed, styles.length)];
  const label = styleLabels[style] ?? style;
  const prompt = `Something ${label} for ${occasion(2)}`;
  if (!interpret(prompt).required.length) styled = prompt;
 }
 const accent = complete ? featurePrompt(
  rank(wardrobe, (g, term) => preferred(term) * 2 + affinity(g)),
  phrase => `Build a look around ${phrase}${engagement >= 3 ? ` for ${seasonOf(now).name}` : ''}`
 ) : undefined;

 const timely = [
  ...weatherIdeas(weather),
  ...upcomingHolidays(now),
  ...seasonOf(now).ideas,
  'A fun look for a friend\u2019s birthday dinner'
 ];
 let occasional = timely[mod(seed, timely.length)];
 const favoriteStyle = engagement >= 6 && styles.length ? styleLabels[styles[0]] ?? styles[0] : undefined;
 if (favoriteStyle) {
  const detailed = `${occasional}, leaning ${favoriteStyle}`;
  if (!interpret(detailed).required.length) occasional = detailed;
 }

 return [anchor, rediscover, styled, accent].map((prompt,slot)=>(prompt ?? generic[slot][mod(seed,generic[slot].length)]).replace(/[.!?]+$/, '')).concat(occasional);
}
