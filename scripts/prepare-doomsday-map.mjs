import { access, mkdir, readFile, writeFile } from 'node:fs/promises';

const OUTPUT = 'public/scenes/doomsday-clock/manila-roads.json';
const BOUNDS = [120.9, 14.45, 121.25, 14.85];

function sqSegDist(p, a, b) {
  let x = a[0];
  let y = a[1];
  let dx = b[0] - x;
  let dy = b[1] - y;
  if (dx !== 0 || dy !== 0) {
    const t = ((p[0] - x) * dx + (p[1] - y) * dy) / (dx * dx + dy * dy);
    if (t > 1) {
      x = b[0];
      y = b[1];
    } else if (t > 0) {
      x += dx * t;
      y += dy * t;
    }
  }
  dx = p[0] - x;
  dy = p[1] - y;
  return dx * dx + dy * dy;
}

function simplifyDP(points, tolerance) {
  if (points.length <= 2) return points;
  const sqTol = tolerance * tolerance;
  const keep = new Uint8Array(points.length);
  keep[0] = 1;
  keep[points.length - 1] = 1;
  const stack = [[0, points.length - 1]];
  while (stack.length > 0) {
    const [first, last] = stack.pop();
    let maxDist = 0;
    let index = -1;
    for (let i = first + 1; i < last; i++) {
      const dist = sqSegDist(points[i], points[first], points[last]);
      if (dist > maxDist) {
        index = i;
        maxDist = dist;
      }
    }
    if (maxDist > sqTol && index !== -1) {
      keep[index] = 1;
      stack.push([first, index], [index, last]);
    }
  }
  const out = [];
  for (let i = 0; i < points.length; i++) {
    if (keep[i]) out.push(points[i]);
  }
  return out;
}

function distDeg(a, b) {
  const dx = a[0] - b[0];
  const dy = a[1] - b[1];
  return Math.hypot(dx, dy);
}

function simplifyFeatures(rawFeatures) {
  const result = [];
  for (const feature of rawFeatures) {
    if (!Array.isArray(feature.points) || feature.points.length < 2) continue;
    const kind = feature.kind || '';
    if (kind !== 'motorway' && kind !== 'trunk' && kind !== 'primary') continue;
    const tolerance = kind === 'primary' ? 0.00055 : 0.00045;
    const simplified = simplifyDP(feature.points, tolerance)
      .map(([lng, lat]) => [+Number(lng).toFixed(4), +Number(lat).toFixed(4)]);
    const deduped = [simplified[0]];
    for (let i = 1; i < simplified.length; i++) {
      const prev = deduped[deduped.length - 1];
      if (simplified[i][0] !== prev[0] || simplified[i][1] !== prev[1]) {
        deduped.push(simplified[i]);
      }
    }
    if (deduped.length < 2) continue;
    if (kind === 'primary' && deduped.length === 2 && distDeg(deduped[0], deduped[1]) < 0.0006) {
      continue;
    }
    result.push({
      name: typeof feature.name === 'string' ? feature.name : '',
      kind,
      points: deduped,
    });
  }
  return result;
}

async function loadRawFeatures() {
  const forceFetch = process.argv.includes('--fetch');
  if (!forceFetch) {
    try {
      await access(OUTPUT);
      const existing = JSON.parse(await readFile(OUTPUT, 'utf8'));
      if (Array.isArray(existing.features) && existing.features.length >= 100) {
        return { features: existing.features, source: 'local' };
      }
    } catch {
      // Fall through to Overpass fetch if missing or invalid.
    }
  }
  const query = `[out:json][timeout:35];way["highway"~"motorway|trunk|primary|secondary"](${BOUNDS[1]},${BOUNDS[0]},${BOUNDS[3]},${BOUNDS[2]});out geom;`;
  const response = await fetch('https://overpass.kumi.systems/api/interpreter', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded', Accept: 'application/json' },
    body: `data=${encodeURIComponent(query)}`,
    signal: AbortSignal.timeout(50000),
  });
  if (!response.ok) throw new Error(`Public regional map fetch failed (${response.status})`);
  const data = await response.json();
  const features = data.elements
    .filter(e => e.geometry)
    .map(e => ({
      name: e.tags?.name || '',
      kind: e.tags?.highway || '',
      points: e.geometry.map(p => [+p.lon.toFixed(5), +p.lat.toFixed(5)]),
    }));
  return { features, source: 'overpass' };
}

const { features: raw, source } = await loadRawFeatures();
const features = simplifyFeatures(raw);
if (features.length < 100) throw new Error('Regional map data incomplete');

// Keep output compact while retaining exact schema.
await mkdir('public/scenes/doomsday-clock', { recursive: true });
const payload = {
  attribution: '© OpenStreetMap contributors',
  license: 'https://www.openstreetmap.org/copyright',
  bounds: BOUNDS,
  features,
};
const serialized = JSON.stringify(payload);
await writeFile(OUTPUT, serialized);
const pts = features.reduce((sum, f) => sum + f.points.length, 0);
console.log(
  `Regional public road geometry saved from ${source}: ${features.length} ways, ${pts} points, ${Math.round(Buffer.byteLength(serialized) / 1024)} KB. No personal locations requested.`,
);
