import type { Preferences } from './model';

export const styleFields = {
 styles: 'Your style', colors: 'Colors you reach for', patterns: 'Patterns', textures: 'Textures & materials',
 silhouettes: 'Favorite fits', occasions: 'Dress for your everyday', comfort: 'Comfort & coverage',
 jewelry: 'Jewelry', weather: 'Weather preferences', sustainability: 'Wardrobe habits', customTags: 'Other style tags'
} as const;
export type StyleField = keyof typeof styleFields;
export type StyleSuggestions = Partial<Record<StyleField, string[]>>;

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

export function matchStylePreferences(text: string, choices: {key: StyleField; options: string[]}[]): StyleSuggestions {
 const normalize = (value: string) => value.toLocaleLowerCase().replace(/[’]/g,"'").replace(/[-–—]/g,' ');
 const clauses = normalize(text).split(/[.!?;\n]+|\b(?:but|however|although)\b/);
 const result: StyleSuggestions = {};
 for (const {key, options} of choices) {
  const matches = new Set<string>();
  for (const clause of clauses) {
   const spans: {start:number; end:number}[] = [];
   for (const option of [...options].sort((a,b) => b.length-a.length)) {
    const phrase = normalize(option).replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
    const pattern = new RegExp(`(^|[^a-z0-9])(${phrase})(?=$|[^a-z0-9])`, 'g');
    for (const match of clause.matchAll(pattern)) {
     const start = match.index! + match[1].length, end = start + match[2].length;
     if (spans.some(span => start < span.end && end > span.start)) continue;
     const prefix = clause.slice(0,start);
     if (/\b(?:no|not|never|avoid|avoiding|dislike|dislikes|hate|hates|without|except|don't|dont|doesn't|doesnt)\b/.test(prefix)) continue;
     matches.add(option); spans.push({start,end});
    }
   }
  }
  if (matches.size) result[key] = options.filter(option => matches.has(option));
 }
 return result;
}
