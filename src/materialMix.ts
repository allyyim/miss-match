const naturalFibers = new Set(['cotton', 'linen', 'flax', 'hemp', 'wool', 'merino wool', 'cashmere', 'alpaca', 'silk']);
const otherFibers = new Set(['polyester', 'nylon', 'polyamide', 'acrylic', 'elastane', 'spandex', 'viscose', 'rayon', 'lyocell', 'modal']);

export function materialMix(material: string): number | undefined {
 const parts = material.toLowerCase().trim().split(/\s*[,;+]\s*/);
 let total = 0;
 let counted = 0;
 for (const part of parts) {
  const match = part.trim().match(/^(\d+(?:\.\d+)?)\s*%\s*(organic\s+|recycled\s+)?([a-z]+(?:\s+[a-z]+)?)$/);
  if (!match) return undefined;
  const percentage = Number(match[1]);
  const modifier = (match[2] ?? '').trim();
  const fiber = match[3];
  if (percentage <= 0 || percentage > 100 || (!naturalFibers.has(fiber) && !otherFibers.has(fiber)) || (modifier === 'organic' && !naturalFibers.has(fiber))) return undefined;
  total += percentage;
  if (modifier === 'recycled' || naturalFibers.has(fiber)) counted += percentage;
 }
 return Math.abs(total - 100) < 0.001 ? counted : undefined;
}
