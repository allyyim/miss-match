import { useEffect, useState, type FormEvent } from 'react';
import { getCurrentWeather, getLocalTime, searchCities, type City, type CurrentWeather, type RecommendationContext } from './weatherContext';
import type { Profile } from './model';
import { CloudSun, Info } from 'lucide-react';
import { SettingsGroup } from './SettingsGroup';

const STALE_MS = 60 * 60 * 1000;
const key = (id: Profile['id']) => `outfit-muse-weather-city:${id}`;
type CitySelection={id:Profile['id'];city?:City;error?:string};
function isCity(value:unknown):value is City {
 if(!value||typeof value!=='object')return false;
 return 'name' in value&&typeof value.name==='string'&&'label' in value&&typeof value.label==='string'&&'timezone' in value&&typeof value.timezone==='string'&&'latitude' in value&&typeof value.latitude==='number'&&Number.isFinite(value.latitude)&&Math.abs(value.latitude)<=90&&'longitude' in value&&typeof value.longitude==='number'&&Number.isFinite(value.longitude)&&Math.abs(value.longitude)<=180&&(!('region' in value)||value.region===undefined||typeof value.region==='string')&&(!('country' in value)||value.country===undefined||typeof value.country==='string');
}
const seattle: City = {name:'Seattle',region:'Washington',country:'United States',label:'Seattle, Washington, United States',timezone:'America/Los_Angeles',latitude:47.6062,longitude:-122.3321};
const newYork: City = {name:'New York',region:'New York',country:'United States',label:'New York, New York, United States',timezone:'America/New_York',latitude:40.7128,longitude:-74.006};
const defaultCities: Partial<Record<Profile['id'],City>> = {'my-profile':seattle,alice:newYork};
function storedCity(id: Profile['id']):CitySelection {
 try {
  const raw=localStorage.getItem(key(id));
  if(!raw)return {id,city:defaultCities[id]};
  if(raw==='null')return {id};
  const city:unknown=JSON.parse(raw);
  if(!isCity(city))return {id,error:'The saved city is invalid. Choose your city again in Settings.'};
  getLocalTime(city.timezone);
  return {id,city};
 } catch { return {id,error:'Could not load the saved city. Choose your city again in Settings.'}; }
}

export function useStudioWeather(profileId: Profile['id']) {
 const [selection, setSelection] = useState<CitySelection>(() => storedCity(profileId));
 const city = selection.id === profileId ? selection.city : undefined;
 const [weather, setWeather] = useState<CurrentWeather>();
 const [status, setStatus] = useState(selection.error??'');
 const [online, setOnline] = useState(() => typeof navigator === 'undefined' || navigator.onLine !== false);
 const [revision, setRevision] = useState(0);
 const [now, setNow] = useState(Date.now());
 useEffect(() => { const next=storedCity(profileId);setSelection(next);setWeather(undefined);setStatus(next.error??''); }, [profileId]);
 useEffect(() => {
  const updateOnline = () => setOnline(navigator.onLine !== false);
  window.addEventListener('online', updateOnline); window.addEventListener('offline', updateOnline);
  return () => { window.removeEventListener('online', updateOnline); window.removeEventListener('offline', updateOnline); };
 }, []);
 useEffect(() => {
  const timer = window.setInterval(() => setNow(Date.now()), 60_000);
  const forecastTimer=window.setInterval(()=>setRevision(value=>value+1),15*60_000);
  return () => {window.clearInterval(timer);window.clearInterval(forecastTimer);};
 }, []);
 useEffect(() => {
  if (!city) { setWeather(undefined); return; }
  if (!online) { setStatus('Offline. Live weather is unavailable.'); return; }
  const controller = new AbortController();
  setStatus('Loading live weather…');
  getCurrentWeather(city, {signal: controller.signal}).then(result => { setWeather(result); setStatus(''); }).catch(error => {
   if (!controller.signal.aborted) setStatus(error instanceof Error ? error.message : 'Weather is unavailable. Try again.');
  });
  return () => controller.abort();
 }, [city, revision, online]);
 const chooseCity = (next: City | undefined) => {
  try { if (next) localStorage.setItem(key(profileId), JSON.stringify(next)); else localStorage.setItem(key(profileId), 'null'); }
  catch { setStatus('Could not save your city in browser storage.'); return false; }
  setWeather(undefined); setStatus(''); setSelection({id: profileId, city: next}); return true;
 };
 let localTime: RecommendationContext['localTime'],timeError='';
 try { localTime = getLocalTime(city?.timezone, new Date(now)); } catch { timeError='Local time is unavailable. Check your device timezone or choose another city.'; }
 const stale = !!weather && (now - weather.fetchedAt >= STALE_MS || !!status || !online || selection.id !== profileId);
 const context: RecommendationContext = {localTime, weather: city && !stale ? weather : undefined};
 return {city, weather, status:status||timeError, stale, context, chooseCity, refresh: () => setRevision(value => value + 1)};
}
export type StudioWeatherState = ReturnType<typeof useStudioWeather>;

export function WeatherStatus({state}: {state: StudioWeatherState}) {
 const {city, weather, status, stale, context, refresh} = state;
 return <div className="studio-weather" aria-live="polite">
  <span>{context.localTime ? `${context.localTime.label} · ${context.localTime.daypart}${city ? ` in ${city.label}` : ' · device time'}` : 'Local time unavailable'}</span>
  <span>{!city ? 'No city selected — choose one in Settings for live weather.' : <>{status && `${status} `}{weather ? `${stale ? 'Stale weather (not used)' : 'Live weather'}: ${Math.round(weather.temperatureC * 9 / 5 + 32)}°F, feels like ${Math.round(weather.apparentTemperatureC * 9 / 5 + 32)}°F${weather.rain ? ', rain' : ''}${weather.snow ? ', snow' : ''}` : !status ? 'Loading live weather…' : ''}</>}</span>
  {!city&&status&&<span role="status">{status}</span>}
  <span className="weather-actions">
   {city && <button type="button" className="text-button" onClick={refresh}>Refresh weather</button>}
   <details className="weather-info"><summary aria-label="About live weather" title="About live weather"><Info size={16} aria-hidden="true"/></summary><small>Weather by Open-Meteo. Describe weather, temperature or time of day in your request to override it.</small></details>
  </span>
 </div>;
}

export function WeatherSettings({state}: {state: StudioWeatherState}) {
 const [query, setQuery] = useState(''); const [results, setResults] = useState<City[]>([]);
 const [message, setMessage] = useState(''); const [loading, setLoading] = useState(false);
 const search = async (event: FormEvent) => {
  event.preventDefault(); setLoading(true); setMessage(''); setResults([]);
  try { setResults(await searchCities(query)); } catch (error) { setMessage(error instanceof Error ? error.message : 'City search unavailable.'); }
  finally { setLoading(false); }
 };
 return <SettingsGroup icon={CloudSun} title="Weather & location" hint={state.city?.label ?? 'Choose a city for live weather'} open>
  <div className="settings-current"><p>Current city: <strong>{state.city?.label ?? 'None selected'}</strong></p>{state.city && <button type="button" className="text-button" onClick={() => state.chooseCity(undefined)}>Clear city</button>}</div>
  <form className="weather-search" onSubmit={search}><label htmlFor="weather-city">Search city</label><div><input id="weather-city" value={query} onChange={event => setQuery(event.target.value)} placeholder="City name"/><button type="submit" className="secondary" disabled={loading}>{loading ? 'Searching…' : 'Search'}</button></div></form>
  {message && <p role="alert">{message}</p>}{results.length > 0 && <ul className="weather-results">{results.map(city => <li key={`${city.latitude},${city.longitude}`}><button type="button" onClick={() => { if (state.chooseCity(city)) { setResults([]); setQuery(''); } }}>{city.label}</button></li>)}</ul>}
  <WeatherStatus state={state}/>
  <p className="settings-note">Your city stays in this browser for this profile. City searches and forecasts are sent to Open-Meteo; precise device location is not requested. Live weather is free for non-commercial use from <a href="https://open-meteo.com/" target="_blank" rel="noreferrer">Open-Meteo</a>. When unavailable or stale, it is not used; enter conditions in your request instead.</p>
 </SettingsGroup>;
}
