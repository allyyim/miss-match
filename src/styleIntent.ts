import type { Garment } from './model';

export type BodyArea = 'upper body' | 'legs' | 'waist';
export interface StyleIntent { aesthetics: string[]; excludedAesthetics: string[]; show: BodyArea[]; cover: BodyArea[]; nightOut: boolean; rest: string }

const areaWords: Record<BodyArea, string> = {
 'upper body': 'upper body|arms?|shoulders?|biceps|triceps|delts|lats|traps|back(?! to\\b)|collar ?bones?',
 legs: 'legs?|quads|calves|thighs|leg day',
 waist: 'waist|abs|core|midriff'
};
const anyArea = Object.values(areaWords).join('|');
const filler = "(?:(?:off|up|my|the|those|these|some|all|of|and|new|toned|strong|sculpted|defined|gym)\\s+)*";
// "show off my arms and shoulders", "upper body gains", "toned legs", "hide my arms"
const bodyPhrase = new RegExp(
 `\\b(?:(show(?:s|ing)? off|highlight(?:s|ing)?|accentuat(?:es?|ing)|flaunt(?:s|ing)?|emphasi[sz](?:es?|ing)|showcas(?:es?|ing)|hid(?:es?|ing)|cover(?:s|ed|ing)?|conceal(?:s|ing)?|downplay(?:s|ing)?|toned|sculpted)\\s+${filler})?` +
 `((?:${anyArea})(?:(?:\\s*(?:,|and|&)\\s*)${filler}(?:${anyArea}))*)\\b(\\s+(?:gym )?gains)?`, 'g');
const aestheticPhrases = ['office siren'];

export function interpretStyleIntent(prompt: string, isNegated: (before: string) => boolean): StyleIntent {
 // Only hyphens inside words; a minus sign belongs to the temperature.
 let rest = prompt.toLowerCase().replace(/(?<=[a-z])[-\u2010-\u2014](?=[a-z])/g, ' ');
 const aesthetics: string[] = [], excludedAesthetics: string[] = [], show = new Set<BodyArea>(), cover = new Set<BodyArea>();
 for (const phrase of aestheticPhrases) {
  // Removed from the text so that "office siren" is never read as a request for work clothes.
  rest = rest.replace(new RegExp(`\\b${phrase}\\b`, 'g'), (match: string, offset: number, text: string) => {
   (isNegated(text.slice(Math.max(0, offset - 100), offset)) ? excludedAesthetics : aesthetics).push(match);
   return ' ';
  });
 }
 rest = rest.replace(bodyPhrase, (match: string, verb: string | undefined, areas: string, gains: string | undefined, offset: number, text: string) => {
  if (!verb && !gains) return match;
  const before = text.slice(Math.max(0, offset - 100), offset);
  if (isNegated(before) || /\b(?:don['’]?t|do not)\s+(?:want to\s+)?$/.test(before)) return ' ';
  const target = verb && /^(?:hid|cover|conceal|downplay)/.test(verb) ? cover : show;
  for (const [area, words] of Object.entries(areaWords)) if (new RegExp(`\\b(?:${words})\\b`).test(areas)) target.add(area as BodyArea);
  return ' ';
 });
 const nightOut = [...rest.matchAll(/\b(?:(?:girls?['’]?|ladies['’]?|galentine['’]?s?) (?:night|nite)(?: out)?|night out|gno|clubbing|bar hopping|party)\b/g)]
  .some(match => !isNegated(rest.slice(Math.max(0, match.index - 100), match.index)));
 return {aesthetics: [...new Set(aesthetics)], excludedAesthetics, show: [...show], cover: [...cover], nightOut, rest};
}

function areaScore(g: Garment, area: BodyArea): number {
 const details = `${g.name} ${g.silhouette}`.toLowerCase();
 if (area === 'upper body') {
  if (g.category !== 'top') return 0;
  const sleeveless = g.sleeveLength === 'sleeveless' || /\b(?:halter|sleeveless|tank|camisole|strapless)\b/.test(details);
  let score = sleeveless ? 12 : g.sleeveLength === 'short' ? 5 : 0;
  if (/fitted|slim|bodysuit/.test(details)) score += 4;
  if (g.neckline === 'square' || g.neckline === 'boatneck' || /halter|square|boat ?neck/.test(details)) score += 3;
  if (/relaxed|oversized|boxy|loose|blouson/.test(details)) score -= 8;
  return score;
 }
 if (area === 'legs') {
  if (g.category !== 'bottom') return 0;
  return /micro|mini|skort|shorts/.test(details) ? 12 : /slim|skinny|flared/.test(details) ? 4 : /wide|midi|maxi/.test(details) ? -6 : 0;
 }
 if (g.category === 'top') return /cropped|bodysuit/.test(details) ? 7 : /waist|tucked|fitted|slim/.test(details) ? 4 : /relaxed|oversized|boxy/.test(details) ? -6 : 0;
 return g.category === 'bottom' && /high rise|high-rise|low rise|low-rise/.test(details) ? 4 : 0;
}

function coverScore(g: Garment, area: BodyArea): number {
 if (area !== 'upper body') return -areaScore(g, area);
 if (g.category !== 'top') return 0;
 return g.sleeveLength === 'long' ? 8 : g.sleeveLength === 'short' ? 0 : -12;
}

export function styleIntentScore(g: Garment, intent: StyleIntent): number {
 let score = 0;
 for (const area of intent.show) score += areaScore(g, area);
 for (const area of intent.cover) score += coverScore(g, area);
 if (intent.nightOut && g.occasions.some(occasion => /dinner|evening|date/i.test(occasion))) score += 4;
 return score;
}
