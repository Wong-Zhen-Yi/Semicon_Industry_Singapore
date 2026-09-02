// Coarse regional bucketing for Singapore facility coordinates.

export const REGIONS = ['North', 'West', 'Central', 'East'] as const
export type Region = (typeof REGIONS)[number]
export function regionOf(latitude: number, longitude: number): Region { return latitude >= 1.40 ? 'North' : longitude < 103.75 ? 'West' : longitude > 103.90 ? 'East' : 'Central' }
