import type { Garment, Preferences, Profile } from './model';

export type AuraSource = 'My Style' | 'wardrobe' | 'saved & loved looks';
export type AuraEnergy = { id: string; name: string; color: string; meaning: string; share: number; sources: AuraSource[]; words: string[]; vibes: string[] };
export type Aura =
 | { revealed: false; hasStyle: boolean; hasPieces: boolean }
 | { revealed: true; stage: number; stageName: string; progress: number; energies: AuraEnergy[] };

export const auraStages = ['Baby aura', 'Growing aura', 'Blooming aura', 'Radiant aura'];
const thresholds = [0, 12, 24, 36];

const energies: (Omit<AuraEnergy, 'share' | 'sources'> & { match: RegExp })[] = [
 { id: 'romantic', name: 'Romantic rose', color: '#f4b6c8', meaning: 'Lace, florals, blush and soft shapes.', match: /romantic|lace|floral|ruffle|blush|pink|rose|sheer|a-line/, words: ['romantic', 'soft-hearted', 'petal-soft'], vibes: ['rose-tinted romance', 'garden-party softness'] },
 { id: 'classic', name: 'Classic champagne', color: '#f2dca6', meaning: 'Staples, preppy details, camel, cream and gold.', match: /classic|preppy|camel|cream|argyle|houndstooth|stripe|check|gold|chocolate/, words: ['timeless', 'classic', 'heirloom-polished'], vibes: ['forever-staple ease', 'golden-hour classics'] },
 { id: 'minimal', name: 'Minimal sky', color: '#b9d9f2', meaning: 'Clean lines, solids and understated pieces.', match: /minimal|scandinavian|solid|white|black|straight|understated|baby blue/, words: ['clear-headed', 'minimalist', 'crisp'], vibes: ['open-sky simplicity', 'quiet clean lines'] },
 { id: 'polished', name: 'Polished lilac', color: '#cdc0f1', meaning: 'Office-ready tailoring and fitted shapes.', match: /office|siren|work|tailored|fitted|poplin|loafer|lilac|lavender|plum/, words: ['polished', 'self-assured', 'sharp-but-soft'], vibes: ['main-meeting confidence', 'tailored poise'] },
 { id: 'earthy', name: 'Earthy sage', color: '#bfe0bd', meaning: 'Greens, natural fibres and rewearing with care.', match: /green|sage|olive|linen|cotton|wool|rewear|repair|rediscover|brown|tan\b|taupe|autumn/, words: ['grounded', 'earthy', 'fresh-rooted'], vibes: ['new-leaf calm', 'wear-it-again wisdom'] },
 { id: 'playful', name: 'Playful peach', color: '#ffcaab', meaning: 'Weekends, denim, vintage and sunny colours.', match: /casual|weekend|picnic|vintage|90s|denim|butter|yellow|coral|peach|sneaker|spring/, words: ['playful', 'sunny', 'free-spirited'], vibes: ['weekend sunshine', 'throwback charm'] },
 { id: 'evening', name: 'Evening orchid', color: '#eeb2e0', meaning: 'Date nights, satin and rich reds.', match: /date|evening|dinner|satin|\bred\b|burgundy|merlot|crimson|halter|winter/, words: ['magnetic', 'after-dark', 'glowing'], vibes: ['candlelit allure', 'dinner-reservation energy'] },
 { id: 'calm', name: 'Calm aqua', color: '#ade2df', meaning: 'Comfort, soft knits, teal and relaxed fits.', match: /comfort|relaxed|easy|breathable|knit|teal|turquoise|aqua|wide-leg|coverage|summer/, words: ['at-ease', 'breezy', 'serene'], vibes: ['sea-glass calm', 'soft-knit comfort'] }
];

const styleFields: (keyof Preferences)[] = ['styles', 'colors', 'patterns', 'textures', 'silhouettes', 'jewelry', 'comfort', 'occasions', 'colorSeason', 'weather', 'sustainability', 'customTags'];
const styleValues = (preferences: Preferences) => styleFields.flatMap(field => String(preferences[field] ?? '').toLowerCase().split(',').map(value => value.trim()).filter(Boolean));
const describe = (g: Garment) => `${g.name} ${g.color} ${g.pattern} ${g.texture} ${g.silhouette} ${g.material} ${g.styles.join(' ')} ${g.occasions.join(' ')}`.toLowerCase();

export function styleAura(profile: Profile): Aura {
 const values = styleValues(profile.preferences);
 const loved = Object.entries(profile.outfitFeedback ?? {}).filter(([, rating]) => rating > 0).map(([signature]) => signature.split('|'));
 const hasStyle = values.length > 0;
 const hasPieces = profile.saved.length > 0 || loved.length > 0 || (profile.wardrobe.some(g => g.category === 'top') && profile.wardrobe.some(g => g.category === 'bottom'));
 if (!hasStyle || !hasPieces) return { revealed: false, hasStyle, hasPieces };

 const looks = [
  ...profile.saved.map(look => ({ ids: look.items as string[], weight: look.favorite ? 1.5 : 1 })),
  ...loved.map(ids => ({ ids, weight: 1.5 })),
  ...profile.wears.slice(-60).map(wear => ({ ids: wear.items, weight: .75 }))
 ];
 const wardrobe = new Map(profile.wardrobe.map(g => [g.id, describe(g)]));
 const scored = energies.map(({ match, ...energy }) => {
  const fromStyle = values.filter(value => match.test(value)).length * 3;
  const fromWardrobe = wardrobe.size ? [...wardrobe.values()].filter(text => match.test(text)).length / wardrobe.size * 12 : 0;
  const fromLooks = looks.reduce((total, look) => total + look.weight * look.ids.filter(id => match.test(wardrobe.get(id) ?? '')).length, 0);
  const sources: AuraSource[] = [];
  if (fromStyle) sources.push('My Style');
  if (fromWardrobe) sources.push('wardrobe');
  if (fromLooks) sources.push('saved & loved looks');
  return { ...energy, sources, score: fromStyle + fromWardrobe + fromLooks };
 }).filter(energy => energy.score > 0).sort((a, b) => b.score - a.score);

 const points = Math.min(10, values.length) + Math.min(20, profile.wardrobe.length) / 2 + Math.min(10, looks.length) * 3;
 const stage = thresholds.filter(threshold => points >= threshold).length;
 const next = thresholds[stage];
 const progress = next === undefined ? 100 : Math.round((points - thresholds[stage - 1]) / (next - thresholds[stage - 1]) * 100);
 // Younger auras show fewer colours; custom wording that matches nothing still gets a gentle first glow.
 const shown = (scored.length ? scored : [{ ...energies[1], sources: ['My Style' as AuraSource], score: 1 }]).slice(0, stage + 1);
 const total = shown.reduce((sum, energy) => sum + energy.score, 0);
 return { revealed: true, stage, stageName: auraStages[stage - 1], progress, energies: shown.map(({ score, ...energy }) => ({ id: energy.id, name: energy.name, color: energy.color, meaning: energy.meaning, words: energy.words, vibes: energy.vibes, sources: energy.sources, share: Math.round(score / total * 100) })) };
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
