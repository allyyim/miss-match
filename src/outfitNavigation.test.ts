import { describe, expect, it } from 'vitest';
import { initialProfile } from './model';
import { OutfitRecommendationService } from './services';
import { cyclePiece, pieceOptions } from './outfitNavigation';

describe('piece navigation', () => {
 it.each(['top', 'bottom', 'shoes'] as const)('cycles %s in both directions without changing the other pieces', category => {
  const profile = initialProfile('my-profile');
  const outfit = {...OutfitRecommendationService.generate(profile, '').outfit!,liked:true};
  const index = {top:0, bottom:1, shoes:2}[category];
  const next = cyclePiece(profile, '', outfit, category, 1).outfit!;
  expect(next).toBeDefined();
  expect(next.liked).not.toBe(true);
  expect(next.items[index]).not.toBe(outfit.items[index]);
  for (let i=0; i<3; i++) if (i !== index) expect(next.items[i]).toBe(outfit.items[i]);
  expect(cyclePiece(profile, '', next, category, -1).outfit?.items).toEqual(outfit.items);
 });
 it('wraps and respects the prompt, including unavailable alternatives', () => {
  const profile = initialProfile('my-profile');
  const outfit = OutfitRecommendationService.generate(profile, 'style my houndstooth skirt without boots').outfit!;
  expect(pieceOptions(profile, outfit.prompt, outfit, 'shoes').every(g => !g.name.toLowerCase().includes('boots'))).toBe(true);
  expect(cyclePiece(profile, outfit.prompt, outfit, 'bottom', 1).error).toBeTruthy();
  const options = pieceOptions(profile, '', outfit, 'shoes');
  let current = outfit;
  for (let i=0; i<options.length; i++) current = cyclePiece(profile, '', current, 'shoes', 1).outfit!;
  expect(current.items).toEqual(outfit.items);
 });
});
