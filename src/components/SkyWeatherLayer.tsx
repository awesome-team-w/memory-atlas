import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';

export type WeatherMood =
  | 'sunny'
  | 'blossom'
  | 'rain'
  | 'snow'
  | 'snow-night'
  | 'sunset'
  | 'night'
  | 'clouds-flight'
  | 'festive';

interface SkyWeatherLayerProps {
  weather: WeatherMood;
}

export const HandDrawnCloud: React.FC<{
  width: number;
  opacity?: number;
  fill?: string;
}> = ({ width, opacity = 1, fill = '#FFFFFF' }) => (
  <svg width={width} viewBox="0 0 116 58" fill="none" style={{ opacity, display: 'block' }}>
    <path
      d="M24 49H90C101.046 49 110 40.941 110 31C110 21.8 102.3 14.3 92.6 13.3C88.8 6.5 81.4 2 73 2C62.2 2 53.2 9.4 50.8 19.3C48.4 18.1 45.7 17.5 42.8 17.5C33.8 17.5 26.5 24 25.5 32.3C16.8 32.8 10 38.7 10 46C10 47.8 16.2 49 24 49Z"
      fill={fill}
      stroke="#111111"
      strokeWidth="2.3"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export function getHorizonCloudFill(weather: WeatherMood): string {
  switch (weather) {
    case 'rain':
      return '#E6F0FF';
    case 'night':
    case 'snow-night':
      return '#ECEFFF';
    case 'sunset':
      return '#FFF2E6';
    case 'snow':
      return '#F2F8FF';
    case 'blossom':
      return '#FFF8FA';
    default:
      return '#FFFFFF';
  }
}

const HandDrawnSun: React.FC<{ color?: string; size?: number }> = ({
  color = '#F6C324',
  size = 48,
}) => (
  <svg width={size} height={size} viewBox="0 0 56 56" fill="none">
    <g className="gpu-sun-spin" style={{ transformOrigin: '28px 28px' }}>
      {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
        <line
          key={deg}
          x1="28"
          y1="4"
          x2="28"
          y2="10"
          stroke="#111111"
          strokeWidth="2.2"
          strokeLinecap="round"
          transform={`rotate(${deg} 28 28)`}
        />
      ))}
    </g>
    <circle cx="28" cy="28" r="12.5" fill={color} stroke="#111111" strokeWidth="2.2" />
  </svg>
);

const HandDrawnMoon: React.FC<{ size?: number }> = ({ size = 38 }) => (
  <svg width={size} height={size} viewBox="0 0 44 44" fill="none">
    <path
      d="M27.8 8.2C20.6 9.3 15.2 15.6 15.5 23.1C15.8 30.8 22.3 36.8 30 36.5C32.4 36.4 34.6 35.7 36.4 34.6C31.2 35.2 26.2 31.6 25.2 26.1C24.2 20.6 27.3 15.2 32.3 13.4C30.9 10.6 29.4 9 27.8 8.2Z"
      fill="#F6C324"
      stroke="#111111"
      strokeWidth="2.1"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const HandDrawnStar: React.FC<{ size?: number; fill?: string }> = ({
  size = 16,
  fill = '#F6C324',
}) => (
  <svg width={size} height={size} viewBox="0 0 20 20" fill="none">
    <path
      d="M10 1.5L12.1 7.6L18.5 10L12.1 12.4L10 18.5L7.9 12.4L1.5 10L7.9 7.6L10 1.5Z"
      fill={fill}
      stroke="#111111"
      strokeWidth="1.6"
      strokeLinejoin="round"
    />
  </svg>
);

const HandDrawnHeart: React.FC<{ size?: number; fill?: string }> = ({
  size = 14,
  fill = '#DF2C1C',
}) => (
  <svg width={size} height={size} viewBox="0 0 20 18" fill="none">
    <path
      d="M10 16.2C10 16.2 2.2 11.4 2.2 6.2C2.2 3.5 4.3 1.6 6.8 1.6C8.3 1.6 9.5 2.4 10 3.6C10.5 2.4 11.7 1.6 13.2 1.6C15.7 1.6 17.8 3.5 17.8 6.2C17.8 11.4 10 16.2 10 16.2Z"
      fill={fill}
      stroke="#111111"
      strokeWidth="1.7"
      strokeLinejoin="round"
    />
  </svg>
);

const HandDrawnPetal: React.FC<{ size?: number }> = ({ size = 13 }) => (
  <svg width={size} height={size} viewBox="0 0 16 16" fill="none">
    <path
      d="M8 2C11.5 4.2 13.2 7.8 11.4 11.5C10.1 14 6.2 14.3 4.6 11.6C2.8 8.4 4.5 4.2 8 2Z"
      fill="#FFB7C5"
      stroke="#111111"
      strokeWidth="1.45"
      strokeLinejoin="round"
    />
  </svg>
);

const HandDrawnSnowflake: React.FC<{ size?: number }> = ({ size = 14 }) => (
  <svg width={size} height={size} viewBox="0 0 18 18" fill="none">
    <g stroke="#0D5ED8" strokeWidth="1.6" strokeLinecap="round">
      <line x1="9" y1="2" x2="9" y2="16" />
      <line x1="2.9" y1="5.5" x2="15.1" y2="12.5" />
      <line x1="15.1" y1="5.5" x2="2.9" y2="12.5" />
    </g>
    <circle cx="9" cy="9" r="2.2" fill="#FFFFFF" stroke="#111111" strokeWidth="1.2" />
  </svg>
);

const HandDrawnPlane: React.FC = () => (
  <svg width="56" height="24" viewBox="0 0 64 28" fill="none">
    <line
      x1="2"
      y1="15"
      x2="24"
      y2="15"
      stroke="#0D5ED8"
      strokeWidth="1.8"
      strokeDasharray="3.5 3.5"
      strokeLinecap="round"
      opacity="0.7"
    />
    <path
      d="M28 14L40 11L46 4L50 5L47 11.5L58 10.5C60.5 10.3 62 12 60 13.5L47 16.5L49 22.5L45.5 23.5L41 17L30 18.5L27 21.5L25 21L26.5 16L24.5 13L26.5 12L28 14Z"
      fill="#FFFFFF"
      stroke="#111111"
      strokeWidth="1.8"
      strokeLinejoin="round"
    />
  </svg>
);

const RAIN_DROPS = [
  { left: '12%', delay: '-0.2s', dur: '1.25s', h: 15 },
  { left: '22%', delay: '-0.8s', dur: '1.4s', h: 12 },
  { left: '34%', delay: '-0.45s', dur: '1.3s', h: 16 },
  { left: '47%', delay: '-1.05s', dur: '1.2s', h: 13 },
  { left: '60%', delay: '-0.3s', dur: '1.45s', h: 15 },
  { left: '72%', delay: '-0.9s', dur: '1.3s', h: 12 },
  { left: '84%', delay: '-0.6s', dur: '1.35s', h: 15 },
  { left: '91%', delay: '-0.15s', dur: '1.5s', h: 11 },
];

const SNOW_FLAKES = [
  { left: '10%', delay: '-0.6s', dur: '4.5s', size: 13, isDot: false },
  { left: '21%', delay: '-2.1s', dur: '5.1s', size: 7, isDot: true },
  { left: '33%', delay: '-1.3s', dur: '4.2s', size: 12, isDot: false },
  { left: '46%', delay: '-3.0s', dur: '4.8s', size: 6, isDot: true },
  { left: '59%', delay: '-0.9s', dur: '5.3s', size: 14, isDot: false },
  { left: '71%', delay: '-2.6s', dur: '4.4s', size: 7, isDot: true },
  { left: '83%', delay: '-1.7s', dur: '4.9s', size: 12, isDot: false },
  { left: '91%', delay: '-3.6s', dur: '4.6s', size: 6, isDot: true },
];

const BLOSSOM_PETALS = [
  { left: '8%', delay: '-0.5s', dur: '5.2s', size: 13 },
  { left: '24%', delay: '-2.3s', dur: '5.8s', size: 11 },
  { left: '42%', delay: '-1.4s', dur: '4.9s', size: 13 },
  { left: '61%', delay: '-3.2s', dur: '5.5s', size: 10 },
  { left: '76%', delay: '-0.9s', dur: '5.1s', size: 12 },
  { left: '87%', delay: '-2.8s', dur: '5.9s', size: 11 },
];

const NIGHT_STARS = [
  { left: '13%', top: '18px', size: 15, delay: '-0.3s', fill: '#F6C324' },
  { left: '27%', top: '54px', size: 11, delay: '-1.1s', fill: '#FFFFFF' },
  { left: '48%', top: '16px', size: 12, delay: '-1.8s', fill: '#F6C324' },
  { left: '64%', top: '42px', size: 14, delay: '-0.7s', fill: '#F6C324' },
  { left: '78%', top: '78px', size: 11, delay: '-2.2s', fill: '#FFFFFF' },
  { left: '19%', top: '96px', size: 10, delay: '-1.4s', fill: '#F6C324' },
];

const FESTIVE_CHARMS = [
  { left: '12%', top: '26px', type: 'star', size: 15, delay: '-0.2s' },
  { left: '24%', top: '76px', type: 'heart', size: 13, delay: '-1.3s' },
  { left: '76%', top: '20px', type: 'heart', size: 14, delay: '-0.8s' },
  { left: '86%', top: '68px', type: 'star', size: 15, delay: '-1.9s' },
  { left: '54%', top: '14px', type: 'star', size: 12, delay: '-2.5s' },
];

/**
 * Pure-GPU Photo-Matched Hand-Drawn Sky & Weather Atmosphere Layer:
 * Automatically adapts clouds, sun, crescent moon, stars, raindrops, snowflakes,
 * cherry petals, or flight sea-of-clouds to match each memory photo's real weather & time of day!
 */
export const SkyWeatherLayer: React.FC<SkyWeatherLayerProps> = ({ weather }) => {
  const cloudFill = getHorizonCloudFill(weather);

  return (
    <div
      style={{
        position: 'absolute',
        top: '6px',
        left: 0,
        right: 0,
        height: '186px',
        pointerEvents: 'none',
        zIndex: 2,
        overflow: 'hidden',
      }}
    >
      <AnimatePresence mode="sync" initial={false}>
        <motion.div
          key={weather}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.52, ease: 'easeOut' }}
          style={{ position: 'absolute', inset: 0 }}
        >
          {/* Base drifting hand-drawn clouds tinted to match weather */}
          <div
            className="gpu-cloud-slow"
            style={{ position: 'absolute', top: '10px', left: 0, animationDelay: '-6s' }}
          >
            <HandDrawnCloud width={weather === 'rain' ? 84 : 74} opacity={0.92} fill={cloudFill} />
          </div>
          <div
            className="gpu-cloud-mid"
            style={{ position: 'absolute', top: '48px', left: 0, animationDelay: '-14s' }}
          >
            <HandDrawnCloud width={weather === 'rain' ? 68 : 58} opacity={0.84} fill={cloudFill} />
          </div>
          <div
            className="gpu-cloud-slow"
            style={{
              position: 'absolute',
              top: '24px',
              left: 0,
              animationDuration: '44s',
              animationDelay: '-26s',
            }}
          >
            <HandDrawnCloud width={weather === 'clouds-flight' ? 96 : 84} opacity={0.94} fill={cloudFill} />
          </div>
          {weather === 'clouds-flight' && (
            <div
              className="gpu-cloud-mid"
              style={{
                position: 'absolute',
                top: '94px',
                left: 0,
                animationDuration: '32s',
                animationDelay: '-5s',
              }}
            >
              <HandDrawnCloud width={76} opacity={0.86} fill="#FFFFFF" />
            </div>
          )}

          {/* SUNNY: Crisp spinning mustard-gold sun */}
          {weather === 'sunny' && (
            <div style={{ position: 'absolute', top: '8px', right: '22px' }}>
              <HandDrawnSun color="#F6C324" size={46} />
            </div>
          )}

          {/* SUNSET: Warm coral-gold low sun + subtle warm stars */}
          {weather === 'sunset' && (
            <>
              <div style={{ position: 'absolute', top: '16px', right: '26px' }}>
                <HandDrawnSun color="#FB923C" size={44} />
              </div>
              <div
                className="gpu-star-twinkle"
                style={{ position: 'absolute', left: '16%', top: '24px', animationDelay: '-0.6s' }}
              >
                <HandDrawnStar size={12} fill="#F6C324" />
              </div>
              <div
                className="gpu-star-twinkle"
                style={{ position: 'absolute', left: '34%', top: '68px', animationDelay: '-1.7s' }}
              >
                <HandDrawnStar size={10} fill="#FFFFFF" />
              </div>
            </>
          )}

          {/* NIGHT & SNOW-NIGHT: Crescent moon + twinkling hand-drawn stars */}
          {(weather === 'night' || weather === 'snow-night') && (
            <>
              <div style={{ position: 'absolute', top: '10px', right: '24px' }}>
                <HandDrawnMoon size={38} />
              </div>
              {NIGHT_STARS.map((s, idx) => (
                <div
                  key={idx}
                  className="gpu-star-twinkle"
                  style={{
                    position: 'absolute',
                    left: s.left,
                    top: s.top,
                    animationDelay: s.delay,
                  }}
                >
                  <HandDrawnStar size={s.size} fill={s.fill} />
                </div>
              ))}
            </>
          )}

          {/* RAIN: Crisp slanted cobalt-blue hand-drawn raindrops */}
          {weather === 'rain' &&
            RAIN_DROPS.map((drop, idx) => (
              <svg
                key={idx}
                width="8"
                height={drop.h}
                viewBox="0 0 8 18"
                fill="none"
                className="gpu-rain-drop"
                style={{
                  position: 'absolute',
                  left: drop.left,
                  top: '18px',
                  animationDelay: drop.delay,
                  animationDuration: drop.dur,
                }}
              >
                <line
                  x1="6"
                  y1="1.5"
                  x2="2"
                  y2="16.5"
                  stroke="#0D5ED8"
                  strokeWidth="2.1"
                  strokeLinecap="round"
                />
              </svg>
            ))}

          {/* SNOW & SNOW-NIGHT: Fluttering hand-drawn snowflakes */}
          {(weather === 'snow' || weather === 'snow-night') &&
            SNOW_FLAKES.map((flake, idx) => (
              <div
                key={idx}
                className="gpu-snow-flake"
                style={{
                  position: 'absolute',
                  left: flake.left,
                  top: '10px',
                  animationDelay: flake.delay,
                  animationDuration: flake.dur,
                }}
              >
                {flake.isDot ? (
                  <span
                    style={{
                      display: 'block',
                      width: `${flake.size}px`,
                      height: `${flake.size}px`,
                      borderRadius: '50%',
                      background: '#FFFFFF',
                      border: '1.5px solid #0D5ED8',
                    }}
                  />
                ) : (
                  <HandDrawnSnowflake size={flake.size} />
                )}
              </div>
            ))}

          {/* BLOSSOM: Gently drifting pastel pink cherry petals */}
          {weather === 'blossom' &&
            BLOSSOM_PETALS.map((petal, idx) => (
              <div
                key={idx}
                className="gpu-petal-drift"
                style={{
                  position: 'absolute',
                  left: petal.left,
                  top: '8px',
                  animationDelay: petal.delay,
                  animationDuration: petal.dur,
                }}
              >
                <HandDrawnPetal size={petal.size} />
              </div>
            ))}

          {/* CLOUDS-FLIGHT: Cute little hand-drawn airplane gliding through sea of clouds */}
          {weather === 'clouds-flight' && (
            <div
              className="gpu-plane-glide"
              style={{ position: 'absolute', top: '42px', left: 0 }}
            >
              <HandDrawnPlane />
            </div>
          )}

          {/* FESTIVE: Airy floating stars & little vermilion hearts */}
          {weather === 'festive' &&
            FESTIVE_CHARMS.map((c, idx) => (
              <div
                key={idx}
                className="gpu-festive-float"
                style={{
                  position: 'absolute',
                  left: c.left,
                  top: c.top,
                  animationDelay: c.delay,
                }}
              >
                {c.type === 'heart' ? (
                  <HandDrawnHeart size={c.size} />
                ) : (
                  <HandDrawnStar size={c.size} fill="#F6C324" />
                )}
              </div>
            ))}
        </motion.div>
      </AnimatePresence>
    </div>
  );
};
