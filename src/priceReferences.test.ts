import { describe, expect, it } from 'vitest';
import { initialProfile } from './model';
import { priceReference } from './priceReferences';
import { OutfitImpactService } from './services';

describe('comparable prices', () => {
 it('keeps reference prices separate from purchase prices and actual CPW', () => {
  const trousers = initialProfile('my-profile').wardrobe.find(g => g.id === 'chocolate-trousers')!;
  trousers.wears = 2;
  expect(priceReference(trousers)).toMatchObject({price:148, currency:'USD', checked:'2026-12-29'});
  expect(OutfitImpactService.cpw(trousers)).toBeUndefined();
  trousers.price = 80;
  expect(OutfitImpactService.cpw(trousers)).toBe(40);
  expect(priceReference({...trousers, sample:false})).toBeUndefined();
 });
 it('uses the owner price for the brown Mary Janes instead of a comparable', () => {
  const shoes = initialProfile('my-profile').wardrobe.find(g => g.id === 'merlot-shiny-mary-janes')!;
  expect(shoes.price).toBe(40);
  expect(priceReference(shoes)).toBeUndefined();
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
  expect(references.length).toBeGreaterThan(wardrobe.filter(g => g.price === undefined).length / 2);
  for (const reference of references) {
   expect(reference.price).toBeGreaterThan(0);
   expect(new URL(reference.url).hostname).toBe(reference.retailer === 'Aritzia' ? 'www.aritzia.com' : reference.retailer === 'DSW' ? 'www.dsw.com' : reference.retailer === 'Franco Sarto' ? 'www.francosarto.com' : reference.retailer === "Dr. Scholl's" ? 'www.drschollsshoes.com' : 'www.stevemadden.com');
  }
 });
});
