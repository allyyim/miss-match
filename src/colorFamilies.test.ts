import { describe, expect, it } from 'vitest';
import { availableColors, colorFamilies } from './colorFamilies';
import { demoWardrobe } from './model';

describe('wardrobe color filter', () => {
 it('groups shades into families, including multicolor pieces', () => {
  expect(colorFamilies('cacao brown')).toEqual(['brown']);
  expect(colorFamilies('Ivory')).toEqual(['white']);
  expect(colorFamilies('gray turquoise rose butter yellow')).toEqual(['gray','pink','yellow','blue']);
 });
 it('offers only colors in the wardrobe and finds a family for every sample piece', () => {
  expect(availableColors(['black','navy','ivory']).map(c => c.id)).toEqual(['white','blue','black']);
  expect(demoWardrobe().filter(g => !colorFamilies(g.color).length).map(g => `${g.name}: ${g.color}`)).toEqual([]);
 });
});
