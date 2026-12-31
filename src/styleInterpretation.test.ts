import { afterEach, describe, expect, it, vi } from 'vitest';
import { emptyPreferences } from './model';
import { applyStyleSuggestions, interpretStyle, prepareStyleModel, styleModelAvailability, validateSuggestions } from './styleInterpretation';

afterEach(() => vi.unstubAllGlobals());
describe('style interpretation', () => {
 it('merges suggestions without removing existing values or duplicating case-insensitively', () => {
  const preferences = {...emptyPreferences(), colors:'Black, cream', styles:'classic'};
  const updated = applyStyleSuggestions(preferences, {colors:['black','teal'], styles:['romantic']});
  expect(updated.colors).toBe('Black, cream, teal'); expect(updated.styles).toBe('classic, romantic'); expect(preferences.colors).toBe('Black, cream');
 });
 it('rejects invalid data and ignores unknown keys and unsafe comma-separated entries', () => {
  expect(() => validateSuggestions({colors:'blue'})).toThrow('invalid response');
  expect(validateSuggestions({colors:['teal','blue, red',''], extra:['ignored']})).toEqual({colors:['teal']});
 });
 it('uses the available on-device model with a structured response and releases it', async () => {
  const destroy = vi.fn(); const prompt = vi.fn().mockResolvedValue(JSON.stringify({colors:['burgundy'], styles:['romantic']}));
  vi.stubGlobal('window', {LanguageModel:{availability:async () => 'available', create:async () => ({prompt, destroy})}});
  expect(await interpretStyle('I love burgundy and romantic clothes')).toEqual({colors:['burgundy'], styles:['romantic']});
  expect(prompt.mock.calls[0][1].responseConstraint.type).toBe('object'); expect(destroy).toHaveBeenCalledOnce();
 });
 it('explains when a model is unavailable without calling a remote service', async () => {
  vi.stubGlobal('window', {});
  expect(await styleModelAvailability()).toBe('unavailable');
  await expect(interpretStyle('hello')).rejects.toThrow('does not provide an on-device language model');
  await expect(prepareStyleModel(() => {})).rejects.toThrow('not supported');
 });
 it.each(['downloadable', 'downloading'])('explains setup when the model is %s', async availability => {
  vi.stubGlobal('window', {LanguageModel:{availability:async () => availability}});
  await expect(interpretStyle('I like teal')).rejects.toThrow('setup button');
 });
 it('explains when a browser model cannot run on the device', async () => {
  vi.stubGlobal('window', {LanguageModel:{availability:async () => 'unavailable'}});
  await expect(interpretStyle('I like teal')).rejects.toThrow('unavailable on this device');
 });
 it('sets up a downloadable model on request, reports progress, and releases it', async () => {
  const destroy = vi.fn(), progress = vi.fn();
  const create = vi.fn(async (options: {monitor: (monitor: {addEventListener: (type: string, callback: (event: {loaded:number}) => void) => void}) => void}) => {
   options.monitor({addEventListener: (_type, callback) => callback({loaded: 0.5})});
   return {destroy};
  });
  vi.stubGlobal('window', {LanguageModel:{availability:async () => 'downloadable', create}});
  expect(await styleModelAvailability()).toBe('downloadable');
  await prepareStyleModel(progress);
  expect(create).toHaveBeenCalledOnce(); expect(progress).toHaveBeenCalledWith(0.5); expect(destroy).toHaveBeenCalledOnce();
 });
 it('releases the model if parsing fails', async () => {
  const destroy = vi.fn();
  vi.stubGlobal('window', {LanguageModel:{availability:async () => 'available', create:async () => ({prompt:async () => 'not JSON', destroy})}});
  await expect(interpretStyle('hello')).rejects.toThrow(); expect(destroy).toHaveBeenCalledOnce();
 });
});
