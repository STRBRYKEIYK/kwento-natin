import { guessZone } from "./data.js";
import { parseMapCoords } from "./calendar.js";

const PLACES_KEY = "chica.places.v1";
const API = () => `${import.meta.env.BASE_URL}api`;

export function readCachedPlaces() {
  try {
    const raw = JSON.parse(localStorage.getItem(PLACES_KEY) || "[]");
    return Array.isArray(raw) ? raw.filter((p) => p && typeof p.id === "string" && typeof p.name === "string") : [];
  } catch {
    return [];
  }
}

function writeCachedPlaces(list) {
  try {
    localStorage.setItem(PLACES_KEY, JSON.stringify(list.slice(-100)));
  } catch {
    /* storage blocked */
  }
}

export async function loadCustomPlaces() {
  const cached = readCachedPlaces();
  try {
    const r = await fetch(`${API()}/places`, { cache: "no-store" });
    if (!r.ok) return cached;
    const j = await r.json();
    if (j?.ok && Array.isArray(j.places)) {
      writeCachedPlaces(j.places);
      return j.places;
    }
  } catch {
    /* offline fallback */
  }
  return cached;
}

export async function saveCustomPlace(place) {
  const id = place.id || `cp-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
  const payload = { ...place, id };
  try {
    const r = await fetch(`${API()}/places`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(payload)
    });
    const j = r.ok ? await r.json() : null;
    if (j?.ok && j.place) {
      const next = Array.isArray(j.places) ? j.places : [...readCachedPlaces().filter((x) => x.id !== j.place.id), j.place];
      writeCachedPlaces(next);
      return { ok: true, place: j.place, places: next };
    }
  } catch {
    /* offline fallback */
  }
  const localPlace = { ...payload, custom: true, savedAt: Date.now() };
  const next = [...readCachedPlaces().filter((x) => x.id !== localPlace.id), localPlace];
  writeCachedPlaces(next);
  return { ok: false, place: localPlace, places: next };
}

export async function removeCustomPlace(id) {
  const localNext = readCachedPlaces().filter((x) => x.id !== id);
  writeCachedPlaces(localNext);
  try {
    const r = await fetch(`${API()}/places?id=${encodeURIComponent(id)}`, { method: "DELETE" });
    const j = r.ok ? await r.json() : null;
    if (j?.ok && Array.isArray(j.places)) {
      writeCachedPlaces(j.places);
      return { ok: true, places: j.places };
    }
  } catch {
    /* offline fallback */
  }
  return { ok: false, places: localNext };
}

export function looksLikeMapUrl(text) {
  const s = String(text || "").trim();
  return /^https?:\/\/(?:maps\.app\.goo\.gl|goo\.gl\/maps|maps\.google\.com|(?:www\.)?google\.com(?:\.ph)?\/maps)/i.test(s);
}

function normalizePhotonClient(features) {
  const out = [];
  for (const f of Array.isArray(features) ? features : []) {
    const coords = f?.geometry?.coordinates;
    if (!Array.isArray(coords) || coords.length < 2) continue;
    const lng = Math.round(Number(coords[0]) * 1e6) / 1e6;
    const lat = Math.round(Number(coords[1]) * 1e6) / 1e6;
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) continue;
    const p = f.properties || {};
    const name = String(p.name || p.street || p.locality || p.city || "").trim().slice(0, 120);
    if (!name) continue;
    const areaParts = [p.district || p.locality, p.city || p.county, p.state].filter(Boolean);
    const dedup = [...new Set(areaParts.map((x) => String(x).trim()).filter((x) => x && x.toLowerCase() !== name.toLowerCase()))];
    const area = dedup.slice(0, 2).join(", ");
    const address = [...new Set([p.housenumber && p.street ? `${p.housenumber} ${p.street}` : p.street, ...dedup, p.country].filter(Boolean))].join(", ").slice(0, 220);
    out.push({
      name,
      area,
      address: address || area || name,
      lat,
      lng,
      zone: guessZone(lat, lng, `${name} ${address}`),
      mapUrl: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${lat},${lng}`)}`
    });
  }
  return out.slice(0, 6);
}

export async function searchRealPlaces(query) {
  const q = String(query || "").trim();
  if (q.length < 2) return [];
  try {
    const r = await fetch(`${API()}/places/search?q=${encodeURIComponent(q)}`, { cache: "no-store" });
    if (r.ok) {
      const j = await r.json();
      if (j?.ok && Array.isArray(j.results)) return j.results;
    }
  } catch {
    /* fallback below */
  }
  try {
    const r = await fetch(`https://photon.komoot.io/api/?q=${encodeURIComponent(q)}&lat=14.5995&lon=120.9842&limit=6&lang=en`);
    if (r.ok) {
      const j = await r.json();
      return normalizePhotonClient(j?.features);
    }
  } catch {
    /* offline */
  }
  return [];
}

export async function resolveRealMapLink(url) {
  const raw = String(url || "").trim();
  if (!looksLikeMapUrl(raw)) return null;
  try {
    const r = await fetch(`${API()}/places/resolve`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ url: raw })
    });
    const j = r.ok ? await r.json() : null;
    if (j?.ok && j.place) return j.place;
  } catch {
    /* fallback below */
  }
  const coords = parseMapCoords(raw);
  if (!coords) return null;
  let name = "";
  try {
    const u = new URL(raw);
    const m = /\/maps\/place\/([^/@]+)/.exec(u.pathname);
    if (m) name = decodeURIComponent(m[1].replace(/\+/g, " ")).trim();
  } catch {
    /* ignore */
  }
  return {
    name: name || `${coords.lat}, ${coords.lng}`,
    area: "",
    address: name || `${coords.lat}, ${coords.lng}`,
    lat: coords.lat,
    lng: coords.lng,
    zone: guessZone(coords.lat, coords.lng, name),
    mapUrl: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${coords.lat},${coords.lng}`)}`
  };
}
