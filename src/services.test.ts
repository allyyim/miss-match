import { describe, expect, it } from 'vitest';
import { initialProfile } from './model';
import { OutfitImpactService, OutfitRecommendationService, WearHistoryService, interpret } from './services';
describe('local styling', () => {
 it('keeps test profile empty', () => { expect(initialProfile('test-user').wardrobe).toHaveLength(0); expect(initialProfile('my-profile').wardrobe).toHaveLength(26); });
 it('styles the requested argyle sweater', () => { const result=OutfitRecommendationService.generate(initialProfile('my-profile'),'style my argyle sweater'); expect(result.outfit?.items).toContain('gray-argyle-collared-sweater'); });
 it('styles or excludes the green knit on request', () => { const p=initialProfile('my-profile'); expect(OutfitRecommendationService.generate(p,'green knit').outfit?.items).toContain('chocolate-knit'); expect(OutfitRecommendationService.generate(p,'without green').outfit?.items).not.toContain('chocolate-knit'); });
 it('respects exclusions and requested garments', () => { const p=initialProfile('my-profile'); const r=OutfitRecommendationService.generate(p,'Style my houndstooth skirt without florals'); expect(r.outfit).toBeDefined(); expect(r.outfit?.items).toContain('houndstooth-skirt'); expect(r.outfit?.items).not.toContain('blush-blouse'); expect(r.outfit?.items).not.toContain('floral-skirt'); });
 it('reports absent requested items', () => { expect(OutfitRecommendationService.generate(initialProfile('my-profile'),'a satin camisole').error).toBeTruthy(); });
 it('parses negation', () => { expect(interpret('avoid florals today').excluded).toContain('floral'); expect(interpret('avoid monochrome').monochrome).toBe(false); });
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
 it('only counts explicit wears and requires complete CPW', () => { const p=initialProfile('my-profile'); const outfit=OutfitRecommendationService.generate(p,'casual').outfit!; expect(p.wardrobe.every(g=>g.wears===0)).toBe(true); const logged=WearHistoryService.log(p,outfit); expect(logged.wardrobe.filter(g=>g.wears===1)).toHaveLength(3); expect(OutfitImpactService.average(logged.wardrobe.filter(g=>outfit.items.includes(g.id)))).toBeUndefined(); expect(WearHistoryService.remove(logged,logged.wears[0].id).wardrobe.every(g=>g.wears===0)).toBe(true); });
});
