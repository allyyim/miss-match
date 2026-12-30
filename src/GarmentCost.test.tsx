import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { GarmentCost, garmentCost } from './GarmentCost';
import { initialProfile } from './model';

const sample = (id: string) => initialProfile('my-profile').wardrobe.find(g => g.id === id)!;
const render = (changes: object) => renderToStaticMarkup(<GarmentCost item={{...sample('white-tennis-sneakers'), ...changes}}/>);

describe('GarmentCost', () => {
 it('labels a linked reference estimate', () => {
  const html = render({wears: 2});
  expect(html).toContain('class="garment-cost"');
  expect(html).toContain('Estimated $37.50 / wear');
  expect(html).toContain('href="https://www.drschollsshoes.com/');
  expect(html).toContain('not your purchase price');
 });
 it('prefers the actual price, including zero', () => {
  const html = render({wears: 2, price: 40});
  expect(html).toContain('$20.00 / wear');
  expect(html).toContain('Price $40.00');
  expect(html).not.toContain('Estimated');
  expect(html).not.toContain('drschollsshoes.com');
  expect(render({wears: 2, price: 0})).toContain('$0.00 / wear');
 });
 it('labels converted prices as estimates', () => {
  const html = render({wears: 2, price: 153.21, currency: ' cad '});
  expect(html).toContain('Estimated $53.39 / wear');
  expect(html).toContain('Your CAD price');
 });
 it('explains missing and unusable inputs', () => {
  expect(render({})).toContain('Log a wear to see estimated cost per wear.');
  expect(render({price: 40})).toContain('Log a wear to see cost per wear.');
  expect(render({sample: false, wears: 2})).toContain('Add a price');
  expect(render({price: 40, currency: 'XYZ', wears: 2})).toContain('Cannot convert XYZ to USD');
  expect(render({price: -1, wears: 2})).toContain('Edit the price');
  expect(render({price: NaN, wears: 2})).not.toContain('NaN');
 });
 it('uses the demo purchase input directly and keeps its provenance visible',()=>{
  const html=render({price:69.99,wears:2,demoPrice:true});
  expect(html).toContain('$35.00 / wear');
  expect(html).toContain('Sample purchase price');
  expect(html).toContain('Dr. Scholl&#x27;s');
  expect(html).not.toContain('Based on your purchase price');
 });
 it('exposes a reusable summary', () => {
  expect(garmentCost({...sample('white-tennis-sneakers'), price: 30, wears: 3})).toMatchObject({status: 'ok', price: 30, cpw: 10, estimated: false});
 });
});
