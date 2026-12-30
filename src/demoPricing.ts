import type { Garment, Profile } from './model';
import { priceReference, testUserPriceReference } from './priceReferences';
import { referenceMaterials } from './materialReferences';

export function demoPurchasePrices(items: Garment[], profileId:Profile['id']='my-profile'): Garment[] {
 return referenceMaterials(items,profileId==='test-user').map(item=>{
  const override=profileId==='test-user'?testUserPriceReference(item):undefined;
  const reference=override??priceReference(item);
  return reference && (item.price===undefined || (override && item.demoPrice)) ? {...item,price:reference.price,currency:reference.currency,demoPrice:true,...(override?{priceSource:override}:{})} : item;
 });
}

// Replace superseded sample amounts for owner-corrected shoes unless the price was edited.
const superseded:Record<string,number[]>={'brown-boots':[229.95,200],'white-tennis-sneakers':[69.99,70]};
const correctShoePrice=(item:Garment):Garment=>item.demoPrice && item.price!==undefined && superseded[item.id]?.includes(item.price) ? {...item,price:priceReference({...item,priceSource:undefined})?.price??item.price,priceSource:undefined} : item;

export function applyDemoPrices(profile: Profile): Profile {
 const current=profile.wardrobe.some(item=>correctShoePrice(item)!==item) ? {...profile,wardrobe:profile.wardrobe.map(correctShoePrice)} : profile;
 return (current.demoPricingVersion??0)<5 ? {...current,wardrobe:demoPurchasePrices(current.wardrobe,current.id),demoPricingVersion:5} : current;
}
