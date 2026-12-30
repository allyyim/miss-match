import { describe, expect, it } from 'vitest';
import { initialProfile, type Profile } from './model';
import { interpret, OutfitRecommendationService } from './services';
import { promptSuggestions } from './suggestions';

const mine = () => initialProfile('my-profile');
const expectUsable = (profile: Profile, prompts: string[]) => {
 expect(prompts).toHaveLength(5);
 expect(new Set(prompts).size).toBe(5);
 for (const prompt of prompts) {
  expect(prompt).not.toMatch(/[.!?]$/);
  expect(interpret(prompt).required.length).toBeLessThanOrEqual(1);
  expect(interpret(prompt).excluded).toEqual([]);
  expect(OutfitRecommendationService.generate(profile, prompt).error).toBeUndefined();
 }
};

describe('promptSuggestions', () => {
 it('is deterministic, satisfiable and rotates with revision', () => {
  const profile = mine();
  expect(promptSuggestions(profile)).toEqual(promptSuggestions(profile));
  for (let revision = 0; revision < 25; revision++) expectUsable(profile, promptSuggestions(profile, [], revision));
  expect(promptSuggestions(profile, [], 1)).not.toEqual(promptSuggestions(profile));
 });
 it('gives sensible prompts without requirements for empty and incomplete wardrobes', () => {
  const empty = initialProfile('test-user');
  const partial = {...empty, wardrobe: mine().wardrobe.filter(g => g.category === 'top')};
  for (const profile of [empty, partial]) {
   const prompts = promptSuggestions(profile);
   expect(new Set(prompts).size).toBe(5);
   expect(prompts.flatMap(p => interpret(p).required)).toEqual([]);
  }
 });
 it('responds to selected and replaced items, saves and wears', () => {
  const profile = mine();
  const items: [string, string, string] = ['ivory-shirt', 'blue-jeans', 'black-boots'];
  const initial = promptSuggestions(profile);
  const selected = promptSuggestions(profile, items);
  expect(selected).not.toEqual(initial);
  expect(promptSuggestions(profile, ['ivory-shirt', 'floral-skirt', 'black-boots'])).not.toEqual(selected);
  expectUsable(profile, selected);
  const saved = {...profile, saved: [{id: '1', items, prompt: '', explanation: '', favorite: false, created: 0}]};
  expect(promptSuggestions(saved)).not.toEqual(initial);
  expect(promptSuggestions({...profile, wears: [{id: '1', items, date: 0}]})).not.toEqual(initial);
 });
 it('follows edited preferences and metadata without copying names', () => {
  const profile = mine();
  const edited = {...profile, preferences: {...profile.preferences, styles: 'grunge', colors: 'green', patterns: '', textures: '', occasions: 'brunch'},
   wardrobe: profile.wardrobe.map(g => ({...g, styles: ['grunge'], occasions: ['brunch']}))};
  const prompts = promptSuggestions(edited);
  expect(prompts.join(' ')).toContain('grunge');
  expect(prompts.join(' ')).toContain('brunch');
  expect(prompts.join(' ')).toContain('green');
  expect(edited.wardrobe.every(g => !prompts.join(' ').includes(g.name))).toBe(true);
  expectUsable(edited, prompts);
 });
 it('keeps everyday ideas short without invented temperatures and repeated weather clauses',()=>{
  const prompts=promptSuggestions(mine());
  expect(prompts.every(prompt=>prompt.length<110)).toBe(true);
  expect(prompts.slice(0,3).every(prompt=>!prompt.includes(' weather'))).toBe(true);
  expect(prompts.join(' ')).not.toMatch(/\d+\s*\u00b0|, for a |rediscover a .* piece/);
  expectUsable(mine(),prompts);
 });
 it('does not append weather or temperatures from saved preferences',()=>{
  const p=mine();p.preferences.weather='rainy autumn at 50\u00b0F';p.preferences.seasons='autumn';
  const prompts=promptSuggestions(p);
  for(const prompt of prompts)expect(prompt).not.toMatch(/rainy|autumn|weather|temperature|50|\u00b0/);
  expectUsable(p,prompts);
 });
 it('adds timely ideas from the date and current weather, staying usable all year',()=>{
  const profile=mine();
  for(let month=0;month<12;month++)for(let revision=0;revision<8;revision++)expectUsable(profile,promptSuggestions(profile,[],revision,{rain:true,temperatureC:4},new Date(2026,month,20)));
  const timely=(now:Date)=>Array.from({length:12},(_,revision)=>promptSuggestions(profile,[],revision,undefined,now)[4]).join(' ');
  expect(timely(new Date(2026,11,29))).toContain('New Year');
  expect(timely(new Date(2026,6,20))).toContain('summer');
  expect(timely(new Date(2026,6,20))).toContain('birthday');
 });
 it('never requests removed garments or imports requirements from metadata', () => {
  const profile = mine();
  const wardrobe = profile.wardrobe.filter(g => !/boots|skirt/i.test(g.name)).map(g => ({...g, styles: ['no black', 'red satin'], occasions: ['rainy jeans']}));
  for (let revision = 0; revision < 25; revision++) {
   const prompts = promptSuggestions({...profile, wardrobe}, [], revision);
   expect(prompts.join(' ')).not.toMatch(/boots|skirt|no black|red satin|rainy jeans/);
   expectUsable({...profile, wardrobe}, prompts);
  }
 });
});
