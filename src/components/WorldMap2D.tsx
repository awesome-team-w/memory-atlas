import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { GlobePin, RAW_CONTINENTS } from './Globe3D';
import { Lang, UI_TEXT } from '../i18n';

interface WorldMap2DProps {
  pins: GlobePin[];
  activeIndex: number;
  prevIndex: number | null;
  arcColor?: string;
  lang?: Lang;
  onSelectPin: (index: number) => void;
}

/**
 * Pacific-centered longitude shift (`<= -20°` wrapped by +360°):
 * Keeps EVERY continent intact (no antimeridian polygon splits) while displaying
 * Asia -> Japan -> Pacific -> Hawaii -> North America as one unbroken panoramic route!
 */
function shiftLon(lon: number): number {
  return lon <= -20 ? lon + 360 : lon;
}

export const WorldMap2D: React.FC<WorldMap2DProps> = ({
  pins,
  activeIndex,
  prevIndex,
  arcColor = '#DF2C1C',
  lang = 'zh',
  onSelectPin,
}) => {
  const [fullWorld, setFullWorld] = useState(false);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const t = UI_TEXT[lang];

  const W = 720;
  const H = 430;

  // Dynamic Pacific-panorama bounds (auto-expands if future European/Southern photos are added!)
  const bounds = useMemo(() => {
    if (fullWorld) {
      return { lonMin: -18, lonMax: 342, latMin: -58, latMax: 80 };
    }
    let lonMin = 54;
    let lonMax = 266;
    let latMin = -12;
    let latMax = 64;
    for (const p of pins) {
      const sl = shiftLon(p.lon);
      if (sl < lonMin + 14) lonMin = Math.max(-18, sl - 20);
      if (sl > lonMax - 14) lonMax = Math.min(342, sl + 20);
      if (p.lat < latMin + 10) latMin = Math.max(-58, p.lat - 14);
      if (p.lat > latMax - 10) latMax = Math.min(80, p.lat + 14);
    }
    return { lonMin, lonMax, latMin, latMax };
  }, [pins, fullWorld]);

  const project = (lat: number, lon: number): [number, number] => {
    const sl = shiftLon(lon);
    const x = ((sl - bounds.lonMin) / (bounds.lonMax - bounds.lonMin)) * W;
    const y = ((bounds.latMax - lat) / (bounds.latMax - bounds.latMin)) * H;
    return [x, y];
  };

  // Precompute continent SVG paths in current projection
  const continentPaths = useMemo(
    () =>
      RAW_CONTINENTS.map((c, i) => {
        const d =
          c.coords
            .map(([lon, lat], idx) => {
              const [x, y] = project(lat, lon);
              return `${idx === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`;
            })
            .join(' ') + ' Z';
        return { key: i, fill: c.fill, d };
      }),
    [bounds]
  );

  // Project all pins + deduplicate tightly clustered same-city pins (always keeping active pin on top)
  const { allProjected, visiblePins, activePin } = useMemo(() => {
    const all = pins.map((p) => {
      const [x, y] = project(p.lat, p.lon);
      return { ...p, x, y };
    });
    const act = all[activeIndex] ?? all[0];
    const kept: typeof all = [];

    // Reverse iterate so most recent visit in a city represents non-active clusters nicely
    for (let i = all.length - 1; i >= 0; i--) {
      const p = all[i];
      if (p.index === activeIndex) continue;
      if (act && Math.hypot(p.x - act.x, p.y - act.y) < 16) continue;
      const overlaps = kept.some((k) => Math.hypot(p.x - k.x, p.y - k.y) < 15);
      if (!overlaps) kept.push(p);
    }
    kept.reverse();
    if (act) kept.push(act);
    return { allProjected: all, visiblePins: kept, activePin: act };
  }, [pins, activeIndex, bounds]);

  // Curved quadratic flight arc helper
  const makeArcPath = (x1: number, y1: number, x2: number, y2: number) => {
    const dist = Math.hypot(x2 - x1, y2 - y1);
    if (dist < 4) return null;
    const mx = (x1 + x2) / 2;
    const lift = Math.min(82, Math.max(16, dist * 0.22));
    const my = (y1 + y2) / 2 - lift;
    return `M${x1.toFixed(1)},${y1.toFixed(1)} Q${mx.toFixed(1)},${my.toFixed(1)} ${x2.toFixed(1)},${y2.toFixed(1)}`;
  };

  // Historical dashed route segments
  const routeArcs = useMemo(() => {
    const arcs: { key: string; d: string }[] = [];
    for (let i = 1; i < allProjected.length; i++) {
      const a = allProjected[i - 1];
      const b = allProjected[i];
      const d = makeArcPath(a.x, a.y, b.x, b.y);
      if (d) arcs.push({ key: `${i - 1}-${i}`, d });
    }
    return arcs;
  }, [allProjected]);

  // Active highlighted flight arc
  const activeArcPath = useMemo(() => {
    if (prevIndex === null || prevIndex === activeIndex) return null;
    const a = allProjected[prevIndex];
    const b = allProjected[activeIndex];
    if (!a || !b) return null;
    return makeArcPath(a.x, a.y, b.x, b.y);
  }, [allProjected, prevIndex, activeIndex]);

  const graticuleLats = [-30, 0, 30, 60];
  const graticuleLons = [0, 60, 120, 180, 240, 300];

  return (
    <div
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '16px 18px 18px',
      }}
    >
      {/* Hand-drawn framed unfolded paper atlas */}
      <div
        style={{
          position: 'relative',
          width: '100%',
          maxHeight: '100%',
          aspectRatio: `${W} / ${H}`,
          borderRadius: '22px',
          border: '2.4px solid #111111',
          background: '#DCEBFB',
          boxShadow: '4px 5px 0 #111111',
          overflow: 'hidden',
        }}
      >
        <svg
          viewBox={`0 0 ${W} ${H}`}
          width="100%"
          height="100%"
          style={{ display: 'block', userSelect: 'none' }}
          aria-label="展开的 2D 手绘世界地图"
        >
          {/* Dashed hand-drawn graticule */}
          <g stroke="rgba(13, 94, 216, 0.22)" strokeWidth="1.2" strokeDasharray="5 6">
            {graticuleLats.map((lat) => {
              const [, y] = project(lat, bounds.lonMin);
              if (y < 0 || y > H) return null;
              return <line key={`lat-${lat}`} x1="0" y1={y} x2={W} y2={y} />;
            })}
            {graticuleLons.map((lon) => {
              const [x] = project(0, lon);
              if (x < 0 || x > W) return null;
              return <line key={`lon-${lon}`} x1={x} y1="0" x2={x} y2={H} />;
            })}
          </g>

          {/* Cute subtle hand-drawn ocean wave curls */}
          <g
            stroke="rgba(13, 94, 216, 0.28)"
            strokeWidth="1.8"
            strokeLinecap="round"
            fill="none"
          >
            <path d="M402 252 Q410 246 418 252 T434 252" />
            <path d="M510 318 Q518 312 526 318 T542 318" />
            <path d="M126 346 Q134 340 142 346 T158 346" />
          </g>

          {/* Hand-drawn flat continents (exact shared geometry with 3D Globe!) */}
          <g stroke="#111111" strokeWidth="2.1" strokeLinejoin="round">
            {continentPaths.map((c) => (
              <path key={c.key} d={c.d} fill={c.fill} />
            ))}
          </g>

          {/* Full historical route web */}
          <g
            fill="none"
            stroke="rgba(13, 94, 216, 0.34)"
            strokeWidth="1.8"
            strokeDasharray="4 5"
            strokeLinecap="round"
          >
            {routeArcs.map((arc) => (
              <path key={arc.key} d={arc.d} />
            ))}
          </g>

          {/* Highlighted animated active flight arc */}
          {activeArcPath && (
            <motion.path
              key={`active-arc-${prevIndex}-${activeIndex}`}
              d={activeArcPath}
              fill="none"
              stroke={arcColor}
              strokeWidth="2.8"
              strokeDasharray="6 5"
              strokeLinecap="round"
              initial={{ pathLength: 0, opacity: 0.5 }}
              animate={{ pathLength: 1, opacity: 1 }}
              transition={{ duration: 0.72, ease: [0.22, 1, 0.36, 1] }}
            />
          )}

          {/* Clickable hand-drawn teardrop pins */}
          {visiblePins.map((pin) => {
            const isAct = pin.index === activeIndex;
            const isHov = pin.index === hoveredIdx;
            const scale = isAct ? 1.18 : isHov ? 1.05 : 0.84;

            return (
              <g
                key={pin.id}
                transform={`translate(${pin.x.toFixed(1)}, ${pin.y.toFixed(1)}) scale(${scale})`}
                style={{ cursor: 'pointer' }}
                onClick={() => onSelectPin(pin.index)}
                onMouseEnter={() => setHoveredIdx(pin.index)}
                onMouseLeave={() => setHoveredIdx(null)}
              >
                {/* Invisible generous hit target */}
                <circle cx="0" cy="-14" r="18" fill="transparent" />

                {/* Pulsing radar ring on active pin */}
                {isAct && (
                  <motion.circle
                    cx="0"
                    cy="0"
                    r="11"
                    fill="rgba(223, 44, 28, 0.22)"
                    stroke="rgba(223, 44, 28, 0.65)"
                    strokeWidth="1.5"
                    animate={{ scale: [0.8, 1.55], opacity: [0.85, 0] }}
                    transition={{ duration: 1.6, repeat: Infinity, ease: 'easeOut' }}
                  />
                )}

                <circle cx="0" cy="0" r="2.8" fill="#111111" />
                <path
                  d="M0 -1 C-6.5 -9.5 -8.5 -14 -8.5 -18.2 C-8.5 -22.8 -4.7 -26.5 0 -26.5 C4.7 -26.5 8.5 -22.8 8.5 -18.2 C8.5 -14 6.5 -9.5 0 -1 Z"
                  fill={isAct ? '#DF2C1C' : pin.isVisited ? '#0D5ED8' : '#FFFFFF'}
                  stroke="#111111"
                  strokeWidth="2"
                  strokeLinejoin="round"
                />
                <circle
                  cx="0"
                  cy="-18.2"
                  r="2.8"
                  fill={isAct || pin.isVisited ? '#FFFFFF' : '#111111'}
                  stroke="#111111"
                  strokeWidth="1.2"
                />

                {/* City label pill on active or hovered pin */}
                {(isAct || isHov) && (
                  <g transform="translate(0, 8)">
                    <rect
                      x={-Math.max(26, pin.city.length * 6.5 + 10)}
                      y="0"
                      width={Math.max(52, pin.city.length * 13 + 20)}
                      height="17"
                      rx="8.5"
                      fill={isAct ? '#111111' : '#FFFFFF'}
                      stroke="#111111"
                      strokeWidth="1.6"
                    />
                    <text
                      x="0"
                      y="9.2"
                      textAnchor="middle"
                      dominantBaseline="middle"
                      fontSize="9.5"
                      fontWeight="800"
                      fill={isAct ? '#FFFFFF' : '#111111'}
                    >
                      {pin.city}
                    </text>
                  </g>
                )}
              </g>
            );
          })}

          {/* Minimalist hand-drawn compass rose in bottom-right ocean */}
          <g transform={`translate(${W - 38}, ${H - 38})`} opacity="0.72">
            <circle cx="0" cy="0" r="15" fill="#FFFFFF" stroke="#111111" strokeWidth="1.7" />
            <path d="M0 -11 L3.2 0 L0 11 L-3.2 0 Z" fill="#DF2C1C" stroke="#111111" strokeWidth="1.2" />
            <path d="M0 0 L3.2 0 L0 11 L-3.2 0 Z" fill="#FFFFFF" stroke="#111111" strokeWidth="1.2" />
            <text
              x="0"
              y="-19"
              textAnchor="middle"
              fontSize="8.5"
              fontWeight="900"
              fill="#111111"
            >
              N
            </text>
          </g>
        </svg>

        {/* Compact Panorama vs Full World zoom toggle inside map corner */}
        <button
          type="button"
          onClick={() => setFullWorld((v) => !v)}
          style={{
            position: 'absolute',
            left: '12px',
            bottom: '12px',
            background: '#FFFFFF',
            border: '1.8px solid #111111',
            borderRadius: '999px',
            padding: '4px 10px',
            fontSize: '10.5px',
            fontWeight: 800,
            color: '#111111',
            boxShadow: '0 2px 0 #111111',
            cursor: 'pointer',
          }}
        >
          {fullWorld ? `🌏 ${t.focusTrip}` : `🌍 ${t.fullWorld}`}
        </button>

        {/* Active coordinates micro-badge in top-left of map */}
        {activePin && (
          <div
            className="mono-num"
            style={{
              position: 'absolute',
              left: '12px',
              top: '12px',
              background: 'rgba(255, 255, 255, 0.9)',
              border: '1.6px solid #111111',
              borderRadius: '999px',
              padding: '3px 9px',
              fontSize: '10px',
              fontWeight: 700,
              color: '#111111',
            }}
          >
            {Math.abs(activePin.lat).toFixed(2)}°{activePin.lat >= 0 ? 'N' : 'S'},{' '}
            {Math.abs(activePin.lon).toFixed(2)}°{activePin.lon >= 0 ? 'E' : 'W'}
          </div>
        )}
      </div>
    </div>
  );
};
