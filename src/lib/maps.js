/** Opening a place in the visitor's own map app. The choice is remembered in their browser. */
import { readStore, writeStore } from './hooks.js';

const KEY = 'nova-cosmografia:mapApp';

export const MAP_APPS = {
  apple: { label: 'Apple Kart / Maps', url: ([lat, lon], q) => `https://maps.apple.com/?ll=${lat},${lon}&q=${encodeURIComponent(q || `${lat}, ${lon}`)}` },
  google: { label: 'Google Maps', url: ([lat, lon]) => `https://www.google.com/maps/search/?api=1&query=${lat},${lon}` },
  osm: { label: 'OpenStreetMap', url: ([lat, lon]) => `https://www.openstreetmap.org/?mlat=${lat}&mlon=${lon}#map=18/${lat}/${lon}` },
  geo: { label: 'Kart-app (geo:)', url: ([lat, lon], q) => `geo:${lat},${lon}?q=${lat},${lon}${q ? `(${encodeURIComponent(q)})` : ''}` },
};

/** Remembered choice, or a sensible guess: Apple devices → Apple Maps, Android → its own map chooser, others → Google Maps. */
export function preferredMapApp() {
  const saved = readStore(KEY, null);
  if (saved && MAP_APPS[saved]) return saved;
  const ua = typeof navigator !== 'undefined' ? navigator.userAgent : '';
  if (/Android/i.test(ua)) return 'geo';
  if (/iPhone|iPad|iPod|Macintosh/i.test(ua)) return 'apple';
  return 'google';
}

export const rememberMapApp = (app) => writeStore(KEY, app);

export const formatCoords = ([lat, lon]) =>
  `${Math.abs(lat).toFixed(5)}° ${lat >= 0 ? 'N' : 'S'}, ${Math.abs(lon).toFixed(5)}° ${lon >= 0 ? 'Ø' : 'V'}`;

export function parseCoords(text) {
  const m = String(text || '').match(/(-?\d+(?:[.,]\d+)?)\s*[,; ]\s*(-?\d+(?:[.,]\d+)?)/);
  if (!m) return null;
  const lat = Number(m[1].replace(',', '.'));
  const lon = Number(m[2].replace(',', '.'));
  return Math.abs(lat) <= 90 && Math.abs(lon) <= 180 ? [lat, lon] : null;
}
