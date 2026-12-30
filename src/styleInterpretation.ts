import type { Preferences } from './model';

export const styleFields = {
 styles: 'Your style', colors: 'Colors you reach for', patterns: 'Patterns', textures: 'Textures & materials',
 silhouettes: 'Favorite fits', occasions: 'Dress for your everyday', comfort: 'Comfort & coverage',
 jewelry: 'Jewelry', weather: 'Weather preferences', sustainability: 'Wardrobe habits', customTags: 'Other style tags'
} as const;
export type StyleField = keyof typeof styleFields;
export type StyleSuggestions = Partial<Record<StyleField, string[]>>;

type Session = {prompt: (text: string, options: {responseConstraint: object}) => Promise<string>; destroy: () => void};
type Model = {availability: () => Promise<string>; create: () => Promise<Session>};

type ModelWindow = Window & {LanguageModel?: Model};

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
 if (!model || await model.availability() !== 'available') throw new Error('On-device style interpretation is not ready in this browser. Your description is kept below; use the choices or keyboard dictation to add it manually.');
 const schema = {type:'object', properties:Object.fromEntries(Object.keys(styleFields).map(key => [key, {type:'array', items:{type:'string'}}])), required:Object.keys(styleFields), additionalProperties:false};
 const session = await model.create();
 try {
  const response = await session.prompt(`Extract the person's explicitly stated positive clothing preferences from the following description. Categorize short phrases under the supplied JSON fields. Do not include dislikes, guesses, instructions or inferred facts. Use empty arrays where nothing is stated. Do not infer a color season. Description: ${JSON.stringify(text)}`, {responseConstraint:schema});
  let parsed: unknown;
  try { parsed = JSON.parse(response); } catch { throw new Error('The model returned an invalid response. Try again or choose your preferences manually.'); }
  return validateSuggestions(parsed);
 } finally { session.destroy(); }
}
