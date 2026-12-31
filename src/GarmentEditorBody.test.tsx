import { describe, expect, it, vi } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { GarmentEditorBody } from './GarmentEditorBody';
import { initialProfile } from './model';

describe('garment editor', () => {
 it('shows essentials first and keeps existing details in optional sections', () => {
  const item = {...initialProfile('my-profile').wardrobe[0], pattern:'floral', material:'100% cotton', notes:'Hand wash', price:25};
  const html = renderToStaticMarkup(<GarmentEditorBody item={item} onChange={vi.fn()} onPhoto={vi.fn()} busy={false}/>);
  expect(html.indexOf('Choose photo')).toBeLessThan(html.indexOf('Name'));
  expect(html.indexOf('Name')).toBeLessThan(html.indexOf('Styling &amp; fit'));
  expect(html).toContain('Cost, material &amp; care');
  expect(html).toContain('value="floral"'); expect(html).toContain('value="100% cotton"'); expect(html).toContain('value="Hand wash"'); expect(html).toContain('value="25"');
  expect(html).toContain('Preview sleeves'); expect(html).toContain('Confirmed wears');
 });
});
