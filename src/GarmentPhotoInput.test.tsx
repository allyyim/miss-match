import { describe, expect, it, vi } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { GarmentPhotoInput } from './GarmentPhotoInput';

describe('garment photo input', () => {
 it('offers an existing photo, camera, and an explicitly manual lookup', () => {
  const html = renderToStaticMarkup(<GarmentPhotoInput busy={false} onPhoto={vi.fn()}/>);
  expect(html).toContain('type="file"');
  expect(html).toContain('accept="image/*"');
  expect(html).toContain('Take a photo');
  expect(html).toContain('capture="environment"');
  expect(html).toContain('Choose Save piece');
  expect(html).toContain('does not search or send your photo automatically');
  expect(html).toContain('https://lens.google.com/');
 });
 it('disables photo acquisition while processing', () => {
  const html = renderToStaticMarkup(<GarmentPhotoInput busy={true} onPhoto={vi.fn()}/>);
  expect(html).toMatch(/type="file"[^>]*disabled/);
  expect(html).toMatch(/<button[^>]*disabled[^>]*>/);
  expect(html).toContain('role="status"');
 });
 it('shows preparation or storage errors inside the editor', () => {
  const html = renderToStaticMarkup(<GarmentPhotoInput busy={false} error="Could not save this piece." onPhoto={vi.fn()}/>);
  expect(html).toContain('role="alert"'); expect(html).toContain('Could not save this piece.');
 });
});
