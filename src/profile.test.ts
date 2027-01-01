import { afterEach, describe, expect, it, vi } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { demoWardrobe, initialProfile } from './model';
import { ProfileService } from './services';
import { garmentArtwork } from './garmentArtwork';

afterEach(() => vi.unstubAllGlobals());
describe('profile persistence and sample assets', () => {
 it('removes only the retired demo and city from local storage',()=>{
  const owner=JSON.stringify({...initialProfile('my-profile'),seedVersion:47}),test=JSON.stringify(initialProfile('test-user'));
  const stored=new Map([['closet-muse:v1:my-profile',owner],['closet-muse:v1:test-user',test],['closet-muse:v1:alice','old demo'],['outfit-muse-weather-city:alice','old city'],['outfit-muse-weather-city:test-user','test city']]);
  vi.stubGlobal('localStorage',{getItem:(key:string)=>stored.get(key)??null,setItem:(key:string,value:string)=>stored.set(key,value),removeItem:(key:string)=>stored.delete(key)});
  ProfileService.load('my-profile');
  expect(stored.has('closet-muse:v1:alice')).toBe(false);expect(stored.has('outfit-muse-weather-city:alice')).toBe(false);
  expect(stored.get('closet-muse:v1:my-profile')).toBe(owner);expect(stored.get('closet-muse:v1:test-user')).toBe(test);expect(stored.get('outfit-muse-weather-city:test-user')).toBe('test city');
  expect(()=>initialProfile('alice')).toThrow('removed');expect(()=>ProfileService.load('alice')).toThrow('removed');expect(()=>ProfileService.save({...initialProfile('test-user'),id:'alice'})).toThrow('removed');
 });
 it('surfaces a failure to remove retired local data',()=>{
  vi.stubGlobal('localStorage',{getItem:(key:string)=>key==='closet-muse:v1:alice'?'old demo':null,removeItem:()=>{throw new Error('Storage unavailable');}});
  expect(()=>ProfileService.load('my-profile')).toThrow('Storage unavailable');
 });
 it.each(['my-profile','test-user'] as const)('replaces the yellow T-shirt with the cashmere tee in %s without losing personal edits',id=>{
  const stored=new Map<string,string>();vi.stubGlobal('localStorage',{getItem:(key:string)=>stored.get(key)??null,setItem:(key:string,value:string)=>stored.set(key,value)});
  const profile={...initialProfile('my-profile'),id,seedVersion:18},top=profile.wardrobe.find(g=>g.id==='yellow-knit')!;
  Object.assign(top,{name:'Butter-yellow boatneck knit T-shirt',image:'/images/wardrobe/photos/yellow tshirt.jpg',color:'butter yellow',silhouette:'fitted',neckline:'boatneck',notes:'Short sleeves.',price:35,wears:2});ProfileService.save(profile);
  const next=ProfileService.load(id),updated=next.wardrobe.find(g=>g.id===top.id)!;expect(updated).toMatchObject({name:'Yellow Short Sleeve Cashmere T-Shirt',image:'/images/wardrobe/tops/yellow-cashmere-tee/cutout.png',color:'butter yellow',silhouette:'relaxed',neckline:'round',sleeveLength:'short',price:35,wears:2});expect(garmentArtwork(updated)).toBe('/images/wardrobe/tops/yellow-cashmere-tee/illustration.svg');expect(updated.notes).toContain('visible shoulder seams');
  Object.assign(top,{price:98,demoPrice:true,material:'100% wool',materialSource:{retailer:'Aritzia',product:'Prior sweater reference',url:'https://www.aritzia.com/',composition:'100% wool',checked:'2026-12-29'}});ProfileService.save(profile);
  const owner=ProfileService.load(id).wardrobe.find(g=>g.id===top.id)!;expect(owner).toMatchObject({price:78.40,currency:'USD',demoPrice:false,material:'100% cashmere'});expect(owner.materialSource).toBeUndefined();expect(owner.priceSource).toBeUndefined();
  Object.assign(top,{name:'My yellow top',image:'data:image/my-cardigan',color:'lemon',silhouette:'loose',neckline:'square',notes:'My care notes',price:35,demoPrice:false,material:'100% cotton',materialSource:undefined});ProfileService.save(profile);expect(ProfileService.load(id).wardrobe.find(g=>g.id===top.id)).toEqual(top);
 });
 it.each(['my-profile','test-user'] as const)('migrates the real white sneaker photo in %s without replacing personal data',id=>{
  const stored=new Map<string,string>();vi.stubGlobal('localStorage',{getItem:(key:string)=>stored.get(key)??null,setItem:(key:string,value:string)=>stored.set(key,value)});
  const profile={...initialProfile('my-profile'),id,seedVersion:18},shoe=profile.wardrobe.find(g=>g.id==='white-tennis-sneakers')!;
  Object.assign(shoe,{image:'/images/wardrobe/shoes/white-sneakers/illustration.svg',notes:'Veja-style reference.',price:70,wears:3});ProfileService.save(profile);
  const next=ProfileService.load(id),updated=next.wardrobe.find(g=>g.id===shoe.id)!;expect(updated).toMatchObject({image:'/images/wardrobe/shoes/white-sneakers/cutout.png',price:70,wears:3});expect(updated.notes).toContain("Dr. Scholl's Time Off");expect(garmentArtwork(updated)).toBe('/images/wardrobe/shoes/white-sneakers/illustration.svg');
  Object.assign(shoe,{image:'data:image/my-sneakers',notes:'My care notes'});ProfileService.save(profile);expect(ProfileService.load(id).wardrobe.find(g=>g.id===shoe.id)).toEqual(shoe);
 });
 it.each(['my-profile','test-user'] as const)('retires chunky loafers and standardizes knee-high boots in %s',id=>{
  const stored=new Map<string,string>();vi.stubGlobal('localStorage',{getItem:(key:string)=>stored.get(key)??null,setItem:(key:string,value:string)=>stored.set(key,value)});
  const profile={...initialProfile('my-profile'),id,seedVersion:18},black=profile.wardrobe.find(g=>g.id==='black-boots')!,merlot=profile.wardrobe.find(g=>g.id==='merlot-knee-high-block-heel-boots')!;
  Object.assign(black,{id:'heeled-below-knee-boots',name:'Black heeled below-knee boots',silhouette:'below-knee heeled',price:130,wears:3});merlot.name='Merlot knee-high block-heel boots';
  profile.wardrobe.push({...profile.wardrobe.find(g=>g.id==='black-loafers')!,id:'black-chunky-block-heel-loafers'});profile.currentOutfit={id:'retired-look',items:['ivory-shirt','blue-jeans','black-chunky-block-heel-loafers'],prompt:'Work',explanation:'Old look',favorite:true,created:1};profile.saved=[profile.currentOutfit];profile.wears=[{id:'old-wear',items:profile.currentOutfit.items,date:1}];ProfileService.save(profile);
  const next=ProfileService.load(id);expect(next.wardrobe.some(g=>g.id==='black-chunky-block-heel-loafers')).toBe(false);expect(next.currentOutfit).toBeUndefined();expect(next.saved).toEqual(profile.saved);expect(next.wears).toEqual(profile.wears);expect(next.wardrobe.find(g=>g.id==='black-boots')).toMatchObject({name:'Black below-knee boots',silhouette:'below-knee heeled',price:130,wears:3});expect(next.wardrobe.find(g=>g.id===merlot.id)?.name).toBe('Merlot knee-high boots');expect(next.wardrobe.some(g=>g.id==='black-loafers')).toBe(true);expect(existsSync('public/images/wardrobe/illustrations/black-chunky-block-heel-loafers.svg')).toBe(false);
  Object.assign(black,{name:'My boots',silhouette:'ankle',image:'data:image/my-boots',notes:'My care notes'});ProfileService.save(profile);expect(ProfileService.load(id).wardrobe.find(g=>g.id==='black-boots')).toEqual({...black,id:'black-boots'});
 });
 it.each(['my-profile','test-user'] as const)('renames the blush bodysuit in %s without losing personal data or saved references',id=>{
  const stored=new Map<string,string>();vi.stubGlobal('localStorage',{getItem:(key:string)=>stored.get(key)??null,setItem:(key:string,value:string)=>stored.set(key,value)});
  const profile={...initialProfile('my-profile'),id,seedVersion:18},top=profile.wardrobe.find(g=>g.id==='blush-blouse')!;
  Object.assign(top,{name:'Blush smocked sheer puff-sleeve blouse',texture:'chiffon, sheer, smocked',silhouette:'cropped smocked',neckline:'square',notes:'',price:42,wears:4,favorite:true});
  profile.saved=[{id:'blush-look',items:[top.id,'blue-jeans','black-loafers'],prompt:'My look',explanation:'Saved',created:1,favorite:true}];profile.wears=[{id:'blush-wear',items:profile.saved[0].items,date:1}];ProfileService.save(profile);
  const next=ProfileService.load(id);expect(next.wardrobe.find(g=>g.id===top.id)).toMatchObject({name:'Blush bodysuit',texture:'sheer chiffon-like woven',silhouette:'blouson bodysuit',neckline:'round',price:42,wears:4,favorite:true,image:'/images/wardrobe/tops/blush-bodysuit/cutout.png'});expect(next.saved).toEqual(profile.saved);expect(next.wears).toEqual(profile.wears);expect(ProfileService.load(id)).toEqual(next);
  Object.assign(top,{name:'My pink top',image:'data:image/my-top',texture:'custom fabric',silhouette:'midi fitted',neckline:'collared',notes:'My care notes'});ProfileService.save(profile);expect(ProfileService.load(id).wardrobe.find(g=>g.id===top.id)).toEqual(top);
 });
 it('adds the Nine West flats once with the owner price and preserves edits and deletion',()=>{
  const stored=new Map<string,string>();vi.stubGlobal('localStorage',{getItem:(key:string)=>stored.get(key)??null,setItem:(key:string,value:string)=>stored.set(key,value)});
  const profile=initialProfile('my-profile');profile.seedVersion=18;profile.wardrobe=profile.wardrobe.filter(g=>g.id!=='nine-west-flats');ProfileService.save(profile);
  const next=ProfileService.load('my-profile'),flats=next.wardrobe.find(g=>g.id==='nine-west-flats')!;
  expect(next.seedVersion).toBe(47);expect(flats).toMatchObject({name:'Nude ballet flats',category:'shoes',price:90,currency:'USD',wears:0,material:'',image:'/images/wardrobe/shoes/nude-ballet-flats/cutout.png'});expect(flats.demoPrice).toBeUndefined();expect(garmentArtwork(flats)).toBe('/images/wardrobe/shoes/nude-ballet-flats/illustration.svg');expect(ProfileService.load('my-profile').wardrobe.filter(g=>g.id===flats.id)).toHaveLength(1);
  Object.assign(flats,{price:75,wears:3,name:'My flats',image:'data:image/my-flats'});ProfileService.save(next);expect(ProfileService.load('my-profile').wardrobe.find(g=>g.id===flats.id)).toEqual(flats);expect(garmentArtwork(flats)).toBe(flats.image);
  ProfileService.save({...next,wardrobe:next.wardrobe.filter(g=>g.id!==flats.id)});expect(ProfileService.load('my-profile').wardrobe.some(g=>g.id===flats.id)).toBe(false);expect(ProfileService.load('test-user').wardrobe).toEqual([]);
 });
 it('adds the black boatneck once to an existing My Profile and preserves a later deletion',()=>{
  const stored=new Map<string,string>();vi.stubGlobal('localStorage',{getItem:(key:string)=>stored.get(key)??null,setItem:(key:string,value:string)=>stored.set(key,value)});
  const profile=initialProfile('my-profile');profile.seedVersion=17;profile.wardrobe=profile.wardrobe.filter(g=>g.id!=='brown-boatneck');ProfileService.save(profile);
  const next=ProfileService.load('my-profile'),top=next.wardrobe.find(g=>g.id==='brown-boatneck')!;
  expect(top).toMatchObject({name:'Black ribbed boatneck long-sleeve top',material:'94% cotton, 6% elastane',wears:0,neckline:'boatneck',sleeveLength:'long',image:'/images/wardrobe/tops/black-boatneck-top/cutout.png'});expect(top.productUrl).toContain('/114404.html');expect(top.price).toBe(38);expect(garmentArtwork(top)).toBe('/images/wardrobe/tops/black-boatneck-top/illustration.svg');expect(ProfileService.load('my-profile').wardrobe.filter(g=>g.id===top.id)).toHaveLength(1);
  ProfileService.save({...next,wardrobe:next.wardrobe.filter(g=>g.id!==top.id)});expect(ProfileService.load('my-profile').wardrobe.some(g=>g.id===top.id)).toBe(false);expect(ProfileService.load('test-user').wardrobe).toEqual([]);
 });
 it.each(['my-profile','test-user'] as const)('persists the denim photo in %s without losing references or overwriting personal edits',id=>{
  const stored=new Map<string,string>();vi.stubGlobal('localStorage',{getItem:(key:string)=>stored.get(key)??null,setItem:(key:string,value:string)=>stored.set(key,value)});
  const profile={...initialProfile('my-profile'),id,seedVersion:16};const skirt=profile.wardrobe.find(g=>g.id==='medium-denim-a-line-mini-skirt')!;
  Object.assign(skirt,{image:'/images/wardrobe/bottoms/denim-mini-skirt/illustration.svg',name:'My denim skirt',price:38,wears:3,favorite:true,notes:'My care notes'});
  profile.currentOutfit={id:'skirt-look',items:['ivory-shirt',skirt.id,'brown-boots'],prompt:'Denim skirt',explanation:'Saved look',created:1,favorite:true};profile.saved=[profile.currentOutfit];profile.wears=[{id:'skirt-wear',items:profile.currentOutfit.items,date:1}];profile.feedback={[skirt.id]:2};ProfileService.save(profile);
  const migrated=ProfileService.load(id),updated=migrated.wardrobe.find(g=>g.id===skirt.id)!;
  expect(migrated.seedVersion).toBe(47);expect(updated).toEqual({...skirt,image:'/images/wardrobe/bottoms/denim-mini-skirt/cutout.png'});expect(garmentArtwork(updated)).toBe('/images/wardrobe/bottoms/denim-mini-skirt/illustration.svg');expect(migrated.saved).toEqual(profile.saved);expect(migrated.currentOutfit).toEqual(profile.currentOutfit);expect(migrated.wears).toEqual(profile.wears);expect(migrated.feedback).toEqual(profile.feedback);expect(ProfileService.load(id)).toEqual(migrated);
  skirt.image='data:image/my-denim-skirt';ProfileService.save(profile);expect(ProfileService.load(id).wardrobe.find(g=>g.id===skirt.id)?.image).toBe(skirt.image);
  profile.wardrobe=profile.wardrobe.filter(g=>g.id!==skirt.id);ProfileService.save(profile);expect(ProfileService.load(id).wardrobe.some(g=>g.id===skirt.id)).toBe(false);
 });
 it('removes legacy duplicate saved combinations and prevents them returning on save',()=>{
  const stored=new Map<string,string>();vi.stubGlobal('localStorage',{getItem:(key:string)=>stored.get(key)??null,setItem:(key:string,value:string)=>stored.set(key,value)});
  const profile=initialProfile('my-profile');
  const first={id:'newest',items:['ivory-shirt','blue-jeans','brown-boots'] as [string,string,string],prompt:'Work',explanation:'Latest saved description',favorite:false,liked:true,created:3};
  profile.saved=[first,{...first,id:'older',items:['brown-boots','ivory-shirt','blue-jeans'],prompt:'Dinner',favorite:true,created:1},{...first,id:'different',items:['ivory-shirt','floral-skirt','brown-boots']}];
  stored.set('closet-muse:v1:my-profile',JSON.stringify(profile));
  const loaded=ProfileService.load('my-profile');expect(loaded.saved).toHaveLength(2);expect(loaded.saved[0]).toEqual({...first,favorite:true});expect(loaded.saved[1].id).toBe('different');expect(JSON.parse(stored.get('closet-muse:v1:my-profile')!).saved).toHaveLength(2);expect(ProfileService.load('test-user').saved).toEqual([]);
  ProfileService.save(profile);expect(ProfileService.load('my-profile').saved).toHaveLength(2);
 });
 it('migrates the blouse and black trousers to their supplied photos and preserves personal garment data',()=>{
  const stored=new Map<string,string>();vi.stubGlobal('localStorage',{getItem:(key:string)=>stored.get(key)??null,setItem:(key:string,value:string)=>stored.set(key,value)});
  const profile=initialProfile('my-profile');profile.seedVersion=15;
  const shirt=profile.wardrobe.find(g=>g.id==='ivory-shirt')!,trousers=profile.wardrobe.find(g=>g.id==='black-trousers')!;
  Object.assign(shirt,{name:'Ivory poplin button-down',image:'/images/wardrobe/illustrations/ivory-shirt.svg',color:'ivory',silhouette:'relaxed',notes:'',price:39,wears:7,favorite:true});trousers.image='/images/wardrobe/bottoms/black-flared-trousers/illustration.svg';
  ProfileService.save(profile);const migrated=ProfileService.load('my-profile');
  expect(migrated.wardrobe.find(g=>g.id===shirt.id)).toMatchObject({name:'White drapey twill button-up blouse',image:'/images/wardrobe/tops/white-drapey-blouse/cutout.png',color:'white',silhouette:'relaxed tucked',price:39,wears:7,favorite:true});expect(migrated.wardrobe.find(g=>g.id===shirt.id)?.notes).toContain('TENCEL');expect(migrated.wardrobe.find(g=>g.id===trousers.id)?.image).toBe('/images/wardrobe/bottoms/black-flared-trousers/cutout.png');expect(garmentArtwork(migrated.wardrobe.find(g=>g.id===shirt.id)!)).toBe('/images/wardrobe/tops/white-drapey-blouse/illustration.svg');
  Object.assign(shirt,{name:'My shirt',image:'data:image/my-shirt',color:'pink',silhouette:'boxy',notes:'Personal notes'});trousers.image='data:image/my-trousers';ProfileService.save(profile);
  const personal=ProfileService.load('my-profile');expect(personal.wardrobe.find(g=>g.id===shirt.id)).toMatchObject({name:'My shirt',image:'data:image/my-shirt',color:'pink',silhouette:'boxy',notes:'Personal notes',price:39,wears:7});expect(personal.wardrobe.find(g=>g.id===trousers.id)?.image).toBe('data:image/my-trousers');
 });
 it('adds the two new pieces once without changing Test User', () => {
  const stored = new Map<string,string>();
  vi.stubGlobal('localStorage', { getItem: (key:string) => stored.get(key) ?? null, setItem: (key:string,value:string) => stored.set(key,value) });
  const original = initialProfile('my-profile');
  original.wardrobe = original.wardrobe.filter(g => !['gray-argyle-collared-sweater','pale-pink-cropped-poplin-blouse'].includes(g.id));
  original.preferences.colors = 'personal edit'; original.seedVersion = undefined;
  const test = initialProfile('test-user'); test.preferences.styles = 'grunge';
  ProfileService.save(original); ProfileService.save(test);
  const migrated = ProfileService.load('my-profile');
  expect(migrated.wardrobe).toHaveLength(demoWardrobe().length);
  expect(migrated.preferences.colors).toBe('personal edit');
  expect(ProfileService.load('my-profile').wardrobe).toHaveLength(demoWardrobe().length);
  expect(ProfileService.load('test-user').wardrobe).toHaveLength(0);
  expect(ProfileService.load('test-user').preferences.styles).toBe('grunge');
  migrated.wardrobe = migrated.wardrobe.filter(g => g.id !== 'gray-argyle-collared-sweater');
  ProfileService.save(migrated);
  expect(ProfileService.load('my-profile').wardrobe).toHaveLength(demoWardrobe().length-1);
 });
 it('replaces the black knit defaults with the ruffle blouse and preserves personal data',()=>{
   const stored=new Map<string,string>();
   vi.stubGlobal('localStorage',{getItem:(key:string)=>stored.get(key)??null,setItem:(key:string,value:string)=>stored.set(key,value)});
   const profile=initialProfile('my-profile');profile.seedVersion=9;
   const black=profile.wardrobe.find(g=>g.id==='black-knit')!;
   Object.assign(black,{name:'Black cropped wrap knit with balloon sleeves',image:'/images/wardrobe/illustrations/black-knit.svg',texture:'fine knit',silhouette:'cropped wrap',warmth:'medium',notes:'',price:55,wears:4,favorite:true});
   ProfileService.save(profile);
   const migrated=ProfileService.load('my-profile');
   expect(migrated.wardrobe.find(g=>g.id===black.id)).toMatchObject({name:'Black sheer ruffle V-neck blouse',image:'/images/wardrobe/tops/black-sheer-blouse/cutout.png',texture:'chiffon, sheer',silhouette:'fitted',warmth:'light',price:55,wears:4,favorite:true});
   Object.assign(black,{name:'My black top',image:'data:image/custom',texture:'custom weave',silhouette:'relaxed',warmth:'warm',notes:'My notes'});
   ProfileService.save(profile);
   expect(ProfileService.load('my-profile').wardrobe.find(g=>g.id===black.id)).toEqual(black);
  });
  it('persists and clears the latest preview independently from Saved and other profiles',()=>{
   const stored=new Map<string,string>();
   vi.stubGlobal('localStorage',{getItem:(key:string)=>stored.get(key)??null,setItem:(key:string,value:string)=>stored.set(key,value)});
   const mine=initialProfile('my-profile');
   mine.currentOutfit={id:'preview',items:['ivory-shirt','blue-jeans','white-tennis-sneakers'],prompt:'Work',explanation:'Current look',favorite:false,liked:true,created:1};
   ProfileService.save(mine);
   expect(ProfileService.load('my-profile').currentOutfit).toEqual(mine.currentOutfit);
   expect(ProfileService.load('my-profile').saved).toEqual([]);
   expect(ProfileService.load('test-user').currentOutfit).toBeUndefined();
   mine.currentOutfit=undefined;ProfileService.save(mine);
   expect(ProfileService.load('my-profile').currentOutfit).toBeUndefined();
  });
  it('migrates old pink blouse defaults but preserves explicit construction edits',()=>{
   const stored=new Map<string,string>();
   vi.stubGlobal('localStorage',{getItem:(key:string)=>stored.get(key)??null,setItem:(key:string,value:string)=>stored.set(key,value)});
   const mine=initialProfile('my-profile');mine.seedVersion=12;
   const pink=mine.wardrobe.find(g=>g.id==='pale-pink-cropped-poplin-blouse')!;
   Object.assign(pink,{sleeveLength:undefined,neckline:undefined,notes:'Tie bow at the neckline.',price:34,wears:2});
   const green=mine.wardrobe.find(g=>g.id==='chocolate-knit')!;green.sleeveLength='sleeveless';green.neckline='square';
   ProfileService.save(mine);
   const migrated=ProfileService.load('my-profile');
   expect(migrated.wardrobe.find(g=>g.id===pink.id)).toMatchObject({sleeveLength:'short',neckline:'round',notes:'Short sleeves. Wrap tie bow at the right waist near the hip.',price:34,wears:2});
   expect(migrated.wardrobe.find(g=>g.id===green.id)).toMatchObject({sleeveLength:'sleeveless',neckline:'square'});
  });
  it('updates seed-14 waist bows and mini lengths without losing custom garment edits',()=>{
   const stored=new Map<string,string>();vi.stubGlobal('localStorage',{getItem:(key:string)=>stored.get(key)??null,setItem:(key:string,value:string)=>stored.set(key,value)});
   const mine=initialProfile('my-profile');mine.seedVersion=14;
   const blouse=mine.wardrobe.find(g=>g.id==='pale-pink-cropped-poplin-blouse')!,skirt=mine.wardrobe.find(g=>g.id==='houndstooth-skirt')!;
   blouse.notes='Short sleeves. Tie bow at the neckline.';skirt.silhouette='A-line';ProfileService.save(mine);
   const next=ProfileService.load('my-profile');expect(next.seedVersion).toBe(47);expect(next.wardrobe.find(g=>g.id===blouse.id)?.notes).toContain('right waist near the hip');expect(next.wardrobe.find(g=>g.id===skirt.id)?.silhouette).toBe('A-line mini');
   blouse.notes='My own neckline note';skirt.silhouette='midi fitted';ProfileService.save(mine);
   const custom=ProfileService.load('my-profile');expect(custom.wardrobe.find(g=>g.id===blouse.id)?.notes).toBe(blouse.notes);expect(custom.wardrobe.find(g=>g.id===skirt.id)?.silhouette).toBe(skirt.silhouette);
  });
  it('retires duplicate white sneakers and remaps all persisted references only once',()=>{
   const stored=new Map<string,string>();vi.stubGlobal('localStorage',{getItem:(key:string)=>stored.get(key)??null,setItem:(key:string,value:string)=>stored.set(key,value)});
   const p=initialProfile('my-profile');p.seedVersion=13;
   const tennis=p.wardrobe.find(g=>g.id==='white-tennis-sneakers')!;tennis.wears=2;
   p.wardrobe.push({...tennis,id:'white-sneakers',wears:3,favorite:true});
   const look={id:'old',items:['ivory-shirt','blue-jeans','white-sneakers'] as [string,string,string],prompt:'Old look',explanation:'Stored',favorite:true,created:1};
   p.saved=[look];p.currentOutfit=look;p.wears=[{id:'wear',items:look.items,date:1}];p.history=[look.items.join('|')];p.feedback={'white-sneakers':2,'white-tennis-sneakers':1};p.outfitFeedback={[look.items.join('|')]:-2};ProfileService.save(p);
   const next=ProfileService.load('my-profile'),signature='ivory-shirt|blue-jeans|white-tennis-sneakers';
   expect(next.wardrobe).toHaveLength(demoWardrobe().length);expect(next.wardrobe.find(g=>g.id===tennis.id)).toMatchObject({wears:5,favorite:true});expect(next.wardrobe.some(g=>g.id==='white-sneakers')).toBe(false);
   expect(next.saved[0].items.join('|')).toBe(signature);expect(next.currentOutfit?.items.join('|')).toBe(signature);expect(next.wears[0].items.join('|')).toBe(signature);expect(next.history).toEqual([signature]);expect(next.feedback).toEqual({'white-tennis-sneakers':3});expect(next.outfitFeedback).toEqual({[signature]:-2});expect(ProfileService.load('my-profile')).toEqual(next);
   p.wardrobe=p.wardrobe.filter(g=>g.id!==tennis.id);ProfileService.save(p);expect(ProfileService.load('my-profile').wardrobe.find(g=>g.id===tennis.id)).toMatchObject({wears:3,favorite:true});
  });
  it('migrates the heeled black boots to the uploaded photo without touching custom photos or outfit references',()=>{
   const stored=new Map<string,string>();vi.stubGlobal('localStorage',{getItem:(key:string)=>stored.get(key)??null,setItem:(key:string,value:string)=>stored.set(key,value)});
   const profile=initialProfile('my-profile');profile.seedVersion=15;
   const boots=profile.wardrobe.find(g=>g.id==='black-boots')!;boots.id='heeled-below-knee-boots';boots.image='/images/wardrobe/shoes/black-knee-boots/illustration.svg';boots.price=130;boots.wears=4;
   profile.saved=[{id:'saved-boots',items:['ivory-shirt','blue-jeans',boots.id],prompt:'Work',explanation:'Saved',favorite:true,created:1}];ProfileService.save(profile);
   const migrated=ProfileService.load('my-profile');expect(migrated.wardrobe.find(g=>g.id==='black-boots')).toMatchObject({image:'/images/wardrobe/shoes/black-knee-boots/cutout.png',price:130,wears:4});expect(migrated.saved[0].items).toEqual(['ivory-shirt','blue-jeans','black-boots']);
   boots.image='data:image/my-upload';ProfileService.save(profile);expect(ProfileService.load('my-profile').wardrobe.find(g=>g.id==='black-boots')?.image).toBe('data:image/my-upload');
  });
  it('has a unique local photo for every sample and only one black knee-high boot', () => {
  const wardrobe = initialProfile('my-profile').wardrobe;
  expect(new Set(wardrobe.map(g => g.image)).size).toBe(wardrobe.length);
  expect(wardrobe.filter(g=>g.name==='Black below-knee boots')).toHaveLength(1);
  expect(wardrobe.find(g=>g.id==='black-boots')!.image).toBe('/images/wardrobe/shoes/black-knee-boots/cutout.png');
  const blouse = wardrobe.find(g => g.id === 'pale-pink-cropped-poplin-blouse')!;
  expect(blouse.image).toBe('/images/wardrobe/tops/pink-poplin-blouse/cutout.png');
  expect(blouse.notes).toBe('Short sleeves. Wrap tie bow at the right waist near the hip.');
  for (const garment of wardrobe) {
     expect(existsSync(`public${garment.image}`), garment.name).toBe(true);
     expect(garmentArtwork(garment)).toMatch(/\.svg$/);
     expect(existsSync(`public${garmentArtwork(garment)}`),garment.name).toBe(true);
    }
    expect(garmentArtwork({...blouse,image:'data:image/custom'})).toBe('data:image/custom');
 });
 it('precaches all sample and retained legacy images', () => {
  const source = readFileSync('public/sw.js', 'utf8');
  const list = source.match(/const artwork = \[([^\]]+)\]/)?.[1];
  expect(list).toBeDefined();
  const files = [...list!.matchAll(/'([^']+)'/g)].map(match => match[1]);
  for (const file of files) expect(existsSync(`public/images/wardrobe/${file}`), file).toBe(true);
  expect(files).toContain('bottoms/blue-jeans/illustration.svg');
  expect(files).toContain('shoes/brown-mary-janes/illustration.svg');
 });
 it('installs a fresh shell and photographs before activating the new worker', async () => {
  const handlers: Record<string, (event: {waitUntil: (promise: Promise<unknown>) => void}) => void> = {};
  const put = vi.fn(async (_key: string, _response: unknown) => {}); const addAll = vi.fn(async (_urls: string[]) => {});
  const skipWaiting = vi.fn(async () => {}); const claim = vi.fn(async () => {}); const remove = vi.fn(async (_key: string) => true);
  const response = {ok:true, text:async () => '<script src="/assets/new.js"></script>', clone() { return this; }};
  const fetch = vi.fn(async () => response);
  runInNewContext(readFileSync('public/sw.js', 'utf8'), {
   self:{addEventListener:(type:string, callback:typeof handlers[string]) => {handlers[type] = callback;}, skipWaiting, clients:{claim}},
   caches:{open:async () => ({put, addAll}), keys:async () => ['closet-muse-v11','closet-muse-v12','closet-muse-v13','other-app'], delete:remove}, fetch
  });
  let pending: Promise<unknown> = Promise.resolve();
  handlers.install({waitUntil:promise => {pending = promise;}}); await pending;
  expect(fetch).toHaveBeenCalledWith('/index.html', {cache:'reload'});
  expect(put.mock.calls.map(args => args[0])).toEqual(['/','/index.html']);
  expect(addAll.mock.calls[0][0]).toEqual(expect.arrayContaining(['/assets/new.js','/images/about/founder-cutout.png','/images/wardrobe/bottoms/tan-wide-leg-trousers/cutout.png','/images/wardrobe/shoes/merlot-knee-boots/cutout.png','/images/wardrobe/tops/yellow-cashmere-tee/cutout.png','/images/wardrobe/tops/pink-poplin-blouse/cutout.png']));
  for (const garment of initialProfile('my-profile').wardrobe) {
   expect(addAll.mock.calls[0][0]).toContain(garment.image);
   expect(addAll.mock.calls[0][0]).toContain(garmentArtwork(garment));
  }
  expect(skipWaiting).toHaveBeenCalledOnce();
  handlers.activate({waitUntil:promise => {pending = promise;}}); await pending;
  expect(claim).toHaveBeenCalledOnce(); expect(remove).toHaveBeenCalledTimes(3);
  expect(remove).toHaveBeenCalledWith('closet-muse-v11'); expect(remove).toHaveBeenCalledWith('closet-muse-v12'); expect(remove).toHaveBeenCalledWith('closet-muse-v13');
 });
 it('upgrades seed 7 photos and stale teddy metadata without changing references or user data', () => {
  const stored = new Map<string,string>();
  vi.stubGlobal('localStorage', { getItem: (key:string) => stored.get(key) ?? null, setItem: (key:string,value:string) => stored.set(key,value) });
  const profile = initialProfile('my-profile'); profile.seedVersion = 7;
  const teddy = profile.wardrobe.find(g => g.id === 'white-cropped-teddy-tee')!;
  const trousers = profile.wardrobe.find(g => g.id === 'taupe-wide-leg-trousers')!;
  const boots = profile.wardrobe.find(g => g.id === 'merlot-knee-high-block-heel-boots')!;
  const yellow = profile.wardrobe.find(g => g.id === 'yellow-knit')!;
  Object.assign(yellow, {name:'Butter-yellow boatneck knit', image:'/images/wardrobe/tops/yellow-cashmere-tee/illustration.svg', notes:'', price:20, wears:3});
  Object.assign(teddy, {name:'Cropped white cotton tee with teddy bear', color:'muted bright white', price:25, wears:8, favorite:true});
  trousers.image = '/images/wardrobe/bottoms/tan-wide-leg-trousers/illustration.svg';
  boots.image = '/images/wardrobe/shoes/merlot-knee-boots/illustration.svg';
  profile.saved = [{id:'saved', items:[teddy.id, trousers.id, boots.id], prompt:'', explanation:'', favorite:true, created:1}];
  profile.wears = [{id:'wear', items:[teddy.id, trousers.id, boots.id], date:2}];
  profile.history = [[teddy.id, trousers.id, boots.id].join('|')]; profile.feedback = {[teddy.id]:3};
  ProfileService.save(profile);
  const migrated = ProfileService.load('my-profile');
  expect(migrated.seedVersion).toBe(47);
  expect(migrated.wardrobe.find(g => g.id === teddy.id)).toMatchObject({name:'Little Icon Airbrush crewneck T-Shirt', color:'white', image:'/images/wardrobe/tops/white-teddy-tee/cutout.png', price:25, wears:8, favorite:true});
  expect(migrated.wardrobe.find(g => g.id === trousers.id)?.image).toBe('/images/wardrobe/bottoms/tan-wide-leg-trousers/cutout.png');
  expect(migrated.wardrobe.find(g => g.id === boots.id)?.image).toBe('/images/wardrobe/shoes/merlot-knee-boots/cutout.png');
  expect(migrated.wardrobe.find(g => g.id === yellow.id)).toMatchObject({name:'Yellow Short Sleeve Cashmere T-Shirt', image:'/images/wardrobe/tops/yellow-cashmere-tee/cutout.png', neckline:'round', price:20, wears:3});
  expect(migrated.saved).toEqual(profile.saved); expect(migrated.wears).toEqual(profile.wears);
  expect(migrated.history).toEqual(profile.history); expect(migrated.feedback).toEqual(profile.feedback);
  expect(ProfileService.load('my-profile')).toEqual(migrated);
  expect(JSON.parse(stored.get('closet-muse:v1:my-profile')!)).toEqual(migrated);
 });
 it('migrates the seed 8 blouse photo and bow defaults without replacing personal edits', () => {
  const stored = new Map<string,string>();
  vi.stubGlobal('localStorage', { getItem: (key:string) => stored.get(key) ?? null, setItem: (key:string,value:string) => stored.set(key,value) });
  const profile = initialProfile('my-profile'); profile.seedVersion = 8;
  const blouse = profile.wardrobe.find(g => g.id === 'pale-pink-cropped-poplin-blouse')!;
  Object.assign(blouse, {image:'/images/wardrobe/tops/pink-poplin-blouse/illustration.svg', name:'My tailored pale blouse', color:'rose', silhouette:'cropped fitted', notes:'', price:48, wears:6});
  ProfileService.save(profile);
  const migrated = ProfileService.load('my-profile');
  expect(migrated.seedVersion).toBe(47);
  expect(migrated.wardrobe.find(g => g.id === blouse.id)).toMatchObject({image:'/images/wardrobe/tops/pink-poplin-blouse/cutout.png', name:'My tailored pale blouse', color:'rose', silhouette:'cropped fitted', notes:'Short sleeves. Wrap tie bow at the right waist near the hip.', price:48, wears:6});
  blouse.image = 'data:image/custom-blouse'; blouse.name = 'My renamed blouse'; blouse.color = 'mauve'; blouse.notes = 'My custom neckline note';
  ProfileService.save({...migrated, seedVersion:8, wardrobe:migrated.wardrobe.map(item => item.id === blouse.id ? blouse : item)});
  expect(ProfileService.load('my-profile').wardrobe.find(g => g.id === blouse.id)).toMatchObject({image:'data:image/custom-blouse', name:'My renamed blouse', color:'mauve', notes:'My custom neckline note', price:48, wears:6});
 });
 it('preserves independent edits and does not restore deleted seed 7 pieces', () => {
  const stored = new Map<string,string>();
  vi.stubGlobal('localStorage', { getItem: (key:string) => stored.get(key) ?? null, setItem: (key:string,value:string) => stored.set(key,value) });
  const profile = initialProfile('my-profile'); profile.seedVersion = 7;
  const tee = profile.wardrobe.find(g => g.id === 'white-cropped-teddy-tee')!;
  const trousers = profile.wardrobe.find(g => g.id === 'taupe-wide-leg-trousers')!;
  const yellow = profile.wardrobe.find(g => g.id === 'yellow-knit')!;
  Object.assign(tee, {name:'My tee', color:'muted bright white', image:'data:image/custom', price:12, wears:4});
  Object.assign(trousers, {name:'My pants', color:'sand', image:'data:image/pants', price:50, wears:6});
  Object.assign(yellow, {name:'My yellow top', image:'data:image/yellow', color:'lemon', notes:'Long sleeves', price:30, wears:5});
  profile.wardrobe = profile.wardrobe.filter(g => g.id !== 'merlot-knee-high-block-heel-boots');
  ProfileService.save(profile);
  const migrated = ProfileService.load('my-profile');
  expect(migrated.wardrobe.find(g => g.id === tee.id)).toMatchObject({name:'My tee', color:'white', image:'data:image/custom', price:12, wears:4});
  expect(migrated.wardrobe.find(g => g.id === trousers.id)).toEqual(trousers);
  expect(migrated.wardrobe.find(g => g.id === yellow.id)).toEqual(yellow);
  expect(migrated.wardrobe.some(g => g.id === 'merlot-knee-high-block-heel-boots')).toBe(false);
  tee.name = 'Cropped white cotton tee with teddy bear'; tee.color = 'navy'; tee.sample = false;
  ProfileService.save(profile);
  expect(ProfileService.load('my-profile').wardrobe.find(g => g.id === tee.id)).toEqual(tee);
 });
 it('preserves custom colors, custom boot photos and existing seed 7 duplicate entries', () => {
  const stored = new Map<string,string>();
  vi.stubGlobal('localStorage', { getItem: (key:string) => stored.get(key) ?? null, setItem: (key:string,value:string) => stored.set(key,value) });
  const profile = initialProfile('test-user'); profile.seedVersion = 7;
  const sample = initialProfile('my-profile').wardrobe;
  const tee = {...sample.find(g => g.id === 'white-cropped-teddy-tee')!, name:'Cropped white cotton tee with teddy bear', color:'navy'};
  const boots = {...sample.find(g => g.id === 'merlot-knee-high-block-heel-boots')!, image:'data:image/my-boots'};
  const jeans = sample.find(g => g.id === 'blue-jeans')!;
  const duplicate = {...jeans, id:'high-rise-straight-jeans', name:'High-rise medium-wash straight-leg jeans', image:'/images/wardrobe/bottoms/blue-jeans/illustration.svg', color:'medium blue', silhouette:'high-rise straight', price:undefined, notes:''};
  profile.wardrobe = [tee, boots, jeans, duplicate];
  profile.history = ['white-cropped-teddy-tee|high-rise-straight-jeans|merlot-knee-high-block-heel-boots'];
  ProfileService.save(profile);
  const migrated = ProfileService.load('test-user');
  expect(migrated.wardrobe).toHaveLength(4);
  expect(migrated.wardrobe.find(g => g.id === tee.id)).toMatchObject({name:'Little Icon Airbrush crewneck T-Shirt', color:'navy'});
  expect(migrated.wardrobe.find(g => g.id === boots.id)?.image).toBe('data:image/my-boots');
  expect(migrated.wardrobe.find(g => g.id === duplicate.id)).toEqual(duplicate);
  expect(migrated.history).toEqual(profile.history);
 });
 it('updates the cream blouse in an existing profile without replacing a custom image', () => {
  const stored = new Map<string,string>();
  vi.stubGlobal('localStorage', { getItem: (key:string) => stored.get(key) ?? null, setItem: (key:string,value:string) => stored.set(key,value) });
  const profile = initialProfile('my-profile'); profile.seedVersion = 5;
  const blouse = profile.wardrobe.find(g => g.id === 'cream-blouse')!;
  Object.assign(blouse,{image:'/images/wardrobe/tops/cacao-square-neck-bodysuit/illustration.svg',name:'Cream puff-sleeve blouse',color:'cream',silhouette:'soft',notes:'',price:45,wears:3});
  ProfileService.save(profile);
  expect(ProfileService.load('my-profile').wardrobe.find(g => g.id === 'cream-blouse')).toMatchObject({image:'/images/wardrobe/tops/cacao-square-neck-bodysuit/cutout.png',name:'Cacao nib brown square-neck long-sleeve bodysuit',color:'cacao brown',silhouette:'fitted',notes:'Long sleeves. Square neckline. Tight second-skin bodysuit in double-layer Original Contour fabric, worn tucked into bottoms like a regular top. Snap closure, thong-cut bottom, interior Hidden Hold Loops for bra straps and Aritzia debossed branding. Owner-provided price: $58 USD. Care: Machine wash. Imported.',price:45,wears:3});
  blouse.image = 'data:image/custom'; ProfileService.save(profile);
  expect(ProfileService.load('my-profile').wardrobe.find(g => g.id === 'cream-blouse')?.image).toBe('data:image/custom');
 });
 it('updates the trousers photo while preserving custom uploads', () => {
  const stored = new Map<string,string>();
  vi.stubGlobal('localStorage', { getItem: (key:string) => stored.get(key) ?? null, setItem: (key:string,value:string) => stored.set(key,value) });
  const profile = initialProfile('my-profile'); profile.seedVersion = 6;
  const trousers = profile.wardrobe.find(g => g.id === 'chocolate-trousers')!;
  trousers.image = '/images/wardrobe/bottoms/chocolate-trousers/illustration.svg'; ProfileService.save(profile);
  expect(ProfileService.load('my-profile').wardrobe.find(g => g.id === 'chocolate-trousers')?.image).toBe('/images/wardrobe/bottoms/chocolate-trousers/cutout.png');
  trousers.image = 'data:image/custom'; ProfileService.save(profile);
  expect(ProfileService.load('my-profile').wardrobe.find(g => g.id === 'chocolate-trousers')?.image).toBe('data:image/custom');
 });
 it('migrates sample photos and duplicate references without losing wear history', () => {
  const stored = new Map<string,string>();
  vi.stubGlobal('localStorage', { getItem: (key:string) => stored.get(key) ?? null, setItem: (key:string,value:string) => stored.set(key,value) });
  const profile = initialProfile('my-profile'); profile.seedVersion = 4;
  const jeans = profile.wardrobe.find(g => g.id === 'blue-jeans')!;
  const shoes = profile.wardrobe.find(g => g.id === 'merlot-shiny-mary-janes')!;
  const knit = profile.wardrobe.find(g => g.id === 'chocolate-knit')!;
  knit.name = 'Chocolate fine-knit top'; knit.color = 'chocolate'; knit.image = '/images/wardrobe/tops/green-knit-top/illustration.svg';
  jeans.image = '/images/wardrobe/bottoms/blue-jeans/illustration.svg'; jeans.wears = 2;
  shoes.image = 'data:image/custom';
  profile.wardrobe.push({...jeans, id:'high-rise-straight-jeans', name:'High-rise medium-wash straight-leg jeans', image:'/images/wardrobe/bottoms/blue-jeans/illustration.svg', color:'medium blue', silhouette:'high-rise straight', price:undefined, notes:'', wears:3, favorite:true});
  profile.wardrobe.push({...shoes, id:'merlot-shiny-mary-janes-pair-2', name:'Dark merlot shiny Mary Janes (second pair)', image:'/images/wardrobe/shoes/brown-mary-janes/illustration.svg', color:'dark merlot', texture:'shiny', price:undefined, notes:'', wears:1});
  profile.saved = [{id:'outfit', items:['chocolate-knit','high-rise-straight-jeans','merlot-shiny-mary-janes-pair-2'], prompt:'', explanation:'', favorite:false, created:0}];
  profile.wears = [{id:'wear', items:profile.saved[0].items, date:0}]; profile.feedback = {'high-rise-straight-jeans':2, 'blue-jeans':1};
  profile.history = ['chocolate-knit|high-rise-straight-jeans|merlot-shiny-mary-janes-pair-2'];
  ProfileService.save(profile);
  const migrated = ProfileService.load('my-profile');
  expect(migrated.wardrobe).toHaveLength(demoWardrobe().length);
  expect(migrated.wardrobe.find(g => g.id === 'blue-jeans')).toMatchObject({image:'/images/wardrobe/bottoms/blue-jeans/cutout.png', wears:5, favorite:true});
  expect(migrated.wardrobe.find(g => g.id === 'merlot-shiny-mary-janes')).toMatchObject({image:'data:image/custom', wears:1});
  expect(migrated.wardrobe.find(g => g.id === 'chocolate-knit')).toMatchObject({name:'Green fine-knit top', color:'green', image:'/images/wardrobe/tops/green-knit-top/cutout.png'});
  expect(migrated.saved[0].items).toEqual(['chocolate-knit','blue-jeans','merlot-shiny-mary-janes']);
  expect(migrated.wears[0].items).toEqual(migrated.saved[0].items);
  expect(migrated.history).toEqual(['chocolate-knit|blue-jeans|merlot-shiny-mary-janes']);
  expect(migrated.feedback).toEqual({'blue-jeans':3});
  expect(ProfileService.load('my-profile')).toEqual(migrated);
 });
 it('retains a personalized duplicate and migrates a Test User demo without adding pieces', () => {
  const stored = new Map<string,string>();
  vi.stubGlobal('localStorage', { getItem: (key:string) => stored.get(key) ?? null, setItem: (key:string,value:string) => stored.set(key,value) });
  const profile = initialProfile('test-user'); profile.seedVersion = 4;
  const jeans = initialProfile('my-profile').wardrobe.find(g => g.id === 'blue-jeans')!;
  profile.wardrobe = [{...jeans, id:'high-rise-straight-jeans', name:'High-rise medium-wash straight-leg jeans', image:'/images/wardrobe/bottoms/blue-jeans/illustration.svg', color:'medium blue', silhouette:'high-rise straight', price:undefined, notes:'', pattern:'custom'}];
  ProfileService.save(profile);
  const migrated = ProfileService.load('test-user');
  expect(migrated.wardrobe).toHaveLength(1);
  expect(migrated.wardrobe[0]).toMatchObject({id:'high-rise-straight-jeans', pattern:'custom'});
 });
 it('brings the owner prices into a saved wardrobe without replacing app edits',()=>{
  const stored=new Map<string,string>();vi.stubGlobal('localStorage',{getItem:(key:string)=>stored.get(key)??null,setItem:(key:string,value:string)=>stored.set(key,value)});
  const saved=initialProfile('my-profile');saved.seedVersion=37;
  const changes:Record<string,object>={'pink-chenille-polo':{price:undefined},'heather-grey-pleated-micro-skirt':{price:148,demoPrice:true},'brown-boots':{price:135},'poolside-cardigan':{price:60}};
  saved.wardrobe=saved.wardrobe.map(g=>({...g,...changes[g.id]}));
  localStorage.setItem('closet-muse:v1:my-profile',JSON.stringify(saved));
  const price=(id:string)=>ProfileService.load('my-profile').wardrobe.find(g=>g.id===id)!.price;
  expect(['pink-chenille-polo','heather-grey-pleated-micro-skirt','brown-boots','poolside-cardigan'].map(price)).toEqual([55,88,125,60]);
 });
 it('swaps a saved merlot pair for the brown Mary Janes and keeps its wears',()=>{
  const stored=new Map<string,string>();vi.stubGlobal('localStorage',{getItem:(key:string)=>stored.get(key)??null,setItem:(key:string,value:string)=>stored.set(key,value)});
  const saved=initialProfile('my-profile');saved.seedVersion=38;
  saved.wardrobe=saved.wardrobe.map(g=>g.id==='merlot-shiny-mary-janes'?{...g,name:'Dark merlot shiny Mary Janes',color:'dark merlot',image:'/images/wardrobe/shoes/merlot-mary-janes/cutout.png',price:99.95,demoPrice:true,notes:'',wears:3}:g);
  localStorage.setItem('closet-muse:v1:my-profile',JSON.stringify(saved));
  expect(ProfileService.load('my-profile').wardrobe.find(g=>g.id==='merlot-shiny-mary-janes')).toMatchObject({name:'Brown patent Mary Jane flats',color:'brown',price:40,wears:3,image:'/images/wardrobe/shoes/brown-mary-janes/cutout.png'});
 });
});
