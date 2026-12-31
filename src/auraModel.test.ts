import { describe, expect, it } from 'vitest';
import { initialProfile } from './model';
import { archetypes, auraSentence, styleAura } from './auraModel';

const empty=()=>initialProfile('test-user');
const wardrobe=initialProfile('my-profile').wardrobe;
const pieces=['top','bottom'].map(category=>wardrobe.find(g=>g.category===category)!);

describe('style aura',()=>{
 it('stays hidden until there is both a style setting and a look or a top and bottom',()=>{
  expect(styleAura(empty())).toEqual({revealed:false,hasStyle:false,hasPieces:false});
  const styled=empty();styled.preferences.styles='romantic';
  expect(styleAura(styled)).toMatchObject({revealed:false,hasStyle:true});
  expect(styleAura({...empty(),wardrobe:pieces})).toMatchObject({revealed:false,hasPieces:true});
 });
 it('starts as a baby aura and gains colours as more is added',()=>{
  const profile={...empty(),wardrobe:pieces};profile.preferences.styles='romantic, classic';
  const baby=styleAura(profile),grown=styleAura(initialProfile('my-profile'));
  if(!baby.revealed||!grown.revealed)throw new Error('Expected both auras to be revealed');
  expect(baby.stageName).toBe('Baby aura');
  expect(grown.stage).toBeGreaterThan(baby.stage);
  expect(grown.energies.length).toBeGreaterThan(baby.energies.length);
  expect(auraSentence(baby,0)).not.toBe(auraSentence(baby,1));
 });
 it('keeps levelling up with no ceiling',()=>{
  const profile=initialProfile('my-profile'),before=styleAura(profile);
  const items=['top','bottom','shoes'].map(category=>profile.wardrobe.find(g=>g.category===category)!.id);
  const after=styleAura({...profile,wears:Array.from({length:500},(_,index)=>({id:String(index),items,date:index}))});
  if(!before.revealed||!after.revealed)throw new Error('Expected both auras to be revealed');
  expect(after.level).toBeGreaterThan(before.level+100);
  expect(after.stage).toBe(4);
 });
 it('shades colours by taste and turns down what is not a match',()=>{
  const read=(styles:string,outfitFeedback={})=>{
   const profile={...empty(),wardrobe:pieces,outfitFeedback};profile.preferences.styles=styles;
   const aura=styleAura(profile);
   if(!aura.revealed)throw new Error('Expected the aura to be revealed');
   return aura;
  };
  const colors=['pastel','bold bright primary','earthy natural'].map(tone=>read(`ruffle, a-line, rose, floral, ruffled, ${tone}`).energies.find(e=>e.id==='romantic')!.color);
  expect(new Set(colors).size).toBe(3);
  const signature=pieces[0].id;
  expect(read('romantic',{[signature]:-1}).energies).not.toEqual(read('romantic').energies);
 });
});
describe('archetypes',()=>{
 it('offers 20 distinct archetypes',()=>{
  expect(new Set(archetypes.map(a=>a.name)).size).toBe(20);
 });
});
