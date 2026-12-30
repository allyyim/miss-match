import { describe, expect, it } from 'vitest';
import { asTop, demoWardrobe, type Garment } from './model';
import { interpret, matchesGarment } from './services';

const piece = (name: string, category: Garment['category'] = 'top'): Garment => ({...demoWardrobe()[0], id: name, name, category, texture: '', silhouette: '', notes: ''});

describe('sweater and bodysuit categories', () => {
 it('counts every knitwear type as a sweater', () => {
  for (const name of ['Zip-up hoodie', 'Wool pullover', 'Ribbed knit', 'Knit top', 'Polo sweater', 'Button cardigan', 'Sweater vest'])
   expect(matchesGarment(piece(name), 'sweater'), name).toBe(true);
  expect(matchesGarment(piece('Poplin shirt'), 'sweater')).toBe(false);
  expect(matchesGarment(piece('Knit midi skirt', 'bottom'), 'sweater')).toBe(false);
  expect(interpret('a cosy pullover for work').required).toContain('sweater');
 });
 it('always treats a bodysuit as a top', () => {
  expect(asTop(piece('Black bodysuit', 'bottom')).category).toBe('top');
  expect(asTop(piece('Body suit', 'shoes')).category).toBe('top');
  expect(demoWardrobe().filter(g => /bodysuit/i.test(g.name)).every(g => g.category === 'top')).toBe(true);
 });
});
