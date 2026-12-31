import { describe, expect, it, vi } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { availableColors } from './colorFamilies';
import { initialProfile } from './model';
import { groupWardrobe } from './wardrobeGroups';
import { WardrobeFilters } from './WardrobeFilters';

const wardrobe = initialProfile('my-profile').wardrobe;
const sections = groupWardrobe(wardrobe);
const colors = availableColors(wardrobe.map(item => item.color));
const props = {owner:'Alison', demo:true, allowAdd:false, query:'', onQueryChange:vi.fn(), sections, activeSection:'all', onSectionChange:vi.fn(), colors, activeColor:'all', onColorChange:vi.fn(), onClear:vi.fn(), onAdd:vi.fn()};

describe('wardrobe filters', () => {
 it('hides additions for Alison but retains them for a personal wardrobe', () => {
  const demo = renderToStaticMarkup(<WardrobeFilters {...props}/>);
  expect(demo).not.toContain('Add a piece'); expect(demo).toContain('maintained by the site admin');
  const personal = renderToStaticMarkup(<WardrobeFilters {...props} demo={false} allowAdd={true}/>);
  expect(personal).toContain('Add a piece');
 });
 it('labels search, category and color and shows the total', () => {
  const html = renderToStaticMarkup(<WardrobeFilters {...props}/>);
  expect(html).toContain('for="wardrobe-search"');
  expect(html).toContain('<legend>Category</legend>');
  expect(html).toContain('<legend>Color</legend>');
  expect(html).toContain('White &amp; cream');
  expect(html).toContain(`${wardrobe.length} pieces found`);
  expect(html).toContain('aria-pressed="true"');
  expect(html).toContain('<details class="wardrobe-filter-disclosure"><summary>');
  expect(html).toContain('Category &amp; color');
  expect(html).not.toContain('Clear filters');
  expect(html).toContain('Explore wardrobe gaps');
 });
 it('reports the selected category count and offers a reset', () => {
  const section = sections[0];
  const html = renderToStaticMarkup(<WardrobeFilters {...props} activeSection={section.id}/>);
  expect(html).toContain(`${section.items.length} ${section.items.length === 1 ? 'piece' : 'pieces'} found`);
  expect(html).toContain('Clear filters');
  expect(html).toContain(`: ${section.label}`);
  expect(html).not.toContain('Explore wardrobe gaps');
 });
 it('keeps search and reset accessible when there are no matches', () => {
  const html = renderToStaticMarkup(<WardrobeFilters {...props} query="no match" sections={[]}/>);
  expect(html).toContain('0 pieces found');
  expect(html).toContain('Clear filters');
  expect(html).toContain('type="search"');
 });
});
