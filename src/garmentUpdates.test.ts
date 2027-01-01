import { afterEach, describe, expect, it, vi } from 'vitest';
import { demoWardrobe, initialProfile } from './model';
import { ProfileService } from './services';

const storage = () => {
 const values = new Map<string,string>();
 vi.stubGlobal('localStorage',{getItem:(key:string)=>values.get(key)??null,setItem:(key:string,value:string)=>values.set(key,value)});
};
afterEach(()=>vi.unstubAllGlobals());

describe('owner garment updates',()=>{
 it('keeps main, trim and lining compositions separate from actual prices',()=>{
  const pieces=demoWardrobe(),find=(id:string)=>pieces.find(piece=>piece.id===id)!;
  expect(find('houndstooth-skirt')).toMatchObject({name:'Black and White Houndstooth Mini Skirt',price:70,currency:'USD',color:'black white',silhouette:'A-line mini'});
  expect(find('houndstooth-skirt').demoPrice).toBeUndefined();
  expect(find('heather-grey-pleated-micro-skirt')).toMatchObject({name:'Heather grey high-rise pleated micro skirt',price:88,currency:'USD',material:'67% polyester, 29% viscose, 4% elastane',color:'heather grey'});
  expect(find('nine-west-flats')).toMatchObject({name:'Nude ballet flats',price:90});
  expect(find('nine-west-flats').priceSource).toBeUndefined();
  expect(find('floral-skirt')).toMatchObject({name:'Light Birch twirl midi skirt',material:'100% recycled polyester',color:'light birch ivory',pattern:'solid',texture:'pleated chiffon'});
  expect(find('floral-skirt').notes).toContain('Lining: 96% polyester, 4% elastane, exclusive of elastic. Care: Machine wash. Imported.');
  expect(find('poolside-cardigan')).toMatchObject({price:118,material:'61% viscose, 39% polyester',neckline:'round',sleeveLength:'long'});
  expect(find('poolside-cardigan').notes).toContain('Trim: 46% viscose, 30% polyester, 22% nylon, 2% elastane');
  expect(find('black-trousers')).toMatchObject({price:118.40,material:'47% viscose, 44% polyester, 6% acrylic, 3% elastane',silhouette:'super low-rise slim flared'});
  expect(find('white-cropped-teddy-tee')).toMatchObject({name:'Little Icon Airbrush crewneck T-Shirt',price:30,material:'57% cotton, 38% polyester, 5% elastane'});
  expect(find('black-kindred-top')).toMatchObject({material:'47% viscose, 32% polyester, 19% polyamide, 2% elastane',sleeveLength:'sleeveless',neckline:'boatneck'});
  expect(find('black-kindred-top').notes).toContain('Trim: 39% viscose, 32% polyamide, 26% polyester, 3% elastane');
  expect(find('white-short-sleeve-boatneck')).toMatchObject({price:28,material:'94% cotton, 6% elastane',sleeveLength:'short',neckline:'boatneck'});
  expect(find('brown-beige-plaid-mini-skirt')).toMatchObject({price:88,material:'67% recycled polyester, 29% LENZING ECOVERO viscose, 4% elastane',color:'brown beige',silhouette:'high-rise slim A-line mini'});
  expect(find('brown-beige-plaid-mini-skirt').notes).toContain('lining: 100% polyester');
 });
 it('adds the new garments once and preserves later deletion',()=>{
  storage(); const ids=['black-kindred-top','white-short-sleeve-boatneck','brown-beige-plaid-mini-skirt'];
  const profile={...initialProfile('my-profile'),seedVersion:42}; profile.wardrobe=profile.wardrobe.filter(piece=>!ids.includes(piece.id)); ProfileService.save(profile);
  const updated=ProfileService.load('my-profile'); for(const id of ids) expect(updated.wardrobe.filter(piece=>piece.id===id)).toHaveLength(1);
  updated.wardrobe=updated.wardrobe.filter(piece=>!ids.includes(piece.id)); ProfileService.save(updated);
  expect(ProfileService.load('my-profile').wardrobe.some(piece=>ids.includes(piece.id))).toBe(false); expect(ProfileService.load('test-user').wardrobe).toEqual([]);
 });
 it('migrates the previous twirl skirt without losing personal data or restoring deletions',()=>{
  storage();
  const profile={...initialProfile('my-profile'),seedVersion:43}, skirt=profile.wardrobe.find(piece=>piece.id==='floral-skirt')!;
  Object.assign(skirt,{name:'Black floral twirl midi skirt',color:'black',pattern:'floral',silhouette:'midi pleated',material:'100% polyester',image:'/images/wardrobe/bottoms/floral-midi-skirt/cutout.png',notes:'',price:75,wears:4,favorite:true});
  profile.currentOutfit={id:'look',items:['ivory-shirt',skirt.id,'black-boots'],prompt:'',explanation:'',created:1,favorite:true};
  profile.saved=[profile.currentOutfit]; ProfileService.save(profile);
  const next=ProfileService.load('my-profile'), migrated=next.wardrobe.find(piece=>piece.id===skirt.id)!;
  expect(migrated).toMatchObject({name:'Light Birch twirl midi skirt',color:'light birch ivory',pattern:'solid',material:'100% recycled polyester',image:'/images/wardrobe/bottoms/birch-twirl-skirt/cutout.png',price:75,wears:4,favorite:true});
  expect(next.saved).toEqual(profile.saved);expect(ProfileService.load('my-profile')).toEqual(next);
  Object.assign(skirt,{price:160,currency:'USD',demoPrice:true,priceSource:undefined});ProfileService.save(profile);
  expect(ProfileService.load('my-profile').wardrobe.find(piece=>piece.id===skirt.id)?.price).toBeUndefined();
  Object.assign(skirt,{name:'My skirt',color:'custom',pattern:'custom',material:'silk',image:'data:image/my-skirt',notes:'My notes',price:75,demoPrice:false});ProfileService.save(profile);
  expect(ProfileService.load('my-profile').wardrobe.find(piece=>piece.id===skirt.id)).toMatchObject({name:'My skirt',color:'custom',pattern:'custom',material:'silk',image:'data:image/my-skirt',notes:'My notes'});
  profile.wardrobe=profile.wardrobe.filter(piece=>piece.id!==skirt.id);ProfileService.save(profile);
  expect(ProfileService.load('my-profile').wardrobe.some(piece=>piece.id===skirt.id)).toBe(false);
 });
 it.each(['my-profile','test-user'] as const)('updates skirt and flats defaults in %s without losing references',id=>{
  storage();
  const profile={...initialProfile('my-profile'),id,seedVersion:20};
  const houndstooth=profile.wardrobe.find(piece=>piece.id==='houndstooth-skirt')!,floral=profile.wardrobe.find(piece=>piece.id==='floral-skirt')!,flats=profile.wardrobe.find(piece=>piece.id==='nine-west-flats')!;
  Object.assign(houndstooth,{name:'Black and ivory houndstooth skirt',color:'black ivory',price:undefined,notes:'',wears:4,favorite:true});
  Object.assign(floral,{name:'Black sheer floral midi skirt',texture:'sheer pleated woven',material:'',notes:''});
  flats.name='Nine West nude beige ballet flats';
  profile.currentOutfit={id:'old-look',items:['ivory-shirt',houndstooth.id,flats.id],prompt:'Work',explanation:'Saved look',created:1,favorite:true};
  profile.saved=[profile.currentOutfit];profile.wears=[{id:'worn',items:profile.currentOutfit.items,date:1}];profile.feedback={[houndstooth.id]:2};
  ProfileService.save(profile);
  const updated=ProfileService.load(id);
  expect(updated.wardrobe.find(piece=>piece.id===houndstooth.id)).toMatchObject({name:'Black and White Houndstooth Mini Skirt',color:'black white',price:70,currency:'USD',demoPrice:false,wears:4,favorite:true});
  expect(updated.wardrobe.find(piece=>piece.id===floral.id)).toMatchObject({name:'Light Birch twirl midi skirt',texture:'pleated chiffon',material:'100% recycled polyester'});
  expect(updated.wardrobe.find(piece=>piece.id===flats.id)).toMatchObject({name:'Nude ballet flats',price:90});
  expect(updated.currentOutfit).toEqual(profile.currentOutfit);expect(updated.saved).toEqual(profile.saved);expect(updated.wears).toEqual(profile.wears);expect(updated.feedback).toEqual(profile.feedback);
  expect(ProfileService.load(id)).toEqual(updated);
 });
 it('adds the grey skirt once after the earlier Poolside update and respects later deletion',()=>{
  storage();
  const profile={...initialProfile('my-profile'),seedVersion:21};
  profile.wardrobe=profile.wardrobe.filter(piece=>!['heather-grey-pleated-micro-skirt','poolside-cardigan'].includes(piece.id));
  ProfileService.save(profile);
  const updated=ProfileService.load('my-profile');
  expect(updated.seedVersion).toBe(46);
  expect(updated.wardrobe.filter(piece=>piece.id==='heather-grey-pleated-micro-skirt')).toHaveLength(1);
  expect(updated.wardrobe.some(piece=>piece.id==='poolside-cardigan')).toBe(false);
  updated.wardrobe=updated.wardrobe.filter(piece=>piece.id!=='heather-grey-pleated-micro-skirt');ProfileService.save(updated);
  expect(ProfileService.load('my-profile').wardrobe.some(piece=>piece.id==='heather-grey-pleated-micro-skirt')).toBe(false);
 });
 it('replaces automatic houndstooth prices but preserves customized data and deletions',()=>{
  storage();
  const profile={...initialProfile('my-profile'),seedVersion:20},skirt=profile.wardrobe.find(piece=>piece.id==='houndstooth-skirt')!;
  Object.assign(skirt,{price:95,demoPrice:true});ProfileService.save(profile);
  expect(ProfileService.load('my-profile').wardrobe.find(piece=>piece.id===skirt.id)).toMatchObject({price:70,demoPrice:false,priceSource:undefined});
  for(const id of ['houndstooth-skirt','floral-skirt','nine-west-flats']){
   const piece=profile.wardrobe.find(item=>item.id===id)!;
   Object.assign(piece,{name:`My ${id}`,image:'data:image/custom-photo',color:'custom',texture:'custom',material:'100% cotton',notes:'My care notes',price:0,currency:'CAD',demoPrice:false,wears:7});
   ProfileService.save(profile);expect(ProfileService.load('my-profile').wardrobe.find(item=>item.id===id)).toEqual(piece);
  }
  profile.wardrobe=profile.wardrobe.filter(piece=>piece.id!==skirt.id);ProfileService.save(profile);
  expect(ProfileService.load('my-profile').wardrobe.some(piece=>piece.id===skirt.id)).toBe(false);
 });
});
