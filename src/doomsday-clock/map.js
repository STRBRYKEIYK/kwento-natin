export const MAP_WIDTH = 1000;
export const MAP_HEIGHT = 1180;
export const DEFAULT_BOUNDS = Object.freeze([120.9, 14.45, 121.25, 14.85]);

export const DESTINATION = Object.freeze({
  lat: 14.6263,
  lng: 121.0846,
  label: 'SM City Marikina',
  detail: 'Cinema 4 · 2:45 PM PHT',
});

export const REGIONAL_PLACES = Object.freeze([
  { id: 'marikina', label: 'Marikina', lng: 121.1029, lat: 14.6507 },
  { id: 'quezon-city', label: 'Quezon City', lng: 121.0437, lat: 14.676 },
  { id: 'manila', label: 'Manila', lng: 120.9842, lat: 14.5995 },
  { id: 'pasig', label: 'Pasig', lng: 121.0851, lat: 14.5764 },
  { id: 'antipolo', label: 'Antipolo', lng: 121.1756, lat: 14.5864 },
]);

export function projectPoint(lat, lng, bounds = DEFAULT_BOUNDS) {
  const [west, south, east, north] = bounds;
  const x = ((lng - west) / (east - west)) * MAP_WIDTH;
  const y = ((north - lat) / (north - south)) * MAP_HEIGHT;
  return { x, y };
}

export function isWithinBounds(lat, lng, bounds = DEFAULT_BOUNDS) {
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return false;
  const [west, south, east, north] = bounds;
  return lng >= west && lng <= east && lat >= south && lat <= north;
}

export function metersToSvgRadius(meters, bounds = DEFAULT_BOUNDS) {
  if (!Number.isFinite(meters) || meters <= 0) return 0;
  const [west, south, east, north] = bounds;
  const midLatRad = (((south + north) / 2) * Math.PI) / 180;
  const widthMeters = (east - west) * 111320 * Math.cos(midLatRad);
  const heightMeters = (north - south) * 110540;
  const rx = (meters / widthMeters) * MAP_WIDTH;
  const ry = (meters / heightMeters) * MAP_HEIGHT;
  return (rx + ry) / 2;
}

export function haversineKm(lat1, lng1, lat2, lng2) {
  if (![lat1, lng1, lat2, lng2].every(Number.isFinite)) return null;
  const toRad = deg => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  return 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function formatRelativeAge(timestamp, now = Date.now()) {
  if (!Number.isFinite(timestamp) || !Number.isFinite(now)) return '';
  const diffSec = Math.max(0, Math.floor((now - timestamp) / 1000));
  if (diffSec < 15) return 'just now';
  if (diffSec < 60) return `${diffSec}s ago`;
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  const remMin = diffMin % 60;
  return remMin > 0 ? `${diffHr}h ${remMin}m ago` : `${diffHr}h ago`;
}

const MANILA_TIME_FORMATTER = new Intl.DateTimeFormat('en-PH', {
  timeZone: 'Asia/Manila',
  hour: 'numeric',
  minute: '2-digit',
});

export function formatManilaTime(timestamp) {
  if (!Number.isFinite(timestamp)) return '';
  return MANILA_TIME_FORMATTER.format(new Date(timestamp));
}
