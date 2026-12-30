import { materialBreakdown } from './materialMix';
import type { Garment } from './model';

// Relative fiber ratings out of 100: a styling-app estimate, not a life-cycle assessment.
const fiberRatings: Record<string, number> = {
 linen:80, flax:80, hemp:80, lyocell:70, alpaca:60, modal:55, cotton:50, wool:50, 'merino wool':50,
 silk:45, viscose:40, rayon:40, cashmere:35, polyester:30, nylon:30, polyamide:30, acrylic:20, elastane:15, spandex:15
};
// Claims in a piece's description lift the rating of the fiber they describe.
const claims: {cue: RegExp; fibers: string[]; rating: number; reason: string}[] = [
 {cue:/\becovero\b/i, fibers:['viscose'], rating:65, reason:'LENZING ECOVERO viscose'},
 {cue:/\btencel\b/i, fibers:['lyocell','modal'], rating:80, reason:'TENCEL fiber'},
 {cue:/\bgood cashmere standard\b/i, fibers:['cashmere'], rating:55, reason:'Good Cashmere Standard'},
 {cue:/\bresponsibl[ey][ -](?:sourced )?wool\b/i, fibers:['wool','merino wool'], rating:65, reason:'responsibly sourced wool'}
];
const RECYCLED = 80, ORGANIC = 75;

export interface PieceSustainability { score: number; reasons: string[] }

export function pieceSustainability(g: Garment): PieceSustainability | undefined {
 const breakdown = materialBreakdown(g.material);
 if (!breakdown) return undefined;
 const reasons = new Set<string>();
 // A description can say part of a listed fiber is recycled even when the label line does not.
 const recycledClaims = new Map([...g.notes.matchAll(/(\d+(?:\.\d+)?)% recycled ([a-z]+)/gi)].map(match => [match[2].toLowerCase(), Number(match[1])]));
 let score = 0;
 for (const {name, percentage} of breakdown.fibers) {
  const modifier = /^(recycled|organic) /.exec(name)?.[1];
  const fiber = name.replace(/^(recycled|organic) /, '');
  const recycled = modifier === 'recycled' ? percentage : Math.min(percentage, recycledClaims.get(fiber) ?? 0);
  if (recycled) reasons.add(`recycled ${fiber}`);
  if (modifier === 'organic') reasons.add(`organic ${fiber}`);
  const claim = claims.find(entry => entry.fibers.includes(fiber) && entry.cue.test(g.notes));
  if (claim) reasons.add(claim.reason);
  const rating = claim?.rating ?? (modifier === 'organic' ? ORGANIC : fiberRatings[fiber]);
  score += (recycled * RECYCLED + (percentage - recycled) * rating) / 100;
  if (!modifier && !claim && ['linen','flax','hemp'].includes(fiber)) reasons.add(`low-impact ${fiber}`);
 }
 if (/\bless material waste\b/i.test(g.notes)) { score += 5; reasons.add('less material waste'); }
 return {score: Math.min(100, Math.round(score)), reasons: [...reasons]};
}

export const sustainabilityLabel = (score: number) => score >= 70 ? 'Great' : score >= 55 ? 'Good' : score >= 40 ? 'Fair' : 'Low';
