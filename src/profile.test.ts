import { afterEach, describe, expect, it, vi } from 'vitest';
import { existsSync } from 'node:fs';
import { initialProfile } from './model';
import { ProfileService } from './services';

afterEach(() => vi.unstubAllGlobals());
describe('profile persistence and sample assets', () => {
 it('adds the two new pieces once without changing Test User', () => {
  const stored = new Map<string,string>();
  vi.stubGlobal('localStorage', { getItem: (key:string) => stored.get(key) ?? null, setItem: (key:string,value:string) => stored.set(key,value) });
  const original = initialProfile('my-profile');
  original.wardrobe = original.wardrobe.filter(g => !['gray-argyle-collared-sweater','pale-pink-cropped-poplin-blouse'].includes(g.id));
  original.preferences.colors = 'personal edit'; original.seedVersion = undefined;
  const test = initialProfile('test-user'); test.preferences.styles = 'grunge';
  ProfileService.save(original); ProfileService.save(test);
  const migrated = ProfileService.load('my-profile');
  expect(migrated.wardrobe).toHaveLength(28);
  expect(migrated.preferences.colors).toBe('personal edit');
  expect(ProfileService.load('my-profile').wardrobe).toHaveLength(28);
  expect(ProfileService.load('test-user').wardrobe).toHaveLength(0);
  expect(ProfileService.load('test-user').preferences.styles).toBe('grunge');
  migrated.wardrobe = migrated.wardrobe.filter(g => g.id !== 'gray-argyle-collared-sweater');
  ProfileService.save(migrated);
  expect(ProfileService.load('my-profile').wardrobe).toHaveLength(27);
 });
 it('has a distinct local illustration for every sample', () => {
  const wardrobe = initialProfile('my-profile').wardrobe;
  expect(new Set(wardrobe.map(g => g.image)).size).toBe(28);
  for (const garment of wardrobe) expect(existsSync(`public${garment.image}`), garment.name).toBe(true);
 });
});
