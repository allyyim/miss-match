import { describe, expect, it } from 'vitest';
import { materialBreakdown, materialMix } from './materialMix';

describe('material mix', () => {
 it('calculates the share of natural and recycled fibers from complete compositions', () => {
  expect(materialMix('100% cotton')).toBe(100);
  expect(materialMix('60% cotton, 35% recycled polyester, 5% elastane')).toBe(95);
  expect(materialMix('100% polyester')).toBe(0);
  expect(materialMix('50% organic cotton + 50% linen')).toBe(100);
 });
 it('separates natural, recycled and other fibers without double counting',()=>{
  expect(materialBreakdown('60% cotton, 35% recycled polyester, 5% elastane')).toMatchObject({natural:60,recycled:35,other:5});
  expect(materialBreakdown('50% recycled cotton, 50% linen')).toMatchObject({natural:50,recycled:50,other:0});
  expect(materialBreakdown('67% polyester, 29% viscose, 4% elastane')?.fibers).toHaveLength(3);
  expect(materialBreakdown('99% cotton, 1% elastane')).toMatchObject({natural:99,recycled:0,other:1});
 });
 it('does not infer missing, unrecognized, or incomplete composition', () => {
  for (const material of ['', 'cotton', '95% cotton', '100% unknown', '90% cotton, 20% wool', '-5% cotton, 105% polyester', '100% organic polyester']) {
   expect(materialMix(material)).toBeUndefined();
  }
 });
});
