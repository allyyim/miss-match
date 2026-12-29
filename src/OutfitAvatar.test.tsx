import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { OutfitAvatar } from './OutfitAvatar';
import { initialProfile } from './model';

describe('outfit avatar', () => {
 it('renders the selected pieces and updates for a different outfit', () => {
  const wardrobe = initialProfile('my-profile').wardrobe;
  const find = (id: string) => wardrobe.find(g => g.id === id)!;
  const first = renderToStaticMarkup(<OutfitAvatar top={find('chocolate-knit')} bottom={find('blue-jeans')} shoes={find('black-boots')}/>);
  const second = renderToStaticMarkup(<OutfitAvatar top={find('warm-red-fitted-cardigan')} bottom={find('floral-skirt')} shoes={find('merlot-shiny-mary-janes')}/>);
  expect(first).toContain('Green fine-knit top, Medium-blue straight-leg jeans, and Black knee-high boots');
  expect(first).toContain('#738d69');
  expect(second).toContain('Warm red fitted cardigan, Pleated floral midi skirt, and Dark merlot shiny Mary Janes');
  expect(second).toContain('#bd555b');
  expect(second).toContain('url(#');
  expect(first).toContain('avatar-figure');
  expect(first).toContain('avatar-eyes');
  expect(first).toContain('linearGradient');
  expect(first).not.toEqual(second);
 });
 it('reflects cropped and relaxed lengths and sleeve shapes', () => {
  const wardrobe = initialProfile('my-profile').wardrobe;
  const top = wardrobe.find(g => g.id === 'ivory-shirt')!;
  const bottom = wardrobe.find(g => g.id === 'blue-jeans')!;
  const shoes = wardrobe.find(g => g.id === 'black-boots')!;
  const renderTop = (name:string, silhouette:string) => renderToStaticMarkup(<OutfitAvatar top={{...top, name, silhouette, texture:'cotton'}} bottom={bottom} shoes={shoes}/>).match(/class="avatar-top" d="([^"]+)"/)?.[1];
  const cropped = renderTop('Cropped tee','cropped fitted');
  const regular = renderTop('Relaxed shirt','relaxed');
  const sweater = renderTop('Balloon-sleeve sweater','cropped fitted');
  expect(cropped).toContain('L95 204');
  expect(regular).toContain('L89 225');
  expect(sweater).toContain('Q69 174');
  expect(cropped).not.toEqual(regular);
  expect(cropped).not.toEqual(sweater);
 });
 it('keeps underlying skin out of trouser gaps and aligns patterned bottoms', () => {
  const wardrobe = initialProfile('my-profile').wardrobe;
  const top = wardrobe.find(g => g.id === 'ivory-shirt')!;
  const bottom = wardrobe.find(g => g.id === 'blue-jeans')!;
  const shoes = wardrobe.find(g => g.id === 'black-boots')!;
  for (const silhouette of ['straight-leg', 'wide-leg']) {
   const markup = renderToStaticMarkup(<OutfitAvatar top={top} bottom={{...bottom, name: 'Patterned trousers', silhouette, pattern: 'argyle'}} shoes={shoes}/>);
   expect(markup).not.toContain('avatar-legs');
   expect(markup).not.toContain('M94 226 L146 226');
   const shape = markup.match(/class="avatar-bottom" d="([^"]+)"/)?.[1];
   const pattern = markup.match(/class="avatar-bottom-pattern" d="([^"]+)"/)?.[1];
   expect(shape).toBeTruthy();
   expect(pattern).toBe(shape);
  }
  const skirt = renderToStaticMarkup(<OutfitAvatar top={top} bottom={{...bottom, name: 'Mini skirt', silhouette: 'mini skirt'}} shoes={shoes}/>);
  expect(skirt).toContain('class="avatar-legs"');
  expect(skirt).toContain('L120 280');
  expect(skirt).not.toContain('M94 226 L146 226');
 });
});
