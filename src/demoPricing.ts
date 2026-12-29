import type { Garment, Profile } from './model';
import { priceReference, testUserPriceReference } from './priceReferences';
import { testUserMaterials } from './materialReferences';

export function demoPurchasePrices(items: Garment[], profileId:Profile['id']='my-profile'): Garment[] {
 return (profileId==='test-user'?testUserMaterials(items):items).map(item=>{
  const override=profileId==='test-user'?testUserPriceReference(item):undefined;
  const reference=override??priceReference(item);
  return reference && (item.price===undefined || (override && item.demoPrice)) ? {...item,price:reference.price,currency:reference.currency,demoPrice:true,...(override?{priceSource:override}:{})} : item;
 });
}

export function applyDemoPrices(profile: Profile): Profile {
 return (profile.demoPricingVersion??0)<4 ? {...profile,wardrobe:demoPurchasePrices(profile.wardrobe,profile.id),demoPricingVersion:4} : profile;
}
