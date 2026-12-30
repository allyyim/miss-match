import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { OutfitImpact } from './OutfitImpact';
import { toUsd } from './currency';
import { initialProfile } from './model';

describe('USD outfit impact', () => {
 it('converts supported currencies without silently inventing unsupported rates', () => {
  expect(toUsd(153.21, 'CAD')).toBeCloseTo(106.77);
  expect(toUsd(10, 'USD')).toBe(10);
  expect(toUsd(10, 'XYZ')).toBeUndefined();
  expect(toUsd(-1, 'USD')).toBeUndefined();
 });
 it('shows labeled estimates, conversion date and an estimated average', () => {
  const wardrobe = initialProfile('my-profile').wardrobe;
  const top = {...wardrobe.find(g=>g.id === 'ivory-shirt')!, price:153.21, currency:'CAD', wears:2};
  const bottom = {...wardrobe.find(g=>g.id === 'blue-jeans')!, wears:2, price:undefined, priceSource:{price:110, currency:'USD' as const, product:'501 Original Fit', retailer:"Levi's" as const, url:'https://www.levi.com', checked:'2026-12-28'}};
  const shoes = {...wardrobe.find(g=>g.id === 'black-boots')!, price:100, currency:'USD', wears:2};
  const html = renderToStaticMarkup(<OutfitImpact items={[top,bottom,shoes]}/>);
  expect(html).toContain('$53.39 / wear');
  expect(html).toContain('Estimated comparable price');
  expect(html).toContain('Estimated average CPW');
  expect(html).toContain('$52.79');
  expect(html).toContain('2026-12-28');
  expect(html).toContain('not your purchase price');
 });
 it('labels DSW prices as indexed estimates and prefers a purchase price', () => {
  const shoes = {...initialProfile('my-profile').wardrobe.find(g => g.id === 'white-tennis-sneakers')!, wears:2};
  const estimate = renderToStaticMarkup(<OutfitImpact items={[shoes]}/>);
  expect(estimate).toContain('$37.50 / wear');
  expect(estimate).toContain('Time Off Sneaker, White');
  expect(estimate).toContain('regular price checked 2026-12-29');
  const actual = renderToStaticMarkup(<OutfitImpact items={[{...shoes, price:40}]}/>);
  expect(actual).toContain('$20.00 / wear');
  expect(actual).not.toContain('Time Off Sneaker');
 });
 it('explains the equal-piece material mix without presenting it as an environmental score', () => {
  const wardrobe = initialProfile('my-profile').wardrobe;
  const top = {...wardrobe.find(g => g.id === 'ivory-shirt')!, material:'100% cotton'};
  const bottom = {...wardrobe.find(g => g.id === 'blue-jeans')!, material:'50% recycled polyester, 50% polyester'};
  const shoes = wardrobe.find(g => g.id === 'white-tennis-sneakers')!;
  const html = renderToStaticMarkup(<OutfitImpact items={[top,bottom,shoes]}/>);
  expect(html).toContain('75% natural or recycled in total');
    expect(html).toContain('25 / 100');expect(html).toContain('Recycled-content score');expect(html).toContain('value="25"');expect(html).toContain('not a lower overall footprint');expect(html).toContain('<details class="material-method"><summary>Fiber details &amp; sources</summary>');
    expect(html).toContain('<dt>Natural</dt><dd>50%</dd>');expect(html).toContain('<dt>Recycled</dt><dd>25%</dd>');expect(html).toContain('<dt>Other fibers</dt><dd>25%</dd>');
  expect(html).toContain('weighted equally by item');
  expect(html).toContain('not an environmental or sustainability score');
  expect(html).toContain('Shoes are excluded');
  const missing = renderToStaticMarkup(<OutfitImpact items={[top,{...bottom, material:''},shoes]}/>);
  expect(missing).toContain('Not enough material information');
  expect(missing).toContain('Complete supported fiber percentages needed');
  expect(missing).toContain('Edit each piece in My wardrobe');
  expect(missing).not.toContain('75% natural or recycled in total');
    expect(missing).not.toContain('Recycled-content score');expect(missing).not.toContain('<meter');
 });
 it('uses demo purchase inputs for CPW and labels the source honestly',()=>{
   const wardrobe=initialProfile('my-profile').wardrobe.slice(0,3).map(item=>({...item,price:60,currency:'USD',demoPrice:true,wears:3}));
   const html=renderToStaticMarkup(<OutfitImpact items={wardrobe}/>);
   expect(html).toContain('Demo average');
   expect(html).toContain('$20.00 / wear');
   expect(html).toContain('Demo purchase price');
   expect(html).not.toContain('Estimated comparable price');
  });
  it('shows missing information without dividing by zero or hiding conversion errors', () => {
  const wardrobe = initialProfile('my-profile').wardrobe;
  const item = {...wardrobe[0], price:20, currency:'XYZ', wears:0};
  const html = renderToStaticMarkup(<OutfitImpact items={[item]}/>);
  expect(html).toContain('Cannot convert XYZ to USD');
  expect(html).toContain('Not available yet');
  expect(html).not.toContain('Infinity');
 });
});
