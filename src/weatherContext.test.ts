import { describe, expect, it, vi } from 'vitest';
import { daypartForHour, getCurrentWeather, getDeviceCoordinates, getLocalTime, manualWeather, searchCities } from './weatherContext';

const reply = (body: unknown, status = 200) => vi.fn(async () => new Response(typeof body === 'string' ? body : JSON.stringify(body), {status})) as unknown as typeof fetch;
const current = {time: '2026-12-29T14:00', temperature_2m: 4, apparent_temperature: 1, precipitation: 0.4, rain: 0.4, showers: 0, snowfall: 0, weather_code: 61, wind_speed_10m: 35};
const place = {latitude: 51.5, longitude: -0.12, label: 'London'};

describe('weather context', () => {
 it('searches cities and reports no match', async () => {
  const fetch = reply({results: [{name: 'Paris', admin1: 'Île-de-France', country: 'France', latitude: 48.85, longitude: 2.35, timezone: 'Europe/Paris'}]});
  expect((await searchCities(' Paris ', {fetch}))[0]).toMatchObject({label: 'Paris, Île-de-France, France', timezone: 'Europe/Paris'});
  expect(vi.mocked(fetch).mock.calls[0][0]).toContain('geocoding-api.open-meteo.com/v1/search?name=Paris');
  await expect(searchCities('Zzzz', {fetch: reply({})})).rejects.toMatchObject({code: 'not-found'});
  await expect(searchCities('a', {fetch})).rejects.toMatchObject({code: 'invalid-input'});
 });
 it('maps current conditions', async () => {
  const fetch = reply({timezone: 'Europe/London', current});
  expect(await getCurrentWeather(place, {fetch, now: () => 5})).toMatchObject({source: 'open-meteo', temperatureC: 4, apparentTemperatureC: 1, rain: true, snow: false, windKmh: 35, timezone: 'Europe/London', fetchedAt: 5, locationLabel: 'London'});
 });
 it('fails explicitly instead of guessing', async () => {
  const fails = (fetch: typeof globalThis.fetch, code: string) => expect(getCurrentWeather(place, {fetch})).rejects.toMatchObject({code});
  await fails(reply({}, 503), 'http');
  await fails(reply('<html>'), 'invalid-response');
  await fails(reply({timezone: 'UTC', current: {...current, temperature_2m: null}}), 'invalid-response');
  await fails(vi.fn(async () => { throw new TypeError('down'); }) as unknown as typeof fetch, 'offline');
  const hang = ((_: string, init: RequestInit) => new Promise((_, reject) => init.signal!.addEventListener('abort', () => reject(new Error('abort'))))) as unknown as typeof fetch;
  await expect(getCurrentWeather(place, {fetch: hang, timeoutMs: 5})).rejects.toMatchObject({code: 'timeout'});
  const controller = new AbortController(); const pending = getCurrentWeather(place, {fetch: hang, signal: controller.signal}); controller.abort();
  await expect(pending).rejects.toMatchObject({code: 'aborted'});
 });
 it('computes local time and dayparts offline', () => {
  const now = new Date('2026-12-29T22:18:00Z');
  expect(getLocalTime('America/Los_Angeles', now)).toMatchObject({hour: 14, minute: 18, daypart: 'afternoon', label: '2:18 PM'});
  expect(getLocalTime('Asia/Tokyo', now).daypart).toBe('morning');
  expect(() => getLocalTime('Nowhere/City', now)).toThrow('Unknown timezone');
  expect([4, 5, 12, 17, 21].map(daypartForHour)).toEqual(['night', 'morning', 'afternoon', 'evening', 'night']);
 });
 it('validates manual conditions and reports denied location', async () => {
  expect(manualWeather({temperatureC: 10})).toEqual({source: 'manual', temperatureC: 10});
  expect(() => manualWeather({temperatureC: 200})).toThrow('between');
  const denied = {getCurrentPosition: (_: unknown, error: (e: {code: number}) => void) => error({code: 1})} as unknown as Geolocation;
  await expect(getDeviceCoordinates(denied)).rejects.toMatchObject({code: 'location-unavailable'});
 });
});
