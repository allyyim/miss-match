import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { initialProfile, demoWardrobe } from './model';
import { applyDemoPrices, demoPurchasePrices } from './demoPricing';
import { referenceMaterials, testUserMaterialReference } from './materialReferences';
import { materialMix } from './materialMix';
import { OutfitImpact } from './OutfitImpact';

describe('Test User reference materials',()=>{
 it('uses Aritzia for tops and non-jeans bottoms, and Levis for jeans',()=>{
  const items=applyDemoPrices({...initialProfile('test-user'),wardrobe:demoWardrobe()}).wardrobe;
  for(const item of items.filter(g=>g.category!=='shoes')){
   if(['white-cropped-teddy-tee','brown-boatneck'].includes(item.id)) {expect(item.material).toBe('100% cotton');expect(item.materialSource).toBeUndefined();continue;}
   if(item.id==='yellow-knit'){expect(item.material).toBe('60% viscose, 40% polyester');expect(item.materialSource).toBeUndefined();expect(item.price).toBe(78.40);continue;}
   expect(item.materialSource?.retailer,item.name).toBe(item.id==='blue-jeans'?"Levi's":'Aritzia');
   expect(materialMix(item.material),item.name).toBeDefined();
  }
  expect(items.find(g=>g.id==='blue-jeans')?.material).toBe('99% cotton, 1% elastane');
 });
 it('fills missing demo materials in My Profile but preserves entered compositions and custom pieces',()=>{
  const mine=initialProfile('my-profile');
  const seeded=applyDemoPrices(mine);
  expect(seeded.wardrobe.find(g=>g.id==='blue-jeans')?.material).toBe('99% cotton, 1% elastane');
  for(const id of ['gray-argyle-collared-sweater','chocolate-knit']) expect(seeded.wardrobe.find(g=>g.id===id)?.material).toBe('100% cashmere');
  const item={...mine.wardrobe[0],material:'95% linen, 5% elastane'};
  expect(referenceMaterials([item])[0]).toBe(item);
  const added={...item,id:'custom-jeans',name:'Wide-leg jeans',category:'bottom' as const,sample:false,material:''};
  expect(demoPurchasePrices([added],'test-user')[0].materialSource?.retailer).toBe("Levi's");
  expect(demoPurchasePrices([added],'my-profile')[0].material).toBe('');
 });
 it('corrects prior reference wool to cashmere without overwriting entered labels',()=>{
  const top=demoWardrobe().find(g=>g.id==='gray-argyle-collared-sweater')!;
  const wool=testUserMaterialReference({...top,id:'other-knit',name:'Merino sweater',texture:'wool'})!;
  expect(referenceMaterials([{...top,material:wool.composition,materialSource:wool}])[0].material).toBe('100% cashmere');
  const entered={...top,material:'80% cashmere, 20% wool'};
  expect(referenceMaterials([entered])[0]).toBe(entered);
  expect(referenceMaterials([{...top,material:'100% wool'}])[0].material).toBe('100% wool');
 });
 it('shows the reference sources and calculates the material mix from their percentages',()=>{
  const items=referenceMaterials(demoWardrobe());
  const html=renderToStaticMarkup(<OutfitImpact items={['ivory-shirt','blue-jeans','white-tennis-sneakers'].map(id=>items.find(g=>g.id===id)!)}/>);
  expect(html).toContain('99.5%');
  expect(html).toContain('retailer reference compositions, not verified garment labels');
  expect(html).toContain('Aritzia: Archive Poplin Shirt');
  expect(html).toContain('501 Original Fit');
 });
});
