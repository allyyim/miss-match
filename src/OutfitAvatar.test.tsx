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
  expect(first).not.toEqual(second);
 });
});
