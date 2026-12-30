import { describe, expect, it } from 'vitest';
import { demoWardrobe, initialProfile } from './model';
import { interpret, OutfitRecommendationService } from './services';
import { interpretStyleIntent } from './styleIntent';

const never = () => false;
const prompt = 'office siren + romantic twist outfit for girls night that shows off upper body gains';
const wardrobe = demoWardrobe();
const profile = {...initialProfile('my-profile'), wardrobe};
const pieces = (text: string) => OutfitRecommendationService.generate(profile, text).outfit!.items.map(id => wardrobe.find(g => g.id === id)!);

describe('compound styling requests', () => {
 it('separates the aesthetic, the accent, the occasion and the body focus', () => {
  const intent = interpret(prompt);
  expect(intent.styles).toEqual(['office siren']);
  expect(intent.accents).toEqual(['romantic']);
  expect(intent.occasions).not.toContain('work');
  expect(interpretStyleIntent(prompt, never)).toMatchObject({show: ['upper body'], cover: [], nightOut: true});
 });
 it('dresses the whole request', () => {
  const outfit = pieces(prompt);
  expect(outfit[0].sleeveLength).toBe('sleeveless');
  expect(outfit.some(g => g.styles.includes('office siren'))).toBe(true);
  expect(outfit.some(g => g.styles.includes('romantic'))).toBe(true);
  expect(OutfitRecommendationService.generate(profile, prompt).outfit!.explanation).toContain('shows off your upper body');
 });
 it('reads other body phrasing and respects covering or negation', () => {
  expect(interpretStyleIntent('highlight my arms and legs', never).show).toEqual(['upper body', 'legs']);
  expect(interpretStyleIntent('something to cover my arms', never)).toMatchObject({show: [], cover: ['upper body']});
  expect(interpretStyleIntent("don't show off my legs", never).show).toEqual([]);
  expect(interpretStyleIntent('back to work outfit', never).show).toEqual([]);
  expect(pieces('dinner look that hides my arms')[0].sleeveLength).toBe('long');
  expect(pieces('girls night, show off my legs')[1].silhouette).toMatch(/mini|micro|skort/i);
 });
});
