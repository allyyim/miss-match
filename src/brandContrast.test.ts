import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const luminance = (hex: string) => {
 const values = [1,3,5].map(index => parseInt(hex.slice(index,index+2),16) / 255).map(value => value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4);
 return values[0] * 0.2126 + values[1] * 0.7152 + values[2] * 0.0722;
};
const contrast = (a: string, b: string) => {
 const [low, high] = [luminance(a), luminance(b)].sort((x,y) => x-y);
 return (high + 0.05) / (low + 0.05);
};

describe('brand palette contrast', () => {
 it('keeps core text colors above WCAG AA normal-text contrast', () => {
  const css = readFileSync('src/brand.css','utf8');
  const get = (name: string) => {
   const value = new RegExp(`--brand-${name}:(#[0-9a-f]{6})`, 'i').exec(css)?.[1];
   if (!value) throw new Error(`Missing brand token ${name}`);
   return value;
  };
  for (const name of ['ink','rose','lake']) expect(contrast(get(name),get('paper')), name).toBeGreaterThanOrEqual(4.5);
  expect(contrast('#78314f','#ffffff')).toBeGreaterThanOrEqual(4.5);
 });
 it('keeps wardrobe and style selection colors legible', () => {
  const css = readFileSync('src/wardrobeDesign.css','utf8');
  expect(css).toContain('#857a80');
  expect(contrast('#857a80','#ffffff')).toBeGreaterThanOrEqual(3);
  expect(contrast('#692d49','#f6eaf0')).toBeGreaterThanOrEqual(4.5);
 });
 it('keeps redesigned text and selected states above AA contrast', () => {
  const css = readFileSync('src/design-system.css','utf8');
  for (const color of ['#3f302b','#62504a','#8e1e47','#721838','#1d6670','#fffaf4','#fffdf9']) expect(css).toContain(color);
  for (const [foreground,background] of [['#3f302b','#fffdf9'],['#62504a','#fffaf4'],['#8e1e47','#ffffff'],['#721838','#f5e1e4'],['#1d6670','#fffdf9'],['#15545c','#e3f0ef']]) expect(contrast(foreground,background),`${foreground} on ${background}`).toBeGreaterThanOrEqual(4.5);
 });
 it('uses the same off-white backdrop for garment images', () => {
  const css = readFileSync('src/editorial-theme.css','utf8');
  expect(css).toMatch(/\.app \.garment \.image\s*\{\s*background:#fffaf6;/);
  expect(css).not.toMatch(/\.garment:nth-child\([^)]*\) \.image/);
 });
 it('keeps the editorial navigation and highlighted states readable', () => {
  const css = readFileSync('src/editorial-theme.css','utf8');
  for (const color of ['#512d3b','#fff8f1','#f5e1e4','#f2d5d8','#704454']) expect(css).toContain(color);
  for (const [foreground,background] of [['#fff8f1','#512d3b'],['#f2d5d8','#512d3b'],['#fff8f1','#704454'],['#512d3b','#f5e1e4']]) expect(contrast(foreground,background),`${foreground} on ${background}`).toBeGreaterThanOrEqual(4.5);
 });
 it('keeps the dreamy prompt and founder story text readable', () => {
  const css = readFileSync('src/editorial-theme.css','utf8');
  for (const color of ['#23464b','#33565b','#513446','#fff8f1','#f5e1e4']) expect(css).toContain(color);
  for (const [foreground,background] of [['#fff8f1','#23464b'],['#fff8f1','#33565b'],['#fff8f1','#513446'],['#f5e1e4','#512d3b'],['#3f302b','#fffaf6'],['#62504a','#fffaf6']]) expect(contrast(foreground,background),`${foreground} on ${background}`).toBeGreaterThanOrEqual(4.5);
 });
 it('keeps action dock button colors legible', () => {
  expect(contrast('#512d3b','#fffaf6')).toBeGreaterThanOrEqual(4.5);
  expect(contrast('#512d3b','#f5e1e4')).toBeGreaterThanOrEqual(4.5);
  expect(contrast('#ffffff','#721838')).toBeGreaterThanOrEqual(4.5);
 });
 it('keeps the outfit metric cards readable', () => {
  const css = readFileSync('src/editorial-theme.css','utf8');
  for (const [foreground,background] of [['#512d3b','#f5e1e4'],['#fff8f1','#512d3b'],['#f5e1e4','#512d3b'],['#23464b','#e3f0ef']]) {
   expect(css).toContain(foreground); expect(css).toContain(background);
   expect(contrast(foreground,background),`${foreground} on ${background}`).toBeGreaterThanOrEqual(4.5);
  }
 });
});
