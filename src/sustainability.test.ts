import { describe, expect, it } from 'vitest';
import { demoWardrobe } from './model';
import { pieceSustainability, sustainabilityLabel } from './sustainability';

const piece = (material: string, notes = '') => ({...demoWardrobe()[0], material, notes});

describe('sustainability estimate', () => {
 it('rates fibers and credits claims from the description', () => {
  expect(pieceSustainability(piece('100% polyester'))?.score).toBe(30);
  expect(pieceSustainability(piece('100% recycled polyester'))?.score).toBe(80);
  expect(pieceSustainability(piece('100% viscose', 'LENZING ECOVERO viscose'))).toEqual({score: 65, reasons: ['LENZING ECOVERO viscose']});
  expect(pieceSustainability(piece('67% polyester, 33% viscose', 'Made with 67% recycled polyester.'))?.reasons).toContain('recycled polyester');
  expect(pieceSustainability(piece('70% wool, 30% cashmere', 'Responsibly sourced wool; The Good Cashmere Standard.'))?.score).toBe(62);
 });
 it('gives no score without a complete composition', () => {
  expect(pieceSustainability(piece(''))).toBeUndefined();
  expect([80, 60, 45, 20].map(sustainabilityLabel)).toEqual(['Great', 'Good', 'Fair', 'Low']);
 });
});
