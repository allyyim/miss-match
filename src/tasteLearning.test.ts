import { describe, expect, it } from 'vitest';
import { initialProfile, type Garment } from './model';
import { OutfitRecommendationService, patternsClash } from './services';
import { learnTaste } from './tasteLearning';

const traits = (ids: string[]) => [`pair:${ids[0][0]}${ids[1][0]}`];
const look = (items: [string, string, string]) => ({id: 'a', items, prompt: '', explanation: '', created: 1, favorite: false});

describe('taste learning', () => {
 it('carries liked, saved and worn pairings over to other pieces', () => {
  const p = initialProfile('test-user');
  expect(learnTaste(p, traits)(['t1', 'b1', 's'])).toBe(0);
  p.saved = [look(['t1', 'b1', 's'])]; p.wears = [{id: 'w', items: ['t1', 'b1', 's'], date: 1}];
  expect(learnTaste(p, traits)(['t2', 'b2', 's'])).toBeGreaterThan(0);
  p.preferences.learning = false;
  expect(learnTaste(p, traits)(['t2', 'b2', 's'])).toBe(0);
 });
 it('allows two prints only when they complement each other', () => {
  const piece = (pattern: string, color: string) => ({pattern, color}) as Garment;
  expect(patternsClash(piece('delicate floral', 'white'), piece('houndstooth', 'black'))).toBe(false);
  expect(patternsClash(piece('argyle', 'gray'), piece('houndstooth', 'black'))).toBe(true);
  expect(patternsClash(piece('stripes', 'red'), piece('delicate floral', 'green'))).toBe(true);
 });
 it('applies the same baseline to every profile', () => {
  const alison = initialProfile('my-profile'), other = {...initialProfile('test-user'), wardrobe: alison.wardrobe};
  for (const p of [alison, other]) {
   const {outfit} = OutfitRecommendationService.generate(p, 'casual');
   const [top, bottom] = outfit!.items.map(id => p.wardrobe.find(g => g.id === id)!);
   expect(patternsClash(top, bottom)).toBe(false);
  }
 });
});
