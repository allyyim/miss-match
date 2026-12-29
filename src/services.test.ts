import { describe, expect, it } from 'vitest';
import { initialProfile } from './model';
import { OutfitImpactService, OutfitRecommendationService, WearHistoryService, interpret } from './services';
describe('local styling', () => {
 it('keeps test profile empty', () => { expect(initialProfile('test-user').wardrobe).toHaveLength(0); expect(initialProfile('my-profile').wardrobe).toHaveLength(26); });
 it('styles the requested argyle sweater', () => { const result=OutfitRecommendationService.generate(initialProfile('my-profile'),'style my argyle sweater'); expect(result.outfit?.items).toContain('gray-argyle-collared-sweater'); });
 it('recognizes cardigan and sweater requests and exclusions', () => {
  const p = initialProfile('my-profile');
  expect(OutfitRecommendationService.generate(p,'style my red cardigan').outfit?.items).toContain('warm-red-fitted-cardigan');
  expect(OutfitRecommendationService.generate(p,'without cardigan').outfit?.items).not.toContain('warm-red-fitted-cardigan');
  expect(OutfitRecommendationService.generate(p,'without sweater').outfit?.items).not.toContain('gray-argyle-collared-sweater');
 });
 it('rotates recently shown pieces without losing explicit requirements', () => {
  const p = initialProfile('my-profile'); const tops = new Set<string>();
  for (let i=0; i<15; i++) {
   const outfit = OutfitRecommendationService.generate(p,'casual').outfit!;
   expect(outfit).toBeDefined(); tops.add(outfit.items[0]);
   p.history = [outfit.items.join('|'), ...p.history];
  }
  expect(tops.size).toBeGreaterThanOrEqual(5);
  expect(tops.has('warm-red-fitted-cardigan')).toBe(true);
  expect(tops.has('gray-argyle-collared-sweater')).toBe(true);
  expect(tops.has('chocolate-knit')).toBe(true);
  expect(OutfitRecommendationService.generate(p,'green knit').outfit?.items).toContain('chocolate-knit');
 });
 it('styles or excludes the green knit on request', () => { const p=initialProfile('my-profile'); expect(OutfitRecommendationService.generate(p,'green knit').outfit?.items).toContain('chocolate-knit'); expect(OutfitRecommendationService.generate(p,'without green').outfit?.items).not.toContain('chocolate-knit'); });
 it('respects exclusions and requested garments', () => { const p=initialProfile('my-profile'); const r=OutfitRecommendationService.generate(p,'Style my houndstooth skirt without florals'); expect(r.outfit).toBeDefined(); expect(r.outfit?.items).toContain('houndstooth-skirt'); expect(r.outfit?.items).not.toContain('blush-blouse'); expect(r.outfit?.items).not.toContain('floral-skirt'); });
 it('considers spring picnic context without overriding explicit requests', () => {
  const p = initialProfile('my-profile');
  expect(interpret('cute outfit for spring Easter picnic')).toMatchObject({spring:true, picnic:true, cute:true});
  const outfit = OutfitRecommendationService.generate(p,'cute outfit for spring Easter picnic').outfit!;
  expect(outfit).toBeDefined();
  expect(outfit.items[1]).toMatch(/skirt|jeans/);
  expect(outfit.items[2]).toMatch(/sneaker/);
  expect(outfit.items[0]).not.toBe('black-knit');
  const requested = OutfitRecommendationService.generate(p,'cute spring Easter picnic with black boots and trousers').outfit!;
  expect(requested.items[1]).toMatch(/trousers/);
  expect(requested.items.some(id => p.wardrobe.find(g => g.id === id)?.name.toLowerCase().includes('boots'))).toBe(true);
  expect(requested.items.some(id => p.wardrobe.find(g => g.id === id)?.color.includes('black'))).toBe(true);
 });
 it('reports absent requested items', () => { expect(OutfitRecommendationService.generate(initialProfile('my-profile'),'a satin camisole').error).toBeTruthy(); });
 it('parses negation and does not apply negated context', () => {
  expect(interpret('avoid florals today').excluded).toContain('floral');
  expect(interpret('without black boots or florals')).toMatchObject({excluded:expect.arrayContaining(['black','boots','floral']), required:[]});
  expect(interpret('avoid monochrome, not cold, no rain')).toMatchObject({monochrome:false, cold:false, rain:false});
  expect(interpret('not a picnic')).toMatchObject({picnic:false});
 });
 it('explains seasonal context without dropping cold or rain guidance', () => {
  const result = OutfitRecommendationService.generate(initialProfile('my-profile'),'cute spring picnic, cold and rainy').outfit!;
  expect(result.explanation).toContain('spring picnic request');
  expect(result.explanation).toContain('cooler conditions');
  expect(result.explanation).toContain('rain suitability is not known');
 });
 it('balances top and bottom colors by default but honors tonal requests and locks', () => {
  const p = initialProfile('my-profile');
  const top = {...p.wardrobe.find(g => g.id === 'black-knit')!, id:'top', color:'chocolate', styles:[], occasions:[], pattern:'solid'};
  const tonal = {...p.wardrobe.find(g => g.id === 'chocolate-trousers')!, id:'tonal', color:'brown', styles:[], occasions:[], pattern:'solid'};
  const contrast = {...tonal, id:'contrast', color:'cream'};
  const shoes = {...p.wardrobe.find(g => g.id === 'black-boots')!, id:'shoes', color:'black', styles:[], occasions:[]};
  p.wardrobe = [top, tonal, contrast, shoes]; p.preferences.styles = '';
  expect(OutfitRecommendationService.generate(p,'').outfit?.items).toEqual(['top','contrast','shoes']);
  expect(OutfitRecommendationService.generate(p,'monochrome').outfit?.items).toEqual(['top','tonal','shoes']);
  expect(OutfitRecommendationService.generate(p,'', {bottom:'tonal'}).outfit?.items).toEqual(['top','tonal','shoes']);
  expect(OutfitRecommendationService.generate(p,'', {top:'top',shoes:'shoes'}, ['contrast']).outfit?.items).toEqual(['top','tonal','shoes']);
 });
 it('uses personal pattern and texture preferences beyond style labels', () => {
  const p = initialProfile('my-profile');
  const top = {...p.wardrobe.find(g => g.id === 'ivory-shirt')!, id:'top', styles:[], color:'white'};
  const plain = {...top, id:'plain', pattern:'solid', texture:'woven'};
  const patterned = {...top, id:'patterned', pattern:'argyle', texture:'knit'};
  p.wardrobe = [plain, patterned, p.wardrobe.find(g=>g.id === 'blue-jeans')!, p.wardrobe.find(g=>g.id === 'black-boots')!];
  p.preferences.styles=''; p.preferences.colors=''; p.preferences.patterns='argyle'; p.preferences.textures='knit'; p.preferences.silhouettes='';
  expect(OutfitRecommendationService.generate(p,'').outfit?.items[0]).toBe('patterned');
 });
 it('only counts explicit wears and requires complete CPW', () => { const p=initialProfile('my-profile'); const outfit=OutfitRecommendationService.generate(p,'casual').outfit!; expect(p.wardrobe.every(g=>g.wears===0)).toBe(true); const logged=WearHistoryService.log(p,outfit); expect(logged.wardrobe.filter(g=>g.wears===1)).toHaveLength(3); expect(OutfitImpactService.average(logged.wardrobe.filter(g=>outfit.items.includes(g.id)))).toBeUndefined(); expect(WearHistoryService.remove(logged,logged.wears[0].id).wardrobe.every(g=>g.wears===0)).toBe(true); });
});
