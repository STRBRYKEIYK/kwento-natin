import { useEffect, useMemo, useRef, useState } from 'react';
import {
  DEFAULT_BOUNDS,
  DESTINATION,
  MAP_HEIGHT,
  MAP_WIDTH,
  REGIONAL_PLACES,
  isWithinBounds,
  metersToSvgRadius,
  projectPoint,
} from './map.js';

const ROADS_URL = '/scenes/doomsday-clock/manila-roads.json';
const MIN_ZOOM = 1;
const MAX_ZOOM = 6;
const DEFAULT_ZOOM = 2.4;

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function clampView(centerX, centerY, zoom) {
  const z = clamp(zoom, MIN_ZOOM, MAX_ZOOM);
  const vw = MAP_WIDTH / z;
  const vh = MAP_HEIGHT / z;
  const cx = clamp(centerX, vw / 2, MAP_WIDTH - vw / 2);
  const cy = clamp(centerY, vh / 2, MAP_HEIGHT - vh / 2);
  return { cx, cy, zoom: z };
}

function buildRoadPaths(features, bounds) {
  const groups = { secondary: [], primary: [], trunk: [], motorway: [] };
  for (const feature of features) {
    if (!Array.isArray(feature.points) || feature.points.length < 2) continue;
    const kind = feature.kind || '';
    let bucket = 'secondary';
    if (kind === 'motorway' || kind === 'motorway_link') bucket = 'motorway';
    else if (kind === 'trunk' || kind === 'trunk_link') bucket = 'trunk';
    else if (kind === 'primary' || kind === 'primary_link') bucket = 'primary';

    let d = '';
    for (let i = 0; i < feature.points.length; i++) {
      const [lng, lat] = feature.points[i];
      const pt = projectPoint(lat, lng, bounds);
      d += `${i === 0 ? 'M' : 'L'}${pt.x.toFixed(1)},${pt.y.toFixed(1)}`;
    }
    groups[bucket].push(d);
  }
  return {
    secondary: groups.secondary.join(' '),
    primary: groups.primary.join(' '),
    trunk: groups.trunk.join(' '),
    motorway: groups.motorway.join(' '),
  };
}

export default function JourneyMap({ shares = [], now }) {
  const [mapData, setMapData] = useState(null);
  const [loadState, setLoadState] = useState('loading');
  const [view, setView] = useState(() => {
    const dest = projectPoint(DESTINATION.lat, DESTINATION.lng, DEFAULT_BOUNDS);
    return clampView(dest.x, dest.y, DEFAULT_ZOOM);
  });
  const svgRef = useRef(null);
  const dragRef = useRef(null);

  useEffect(() => {
    const controller = new AbortController();
    fetch(ROADS_URL, { cache: 'force-cache', signal: controller.signal })
      .then(res => {
        if (!res.ok) throw new Error('Map geometry unavailable');
        return res.json();
      })
      .then(json => {
        if (!Array.isArray(json?.bounds) || json.bounds.length !== 4 || !Array.isArray(json?.features)) {
          throw new Error('Invalid map geometry');
        }
        setMapData(json);
        const dest = projectPoint(DESTINATION.lat, DESTINATION.lng, json.bounds);
        setView(clampView(dest.x, dest.y, DEFAULT_ZOOM));
        setLoadState('ready');
      })
      .catch(err => {
        if (err.name === 'AbortError') return;
        setLoadState('error');
      });
    return () => controller.abort();
  }, []);

  const bounds = mapData?.bounds || DEFAULT_BOUNDS;
  const roadPaths = useMemo(
    () => (mapData ? buildRoadPaths(mapData.features, bounds) : null),
    [mapData, bounds],
  );

  const destinationPt = useMemo(
    () => projectPoint(DESTINATION.lat, DESTINATION.lng, bounds),
    [bounds],
  );

  const placePoints = useMemo(
    () =>
      REGIONAL_PLACES.map(place => ({
        ...place,
        ...projectPoint(place.lat, place.lng, bounds),
      })),
    [bounds],
  );

  const { markers, outOfCoverageRoles } = useMemo(() => {
    const visible = [];
    const outside = [];
    for (const share of shares) {
      if (!share?.fix) continue;
      if (!isWithinBounds(share.fix.lat, share.fix.lng, bounds)) {
        outside.push(share.role === 'chico' ? 'CHICOOO' : 'CHICAAAA');
        continue;
      }
      const pt = projectPoint(share.fix.lat, share.fix.lng, bounds);
      const accuracyRadius = clamp(metersToSvgRadius(share.fix.accuracyMeters, bounds), 4, 240);
      const isLastKnown = share.status === 'last-known';
      const label = share.role === 'chico' ? 'CHICOOO' : 'CHICAAAA';
      visible.push({
        role: share.role,
        status: share.status,
        isLastKnown,
        label: isLastKnown ? `${label} · LAST KNOWN` : label,
        x: pt.x,
        y: pt.y,
        accuracyRadius,
      });
    }
    return { markers: visible, outOfCoverageRoles: outside };
  }, [shares, bounds, now]);

  const handleZoom = factor => {
    setView(prev => clampView(prev.cx, prev.cy, prev.zoom * factor));
  };

  const handleResetCinema = () => {
    setView(clampView(destinationPt.x, destinationPt.y, DEFAULT_ZOOM));
  };

  const handleFitMarkers = () => {
    const pts = [destinationPt, ...markers.map(m => ({ x: m.x, y: m.y }))];
    if (pts.length === 1) {
      handleResetCinema();
      return;
    }
    let minX = Infinity;
    let maxX = -Infinity;
    let minY = Infinity;
    let maxY = -Infinity;
    for (const p of pts) {
      minX = Math.min(minX, p.x);
      maxX = Math.max(maxX, p.x);
      minY = Math.min(minY, p.y);
      maxY = Math.max(maxY, p.y);
    }
    const spanX = Math.max(120, (maxX - minX) * 1.45);
    const spanY = Math.max(140, (maxY - minY) * 1.45);
    const zoom = clamp(Math.min(MAP_WIDTH / spanX, MAP_HEIGHT / spanY), MIN_ZOOM, 4.5);
    setView(clampView((minX + maxX) / 2, (minY + maxY) / 2, zoom));
  };

  const handlePointerDown = event => {
    if (event.button !== 0 && event.pointerType === 'mouse') return;
    const svg = svgRef.current;
    if (!svg) return;
    svg.setPointerCapture?.(event.pointerId);
    dragRef.current = {
      pointerId: event.pointerId,
      clientX: event.clientX,
      clientY: event.clientY,
      startCx: view.cx,
      startCy: view.cy,
      zoom: view.zoom,
    };
  };

  const handlePointerMove = event => {
    const drag = dragRef.current;
    const svg = svgRef.current;
    if (!drag || drag.pointerId !== event.pointerId || !svg) return;
    const rect = svg.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const vw = MAP_WIDTH / drag.zoom;
    const vh = MAP_HEIGHT / drag.zoom;
    const dx = ((event.clientX - drag.clientX) / rect.width) * vw;
    const dy = ((event.clientY - drag.clientY) / rect.height) * vh;
    setView(clampView(drag.startCx - dx, drag.startCy - dy, drag.zoom));
  };

  const handlePointerEnd = event => {
    if (dragRef.current?.pointerId === event.pointerId) {
      svgRef.current?.releasePointerCapture?.(event.pointerId);
      dragRef.current = null;
    }
  };

  const viewWidth = MAP_WIDTH / view.zoom;
  const viewHeight = MAP_HEIGHT / view.zoom;
  const viewX = view.cx - viewWidth / 2;
  const viewY = view.cy - viewHeight / 2;
  const invScale = 1 / view.zoom;

  if (loadState === 'error') {
    return (
      <div className="dc-map-fallback" role="region" aria-label="Regional map unavailable">
        <p className="dc-map-fallback-title">Regional map geometry unavailable</p>
        <p className="dc-map-fallback-copy">
          Hindi ma-load ang local OpenStreetMap road file ngayon. Gamitin muna ang status cards sa
          itaas para makita ang authorized sharing status at approx. distance.
        </p>
      </div>
    );
  }

  return (
    <div className="dc-map-shell" role="region" aria-label="Interactive regional journey map">
      <div className="dc-map-toolbar" role="toolbar" aria-label="Map zoom and framing controls">
        <button
          type="button"
          className="dc-map-ctrl"
          onClick={() => handleZoom(1.4)}
          aria-label="Zoom in map"
        >
          +
        </button>
        <button
          type="button"
          className="dc-map-ctrl"
          onClick={() => handleZoom(1 / 1.4)}
          aria-label="Zoom out map"
        >
          −
        </button>
        <button type="button" className="dc-map-ctrl dc-map-ctrl--text" onClick={handleResetCinema}>
          Reset Cinema
        </button>
        <button type="button" className="dc-map-ctrl dc-map-ctrl--text" onClick={handleFitMarkers}>
          Fit Markers
        </button>
      </div>

      <div className="dc-map-stage">
        {loadState === 'loading' ? (
          <div className="dc-map-loading" role="status">
            Loading local regional road geometry…
          </div>
        ) : null}

        <svg
          ref={svgRef}
          className="dc-map-svg"
          viewBox={`${viewX.toFixed(1)} ${viewY.toFixed(1)} ${viewWidth.toFixed(1)} ${viewHeight.toFixed(1)}`}
          role="img"
          aria-label="Metro Manila regional map showing SM City Marikina and authorized shared markers"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerEnd}
          onPointerCancel={handlePointerEnd}
        >
          <defs>
            <clipPath id="dc-map-clip">
              <rect x="0" y="0" width={MAP_WIDTH} height={MAP_HEIGHT} />
            </clipPath>
            <radialGradient id="dc-map-canvas" cx="56%" cy="56%" r="68%">
              <stop offset="0%" stopColor="#12211a" />
              <stop offset="65%" stopColor="#0b1410" />
              <stop offset="100%" stopColor="#060b09" />
            </radialGradient>
          </defs>

          <rect x="0" y="0" width={MAP_WIDTH} height={MAP_HEIGHT} fill="url(#dc-map-canvas)" />

          {roadPaths ? (
            <g clipPath="url(#dc-map-clip)" fill="none" strokeLinecap="round" strokeLinejoin="round">
              <path
                d={roadPaths.secondary}
                stroke="rgba(164, 184, 174, 0.22)"
                strokeWidth={1.1 * invScale}
              />
              <path
                d={roadPaths.primary}
                stroke="rgba(200, 214, 206, 0.36)"
                strokeWidth={1.7 * invScale}
              />
              <path
                d={roadPaths.trunk}
                stroke="rgba(220, 232, 225, 0.48)"
                strokeWidth={2.2 * invScale}
              />
              <path
                d={roadPaths.motorway}
                stroke="rgba(217, 181, 108, 0.48)"
                strokeWidth={2.6 * invScale}
              />
            </g>
          ) : null}

          <g clipPath="url(#dc-map-clip)" className="dc-map-places">
            {placePoints.map(place => (
              <text
                key={place.id}
                x={place.x}
                y={place.y}
                textAnchor="middle"
                fontSize={12 * invScale}
                className="dc-map-place-label"
              >
                {place.label}
              </text>
            ))}
          </g>

          <g clipPath="url(#dc-map-clip)">
            {markers.map(marker => (
              <g key={marker.role} className={`dc-map-marker dc-map-marker--${marker.role}`}>
                <circle
                  cx={marker.x}
                  cy={marker.y}
                  r={marker.accuracyRadius}
                  fill={
                    marker.role === 'chico'
                      ? 'rgba(76, 227, 155, 0.14)'
                      : 'rgba(244, 220, 162, 0.16)'
                  }
                  stroke={
                    marker.role === 'chico'
                      ? 'rgba(76, 227, 155, 0.72)'
                      : 'rgba(244, 220, 162, 0.8)'
                  }
                  strokeWidth={1.4 * invScale}
                  strokeDasharray={marker.isLastKnown ? `${5 * invScale} ${4 * invScale}` : undefined}
                />
                {marker.role === 'chico' ? (
                  <circle
                    cx={marker.x}
                    cy={marker.y}
                    r={8 * invScale}
                    fill="#4ce39b"
                    stroke="#07120c"
                    strokeWidth={2.4 * invScale}
                  />
                ) : (
                  <polygon
                    points={`${marker.x},${marker.y - 10 * invScale} ${marker.x + 10 * invScale},${marker.y} ${marker.x},${marker.y + 10 * invScale} ${marker.x - 10 * invScale},${marker.y}`}
                    fill="#f4dca2"
                    stroke="#1c160e"
                    strokeWidth={2.4 * invScale}
                  />
                )}
                <text
                  x={marker.x}
                  y={marker.y - 15 * invScale}
                  textAnchor="middle"
                  fontSize={12.5 * invScale}
                  className="dc-map-marker-label"
                >
                  {marker.label}
                </text>
              </g>
            ))}

            <g className="dc-map-destination">
              <circle
                cx={destinationPt.x}
                cy={destinationPt.y}
                r={13 * invScale}
                fill="rgba(244, 220, 162, 0.18)"
                stroke="#f4dca2"
                strokeWidth={1.8 * invScale}
              />
              <polygon
                points={`${destinationPt.x},${destinationPt.y - 9 * invScale} ${destinationPt.x + 2.8 * invScale},${destinationPt.y - 2.8 * invScale} ${destinationPt.x + 9 * invScale},${destinationPt.y} ${destinationPt.x + 2.8 * invScale},${destinationPt.y + 2.8 * invScale} ${destinationPt.x},${destinationPt.y + 9 * invScale} ${destinationPt.x - 2.8 * invScale},${destinationPt.y + 2.8 * invScale} ${destinationPt.x - 9 * invScale},${destinationPt.y} ${destinationPt.x - 2.8 * invScale},${destinationPt.y - 2.8 * invScale}`}
                fill="#fff6df"
                stroke="#1c160e"
                strokeWidth={1.2 * invScale}
              />
              <text
                x={destinationPt.x}
                y={destinationPt.y + 26 * invScale}
                textAnchor="middle"
                fontSize={12.5 * invScale}
                className="dc-map-dest-label"
              >
                {DESTINATION.label}
              </text>
            </g>
          </g>
        </svg>
      </div>

      <div className="dc-map-legend" aria-label="Map marker legend">
        <span className="dc-map-legend-item">
          <span className="dc-legend-glyph dc-legend-glyph--chico" aria-hidden="true" />
          CHICOOO
        </span>
        <span className="dc-map-legend-item">
          <span className="dc-legend-glyph dc-legend-glyph--chica" aria-hidden="true" />
          CHICAAAA
        </span>
        <span className="dc-map-legend-item">
          <span className="dc-legend-glyph dc-legend-glyph--dest" aria-hidden="true" />
          SM City Marikina
        </span>
      </div>

      {outOfCoverageRoles.length > 0 ? (
        <p className="dc-map-coverage-note" role="status">
          Out of local map coverage: {outOfCoverageRoles.join(' & ')} is outside Metro Manila
          regional bounds. Status cards above still reflect authorized freshness.
        </p>
      ) : null}

      <p className="dc-map-attribution">
        Map road geometry served locally from{' '}
        <a
          href="https://www.openstreetmap.org/copyright"
          target="_blank"
          rel="noopener noreferrer"
        >
          © OpenStreetMap contributors
        </a>
        . No participant coordinates are sent to external map providers.
      </p>
    </div>
  );
}
