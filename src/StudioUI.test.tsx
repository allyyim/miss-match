import { afterEach, describe, expect, it, vi } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { initialProfile, type Outfit } from './model';
import { ProfileService, OutfitRecommendationService } from './services';
import { StudioMaterialSummary } from './StudioMaterialSummary';
import { StudioGenerateButton } from './StudioGenerateButton';
import { StudioDoll } from './StudioDoll';
import { WeatherSettings, WeatherStatus, type StudioWeatherState } from './StudioWeather';
import { cycleStudioPiece, generateStudioLook, studioPieceOptions } from './studioNavigation';
import type { RecommendationContext } from './weatherContext';

const profile = () => initialProfile('my-profile');
const items = () => ['ivory-shirt', 'black-trousers', 'black-boots'].map(id => profile().wardrobe.find(item => item.id === id)!);
const state = (overrides: Partial<StudioWeatherState> = {}): StudioWeatherState => ({city: undefined, weather: undefined, status: '', stale: false, context: {}, chooseCity: () => true, refresh: () => {}, ...overrides});
afterEach(() => { vi.restoreAllMocks(); vi.unstubAllGlobals(); });

describe('unified photographic Studio', () => {
 it('renders one photo-dressed swipeable doll with separate disclosures', async () => {
  vi.stubGlobal('window', {}); vi.stubGlobal('localStorage', {getItem: () => 'seen', setItem: () => {}, removeItem: () => {}});
  const p = profile(); p.currentOutfit = {id: 'look', items: ['ivory-shirt', 'black-trousers', 'black-boots'], prompt: 'Something romantic for dinner', explanation: 'A look', favorite: false, created: 1};
  vi.spyOn(ProfileService, 'load').mockReturnValue(p); vi.spyOn(ProfileService, 'save').mockImplementation(() => {});
  const {default: App} = await import('./App'); const html = renderToStaticMarkup(<App/>);
  expect(html).toContain('DRESS ME'); expect(html).not.toContain('Regenerate');
  expect(html).toContain('<span>You asked</span>“Something romantic for dinner”');
  expect(html).toMatch(/class="secondary dock-generate"[^>]*>.*Generate<\/button>/);
  expect(html).toContain('aria-controls="request-body"'); expect(html).toContain('Edit outfit request');
  for(const category of ['top','bottom','shoes']) expect(html).toContain(`Change ${category}; swipe or use left and right arrow keys`);
  expect(html).toContain('Previous top'); expect(html).toContain('Next shoes'); expect(html).toContain('Photo-based styling preview');
  expect(html).toMatch(/class="doll-active-piece"[^>]*><span>top<\/span><strong>White drapey twill button-up blouse<\/strong>/);
  expect(html.match(/class="avatar-illustration"/g)).toHaveLength(1);
  expect(html).not.toContain('piece-switcher'); expect(html).not.toContain('/illustrations/');
  expect(html).toContain('href="#outfit-insights"'); expect(html).toContain('Cost per wear, sustainability &amp; planet impact'); expect(html).toContain('id="outfit-insights"');
  expect(html.indexOf('piece-shoes')).toBeLessThan(html.indexOf('Outfit cost per wear'));
  expect(html.indexOf('Outfit cost per wear')).toBeLessThan(html.indexOf('Sustainability score'));
  expect(html).not.toContain('View on doll');
  expect(html).toContain('aria-describedby="doll-instructions"');
  expect(html.slice(html.indexOf('piece-top'), html.indexOf('Outfit cost per wear'))).not.toContain('garment-cost');
  expect(html).toContain('Save outfit'); expect(html).toContain('I wore this'); expect(html).toContain('Undo &amp; look options');
 });
 it('shows neighboring garment choices without duplicating a sole alternative', () => {
  const pieces = items();
  const top = {...pieces[0], id:'alternate-top', name:'Alternate top'};
  const html = renderToStaticMarkup(<StudioDoll items={[pieces[0],pieces[1],pieces[2]]} options={{top:[pieces[0],top],bottom:[pieces[1]],shoes:[pieces[2]]}} onChange={() => {}}/>);
  expect(html).toContain('aria-label="Choose Alternate top as top"');
  expect(html.match(/aria-label="Choose Alternate top as top"/g)).toHaveLength(1);
 });
 it('labels incomplete and complete composition without claiming an overall footprint', () => {
  const pieces = items(); pieces[0] = {...pieces[0], material: ''};
  let html = renderToStaticMarkup(<StudioMaterialSummary items={pieces} expanded={true} onToggle={() => {}}/>);
  expect(html).toContain('Composition incomplete'); expect(html).toContain('not independently verified'); expect(html).toContain('Shoes are excluded');
  pieces[0] = {...pieces[0], material: '100% recycled polyester'}; pieces[1] = {...pieces[1], material: '100% cotton'};
  html = renderToStaticMarkup(<StudioMaterialSummary items={pieces} expanded={false} onToggle={() => {}}/>);
  expect(html).toContain('65 / 100 · Good'); expect(html).toContain('recycled polyester'); expect(html).toContain('aria-expanded="false"');
 });
 it('routes both whole-look buttons through the randomized ranked generation API', () => {
  const p = profile(); const context: RecommendationContext = {weather: {source: 'manual', temperatureC: 4}};
  const generate = vi.spyOn(OutfitRecommendationService, 'generate').mockReturnValue({});
  const onGenerate = () => generateStudioLook(p, 'morning', context);
  for (const primary of [true, false]) {
   const button = StudioGenerateButton({primary, onGenerate});
   button.props.onClick();
  }
  expect(generate).toHaveBeenCalledTimes(2);
  for (const call of generate.mock.calls) expect(call).toEqual([p, 'morning', {}, [], {context}]);
 });
 it('passes the same weather context when listing and cycling pieces', () => {
  const p = profile(); const outfit: Outfit = {id: 'look', items: ['ivory-shirt', 'black-trousers', 'black-boots'], prompt: '', explanation: '', favorite: false, created: 1};
  const context: RecommendationContext = {weather: {source: 'manual', temperatureC: 4, rain: true}};
  const generate = vi.spyOn(OutfitRecommendationService, 'generate');
  studioPieceOptions(p, '', outfit, 'top', context); cycleStudioPiece(p, '', outfit, 'top', 1, context);
  expect(generate.mock.calls.length).toBeGreaterThan(1); expect(generate.mock.calls.every(call => call[4]?.context === context)).toBe(true);
 });
});

describe('weather controls', () => {
 it('explains city privacy, manual overrides and no-city behavior', () => {
  const html = renderToStaticMarkup(<WeatherSettings state={state()}/>);
  expect(html).toContain('precise device location is not requested'); expect(html).toContain('Search city'); expect(html).toContain('No city selected'); expect(html).toContain('Open-Meteo'); expect(html).toContain('override');
 });
 it('shows loading, failure and stale weather states without representing stale data as live', () => {
  const city = {name:'Seattle', label:'Seattle, US', latitude:47.6, longitude:-122.3, timezone:'America/Los_Angeles'};
  const weather = {source:'open-meteo' as const, temperatureC:12, apparentTemperatureC:10, rain:true, snow:false, windKmh:5, precipitationMm:1, weatherCode:61, timezone:city.timezone, observedAt:'2026-01-01T10:00', fetchedAt:1};
  expect(renderToStaticMarkup(<WeatherStatus state={state({city, status:'Loading live weather…'})}/>)).toContain('Loading live weather');
  const html = renderToStaticMarkup(<WeatherStatus state={state({city, weather, stale:true, status:'Offline. Live weather is unavailable.'})}/>);
  expect(html).toContain('Offline'); expect(html).toContain('Stale weather (not used)'); expect(html).toContain('Refresh weather');
 });
});
