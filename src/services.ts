import { demoWardrobe, initialProfile, type Garment, type Outfit, type Profile } from './model';
const key = (id: Profile['id']) => `closet-muse:v1:${id}`;
const SEED_VERSION = 7;
// Sample pieces added to My Profile by each seed version. Migration adds only missing items.
const seedAdditions: Record<number, string[]> = {
 2: ['gray-argyle-collared-sweater','pale-pink-cropped-poplin-blouse'],
 3: ['warm-red-fitted-cardigan','white-cropped-teddy-tee','medium-denim-a-line-mini-skirt','taupe-wide-leg-trousers','merlot-shiny-mary-janes','white-tennis-sneakers','heeled-below-knee-boots'],
 4: ['high-rise-straight-jeans','merlot-knee-high-block-heel-boots','merlot-shiny-mary-janes-pair-2','black-chunky-block-heel-loafers'],
};
const duplicateSeeds: Record<string, string> = { 'high-rise-straight-jeans': 'blue-jeans', 'merlot-shiny-mary-janes-pair-2': 'merlot-shiny-mary-janes' };
function refreshSamples(profile: Profile): Profile {
 const defaults = demoWardrobe();
 let wardrobe = profile.wardrobe.map(g => {
  const replacement = defaults.find(item => item.id === g.id);
  if (!g.sample || !replacement) return g;
  return {...g, image: g.image === `/images/wardrobe/${g.id}.svg` ? replacement.image : g.image,
   name: g.id === 'chocolate-knit' && g.name === 'Chocolate fine-knit top' ? replacement.name : g.name,
   color: g.id === 'chocolate-knit' && g.color === 'chocolate' ? replacement.color : g.color};
 });
 const remapped: Record<string, string> = {};
 for (const [duplicateId, targetId] of Object.entries(duplicateSeeds)) {
  const duplicate = wardrobe.find(g => g.id === duplicateId && g.sample);
  const target = wardrobe.find(g => g.id === targetId && g.sample);
  if (!duplicate) continue;
  const replacement = defaults.find(g => g.id === targetId)!;
  const jeans = duplicateId === 'high-rise-straight-jeans';
  const original = {...replacement, id: duplicateId, image: `/images/wardrobe/${duplicateId}.svg`,
   name: jeans ? 'High-rise medium-wash straight-leg jeans' : 'Dark merlot shiny Mary Janes (second pair)',
   color: jeans ? 'medium blue' : replacement.color, silhouette: jeans ? 'high-rise straight' : replacement.silhouette,
   favorite: duplicate.favorite, wears: duplicate.wears};
  // Preserve personalized duplicate entries rather than discarding conflicting details.
  if ((Object.keys(original) as (keyof Garment)[]).some(field => JSON.stringify(duplicate[field]) !== JSON.stringify(original[field])) || duplicate.price !== undefined) continue;
  if (target) {
   wardrobe = wardrobe.filter(g => g !== duplicate).map(g => g === target ? {...g, favorite: g.favorite || duplicate.favorite, wears: g.wears + duplicate.wears} : g);
  } else if (!wardrobe.some(g => g.id === targetId)) {
   wardrobe = wardrobe.map(g => g === duplicate ? {...replacement, favorite: duplicate.favorite, wears: duplicate.wears} : g);
  } else continue;
  remapped[duplicateId] = targetId;
 }
 const mapId = (id: string) => remapped[id] ?? id;
 const feedback = {...profile.feedback};
 for (const [from, to] of Object.entries(remapped)) { if (feedback[from] !== undefined) { feedback[to] = (feedback[to] ?? 0) + feedback[from]; delete feedback[from]; } }
 return {...profile, wardrobe, feedback, saved: profile.saved.map(outfit => ({...outfit, items: [mapId(outfit.items[0]), mapId(outfit.items[1]), mapId(outfit.items[2])]})),
  wears: profile.wears.map(wear => ({...wear, items: [...new Set(wear.items.map(mapId))]})), history: profile.history.map(entry => entry.split('|').map(mapId).join('|'))};
}
export const ProfileService = {
 load(id: Profile['id']): Profile {
  const raw = localStorage.getItem(key(id)); if (!raw) return initialProfile(id);
  const parsed: unknown = JSON.parse(raw);
  if (!parsed || typeof parsed !== 'object' || (parsed as Profile).id !== id || !Array.isArray((parsed as Profile).wardrobe) || !Array.isArray((parsed as Profile).saved)) throw new Error('Stored profile data is invalid. No data has been overwritten.');
  const profile = parsed as Profile;
  const current = profile.seedVersion ?? 1;
  if (current < SEED_VERSION) {
   const ids = id === 'my-profile' ? Object.entries(seedAdditions).filter(([version]) => Number(version) > current).flatMap(([, list]) => list) : [];
   const additions = demoWardrobe().filter(g => ids.includes(g.id) && !profile.wardrobe.some(existing => existing.id === g.id));
   const migrated = refreshSamples({...profile, wardrobe: [...profile.wardrobe, ...additions], seedVersion: SEED_VERSION});
   localStorage.setItem(key(id), JSON.stringify(migrated));
   return migrated;
  }
  return profile;
 },
 save(profile: Profile) { localStorage.setItem(key(profile.id), JSON.stringify(profile)); },
};
export const OutfitImpactService = {
 cpw(item: Garment): number | undefined { return item.price !== undefined && item.price >= 0 && item.wears > 0 ? item.price / item.wears : undefined; },
 average(items: Garment[]): number | undefined { if (items.length !== 3 || new Set(items.map(i => i.currency)).size !== 1) return undefined; const values = items.map(this.cpw); return values.every((v): v is number => v !== undefined) ? values.reduce((a,b) => a+b, 0) / 3 : undefined; }
};
export const WearHistoryService = {
 log(profile: Profile, outfit: Outfit): Profile { return {...profile, wardrobe: profile.wardrobe.map(g => outfit.items.includes(g.id) ? {...g, wears: g.wears + 1} : g), wears: [...profile.wears, {id: crypto.randomUUID(), items: outfit.items, date: Date.now()}]}; },
 remove(profile: Profile, id: string): Profile { const wear = profile.wears.find(w => w.id === id); if (!wear) return profile; return {...profile, wears: profile.wears.filter(w => w.id !== id), wardrobe: profile.wardrobe.map(g => wear.items.includes(g.id) ? {...g, wears: Math.max(0, g.wears - 1)} : g)}; }
};
const words = (value: string) => value.toLowerCase().split(/[,\s-]+/).filter(w => w.length > 2);
const lexicon: Record<string, string[]> = { 'date-night':['date','date night'], evening:['evening','going out','party','drinks','night'], work:['work','office','professional'], casual:['casual','everyday'], romantic:['romantic','feminine'], minimalist:['minimalist','minimal'], preppy:['preppy'], '90s minimalism':['90s','90s-inspired'], 'Scandinavian minimalism':['scandinavian'], floral:['floral','florals'], houndstooth:['houndstooth'], argyle:['argyle'], black:['black'], chocolate:['chocolate','brown'], blue:['blue'], green:['green'], blush:['pink','blush'], cream:['cream','ivory'], 'butter yellow':['yellow'], satin:['satin'], lace:['lace'], sheer:['sheer'], boots:['boots'], trousers:['trousers'], skirt:['skirt'], jeans:['jeans'], camisole:['camisole','cami'], halter:['halter'] };
export interface Intent { required: string[]; excluded: string[]; styles: string[]; occasions: string[]; cold: boolean; rain: boolean; novelty: boolean; monochrome: boolean }
export function interpret(prompt: string): Intent {
 const text = prompt.toLowerCase(); const required: string[] = [], excluded: string[] = [], styles: string[] = [], occasions: string[] = [];
 for (const [term, aliases] of Object.entries(lexicon)) for (const alias of aliases) { const escaped = alias.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'); const re = new RegExp(`\\b${escaped}\\b`, 'g'); let match: RegExpExecArray | null; while ((match = re.exec(text))) { const before = text.slice(Math.max(0, match.index - 24), match.index); const negated = /(?:avoid|without|no|not|exclude)\s+(?:any\s+|too\s+|the\s+)?$/.test(before); if (negated) excluded.push(term); else if (['date-night','evening','work','casual'].includes(term)) occasions.push(term); else if (['romantic','minimalist','preppy','90s minimalism','Scandinavian minimalism'].includes(term)) styles.push(term); else required.push(term); } }
 const monochrome = /\b(monochrome|monochromatic|tonal|tone on tone)\b/.test(text) && !/\b(?:avoid|without|no|not|exclude)\s+(?:a\s+)?(?:monochrome|monochromatic|tonal|tone on tone)\b/.test(text);
 return {required:[...new Set(required)],excluded:[...new Set(excluded)],styles,occasions,cold:/\b(cold|cool|chilly|winter)\b/.test(text),rain:/\b(rain|rainy|wet)\b/.test(text),novelty:/\b(different|rediscover|new combination)\b/.test(text),monochrome};
}
const textFor = (g: Garment) => [g.name,g.color,g.pattern,g.texture,g.silhouette,...g.styles,...g.occasions].join(' ').toLowerCase();
const matches = (g: Garment, term: string) => textFor(g).includes(term.toLowerCase()) || (term === 'blue' && g.color.includes('blue')) || (term === 'boots' && g.name.toLowerCase().includes('boots'));
const colorFamilies: Record<string, string[]> = {
 black:['black'], white:['white','ivory','cream'], brown:['brown','chocolate','taupe','beige'], blue:['blue','denim','navy'],
 red:['red','merlot','burgundy'], pink:['pink','blush','rose'], green:['green'], yellow:['yellow'], gray:['gray','grey'], purple:['purple','lilac'], turquoise:['turquoise']
};
function colorFamily(color: string): string | undefined {
 const tokens = color.toLowerCase().split(/[^a-z]+/);
 const families = Object.entries(colorFamilies).filter(([, aliases]) => aliases.some(alias => tokens.includes(alias))).map(([family]) => family);
 return families.length === 1 ? families[0] : undefined;
}
function outfitBalance([top,bottom,shoes]: [Garment,Garment,Garment], monochrome: boolean): number {
 const colors = [top,bottom,shoes].map(g => colorFamily(g.color));
 let score = 0;
 if (colors[0] && colors[1]) score += colors[0] === colors[1] ? (monochrome ? 7 : -4) : (monochrome ? -3 : 3);
 if (colors[2] && colors[0] && colors[1]) {
  const coordinates = colors[2] === colors[0] || colors[2] === colors[1];
  score += monochrome ? (colors[2] === colors[0] && colors[2] === colors[1] ? 4 : -2) : (coordinates ? 1 : 0);
 }
 if (top.pattern && bottom.pattern && top.pattern !== 'solid' && bottom.pattern !== 'solid') score -= 4;
 return score;
}
export const OutfitRecommendationService = {
 generate(profile: Profile, prompt: string, locked: Partial<Record<Garment['category'], string>> = {}, excludedIds: string[] = []): {outfit?: Outfit; error?: string} {
  const intent = interpret(prompt); const available = profile.wardrobe.filter(g => !excludedIds.includes(g.id) && !intent.excluded.some(t => matches(g,t)));
  for (const term of intent.required) if (!available.some(g => matches(g,term))) return {error:`No available garment matches “${term}”. Try editing your request or adding the piece to your wardrobe.`};
  const groups = (['top','bottom','shoes'] as const).map(category => available.filter(g => g.category === category && (!locked[category] || g.id === locked[category])));
  if (groups.some(g => !g.length)) return {error:'Add an available top, bottom and pair of shoes to create an outfit.'};
  let best: {items: [Garment,Garment,Garment]; score: number} | undefined;
  for (const top of groups[0]) for (const bottom of groups[1]) for (const shoes of groups[2]) {
   const items: [Garment,Garment,Garment] = [top,bottom,shoes]; if (!intent.required.every(term => items.some(g => matches(g,term)))) continue;
   let score = 0;
   for (const g of items) { score += intent.styles.filter(s => matches(g,s)).length * 5; score += intent.occasions.filter(o => matches(g,o)).length * 7; score += words(profile.preferences.styles).filter(w => textFor(g).includes(w)).length * 0.4; if (intent.cold) score += g.warmth === 'warm' ? 3 : g.warmth === 'light' ? -2 : 0; if (profile.preferences.learning) score += Math.max(-2,Math.min(2,profile.feedback[g.id] || 0)); if (profile.preferences.cpw && intent.novelty) score += 1 / (1 + g.wears); }
   score += outfitBalance(items, intent.monochrome); if (intent.rain && /sneaker/.test(shoes.name.toLowerCase())) score -= 1;
   const signature = items.map(g => g.id).join('|'); if (profile.history.includes(signature)) score -= intent.novelty ? 8 : 3;
   if (!best || score > best.score) best = {items, score};
  }
  if (!best) return {error:'Those requirements cannot be combined with the available pieces. Try relaxing one request.'};
  const [top,bottom,shoes] = best.items; const weather = intent.cold ? ' For cooler conditions, consider an additional layer if needed.' : intent.rain ? ' Check footwear and add rain protection if needed; rain suitability is not known.' : '';
  return {outfit:{id:crypto.randomUUID(),items:[top.id,bottom.id,shoes.id],prompt,explanation:`${top.name} pairs with ${bottom.name} and ${shoes.name} for a look drawn from your wardrobe.${weather}`,favorite:false,created:Date.now()}};
 }
};
