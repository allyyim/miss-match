import { describe, expect, it } from 'vitest';
import { emptyPreferences } from './model';
import { applyStyleSuggestions, matchStylePreferences, type StyleField } from './styleInterpretation';

const choices: {key: StyleField; options: string[]}[] = [
 {key:'colors', options:['black','teal','warm teal','cream']},
 {key:'styles', options:['romantic','classic']},
 {key:'silhouettes', options:['wide-leg']}
];
describe('style interpretation', () => {
 it('merges selected suggestions without losing existing values or duplicating case-insensitively', () => {
  const preferences = {...emptyPreferences(), colors:'Black, cream', styles:'classic'};
  const updated = applyStyleSuggestions(preferences, {colors:['black','teal'], styles:['romantic']});
  expect(updated.colors).toBe('Black, cream, teal'); expect(updated.styles).toBe('classic, romantic'); expect(preferences.colors).toBe('Black, cream');
 });
 it('matches existing choices case-insensitively and prefers the longest phrase', () => {
  expect(matchStylePreferences('Romantic, warm teal and wide leg', choices)).toEqual({colors:['warm teal'], styles:['romantic'], silhouettes:['wide-leg']});
 });
 it('skips negated phrases while finding matches after a contrast', () => {
  expect(matchStylePreferences("I don't like black or cream but love teal and classic", choices)).toEqual({colors:['teal'], styles:['classic']});
  expect(matchStylePreferences('avoid teal; romantic', choices)).toEqual({styles:['romantic']});
  expect(matchStylePreferences('cream except black', choices)).toEqual({colors:['cream']});
 });
 it('does not match words inside other words or invent preferences', () => {
  expect(matchStylePreferences('a blackbird and classical music', choices)).toEqual({});
  expect(matchStylePreferences('', choices)).toEqual({});
 });
});
