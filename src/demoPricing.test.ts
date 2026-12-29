import { describe, expect, it } from 'vitest';
import { initialProfile, demoWardrobe } from './model';
import { applyDemoPrices, demoPurchasePrices } from './demoPricing';
import { priceReference } from './priceReferences';

describe('demo purchase prices',()=>{
 it('uses sourced amounts as test profile price inputs without inventing wears',()=>{
  const profile=applyDemoPrices({...initialProfile('test-user'),wardrobe:demoWardrobe()});
  expect(profile.demoPricingVersion).toBe(1);
  for(const item of profile.wardrobe){
   const source=priceReference(item);
   expect(item.wears).toBe(0);
   if(source){expect(item.price).toBe(source.price);expect(item.currency).toBe('USD');expect(item.demoPrice).toBe(true);}
   else expect(item.price).toBeUndefined();
  }
 });
 it('never applies source purchase prices to My Profile or overrides entered prices',()=>{
  const mine=initialProfile('my-profile');
  expect(applyDemoPrices(mine)).toBe(mine);
  const items=demoWardrobe();items[0]={...items[0],price:42,currency:'CAD',wears:3};
  expect(demoPurchasePrices(items)[0]).toEqual(items[0]);
    items[0]={...items[0],price:0};
    expect(demoPurchasePrices(items)[0]).toEqual(items[0]);
    const unknown={...items[0],id:'custom-piece',sample:false,price:undefined};
    expect(demoPurchasePrices([unknown])[0]).toEqual(unknown);
   });
 it('migrates only once so clearing a demo price remains respected',()=>{
  const profile=applyDemoPrices({...initialProfile('test-user'),wardrobe:demoWardrobe()});
  profile.wardrobe[0]={...profile.wardrobe[0],price:undefined,demoPrice:false};
  expect(applyDemoPrices(profile)).toBe(profile);
  expect(applyDemoPrices(profile).wardrobe[0].price).toBeUndefined();
 });
});
