import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { initialProfile } from './model';
import { planetImpact } from './planetImpact';
import { PlanetImpactSummary } from './PlanetImpactSummary';

const items = (wears: number) => ['ivory-shirt', 'black-trousers', 'black-boots'].map(id => ({...initialProfile('my-profile').wardrobe.find(g => g.id === id)!, wears}));

describe('planet impact', () => {
 it('saves nothing until a piece is reworn', () => {
  expect(planetImpact(items(1))).toEqual({rewears: 0, carbonKg: 0, waterL: 0, wasteKg: 0});
  expect(renderToStaticMarkup(<PlanetImpactSummary items={items(0)} expanded={false} onToggle={() => {}}/>)).toContain('Rewear to start saving');
 });
 it('counts each rewear as a thirtieth of a new item', () => {
  const impact = planetImpact(items(31));
  expect(impact.rewears).toBe(90);
  expect(impact.carbonKg).toBeCloseTo(54.4); expect(impact.waterL).toBeCloseTo(10481); expect(impact.wasteKg).toBeCloseTo(1.6);
  const html = renderToStaticMarkup(<PlanetImpactSummary items={items(31)} expanded onToggle={() => {}}/>);
  expect(html).toContain('54.4 kg'); expect(html).toContain('10,481 L'); expect(html).toContain('1.6 kg'); expect(html).toContain('estimate');
 });
});
