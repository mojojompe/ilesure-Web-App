import { describe, it, expect } from 'vitest';
import { unitsOf } from './listingUnits';

describe('unitsOf', () => {
  it('treats a listing without unit fields as one unit, available', () => {
    expect(unitsOf({})).toEqual({ total: 1, available: 1 });
    expect(unitsOf(null)).toEqual({ total: 1, available: 1 });
  });

  it('reads total and available', () => {
    expect(unitsOf({ totalUnits: 5, availableUnits: 3 })).toEqual({ total: 5, available: 3 });
  });

  it('assumes all units are available when only the total is known', () => {
    expect(unitsOf({ totalUnits: 4 })).toEqual({ total: 4, available: 4 });
  });

  it('keeps zero available as zero', () => {
    expect(unitsOf({ totalUnits: 4, availableUnits: 0 })).toEqual({ total: 4, available: 0 });
  });

  it('never reports more available than the total', () => {
    expect(unitsOf({ totalUnits: 2, availableUnits: 9 })).toEqual({ total: 2, available: 2 });
  });

  it('always treats a shortlet as a single unit', () => {
    expect(unitsOf({ propertyType: 'shortlet', totalUnits: 6, availableUnits: 2 })).toEqual({ total: 1, available: 1 });
  });
});
