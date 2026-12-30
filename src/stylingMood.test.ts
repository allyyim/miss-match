import { describe, expect, it } from 'vitest';
import { emptyPreferences, initialProfile, type Category, type Garment } from './model';
import { interpret, OutfitRecommendationService } from './services';
import { garmentMoodTraits, interpretStylingMood, stylingMoodScore } from './stylingMood';
import { getLocalTime } from './weatherContext';

const piece=(id:string,category:Category,extra:Partial<Garment>={}):Garment=>({
 id,name:id,category,image:'',color:'black',pattern:'solid',texture:'woven',styles:[],seasons:[],occasions:[],warmth:'medium',material:'',silhouette:'regular',notes:'',currency:'USD',wears:0,sample:false,favorite:false,...extra
});
const closet=()=>({...initialProfile('test-user'),wardrobe:[
 piece('a','top',{name:'Fine-knit cardigan',color:'pale aqua blue',texture:'fine knit'}),
 piece('b','top',{name:'Tailored shirt',color:'terracotta',texture:'poplin'}),
 piece('c','bottom',{name:'Floaty midi skirt',color:'cream',texture:'chiffon',silhouette:'flowing pleated'}),
 piece('d','bottom',{name:'Straight jeans',color:'dark indigo blue',texture:'denim'}),
 piece('e','shoes',{name:'Ballet flats',color:'ivory'}),
 piece('f','shoes',{name:'Ankle boots',color:'black'})
]});
const recommend=(prompt:string,p=closet())=>OutfitRecommendationService.recommend(p,prompt,{},[],{random:()=>0});

describe('local compositional mood associations',()=>{
 it.each(['ice princess vibes','Elsa-inspired','frosty fairytale mood','icy girly vibes'])('ranks a cool top and a light flowing bottom for %s without naming garments',prompt=>{
  const result=recommend(prompt);
  expect(result.error).toBeUndefined();
  expect(result.ranked[0].items.slice(0,2)).toEqual(['a','c']);
  expect(result.ranked[0].dimensions.mood).toBeGreaterThan(30);
  expect(interpret(prompt).required).toEqual([]);
 });
 it('ranks the actual Poolside cardigan first and incorporates movement for the reported skating request',()=>{
  const p=initialProfile('my-profile');
  const result=OutfitRecommendationService.recommend(p,'ice princess / Elsa vibes for ice skating',{},[],{random:()=>0});
  expect(result.ranked[0].items[0]).toBe('poolside-cardigan');
  expect(result.ranked[0].items[1]).toBe('floral-skirt');
  expect(result.candidates.every(candidate=>candidate.items[0]==='poolside-cardigan')).toBe(true);
  expect(result.outfit?.explanation).toContain('Mood associations:');
  expect(result.outfit?.explanation).toContain('actual ice skates');
  expect(result.outfit?.explanation).not.toContain('snow suitability');
 });
 it('preserves the requested palette and movement through repeated whole-look generation',()=>{
  const p=initialProfile('my-profile');
  for(const random of [0,.5,.999,0,.5,.999]){
   const result=OutfitRecommendationService.recommend(p,'ice princess / Elsa vibes for ice skating',{},[],{random:()=>random,context:{localTime:getLocalTime('UTC',new Date('2026-01-01T20:00:00Z'))}});
   expect(result.outfit?.items.slice(0,2)).toEqual(['poolside-cardigan','floral-skirt']);
   p.history.unshift(result.outfit!.items.join('|'));
  }
 });
 it('responds to edited colors and shapes, not sample IDs, brands, or names',()=>{
  const p=closet();
  p.wardrobe=p.wardrobe.map(g=>({...g,id:`custom-${g.id}`,name:'My piece'}));
  expect(recommend('ice princess vibes',p).ranked[0].items.slice(0,2)).toEqual(['custom-a','custom-c']);
  p.wardrobe[0].color='rust';p.wardrobe[1].color='pale aqua blue';p.wardrobe[1].texture='fine knit';
  expect(recommend('ice princess vibes',p).ranked[0].items[0]).toBe('custom-b');
 });
 it('composes other moods rather than making an Elsa-only exception',()=>{
  const p=closet();
  p.wardrobe.push(piece('g','top',{color:'black',texture:'satin'}));
  expect(recommend('gothic noir mood',p).ranked[0].items[0]).toBe('g');
  expect(recommend('earthy woodland mood',p).ranked[0].items[0]).toBe('b');
  expect(recommend('coastal mermaid vibes',p).ranked[0].items[0]).toBe('a');
  expect(recommend('something floaty',p).ranked[0].items[1]).toBe('c');
 });
 it('keeps explicit colors, exclusions, locks and missing pieces authoritative',()=>{
  const p=closet();
  const excluded=recommend('ice princess without blue',p);
  expect(excluded.ranked.length).toBeGreaterThan(0);
  expect(excluded.ranked.every(candidate=>candidate.items[0]==='b'&&candidate.items[1]==='c')).toBe(true);
  const locked=OutfitRecommendationService.recommend(p,'Elsa vibes',{top:'b'},[],{random:()=>0});
  expect(locked.ranked.every(candidate=>candidate.items[0]==='b')).toBe(true);
  expect(recommend('Elsa vibes with green',p).error).toContain('green');
  expect(recommend('Elsa vibes with black',p).ranked.every(candidate=>candidate.items.includes('f'))).toBe(true);
 });
 it('does not turn denied moods, repeated cues or unfamiliar words into hidden requirements',()=>{
  const p=closet();
  expect(recommend('not princess vibes',p).ranked[0].dimensions.mood).toBeLessThanOrEqual(0);
  expect(recommend('princess princess princess',p).ranked[0].dimensions.mood).toBe(recommend('princess',p).ranked[0].dimensions.mood);
  expect(recommend('unrecognizedword',p).ranked).toEqual(recommend('',p).ranked);
 });
 it('separates icy aesthetics and skating from outdoor weather',()=>{
  for(const prompt of ['ice princess','Elsa vibes for ice skating','icy blue tones'])expect(interpret(prompt).snow).toBe(false);
  expect(interpret('snowy winter weather')).toMatchObject({snow:true,cold:true});
  expect(recommend('sporty roller skating').outfit?.explanation).not.toContain('actual ice skates');
  expect(recommend('Elsa vibes for ice skating at 30°C').outfit?.explanation).not.toContain('cooler conditions');
  const p=closet();
  const result=OutfitRecommendationService.recommend(p,'Elsa vibes for ice skating',{},[],{random:()=>0,context:{weather:{source:'manual',temperatureC:-3,rain:true,snow:true}}});
  expect(result.outfit?.explanation).toContain('rain suitability is not known');
  expect(result.outfit?.explanation).toContain('snow suitability is not known');
 });
 it('keeps mood in the random band and both generate entry points',()=>{
  const p=closet();
  for(const random of [0,.5,.999]){
   const result=OutfitRecommendationService.generate(p,'ice princess vibes',{},[],{random:()=>random});
   expect(result.outfit?.items.slice(0,2)).toEqual(['a','c']);
  }
  expect(OutfitRecommendationService.generate(p,'ice princess vibes').outfit?.items.slice(0,2)).toEqual(['a','c']);
 });
 it('retains the available wardrobe when no close mood match exists',()=>{
  const p={...initialProfile('test-user'),preferences:emptyPreferences(),wardrobe:[piece('a','top'),piece('b','bottom'),piece('c','shoes')]};
  expect(recommend('ice princess vibes',p).outfit?.items).toEqual(['a','b','c']);
  expect(stylingMoodScore({traits:{cool:1},labels:[]},[garmentMoodTraits(p.wardrobe[0])])).toBe(0);
 });
 it('scales, reinforces and broadens mood meaning',()=>{
  const read=(prompt:string)=>interpretStylingMood(prompt,before=>/\bnot\s+$/.test(before)).traits;
  expect(read('very girly').delicate!).toBeGreaterThan(read('girly').delicate!);
  expect(read('a little girly').delicate!).toBeLessThan(read('girly').delicate!);
  expect(read('girly princess').delicate!).toBeGreaterThan(read('girly').delicate!);
  for(const prompt of ['girlie','dreamy','old money','grunge','cozy','boho'])expect(Object.keys(read(prompt)).length).toBeGreaterThan(0);
  expect(stylingMoodScore({traits:{cool:1},labels:[]},[{warm:1}])).toBeLessThan(0);
 });
});
