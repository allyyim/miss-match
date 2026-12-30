import { describe, expect, it } from 'vitest';
import { demoWardrobe, type Garment } from './model';
import { groupWardrobe } from './wardrobeGroups';

const piece=(name:string,category:Garment['category'],extras:Partial<Garment>={}):Garment=>({...demoWardrobe()[0],id:name,name,category,silhouette:'',sleeveLength:undefined,notes:'',...extras});

describe('wardrobe clothing groups',()=>{
 it('orders every requested type and keeps each piece in exactly one group',()=>{
  const items=[piece('Other piece','top'),piece('Tank top','top'),piece('Pumps','shoes'),piece('Heeled sandals','shoes'),piece('Flat loafers','shoes'),piece('Mary Jane ballet flats','shoes'),piece('Ballet flats','shoes'),piece('Knee-high boots','shoes'),piece('Tennis shoes','shoes'),piece('Denim skirt','bottom'),piece('Tailored trousers','bottom'),piece('Straight jeans','bottom'),piece('Long-sleeve top','top'),piece('Short-sleeve top','top')];
  const groups=groupWardrobe(items);
  expect(groups.map(g=>g.id)).toEqual(['short-sleeve','long-sleeve','sleeveless','jeans','trousers','skirts','sneakers','boots','flats','mary-janes','loafers','sandals','heels','other']);
  expect(groups.every(g=>g.items.length===1)).toBe(true);expect(groups.flatMap(g=>g.items)).toHaveLength(items.length);
 });
 it('honors explicit sleeve controls over names and keeps unknown or sleeveless tops in Other',()=>{
  expect(groupWardrobe([piece('Short-sleeve blouse','top',{sleeveLength:'long'})])[0].id).toBe('long-sleeve');
  expect(groupWardrobe([piece('Long-sleeve blouse','top',{sleeveLength:'short'})])[0].id).toBe('short-sleeve');
  expect(groupWardrobe([piece('Long-sleeve blouse','top',{sleeveLength:'sleeveless'})])[0].id).toBe('sleeveless');
  expect(groupWardrobe([piece('Blouse','top',{notes:'Long sleeves with button cuffs.'})])[0].id).toBe('long-sleeve');
  expect(groupWardrobe([piece('Blouse','top')])[0].id).toBe('other');
 });
 it('hides empty groups, preserves within-group order and never mutates the wardrobe',()=>{
  expect(groupWardrobe([])).toEqual([]);
  const first=piece('First jeans','bottom'),second=piece('Second jeans','bottom'),items=[first,second];
  expect(groupWardrobe(items)).toEqual([{id:'jeans',label:'Jeans',items:[first,second]}]);expect(items).toEqual([first,second]);
 });
 it('groups all samples once and updates grouping after a piece is edited',()=>{
  const samples=demoWardrobe(),groups=groupWardrobe(samples);
  expect(groups.flatMap(g=>g.items).map(g=>g.id).sort()).toEqual(samples.map(g=>g.id).sort());
  const find=(id:string)=>groups.find(g=>g.items.some(item=>item.id===id))?.id;
  expect(find('blush-blouse')).toBe('long-sleeve');expect(find('white-tennis-sneakers')).toBe('sneakers');expect(find('merlot-shiny-mary-janes')).toBe('mary-janes');expect(find('nine-west-flats')).toBe('flats');expect(find('medium-denim-a-line-mini-skirt')).toBe('skirts');
  const top=samples.find(g=>g.id==='blush-blouse')!;expect(groupWardrobe([{...top,sleeveLength:'short'}])[0].id).toBe('short-sleeve');
 });
});
