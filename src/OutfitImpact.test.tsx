import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { OutfitImpact } from './OutfitImpact';
import { toUsd } from './currency';
import { initialProfile } from './model';

describe('USD outfit impact', () => {
 it('converts supported currencies without silently inventing unsupported rates', () => {
  expect(toUsd(153.21, 'CAD')).toBeCloseTo(106.77);
  expect(toUsd(10, 'USD')).toBe(10);
  expect(toUsd(10, 'XYZ')).toBeUndefined();
  expect(toUsd(-1, 'USD')).toBeUndefined();
 });
 it('shows labeled estimates, conversion date and an estimated average', () => {
  const wardrobe = initialProfile('my-profile').wardrobe;
  const top = {...wardrobe.find(g=>g.id === 'ivory-shirt')!, price:153.21, currency:'CAD', wears:2};
  const bottom = {...wardrobe.find(g=>g.id === 'blue-jeans')!, wears:2};
  const shoes = {...wardrobe.find(g=>g.id === 'black-boots')!, price:100, currency:'USD', wears:2};
  const html = renderToStaticMarkup(<OutfitImpact items={[top,bottom,shoes]}/>);
  expect(html).toContain('$53.39 / wear');
  expect(html).toContain('Estimated comparable price');
  expect(html).toContain('Estimated average CPW');
  expect(html).toContain('$52.79');
  expect(html).toContain('2026-12-28');
  expect(html).toContain('not your purchase price');
 });
 it('shows missing information without dividing by zero or hiding conversion errors', () => {
  const wardrobe = initialProfile('my-profile').wardrobe;
  const item = {...wardrobe[0], price:20, currency:'XYZ', wears:0};
  const html = renderToStaticMarkup(<OutfitImpact items={[item]}/>);
  expect(html).toContain('Cannot convert XYZ to USD');
  expect(html).toContain('Not available yet');
  expect(html).not.toContain('Infinity');
 });
});
