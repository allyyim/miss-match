import type { Garment, Profile } from './model';
import { priceReference } from './priceReferences';

export function demoPurchasePrices(items: Garment[]): Garment[] {
 return items.map(item=>{
  const reference=priceReference(item);
  return item.price===undefined && reference ? {...item,price:reference.price,currency:reference.currency,demoPrice:true} : item;
 });
}

export function applyDemoPrices(profile: Profile): Profile {
 return profile.id==='test-user' && !profile.demoPricingVersion ? {...profile,wardrobe:demoPurchasePrices(profile.wardrobe),demoPricingVersion:1} : profile;
}
