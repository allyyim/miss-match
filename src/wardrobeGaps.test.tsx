import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { initialProfile, type Category } from './model';
import { wardrobeGaps } from './wardrobeCoverage';
import { WardrobeGaps } from './WardrobeGaps';

const sample = initialProfile('my-profile').wardrobe;
const item = (category:Category, occasions:string[]) => ({...sample.find(piece => piece.category === category)!, occasions});

describe('wardrobe gaps', () => {
 it('reports the categories needed for a Studio look in an empty wardrobe', () => {
  expect(wardrobeGaps([])).toEqual({missing:['tops','bottoms','shoes'], incomplete:[], untagged:0});
 });
 it('compares occasion tags without claiming untagged pieces cannot work', () => {
  const wardrobe = [item('top',['Work',' dinner ']), item('bottom',['work']), item('shoes',[])];
  expect(wardrobeGaps(wardrobe)).toEqual({missing:[],incomplete:[{occasion:'Work',missing:['shoes']},{occasion:'dinner',missing:['bottoms','shoes']}],untagged:1});
  const html = renderToStaticMarkup(<WardrobeGaps wardrobe={wardrobe}/>);
  expect(html).toContain('no shoes tagged for this occasion');
  expect(html).toContain('1 piece has no occasion tags');
  expect(html).toContain('not a shopping list');
 });
 it('recognizes complete occasion coverage and counts blank tags', () => {
  const wardrobe=[item('top',['casual']),item('bottom',['CASUAL']),item('shoes',['casual']),item('shoes',['  '])];
  expect(wardrobeGaps(wardrobe)).toEqual({missing:[],incomplete:[],untagged:1});
  expect(renderToStaticMarkup(<WardrobeGaps wardrobe={wardrobe}/>)).not.toContain('Occasions to review');
 });
 it('handles a wardrobe with no occasion tags', () => {
  const wardrobe=[item('top',[])];
  expect(renderToStaticMarkup(<WardrobeGaps wardrobe={wardrobe}/>)).toContain('No pieces have occasion tags yet');
 });
});
