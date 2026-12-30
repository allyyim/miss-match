import { describe, expect, it, vi } from 'vitest';
import { asTop, demoWardrobe, initialProfile, type Garment } from './model';
import { interpret, matchesGarment, ProfileService } from './services';

const piece = (name: string, category: Garment['category'] = 'top'): Garment => ({...demoWardrobe()[0], id: name, name, category, texture: '', silhouette: '', notes: ''});

describe('sweater and bodysuit categories', () => {
 it('counts every knitwear type as a sweater', () => {
  for (const name of ['Zip-up hoodie', 'Wool pullover', 'Ribbed knit', 'Knit top', 'Polo sweater', 'Button cardigan', 'Sweater vest'])
   expect(matchesGarment(piece(name), 'sweater'), name).toBe(true);
  expect(matchesGarment(piece('Poplin shirt'), 'sweater')).toBe(false);
  expect(matchesGarment(piece('Knit midi skirt', 'bottom'), 'sweater')).toBe(false);
  expect(interpret('a cosy pullover for work').required).toContain('sweater');
 });
 it('always treats a bodysuit as a top', () => {
  expect(asTop(piece('Black bodysuit', 'bottom')).category).toBe('top');
  expect(asTop(piece('Body suit', 'shoes')).category).toBe('top');
  expect(demoWardrobe().filter(g => /bodysuit/i.test(g.name)).every(g => g.category === 'top')).toBe(true);
 });
});

describe('missed sample pieces', () => {
 it('delivers pieces to profiles that already passed the version they were listed under', () => {
  const store = new Map<string, string>();
  vi.stubGlobal('localStorage', {getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => store.set(k, v)});
  const missed = ['black-halter-top', 'black-linen-micro-skort', 'pink-boatneck', 'white-boatneck'];
  const profile = initialProfile('my-profile');
  ProfileService.save({...profile, seedVersion: 32, wardrobe: demoWardrobe().filter(g => !missed.includes(g.id))});
  const ids = ProfileService.load('my-profile').wardrobe.map(g => g.id);
  for (const id of missed) expect(ids.filter(value => value === id), id).toHaveLength(1);
  vi.unstubAllGlobals();
 });
});
