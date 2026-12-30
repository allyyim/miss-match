import { describe, expect, it } from 'vitest';
import { initialProfile } from './model';
import { priceReference } from './priceReferences';
import { OutfitImpactService } from './services';

describe('comparable prices', () => {
 it('keeps reference prices separate from purchase prices and actual CPW', () => {
  const jeans = initialProfile('my-profile').wardrobe.find(g => g.id === 'blue-jeans')!;
  jeans.wears = 2;
  expect(priceReference(jeans)).toMatchObject({price:110, currency:'USD', checked:'2026-12-29'});
  expect(OutfitImpactService.cpw(jeans)).toBeUndefined();
  jeans.price = 80;
  expect(OutfitImpactService.cpw(jeans)).toBe(40);
  expect(priceReference({...jeans, sample:false})).toBeUndefined();
 });
 it('provides a labeled Steve Madden comparable for Mary Janes without setting their purchase price', () => {
  const shoes = initialProfile('my-profile').wardrobe.find(g => g.id === 'merlot-shiny-mary-janes')!;
  shoes.wears = 2;
  expect(priceReference(shoes)).toMatchObject({retailer:'Steve Madden', price:99.95, currency:'USD'});
  expect(OutfitImpactService.cpw(shoes)).toBeUndefined();
 });
 it('provides DSW estimates for previously uncovered shoes', () => {
  const wardrobe = initialProfile('my-profile').wardrobe;
  for (const id of ['black-loafers', 'merlot-knee-high-block-heel-boots']) {
   const shoes = wardrobe.find(g => g.id === id)!;
   expect(priceReference(shoes)).toMatchObject({retailer:'DSW', currency:'USD'});
   expect(shoes.price).toBeUndefined();
  }
 });
 it('provides sourced references for most samples', () => {
  const wardrobe = initialProfile('my-profile').wardrobe;
  const references = wardrobe.map(priceReference).filter(reference => reference !== undefined);
  expect(references.length).toBeGreaterThan(wardrobe.length / 3);
  for (const reference of references) {
   expect(reference.price).toBeGreaterThan(0);
   expect(new URL(reference.url).hostname).toBe(reference.retailer === 'Aritzia' ? 'www.aritzia.com' : reference.retailer === 'DSW' ? 'www.dsw.com' : reference.retailer === 'Franco Sarto' ? 'www.francosarto.com' : reference.retailer === "Dr. Scholl's" ? 'www.drschollsshoes.com' : 'www.stevemadden.com');
  }
 });
});
