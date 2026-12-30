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

// The brown boots are Franco Sarto; refresh the earlier sample amount unless it was edited.
const correctBrownBoots=(item:Garment):Garment=>item.id==='brown-boots' && item.demoPrice && item.price===229.95 ? {...item,price:priceReference({...item,priceSource:undefined})?.price??item.price} : item;

export function applyDemoPrices(profile: Profile): Profile {
 const current=profile.wardrobe.some(item=>correctBrownBoots(item)!==item) ? {...profile,wardrobe:profile.wardrobe.map(correctBrownBoots)} : profile;
 return (current.demoPricingVersion??0)<5 ? {...current,wardrobe:demoPurchasePrices(current.wardrobe,current.id),demoPricingVersion:5} : current;
}
