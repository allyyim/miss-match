// Current weather and city search from Open-Meteo (no API key; free for non-commercial use, CC BY 4.0 attribution).
// Failures always throw WeatherError: conditions are never guessed or defaulted.
const GEOCODING_URL = 'https://geocoding-api.open-meteo.com/v1/search';
const FORECAST_URL = 'https://api.open-meteo.com/v1/forecast';
const CURRENT_FIELDS = 'temperature_2m,apparent_temperature,precipitation,rain,showers,snowfall,weather_code,wind_speed_10m';

export type Daypart = 'morning' | 'afternoon' | 'evening' | 'night';
export interface City { name: string; region?: string; country?: string; latitude: number; longitude: number; timezone: string; label: string }
export interface Coordinates { latitude: number; longitude: number }
export interface Conditions {
 temperatureC?: number; apparentTemperatureC?: number; rain?: boolean; snow?: boolean; windKmh?: number;
}
export interface CurrentWeather extends Conditions {
 source: 'open-meteo'; temperatureC: number; apparentTemperatureC: number; rain: boolean; snow: boolean; windKmh: number;
 precipitationMm: number; weatherCode: number; timezone: string; observedAt: string; fetchedAt: number; locationLabel?: string;
}
export interface ManualWeather extends Conditions { source: 'manual'; locationLabel?: string }
export interface LocalTime { timezone: string; hour: number; minute: number; daypart: Daypart; label: string }
export interface RecommendationContext { weather?: CurrentWeather | ManualWeather; localTime?: LocalTime }

export type WeatherErrorCode = 'invalid-input' | 'offline' | 'timeout' | 'aborted' | 'http' | 'invalid-response' | 'not-found' | 'location-unavailable';
export class WeatherError extends Error {
 constructor(readonly code: WeatherErrorCode, message: string, readonly status?: number) { super(message); this.name = 'WeatherError'; }
}
export interface RequestOptions { fetch?: typeof fetch; signal?: AbortSignal; timeoutMs?: number }

const isNumber = (value: unknown): value is number => typeof value === 'number' && Number.isFinite(value);
const validCoordinates = (latitude: unknown, longitude: unknown) => isNumber(latitude) && isNumber(longitude) && Math.abs(latitude) <= 90 && Math.abs(longitude) <= 180;

async function getJson(url: string, options: RequestOptions): Promise<Record<string, unknown>> {
 const request = options.fetch ?? globalThis.fetch;
 if (!request) throw new WeatherError('offline', 'Live weather is not supported in this browser. Enter conditions manually.');
 if (options.signal?.aborted) throw new WeatherError('aborted', 'The weather request was cancelled.');
 const controller = new AbortController(); let timedOut = false;
 const abort = () => controller.abort();
 options.signal?.addEventListener('abort', abort);
 const timer = setTimeout(() => { timedOut = true; abort(); }, options.timeoutMs ?? 8000);
 try {
  const response = await request(url, {signal: controller.signal});
  if (!response.ok) throw new WeatherError('http', `The weather service returned an error (${response.status}). Try again or enter conditions manually.`, response.status);
  let body: unknown;
  try { body = await response.json(); } catch (error) {
   if (controller.signal.aborted) throw error;
   throw new WeatherError('invalid-response', 'The weather service sent an unreadable response.');
  }
  if (!body || typeof body !== 'object') throw new WeatherError('invalid-response', 'The weather service sent an unreadable response.');
  return body as Record<string, unknown>;
 } catch (error) {
  if (error instanceof WeatherError) throw error;
  if (timedOut) throw new WeatherError('timeout', 'The weather request timed out. Try again or enter conditions manually.');
  if (options.signal?.aborted) throw new WeatherError('aborted', 'The weather request was cancelled.');
  throw new WeatherError('offline', 'Could not reach the weather service. Check your connection or enter conditions manually.');
 } finally {
  clearTimeout(timer); options.signal?.removeEventListener('abort', abort);
 }
}

export async function searchCities(query: string, options: RequestOptions & {count?: number; language?: string} = {}): Promise<City[]> {
 const name = query.trim();
 if (name.length < 2) throw new WeatherError('invalid-input', 'Enter at least two characters of a city name.');
 const params = new URLSearchParams({name, count: String(options.count ?? 5), language: options.language ?? 'en', format: 'json'});
 const body = await getJson(`${GEOCODING_URL}?${params}`, options);
 const results = body.results ?? [];
 if (!Array.isArray(results)) throw new WeatherError('invalid-response', 'The city search sent an unexpected response.');
 const cities = results.flatMap((raw): City[] => {
  if (!raw || typeof raw.name !== 'string' || typeof raw.timezone !== 'string' || !validCoordinates(raw.latitude, raw.longitude)) return [];
  const region = typeof raw.admin1 === 'string' ? raw.admin1 : undefined;
  const country = typeof raw.country === 'string' ? raw.country : undefined;
  return [{name: raw.name, region, country, latitude: raw.latitude, longitude: raw.longitude, timezone: raw.timezone, label: [...new Set([raw.name, region, country].filter(Boolean))].join(', ')}];
 });
 if (!cities.length) throw new WeatherError('not-found', `No city matched “${name}”. Check the spelling or enter conditions manually.`);
 return cities;
}

export async function getCurrentWeather(place: Coordinates & {label?: string}, options: RequestOptions & {now?: () => number} = {}): Promise<CurrentWeather> {
 if (!validCoordinates(place.latitude, place.longitude)) throw new WeatherError('invalid-input', 'Choose a valid location.');
 const params = new URLSearchParams({latitude: String(place.latitude), longitude: String(place.longitude), current: CURRENT_FIELDS, timezone: 'auto', temperature_unit: 'celsius', wind_speed_unit: 'kmh', precipitation_unit: 'mm'});
 const body = await getJson(`${FORECAST_URL}?${params}`, options);
 const current = (body.current ?? {}) as Record<string, unknown>;
 const number = (field: string): number => {
  const value = current[field];
  if (!isNumber(value)) throw new WeatherError('invalid-response', 'Current weather is incomplete for this location. Enter conditions manually.');
  return value;
 };
 if (typeof body.timezone !== 'string' || typeof current.time !== 'string') throw new WeatherError('invalid-response', 'Current weather is incomplete for this location. Enter conditions manually.');
 const code = number('weather_code');
 // WMO codes: 51-67 drizzle/rain, 71-77 snow, 80-82 rain showers, 85-86 snow showers, 95-99 thunderstorm.
 const rain = number('rain') > 0 || number('showers') > 0 || (code >= 51 && code <= 67) || (code >= 80 && code <= 82) || code >= 95;
 const snow = number('snowfall') > 0 || (code >= 71 && code <= 77) || code === 85 || code === 86;
 return {
  source: 'open-meteo', temperatureC: number('temperature_2m'), apparentTemperatureC: number('apparent_temperature'), rain, snow,
  windKmh: number('wind_speed_10m'), precipitationMm: number('precipitation'), weatherCode: code, timezone: body.timezone,
  observedAt: current.time, fetchedAt: (options.now ?? Date.now)(), locationLabel: place.label
 };
}

export function manualWeather(input: Conditions & {locationLabel?: string}): ManualWeather {
 for (const value of [input.temperatureC, input.apparentTemperatureC]) {
  if (value !== undefined && (!isNumber(value) || value < -90 || value > 60)) throw new WeatherError('invalid-input', 'Enter a temperature between -130°F and 140°F.');
 }
 if (input.windKmh !== undefined && (!isNumber(input.windKmh) || input.windKmh < 0)) throw new WeatherError('invalid-input', 'Enter a wind speed of zero or more.');
 return {...input, source: 'manual'};
}

export const daypartForHour = (hour: number): Daypart => hour >= 5 && hour < 12 ? 'morning' : hour >= 12 && hour < 17 ? 'afternoon' : hour >= 17 && hour < 21 ? 'evening' : 'night';

export const deviceTimezone = (): string => Intl.DateTimeFormat().resolvedOptions().timeZone;

// Works offline. Omit timezone to use the device's own timezone.
export function getLocalTime(timezone: string = deviceTimezone(), now: Date = new Date()): LocalTime {
 if (Number.isNaN(now.getTime())) throw new WeatherError('invalid-input', 'Could not read the current time.');
 let parts: Intl.DateTimeFormatPart[];
 try {
  if (!timezone) throw new RangeError('empty timezone');
  parts = new Intl.DateTimeFormat('en-US', {timeZone: timezone, hour: '2-digit', minute: '2-digit', hourCycle: 'h23'}).formatToParts(now);
 } catch { throw new WeatherError('invalid-input', `Unknown timezone “${timezone}”.`); }
 const part = (type: string) => Number(parts.find(p => p.type === type)?.value);
 const hour = part('hour') % 24, minute = part('minute');
 return {timezone, hour, minute, daypart: daypartForHour(hour), label: `${hour % 12 || 12}:${String(minute).padStart(2, '0')} ${hour < 12 ? 'AM' : 'PM'}`};
}

// Asks the browser for permission; call only from a user action.
export function getDeviceCoordinates(geolocation: Geolocation | undefined = globalThis.navigator?.geolocation, timeoutMs = 8000): Promise<Coordinates> {
 return new Promise((resolve, reject) => {
  const fail = (message: string) => reject(new WeatherError('location-unavailable', message));
  if (!geolocation) return fail('Location is not available in this browser. Search for a city instead.');
  geolocation.getCurrentPosition(
   ({coords}) => resolve({latitude: coords.latitude, longitude: coords.longitude}),
   error => fail(error.code === 1 ? 'Location permission was declined. Search for a city instead.' : 'Your location could not be determined. Search for a city instead.'),
   {timeout: timeoutMs, maximumAge: 600_000}
  );
 });
}
