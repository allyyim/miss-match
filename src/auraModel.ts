import type { Garment, Preferences, Profile } from './model';

export type AuraSource = 'My Style' | 'wardrobe' | 'saved & loved looks';
export type AuraTone = 'soft pastel' | 'bright' | 'earthy';
export type AuraEnergy = { id: string; name: string; color: string; tone: AuraTone; meaning: string; share: number; sources: AuraSource[]; words: string[]; vibes: string[] };
export type Aura =
 | { revealed: false; hasStyle: boolean; hasPieces: boolean }
 | { revealed: true; level: number; stage: number; stageName: string; progress: number; archetype: Archetype; energies: AuraEnergy[] };

export const auraStages = ['Baby aura', 'Growing aura', 'Blooming aura', 'Radiant aura'];
const pointsPerLevel = 12;

const energies: (Omit<AuraEnergy, 'share' | 'sources' | 'tone'> & { bright: string; deep: string; match: RegExp })[] = [
 { id: 'romantic', name: 'Romantic rose', color: '#f4b6c8', bright: '#ff4f8b', deep: '#c4847a', meaning: 'Lace, florals, blush and soft shapes.', match: /romantic|lace|floral|ruffle|blush|pink|rose|sheer|a-line/, words: ['romantic', 'soft-hearted', 'petal-soft'], vibes: ['rose-tinted romance', 'garden-party softness'] },
 { id: 'classic', name: 'Classic champagne', color: '#f2dca6', bright: '#ffc400', deep: '#b08a57', meaning: 'Staples, preppy details, camel, cream and gold.', match: /classic|preppy|camel|cream|argyle|houndstooth|stripe|check|gold|chocolate/, words: ['timeless', 'classic', 'heirloom-polished'], vibes: ['forever-staple ease', 'golden-hour classics'] },
 { id: 'minimal', name: 'Minimal sky', color: '#b9d9f2', bright: '#2f74ff', deep: '#8f9a98', meaning: 'Clean lines, solids and understated pieces.', match: /minimal|scandinavian|solid|white|black|straight|understated|baby blue/, words: ['clear-headed', 'minimalist', 'crisp'], vibes: ['open-sky simplicity', 'quiet clean lines'] },
 { id: 'polished', name: 'Polished lilac', color: '#cdc0f1', bright: '#7c4dff', deep: '#7d5a72', meaning: 'Office-ready tailoring and fitted shapes.', match: /office|siren|work|tailored|fitted|poplin|loafer|lilac|lavender|plum/, words: ['polished', 'self-assured', 'sharp-but-soft'], vibes: ['main-meeting confidence', 'tailored poise'] },
 { id: 'earthy', name: 'Earthy sage', color: '#bfe0bd', bright: '#1fb45a', deep: '#7a8450', meaning: 'Greens, natural fibres and rewearing with care.', match: /green|sage|olive|linen|cotton|wool|rewear|repair|rediscover|brown|tan\b|taupe|autumn/, words: ['grounded', 'earthy', 'fresh-rooted'], vibes: ['new-leaf calm', 'wear-it-again wisdom'] },
 { id: 'playful', name: 'Playful peach', color: '#ffcaab', bright: '#ff7a1a', deep: '#c0673d', meaning: 'Weekends, denim, vintage and sunny colours.', match: /casual|weekend|picnic|vintage|90s|denim|butter|yellow|coral|peach|sneaker|spring/, words: ['playful', 'sunny', 'free-spirited'], vibes: ['weekend sunshine', 'throwback charm'] },
 { id: 'evening', name: 'Evening orchid', color: '#eeb2e0', bright: '#e5243b', deep: '#7c2e3a', meaning: 'Date nights, satin and rich reds.', match: /date|evening|dinner|satin|\bred\b|burgundy|merlot|crimson|halter|winter/, words: ['magnetic', 'after-dark', 'glowing'], vibes: ['candlelit allure', 'dinner-reservation energy'] },
 { id: 'street', name: 'Streetwear slate', color: '#b9c2d6', bright: '#2f3fd6', deep: '#3f4a5c', meaning: 'Baggy shapes, denim and roomy layers.', match: /streetwear|baggy|oversized|androgyn|masculine/, words: ['off-duty', 'boundary-blurring', 'cool-headed'], vibes: ['city-sidewalk swagger', 'easy, roomy confidence'] },
 { id: 'coquette', name: 'Coquette ballet', color: '#ffd3e6', bright: '#ff2e93', deep: '#b5657f', meaning: 'Bows, ruffles and unapologetically sweet details.', match: /coquette|hyperfeminine|girly|ribbon|\bbows?\b/, words: ['coquettish', 'frilly', 'sugar-sweet'], vibes: ['ribbon-tied charm', 'ballet-slipper sweetness'] },
 { id: 'calm', name: 'Calm aqua', color: '#ade2df', bright: '#00bcc8', deep: '#4f7f78', meaning: 'Comfort, soft knits, teal and relaxed fits.', match: /comfort|relaxed|easy|breathable|knit|teal|turquoise|aqua|wide-leg|coverage|summer/, words: ['at-ease', 'breezy', 'serene'], vibes: ['sea-glass calm', 'soft-knit comfort'] }
];

const tones: { name: AuraTone; match: RegExp }[] = [
 { name: 'soft pastel', match: /pastel|soft|summer|blush|pink|cream|ivory|white|lilac|lavender|baby|butter|peach|romantic|lace|sheer|minimal|spring/ },
 { name: 'bright', match: /bright|bold|colou?rful|rainbow|primary|statement|vivid|neon|\bred\b|crimson|cobalt|royal|blue|yellow|orange|coral|fuchsia|emerald|playful|(bright|deep|true) winter/ },
 { name: 'earthy', match: /earth|natural|neutral|brown|chocolate|olive|sage|\btan\b|camel|khaki|rust|terracotta|mustard|taupe|burgundy|merlot|linen|wool|autumn/ }
];

// Alice's demo aura skips pastels: [saturated, dark earthy] for each energy.
const alicePalette: Record<string, [string, string]> = {
 romantic: ['#c2185b','#7b2d43'], classic: ['#c98a00','#6e4c16'], minimal: ['#1f5fbf','#34495a'], polished: ['#6a1fd0','#432a62'], earthy: ['#0f8a3c','#45561f'],
 playful: ['#e25500','#8a3a19'], evening: ['#b0002a','#56101e'], street: ['#2430b8','#232b42'], coquette: ['#d6007a','#7c1c4c'], calm: ['#007f8c','#1c4a46']
};

// Blends the two strongest shades so each mix of signals gives its own colour.
function shade(shades: string[], weights: number[]) {
 const [first, second] = [0, 1, 2].sort((a, b) => weights[b] - weights[a]);
 const ratio = weights[first] ? weights[second] / (weights[first] + weights[second]) * .7 : 0;
 const channel = (hex: string, at: number) => parseInt(hex.slice(at, at + 2), 16);
 const color = '#' + [1, 3, 5].map(at => Math.round(channel(shades[first], at) * (1 - ratio) + channel(shades[second], at) * ratio).toString(16).padStart(2, '0')).join('');
 return { color, tone: tones[first].name };
}

export const archetypes: { name: string; pair: [string, string]; line: string }[] = ([
 ['The Garden Romantic','romantic','earthy','Florals with your feet on the ground.'],
 ['The Heritage Curator','classic','romantic','Heirloom polish with a soft heart.'],
 ['The Quiet Luxe Minimalist','minimal','classic','Fewer, finer, forever.'],
 ['The Boardroom Magnet','polished','evening','Sharp by day, magnetic by night.'],
 ['The Clean Line Executive','polished','minimal','Crisp tailoring and zero fuss.'],
 ['The Ivy Scholar','classic','polished','Preppy layers with a library-card soul.'],
 ['The Earth Keeper','earthy','classic','Timeless pieces, worn again and again.'],
 ['The Coastal Dreamer','calm','minimal','Sea-glass calm and easy lines.'],
 ['The Cozy Naturalist','earthy','calm','Soft knits, greens and slow mornings.'],
 ['The Market Wanderer','playful','earthy','Sunny finds with a thrifted spirit.'],
 ['The Retro Sunshine','playful','classic','Vintage cheer on classic bones.'],
 ['The Candlelight Dramatist','evening','romantic','Satin, lace and a little drama.'],
 ['The Midnight Minimalist','evening','minimal','One black piece says it all.'],
 ['The Soft Dancer','coquette','romantic','Ribbons, blush and graceful shapes.'],
 ['The Coquette Rebel','coquette','street','Bows on top, baggy on the bottom.'],
 ['The Downtown Drifter','street','minimal','Relaxed, roomy ease, nothing extra.'],
 ['The Skate Park Prep','street','classic','Argyle and denim with an easy slouch.'],
 ['The Off-Duty Model','street','calm','Oversized comfort that still looks intentional.'],
 ['The Bubblegum Icon','coquette','playful','Sweet, bright and a little nostalgic.'],
 ['The After-Hours Star','coquette','evening','Sweet sparkle once the sun goes down.']
] as const).map(([name, first, second, line]) => ({name, line, pair: [first, second]}));
export type Archetype = (typeof archetypes)[number];

const styleFields: (keyof Preferences)[] = ['styles', 'colors', 'patterns', 'textures', 'silhouettes', 'jewelry', 'comfort', 'occasions', 'colorSeason', 'weather', 'sustainability', 'customTags'];
const styleValues = (preferences: Preferences) => styleFields.flatMap(field => String(preferences[field] ?? '').toLowerCase().split(',').map(value => value.trim()).filter(Boolean));
const describe = (g: Garment) => `${g.name} ${g.color} ${g.pattern} ${g.texture} ${g.silhouette} ${g.material} ${g.styles.join(' ')} ${g.occasions.join(' ')}`.toLowerCase();

export function styleAura(profile: Profile): Aura {
 const values = styleValues(profile.preferences);
 const rated = Object.entries(profile.outfitFeedback ?? {});
 const loved = rated.filter(([, rating]) => rating > 0).map(([signature]) => signature.split('|'));
 const rejected = rated.filter(([, rating]) => rating < 0).flatMap(([signature]) => signature.split('|'));
 const hasStyle = values.length > 0;
 const hasPieces = profile.saved.length > 0 || loved.length > 0 || (profile.wardrobe.some(g => g.category === 'top') && profile.wardrobe.some(g => g.category === 'bottom'));
 if (!hasStyle || !hasPieces) return { revealed: false, hasStyle, hasPieces };

 const looks = [
  ...profile.saved.map(look => ({ ids: look.items as string[], weight: look.favorite ? 1.5 : 1 })),
  ...loved.map(ids => ({ ids, weight: 1.5 })),
  ...profile.wears.map(wear => ({ ids: wear.items, weight: .75 }))
 ];
 const wardrobe = new Map(profile.wardrobe.map(g => [g.id, describe(g)]));
 const passed = rejected.map(id => wardrobe.get(id) ?? '');
 const signals = [
  ...values.map(text => ({ text, weight: 3 })),
  ...[...wardrobe.values()].map(text => ({ text, weight: 12 / wardrobe.size })),
  ...looks.flatMap(look => look.ids.map(id => ({ text: wardrobe.get(id) ?? '', weight: look.weight })))
 ];
 // "Not a match" softens a signal without ever erasing it.
 const soften = (total: number, penalty: number) => Math.max(total * .4, total - penalty * .75);
 const toneMix = (match?: RegExp) => {
  const totals = tones.map(tone => {
   const hit = (text: string) => tone.match.test(text) && (!match || match.test(text));
   return soften(signals.reduce((total, signal) => total + (hit(signal.text) ? signal.weight : 0), 0), passed.filter(hit).length);
  });
  const sum = totals.reduce((a, b) => a + b, 0);
  return totals.map(total => sum ? total / sum : 0);
 };
 const overall = toneMix();
 const scored = energies.map(({ match, bright, deep, ...energy }) => {
  const fromStyle = values.filter(value => match.test(value)).length * 3;
  const fromWardrobe = wardrobe.size ? [...wardrobe.values()].filter(text => match.test(text)).length / wardrobe.size * 12 : 0;
  const fromLooks = looks.reduce((total, look) => total + look.weight * look.ids.filter(id => match.test(wardrobe.get(id) ?? '')).length, 0);
  const sources: AuraSource[] = [];
  if (fromStyle) sources.push('My Style');
  if (fromWardrobe) sources.push('wardrobe');
  if (fromLooks) sources.push('saved & loved looks');
  const local = toneMix(match);
  const mix = local.map((weight, index) => weight + overall[index]);
  const tint: { color: string; tone: AuraTone } = profile.id !== 'alice' ? shade([energy.color, bright, deep], mix)
   : mix[1] >= mix[2] ? { color: alicePalette[energy.id][0], tone: 'bright' } : { color: alicePalette[energy.id][1], tone: 'earthy' };
  return { ...energy, ...tint, sources, score: soften(fromStyle + fromWardrobe + fromLooks, passed.filter(text => match.test(text)).length) };
 }).filter(energy => energy.score > 0).sort((a, b) => b.score - a.score);

 const strength = (id: string) => scored.find(energy => energy.id === id)?.score ?? 0;
 const fit = ({pair}: Archetype) => strength(pair[0]) * strength(pair[1]) * 1000 + strength(pair[0]) + strength(pair[1]);
 // The founder's archetype is set by her; everyone else's is read from their closet.
 const archetype = profile.id === 'my-profile' ? archetypes[0] : [...archetypes].sort((a, b) => fit(b) - fit(a))[0];
 // Levels never run out; only the halo's look and name settle once it is radiant.
 const points = values.length + profile.wardrobe.length / 2 + looks.length * 3 + rejected.length / 3;
 const level = Math.floor(points / pointsPerLevel) + 1;
 const stage = Math.min(level, auraStages.length);
 const progress = Math.floor(points % pointsPerLevel / pointsPerLevel * 100);
 // Younger auras show fewer colours; custom wording that matches nothing still gets a gentle first glow.
 const shown = (scored.length ? scored : [{ ...energies[1], tone: 'soft pastel' as AuraTone, sources: ['My Style' as AuraSource], score: 1 }]).slice(0, level + 1);
 const total = shown.reduce((sum, energy) => sum + energy.score, 0);
 return { revealed: true, level, stage, stageName: auraStages[stage - 1], progress, archetype, energies: shown.map(({ score, ...energy }) => ({ id: energy.id, name: energy.name, color: energy.color, tone: energy.tone, meaning: energy.meaning, words: energy.words, vibes: energy.vibes, sources: energy.sources, share: Math.round(score / total * 100) })) };
}

const capital = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

export function auraSentence(aura: Extract<Aura, { revealed: true }>, turn: number): string {
 const pick = (energy: AuraEnergy, list: 'words' | 'vibes') => energy[list][turn % energy[list].length];
 const [first, second = first, third = second] = aura.energies;
 const lines = [
  `${capital(pick(first, 'words'))} at heart, with a ${pick(second, 'words')} glow.`,
  `You’re radiating ${pick(first, 'vibes')}, softened by ${pick(second, 'vibes')}.`,
  aura.stage > 1 ? `${capital(pick(first, 'words'))} first, ${pick(second, 'words')} in the details, with a flicker of ${pick(third, 'vibes')}.` : `A first shimmer of ${pick(first, 'vibes')} is waking up.`,
  `Your closet is whispering ${pick(second, 'vibes')} with a ${pick(first, 'words')} soul.`
 ];
 return lines[turn % lines.length];
}

export function auraGradient(energies: {color:string;share:number}[]): string {
  let start = 0;
  const stops = energies.map(energy => { const middle = start + energy.share / 2; start += energy.share; return `${energy.color} ${middle}%`; });
  return `conic-gradient(${[...stops, `${energies[0].color} 100%`].join(',')})`;
}
// The header wheel wears the same colours as the profile's aura once it has grown.
export function auraWheelStyle(profile: Profile) {
  const aura = styleAura(profile);
  return aura.revealed ? {background: auraGradient(aura.energies), boxShadow: `0 0 12px 3px color-mix(in srgb, ${aura.energies[0].color} 70%, transparent)`} : undefined;
}
