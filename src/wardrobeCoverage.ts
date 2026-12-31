import type { Category, Garment } from './model';

const categories: {key: Category; label: string}[] = [
 {key:'top', label:'tops'}, {key:'bottom', label:'bottoms'}, {key:'shoes', label:'shoes'}
];

export function wardrobeGaps(wardrobe: Garment[]) {
 const missing = categories.filter(category => !wardrobe.some(item => item.category === category.key)).map(category => category.label);
 const occasions = new Map<string, {label:string; categories:Set<Category>}>();
 for (const item of wardrobe) for (const tag of item.occasions) {
  const label = tag.trim();
  if (!label) continue;
  const key = label.toLocaleLowerCase();
  const entry = occasions.get(key) ?? {label, categories:new Set<Category>()};
  entry.categories.add(item.category);
  occasions.set(key, entry);
 }
 const incomplete = [...occasions.values()].map(occasion => ({
  occasion:occasion.label,
  missing:categories.filter(category => !occasion.categories.has(category.key)).map(category => category.label)
 })).filter(occasion => occasion.missing.length > 0);
 const untagged = wardrobe.filter(item => !item.occasions.some(occasion => occasion.trim())).length;
 return {missing, incomplete, untagged};
}
