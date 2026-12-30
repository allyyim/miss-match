import { describe, expect, it } from 'vitest';
import { cutoutGarment, traceGarment, type Pixels } from './garmentTrace';
import { garmentArtwork } from './garmentArtwork';
import { demoWardrobe } from './model';

// A red shirt body with a blue stripe on a white backdrop.
function photo(): Pixels {
 const width = 60, height = 80, data = new Uint8ClampedArray(width * height * 4);
 for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
  const garment = x >= 10 && x < 50 && y >= 15 && y < 65;
  const color = !garment ? [250, 250, 250] : y >= 35 && y < 45 ? [20, 40, 200] : [180, 20, 30];
  data.set([...color, 255], (y * width + x) * 4);
 }
 return {data, width, height};
}

describe('uploaded garment processing', () => {
 it('removes the backdrop and crops to the garment', () => {
  const cutout = cutoutGarment(photo());
  expect([cutout.width, cutout.height]).toEqual([40, 50]);
  expect(cutout.data[3]).toBe(255);
 });
 it('keeps a photo whose garment cannot be separated from its backdrop', () => {
  const data = new Uint8ClampedArray(20 * 20 * 4).fill(255);
  expect(cutoutGarment({data, width: 20, height: 20}).data).toEqual(data);
 });
 it('draws the actual shades and pattern at the same proportions', () => {
  const svg = traceGarment(cutoutGarment(photo()));
  expect(svg).toContain('viewBox="0 0 40 50"');
  expect(svg).toContain('fill="#b4141e"');
  expect(svg).toContain('fill="#1428c8"');
 });
 it('shows the generated drawing for uploads and leaves unedited samples alone', () => {
  const sample = demoWardrobe()[0];
  const upload = {...sample, image: 'data:image/webp;base64,a', illustration: 'data:image/svg+xml,b'};
  expect(garmentArtwork(upload)).toBe(upload.illustration);
  expect(garmentArtwork(sample)).toContain('/illustration.svg');
 });
});
