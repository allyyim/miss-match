import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { initialProfile, demoWardrobe } from './model';
import { applyDemoPrices, demoPurchasePrices } from './demoPricing';
import { testUserMaterials } from './materialReferences';
import { materialMix } from './materialMix';
import { OutfitImpact } from './OutfitImpact';

describe('Test User reference materials',()=>{
 it('uses Aritzia for tops and non-jeans bottoms, and Levis for jeans',()=>{
  const items=applyDemoPrices({...initialProfile('test-user'),wardrobe:demoWardrobe()}).wardrobe;
  for(const item of items.filter(g=>g.category!=='shoes')){
   if(item.id==='white-cropped-teddy-tee') {expect(item.material).toBe('100% cotton');continue;}
   expect(item.materialSource?.retailer,item.name).toBe(item.id==='blue-jeans'?"Levi's":'Aritzia');
   expect(materialMix(item.material),item.name).toBeDefined();
  }
  expect(items.find(g=>g.id==='blue-jeans')?.material).toBe('99% cotton, 1% elastane');
 });
 it('preserves entered compositions and does not apply reference material to My Profile',()=>{
  const mine=initialProfile('my-profile');
  expect(applyDemoPrices(mine).wardrobe.map(g=>g.material)).toEqual(mine.wardrobe.map(g=>g.material));
  const item={...mine.wardrobe[0],material:'95% linen, 5% elastane'};
  expect(testUserMaterials([item])[0]).toBe(item);
  const added={...item,id:'custom-jeans',name:'Wide-leg jeans',category:'bottom' as const,sample:false,material:''};
  expect(demoPurchasePrices([added],'test-user')[0].materialSource?.retailer).toBe("Levi's");
  expect(demoPurchasePrices([added],'my-profile')[0].material).toBe('');
 });
 it('shows the reference sources and calculates the material mix from their percentages',()=>{
  const items=testUserMaterials(demoWardrobe());
  const html=renderToStaticMarkup(<OutfitImpact items={['ivory-shirt','blue-jeans','white-sneakers'].map(id=>items.find(g=>g.id===id)!)}/>);
  expect(html).toContain('99.5%');
  expect(html).toContain('retailer reference compositions, not verified garment labels');
  expect(html).toContain('Aritzia: Archive Poplin Shirt');
  expect(html).toContain('501 Original Fit');
 });
});
