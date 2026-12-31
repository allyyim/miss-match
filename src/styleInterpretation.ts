import type { Preferences } from './model';

export const styleFields = {
 styles: 'Your style', colors: 'Colors you reach for', patterns: 'Patterns', textures: 'Textures & materials',
 silhouettes: 'Favorite fits', occasions: 'Dress for your everyday', comfort: 'Comfort & coverage',
 jewelry: 'Jewelry', weather: 'Weather preferences', sustainability: 'Wardrobe habits', customTags: 'Other style tags'
} as const;
export type StyleField = keyof typeof styleFields;
export type StyleSuggestions = Partial<Record<StyleField, string[]>>;

type Session = {prompt: (text: string, options: {responseConstraint: object}) => Promise<string>; destroy: () => void};
type DownloadMonitor = {addEventListener: (type: 'downloadprogress', listener: (event: {loaded: number}) => void) => void};
type Model = {availability: () => Promise<string>; create: (options?: {monitor: (monitor: DownloadMonitor) => void}) => Promise<Session>};

type ModelWindow = Window & {LanguageModel?: Model};

export async function styleModelAvailability(): Promise<string> {
 const model = (window as ModelWindow).LanguageModel;
 return model ? model.availability() : 'unavailable';
}

export async function prepareStyleModel(onProgress: (progress: number) => void): Promise<void> {
 const model = (window as ModelWindow).LanguageModel;
 if (!model) throw new Error('On-device style interpretation is not supported in this browser. Your description remains available to copy or enter manually.');
 const session = await model.create({monitor: monitor => monitor.addEventListener('downloadprogress', event => onProgress(event.loaded))});
 session.destroy();
}

export function validateSuggestions(input: unknown): StyleSuggestions {
 if (!input || typeof input !== 'object' || Array.isArray(input)) throw new Error('The model returned an invalid response. Try again or choose your preferences manually.');
 const record: Record<string, unknown> = Object.fromEntries(Object.entries(input));
 const result: StyleSuggestions = {};
 for (const key of Object.keys(styleFields) as StyleField[]) {
  const value = record[key];
  if (value === undefined) continue;
  if (!Array.isArray(value) || value.some(entry => typeof entry !== 'string')) throw new Error('The model returned an invalid response. Try again or choose your preferences manually.');
  result[key] = [...new Set(value.map(entry => entry.trim()).filter(entry => entry && entry.length <= 100 && !entry.includes(',')))].slice(0, 20);
 }
 return result;
}

export function applyStyleSuggestions(preferences: Preferences, suggestions: StyleSuggestions): Preferences {
 const next = {...preferences};
 for (const key of Object.keys(styleFields) as StyleField[]) {
  if (!suggestions[key]?.length) continue;
  const values = next[key].split(',').map(value => value.trim()).filter(Boolean);
  for (const value of suggestions[key] ?? []) if (!values.some(existing => existing.toLocaleLowerCase() === value.toLocaleLowerCase())) values.push(value);
  next[key] = values.join(', ');
 }
 return next;
}

export async function interpretStyle(text: string): Promise<StyleSuggestions> {
 const model = (window as ModelWindow).LanguageModel;
 if (!model) throw new Error('This browser does not provide an on-device language model. Your description is still here; try a supported browser or choose preferences below.');
 const availability = await model.availability();
 if (availability === 'downloadable' || availability === 'downloading') throw new Error('The on-device model needs to be set up first. Use the setup button above; your description is still here.');
 if (availability !== 'available') throw new Error('The on-device model is unavailable on this device. Your description is still here; choose preferences below or try a supported device.');
 const schema = {type:'object', properties:Object.fromEntries(Object.entries(styleFields).map(([key,label]) => [key, {type:'array', description:label, items:{type:'string'}}])), required:Object.keys(styleFields), additionalProperties:false};
 const session = await model.create();
 try {
  const categories = Object.entries(styleFields).map(([key,label]) => `${key}: ${label}`).join('; ');
  const response = await session.prompt(`Extract the person's explicitly stated positive clothing preferences from the following description. Categorize each short phrase in the appropriate JSON field: ${categories}. Use the original specific words where possible. Do not include dislikes, guesses, instructions or inferred facts. Use empty arrays where nothing is stated. Do not infer a color season. Description: ${JSON.stringify(text)}`, {responseConstraint:schema});
  let parsed: unknown;
  try { parsed = JSON.parse(response); } catch { throw new Error('The model returned an invalid response. Try again or choose your preferences manually.'); }
  return validateSuggestions(parsed);
 } finally { session.destroy(); }
}
