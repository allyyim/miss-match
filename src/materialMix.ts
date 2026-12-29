const naturalFibers = new Set(['cotton', 'linen', 'flax', 'hemp', 'wool', 'merino wool', 'cashmere', 'alpaca', 'silk']);
const otherFibers = new Set(['polyester', 'nylon', 'polyamide', 'acrylic', 'elastane', 'spandex', 'viscose', 'rayon', 'lyocell', 'modal']);

export interface MaterialBreakdown { natural:number; recycled:number; other:number; fibers:{name:string;percentage:number}[] }
export function materialBreakdown(material: string): MaterialBreakdown | undefined {
 const parts = material.toLowerCase().trim().split(/\s*[,;+]\s*/);
 let total = 0;
 const result:MaterialBreakdown={natural:0,recycled:0,other:0,fibers:[]};
 for (const part of parts) {
  const match = part.trim().match(/^(\d+(?:\.\d+)?)\s*%\s*(organic\s+|recycled\s+)?([a-z]+(?:\s+[a-z]+)?)$/);
  if (!match) return undefined;
  const percentage = Number(match[1]);
  const modifier = (match[2] ?? '').trim();
  const fiber = match[3];
  if (percentage <= 0 || percentage > 100 || (!naturalFibers.has(fiber) && !otherFibers.has(fiber)) || (modifier === 'organic' && !naturalFibers.has(fiber))) return undefined;
  total += percentage;
  const category=modifier==='recycled'?'recycled':naturalFibers.has(fiber)?'natural':'other';
  result[category]+=percentage;
  result.fibers.push({name:`${modifier?`${modifier} `:''}${fiber}`,percentage});
 }
 return Math.abs(total - 100) < 0.001 ? result : undefined;
}
export function materialMix(material: string): number | undefined {
 const breakdown=materialBreakdown(material);
 return breakdown ? breakdown.natural+breakdown.recycled : undefined;
}
