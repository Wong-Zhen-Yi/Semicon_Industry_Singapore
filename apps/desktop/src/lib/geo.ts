// Simplified Singapore coastline (main island + Jurong Island), lon/lat rings. Backdrop only — not survey grade.
export const SG_RINGS: [number, number][][] = [
  [[103.605, 1.325], [103.618, 1.343], [103.635, 1.352], [103.652, 1.361], [103.665, 1.372], [103.680, 1.383], [103.694, 1.396], [103.712, 1.408], [103.706, 1.446], [103.730, 1.448], [103.755, 1.446], [103.772, 1.454], [103.790, 1.462], [103.812, 1.470], [103.836, 1.466], [103.855, 1.455], [103.874, 1.450], [103.895, 1.442], [103.912, 1.428], [103.930, 1.412], [103.952, 1.394], [103.975, 1.388], [103.990, 1.390], [104.005, 1.378], [104.010, 1.360], [104.002, 1.340], [103.988, 1.325], [103.970, 1.312], [103.945, 1.305], [103.920, 1.300], [103.895, 1.296], [103.872, 1.290], [103.860, 1.280], [103.840, 1.265], [103.820, 1.262], [103.800, 1.265], [103.780, 1.268], [103.760, 1.276], [103.740, 1.288], [103.720, 1.297], [103.700, 1.310], [103.680, 1.318], [103.640, 1.320]],
  [[103.655, 1.276], [103.680, 1.283], [103.706, 1.280], [103.725, 1.270], [103.720, 1.255], [103.695, 1.248], [103.668, 1.252], [103.652, 1.263]],
]

export const MAP_VIEWBOX = { width: 1000, height: 651 }
const BOUNDS = { west: 103.59, east: 104.02, north: 1.48, south: 1.20 }

export function projectX(longitude: number) { return ((longitude - BOUNDS.west) / (BOUNDS.east - BOUNDS.west)) * MAP_VIEWBOX.width }
export function projectY(latitude: number) { return ((BOUNDS.north - latitude) / (BOUNDS.north - BOUNDS.south)) * MAP_VIEWBOX.height }
export function ringPoints(ring: [number, number][]) { return ring.map(([longitude, latitude]) => `${projectX(longitude).toFixed(1)},${projectY(latitude).toFixed(1)}`).join(' ') }

export const REGIONS = ['North', 'West', 'Central', 'East'] as const
export type Region = (typeof REGIONS)[number]
export function regionOf(latitude: number, longitude: number): Region { return latitude >= 1.40 ? 'North' : longitude < 103.75 ? 'West' : longitude > 103.90 ? 'East' : 'Central' }
