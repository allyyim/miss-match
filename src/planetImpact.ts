import type { Category, Garment } from './model';

// Rounded footprint of making one new item: a rough estimate, not a life-cycle assessment of your garments.
export const newItemFootprint: Record<Category, {carbonKg: number; waterL: number; wasteKg: number}> = {
 top: {carbonKg: 7, waterL: 2700, wasteKg: 0.2},
 bottom: {carbonKg: 33.4, waterL: 3781, wasteKg: 0.6},
 shoes: {carbonKg: 14, waterL: 4000, wasteKg: 0.8}
};
// A new purchase is assumed to earn about this many wears, so each rewear displaces 1/30 of one.
export const WEARS_PER_NEW_ITEM = 30;

export function planetImpact(items: Garment[]) {
 const total = {rewears: 0, carbonKg: 0, waterL: 0, wasteKg: 0};
 for (const {category, wears} of items) {
  const rewears = Math.max(0, wears - 1), share = rewears / WEARS_PER_NEW_ITEM, footprint = newItemFootprint[category];
  total.rewears += rewears;
  total.carbonKg += share * footprint.carbonKg;
  total.waterL += share * footprint.waterL;
  total.wasteKg += share * footprint.wasteKg;
 }
 return total;
}

const amount = (value: number, digits = 1) => new Intl.NumberFormat('en-US', {maximumFractionDigits: digits}).format(value);
export const formatCarbon = (kg: number) => `${amount(kg)} kg`;
export const formatWater = (litres: number) => `${amount(litres, 0)} L`;
export const formatWaste = (kg: number) => kg < 1 ? `${amount(kg * 1000, 0)} g` : `${amount(kg)} kg`;
