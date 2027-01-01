import {afterEach, describe, expect, it, vi} from 'vitest';
import {demoWardrobe, initialProfile, type Garment, type Outfit} from './model';
import {ProfileService} from './services';

const legacyId='heeled-below-knee-boots';
const canonicalId='black-boots';
const legacyBoots=(boots:Garment):Garment=>({...boots,id:legacyId,styles:['office siren','classic','date-night']});
afterEach(()=>vi.unstubAllGlobals());

describe('black knee-high boot consolidation',()=>{
 it.each(['my-profile','test-user'] as const)('merges existing duplicates and all references once in %s',id=>{
  const stored=new Map<string,string>();
  vi.stubGlobal('localStorage',{getItem:(key:string)=>stored.get(key)??null,setItem:(key:string,value:string)=>stored.set(key,value)});
  const profile={...initialProfile('my-profile'),id,seedVersion:19};
  const boots=profile.wardrobe.find(g=>g.id===canonicalId)!;
  const duplicate={...legacyBoots(boots),wears:3,favorite:true,price:130,currency:'USD' as const,demoPrice:false,image:'data:image/my-boots',notes:'My care notes',material:'Leather',materialSource:undefined};
  boots.wears=2;
  profile.wardrobe.push(duplicate);
  const items:Outfit['items']=['ivory-shirt','blue-jeans',legacyId];
  const look:Outfit={id:'current',items,prompt:'Work',explanation:'My look',favorite:false,created:1};
  profile.currentOutfit=look;
  profile.saved=[{...look,id:'first',items:['ivory-shirt','blue-jeans',canonicalId]},{...look,id:'second',favorite:true}];
  profile.wears=[{id:'one',items,date:1},{id:'both',items:[canonicalId,legacyId,'ivory-shirt'],date:2}];
  profile.history=[items.join('|'),['ivory-shirt','blue-jeans',canonicalId].join('|')];
  profile.feedback={[canonicalId]:1,[legacyId]:2};
  profile.outfitFeedback={[items.join('|')]:2,[['ivory-shirt','blue-jeans',canonicalId].join('|')]:1};
  ProfileService.save(profile);
  const next=ProfileService.load(id),merged=next.wardrobe.find(g=>g.id===canonicalId)!;
  expect(next.seedVersion).toBe(46);
  expect(next.wardrobe).toHaveLength(demoWardrobe().length);
  expect(next.wardrobe.some(g=>g.id===legacyId)).toBe(false);
  expect(merged).toMatchObject({name:'Black below-knee boots',wears:4,favorite:true,price:130,currency:'USD',demoPrice:false,image:'data:image/my-boots',material:'Leather'});
  expect(merged.notes).toContain('My care notes');
  expect(next.currentOutfit?.items).toEqual(['ivory-shirt','blue-jeans',canonicalId]);
  expect(next.saved).toHaveLength(1);
  expect(next.saved[0]).toMatchObject({id:'first',favorite:true,items:['ivory-shirt','blue-jeans',canonicalId]});
  expect(next.wears.map(w=>w.items)).toEqual([['ivory-shirt','blue-jeans',canonicalId],[canonicalId,'ivory-shirt']]);
  expect(next.history).toEqual(Array(2).fill(['ivory-shirt','blue-jeans',canonicalId].join('|')));
  expect(next.feedback).toEqual({[canonicalId]:3});
  expect(next.outfitFeedback).toEqual({[['ivory-shirt','blue-jeans',canonicalId].join('|')]:3});
  expect(ProfileService.load(id)).toEqual(next);
 });

 it('retains conflicting personal details rather than silently discarding them',()=>{
  const stored=new Map<string,string>();
  vi.stubGlobal('localStorage',{getItem:(key:string)=>stored.get(key)??null,setItem:(key:string,value:string)=>stored.set(key,value)});
  const profile={...initialProfile('my-profile'),seedVersion:19};
  const boots=profile.wardrobe.find(g=>g.id===canonicalId)!;
  const duplicate={...legacyBoots(boots),name:'My other boot name',price:130,currency:'CAD' as const,demoPrice:false,material:'Suede',image:'data:image/other',notes:'Other care notes'};
  Object.assign(boots,{name:'My black boots',price:100,currency:'USD',demoPrice:false,material:'Leather',image:'data:image/original',notes:'Original care notes'});
  profile.wardrobe.push(duplicate);
  ProfileService.save(profile);
  const merged=ProfileService.load('my-profile').wardrobe.find(g=>g.id===canonicalId)!;
  expect(merged).toMatchObject({name:'My black boots',price:100,currency:'USD',material:'Leather',image:'data:image/original'});
  for(const detail of ['Original care notes','Other care notes','My other boot name','130 CAD','Suede','data:image/other'])expect(merged.notes).toContain(detail);
 });

 it.each(['my-profile','test-user'] as const)('respects deletions and repairs orphan legacy references in %s',id=>{
  const stored=new Map<string,string>();
  vi.stubGlobal('localStorage',{getItem:(key:string)=>stored.get(key)??null,setItem:(key:string,value:string)=>stored.set(key,value)});
  const profile={...initialProfile('my-profile'),id,seedVersion:19};
  profile.saved=[{id:'old',items:['ivory-shirt','blue-jeans',legacyId],prompt:'Work',explanation:'Saved',created:1,favorite:false}];
  ProfileService.save(profile);
  expect(ProfileService.load(id).saved[0].items).toContain(canonicalId);
  profile.wardrobe=profile.wardrobe.filter(g=>g.id!==canonicalId);
  ProfileService.save(profile);
  const next=ProfileService.load(id);
  expect(next.wardrobe.some(g=>g.id===canonicalId||g.id===legacyId)).toBe(false);
  expect(next.saved).toEqual(profile.saved);
  expect(ProfileService.load(id)).toEqual(next);
 });
});
