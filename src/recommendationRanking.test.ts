import { describe, expect, it, vi } from 'vitest';
import { initialProfile, type Category, type Garment, type Profile } from './model';
import { OutfitRecommendationService } from './services';
import { getLocalTime, manualWeather } from './weatherContext';

const {recommend, generate} = OutfitRecommendationService;
const piece = (id: string, category: Category, extra: Partial<Garment> = {}): Garment => ({
 id, name: id, category, image: '', color: 'black', pattern: 'solid', texture: 'woven', styles: [], seasons: [], occasions: [], warmth: 'unknown',
 material: '', silhouette: '', notes: '', currency: 'USD', wears: 0, sample: false, favorite: false, ...extra
});
function closet(...wardrobe: Garment[]): Profile {
 return {...initialProfile('test-user'), wardrobe};
}
const basics = () => [piece('bottom', 'bottom'), piece('shoes', 'shoes')];
const tops = (count: number) => Array.from({length: count}, (_, i) => piece(`top${i}`, 'top'));

describe('exhaustive ranking', () => {
 it('scores every eligible combination and exposes ordered dimensions', () => {
  const p = initialProfile('my-profile');
  const count = (category: Category) => p.wardrobe.filter(g => g.category === category).length;
  const {ranked} = recommend(p, '');
  expect(ranked).toHaveLength(count('top') * count('bottom') * count('shoes'));
  expect(new Set(ranked.map(r => r.items.join('|'))).size).toBe(ranked.length);
  ranked.forEach((r, i) => {
   expect(r.rank).toBe(i + 1);
   expect(r.score).toBeCloseTo(Object.values(r.dimensions).reduce((a, b) => a + b, 0));
   if (i) expect(r.score).toBeLessThanOrEqual(ranked[i - 1].score);
  });
  expect(Object.keys(ranked[0].dimensions).sort()).toEqual(['color','fabric','feedback','mood','personal','request','silhouette','style','timeOfDay','variety','weather']);
 });
 it('honors locks, exclusions and inclusions across all candidates', () => {
  const p = initialProfile('my-profile');
  const result = recommend(p, 'style my houndstooth skirt without boots', {top: 'ivory-shirt'}, ['nine-west-flats']);
  for (const r of result.ranked) {
   expect(r.items.slice(0, 2)).toEqual(['ivory-shirt', 'houndstooth-skirt']);
   expect(r.items[2]).not.toMatch(/boots|nine-west/);
  }
  expect(result.ranked.length).toBeGreaterThan(0);
  expect(recommend(p, 'a satin camisole')).toMatchObject({ranked: [], candidates: [], error: expect.any(String)});
 });
});

describe('random top band', () => {
 it('maps random boundaries onto at most five leaders', () => {
  const p = closet(...tops(8), ...basics());
  const pick = (value: number) => recommend(p, '', {}, [], {random: () => value}).selected!.rank;
  expect(recommend(p, '').candidates).toHaveLength(5);
  expect([0, 0.19, 0.2, 0.5, 0.999999, 1].map(pick)).toEqual([1, 1, 2, 3, 5, 5]);
 });
 it('handles fewer than three combinations', () => {
  for (const size of [1, 2]) {
   const result = recommend(closet(...tops(size), ...basics()), '', {}, [], {random: () => 0.999});
   expect(result.candidates).toHaveLength(size);
   expect(result.selected!.rank).toBe(size);
  }
 });
 it('uses Math.random in production and keeps legacy generate deterministic', () => {
  const p = closet(...tops(5), ...basics());
  const random = vi.spyOn(Math, 'random').mockReturnValue(0.99);
  expect(recommend(p, '').outfit!.items[0]).toBe('top4');
  expect(generate(p, '', {}, [], {}).outfit!.items[0]).toBe('top4');
  expect(generate(p, '').outfit!.items[0]).toBe('top0');
  expect(generate(p, '', {}, [], {random: () => 0.5}).outfit!.items[0]).toBe('top2');
  random.mockRestore();
 });
 it('never randomizes into a clash or away from the requested occasion', () => {
  const red = piece('red', 'top', {color: 'red'});
  const clash = closet(red, piece('green', 'bottom', {color: 'green'}), piece('black', 'bottom'), piece('shoes', 'shoes'));
  expect(recommend(clash, '').candidates.map(c => c.items[1])).toEqual(['black']);
  expect(recommend(clash, '').ranked.find(r => r.items[1] === 'green')!.colorClash).toBe(true);
  expect(recommend(clash, '', {bottom: 'green'}).outfit!.items[1]).toBe('green');
  const work = closet(piece('office', 'top', {occasions: ['work']}), piece('other', 'top'), ...basics());
  expect(recommend(work, 'for work').candidates.map(c => c.items[0])).toEqual(['office']);
 });
});

describe('ranking signals', () => {
 const first = (p: Profile, prompt = '', options = {}) => recommend(p, prompt, {}, [], {random: () => 0, ...options});
 it('personalizes through preferences and feedback', () => {
  const p = closet(piece('plain', 'top'), piece('loved', 'top', {texture: 'satin'}), ...basics());
  p.preferences.textures = 'satin';
  expect(first(p).outfit!.items[0]).toBe('loved');
  p.preferences.textures = ''; p.feedback = {loved: 2};
  expect(first(p).outfit!.items[0]).toBe('loved');
 });
 it('rewards balanced silhouettes and coherent patterns', () => {
  const p = closet(piece('top', 'top', {silhouette: 'oversized', pattern: 'floral'}), piece('wide', 'bottom', {silhouette: 'wide-leg', pattern: 'houndstooth'}), piece('straight', 'bottom', {silhouette: 'straight'}), piece('shoes', 'shoes'));
  const {ranked} = first(p);
  expect(ranked[0].items[1]).toBe('straight');
  expect(ranked[0].dimensions.silhouette).toBeGreaterThan(ranked[1].dimensions.silhouette);
  expect(ranked[0].dimensions.fabric).toBeGreaterThan(ranked[1].dimensions.fabric);
 });
 it('uses supplied weather, but the request wins over it', () => {
  const p = closet(piece('light', 'top', {warmth: 'light'}), piece('warm', 'top', {warmth: 'warm'}), ...basics());
  const cold = {context: {weather: manualWeather({temperatureC: 2, rain: true})}};
  const result = first(p, '', cold);
  expect(result.outfit!.items[0]).toBe('warm');
  expect(result.outfit!.explanation).toContain('Conditions you entered: 36°F, rain.');
  expect(result.outfit!.explanation).not.toContain('not live weather');
  expect(first(p, 'hot day', cold).outfit!.items[0]).toBe('light');
  expect(first(p, '30°C', cold).outfit!.items[0]).toBe('light');
  expect(first(p, '', {context: {weather: manualWeather({temperatureC: 31})}}).outfit!.items[0]).toBe('light');
 });
 it('lets stated dry, warm or calm conditions override live weather', () => {
  const p = closet(piece('light', 'top', {warmth: 'light'}), piece('warm', 'top', {warmth: 'warm'}), piece('red', 'top', {color: 'red', texture: 'knit'}), piece('yellow', 'top', {color: 'yellow'}), ...basics());
  const storm = {context: {weather: manualWeather({temperatureC: -3, rain: true, snow: true, windKmh: 50})}};
  const explain = (prompt: string) => first(p, prompt, storm).outfit!.explanation;
  for (const prompt of ['sunny day', 'dry and calm', 'no rain today']) expect(explain(prompt)).not.toContain('add rain protection');
  expect(explain('sunny')).not.toContain('Check traction');
  expect(explain('dry and calm')).not.toContain('wind protection');
  for (const prompt of ['warm', 'a warm day', 'hot', "it's mild outside", '22°C']) {
   expect(explain(prompt)).not.toContain('Check traction');
   expect(explain(prompt)).not.toContain('cooler conditions');
   expect(explain(prompt)).toContain('Conditions stated in your request take priority.');
  }
  expect(explain('warm')).toContain('add rain protection');
  for (const prompt of ['warm red knit', 'warm layers', 'sunny yellow', 'not dry']) {
   expect(explain(prompt)).toContain('cooler conditions');
   expect(explain(prompt)).toContain('add rain protection');
  }
 });
 it('uses local time of day, but the requested daypart wins', () => {
  const p = closet(piece('day', 'top', {occasions: ['work']}), piece('late', 'top', {occasions: ['evening']}), ...basics());
  const at = (time: string) => ({context: {localTime: getLocalTime('UTC', new Date(`2026-06-01T${time}:00Z`))}});
  expect(first(p, '', at('09:00')).outfit!.items[0]).toBe('day');
  expect(first(p, '', at('19:00')).outfit!.items[0]).toBe('late');
  expect(first(p, 'tonight', at('09:00')).outfit!.items[0]).toBe('late');
  expect(first(p, 'for work', at('22:00')).outfit!.items[0]).toBe('day');
 });
});
