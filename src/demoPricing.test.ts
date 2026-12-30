import { describe, expect, it } from 'vitest';
import { initialProfile, demoWardrobe } from './model';
import { applyDemoPrices, demoPurchasePrices } from './demoPricing';
import { priceReference, testUserPriceReference } from './priceReferences';

describe('demo purchase prices',()=>{
 it('uses sourced amounts as test profile price inputs without inventing wears',()=>{
  const profile=applyDemoPrices({...initialProfile('test-user'),wardrobe:demoWardrobe()});
  expect(profile.demoPricingVersion).toBe(5);
  for(const item of profile.wardrobe){
   const source=priceReference(item);
   expect(item.wears).toBe(0);
   if(source){expect(item.price).toBe(source.price);expect(item.currency).toBe('USD');expect(item.demoPrice).toBe(true);}
   else {expect(item.price).toBe(demoWardrobe().find(original=>original.id===item.id)?.price);expect(item.demoPrice).toBeUndefined();}
   if(item.id==='nine-west-flats'){expect(item.price).toBe(90);expect(item.currency).toBe('USD');expect(item.priceSource).toBeUndefined();}
  }
 });
 it('applies purchase inputs to My Profile too, while preserving entered prices',()=>{
  const mine=applyDemoPrices(initialProfile('my-profile'));
  expect(mine.wardrobe.find(g=>g.id==='black-knit')).toMatchObject({price:98,demoPrice:true});
  expect(applyDemoPrices({...mine,demoPricingVersion:1}).demoPricingVersion).toBe(5);
  const items=demoWardrobe();items[0]={...items[0],material:'95% linen, 5% elastane',price:42,currency:'CAD',wears:3};
  expect(demoPurchasePrices(items)[0]).toEqual(items[0]);
    items[0]={...items[0],price:0};
    expect(demoPurchasePrices(items)[0]).toEqual(items[0]);
    const unknown={...items[0],id:'custom-piece',sample:false,price:undefined};
    expect(demoPurchasePrices([unknown])[0]).toEqual(unknown);
   });
 it('applies each requested retailer to non-sample Test User additions only',()=>{
   const base={...demoWardrobe()[0],sample:false,price:undefined,wears:7};
   const cases=[['Bootcut jeans','bottom',"Levi's"],['Knee high boots','shoes','Franco Sarto'],['Ankle booties','shoes','Franco Sarto'],['Chunky loafers','shoes','Franco Sarto'],['Ballet flats','shoes','Steve Madden'],['Espadrilles','shoes','Steve Madden'],['Mary Janes','shoes','Steve Madden'],['Running sneakers','shoes','Adidas']] as const;
   for(const [name,category,retailer] of cases){
    const item={...base,id:name,name,category,silhouette:''};
    const test=demoPurchasePrices([item],'test-user')[0];
    expect(priceReference(test)?.retailer,name).toBe(retailer);
    expect(test.price).toBeGreaterThan(0);expect(test.wears).toBe(7);
    expect(demoPurchasePrices([item],'my-profile')[0]).toBe(item);
   }
   expect(testUserPriceReference({...base,name:'Denim A-line skirt',category:'bottom'})).toBeUndefined();
   expect(testUserPriceReference({...base,name:'Boot print tee',category:'top'})).toBeUndefined();
  });
  it('updates old automatic Test User prices but never changes manual prices or My Profile sources',()=>{
   const old=demoPurchasePrices(demoWardrobe());
   const mine=applyDemoPrices({...initialProfile('my-profile'),wardrobe:old,demoPricingVersion:2});
   const test=applyDemoPrices({...initialProfile('test-user'),wardrobe:old,demoPricingVersion:2});
   expect(mine.wardrobe.find(g=>g.id==='blue-jeans')?.price).toBe(110);
   expect(test.wardrobe.find(g=>g.id==='blue-jeans')).toMatchObject({price:98,priceSource:{retailer:"Levi's"}});
   expect(test.wardrobe.find(g=>g.id==='black-boots')).toMatchObject({price:200,priceSource:{retailer:'Franco Sarto'}});
   expect(test.wardrobe.find(g=>g.id==='white-tennis-sneakers')).toMatchObject({price:75});
   expect(test.wardrobe.find(g=>g.id==='brown-boots')).toMatchObject({price:100});
   const stale={...initialProfile('test-user'),demoPricingVersion:5,wardrobe:demoWardrobe().map(g=>g.id==='brown-boots'?{...g,price:200,demoPrice:true}:g)};
   expect(applyDemoPrices(stale).wardrobe.find(g=>g.id==='brown-boots')?.price).toBe(100);
   const manual={...old.find(g=>g.id==='blue-jeans')!,price:0,demoPrice:false};
   expect(demoPurchasePrices([manual],'test-user')[0]).toMatchObject({price:0,demoPrice:false});
   const entered={...manual,price:43,currency:'CAD',wears:5};
   expect(demoPurchasePrices([entered],'test-user')[0]).toMatchObject({price:43,currency:'CAD',wears:5,demoPrice:false});
   expect(applyDemoPrices(test)).toBe(test);
  });
  it('migrates only once so clearing a demo price remains respected',()=>{
  const profile=applyDemoPrices({...initialProfile('test-user'),wardrobe:demoWardrobe()});
  profile.wardrobe[0]={...profile.wardrobe[0],price:undefined,demoPrice:false};
  expect(applyDemoPrices(profile)).toBe(profile);
  expect(applyDemoPrices(profile).wardrobe[0].price).toBeUndefined();
 });
});
