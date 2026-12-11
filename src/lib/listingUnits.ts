/**
 * Unit counts for a listing that covers several identical apartments in one building.
 * Mirrors the server's rules (IleSure_Backend/src/utils/listingUnits.ts) for display.
 */
export interface ListingUnits {
  /** Apartments the listing covers. At least 1. */
  total: number;
  /** Apartments still free. Between 0 and total. */
  available: number;
}

const whole = (value: unknown): number | null => {
  if (value === undefined || value === null || value === '') return null;
  const n = Math.floor(Number(value));
  return Number.isFinite(n) ? n : null;
};

/** Counts for a listing as the API returned it. Listings from before units existed are 1 of 1. */
export function unitsOf(listing: { totalUnits?: unknown; availableUnits?: unknown; propertyType?: unknown } | null | undefined): ListingUnits {
  if (!listing || String(listing.propertyType ?? '').toLowerCase() === 'shortlet') return { total: 1, available: 1 };
  const total = Math.max(whole(listing.totalUnits) ?? 1, 1);
  const rawAvailable = whole(listing.availableUnits);
  const available = rawAvailable === null ? total : Math.min(Math.max(rawAvailable, 0), total);
  return { total, available };
}
