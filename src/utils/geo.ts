export interface GeoPoint {
  lat: number;
  lon: number;
}

const EARTH_RADIUS_KM = 6371.0088;

function toRad(deg: number): number {
  return (deg * Math.PI) / 180;
}

function toDeg(rad: number): number {
  return (rad * 180) / Math.PI;
}

/**
 * Great-circle Haversine distance in kilometers.
 */
export function haversineKm(a: GeoPoint, b: GeoPoint): number {
  const dLat = toRad(b.lat - a.lat);
  const dLon = toRad(b.lon - a.lon);
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);

  const sinDLat = Math.sin(dLat / 2);
  const sinDLon = Math.sin(dLon / 2);
  const h = sinDLat * sinDLat + Math.cos(lat1) * Math.cos(lat2) * sinDLon * sinDLon;
  return 2 * EARTH_RADIUS_KM * Math.asin(Math.min(1, Math.sqrt(h)));
}

/**
 * Initial forward bearing (azimuth) from point A to point B in degrees [0, 360).
 */
export function initialBearingDeg(a: GeoPoint, b: GeoPoint): number {
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);
  const dLon = toRad(b.lon - a.lon);

  const y = Math.sin(dLon) * Math.cos(lat2);
  const x =
    Math.cos(lat1) * Math.sin(lat2) -
    Math.sin(lat1) * Math.cos(lat2) * Math.cos(dLon);
  return (toDeg(Math.atan2(y, x)) + 360) % 360;
}

/**
 * Shortest signed longitude difference (b.lon - a.lon) in [-180, 180].
 * Positive = moving east (e.g. China -> US across Pacific = +116° E).
 * Negative = moving west (e.g. California -> Hawaii = -36° W).
 */
export function signedLongitudeDelta(fromLon: number, toLon: number): number {
  let d = ((toLon - fromLon + 540) % 360) - 180;
  if (d < -180) d += 360;
  return d;
}

export function formatDistanceKm(km: number): string {
  if (km < 1) {
    return `${Math.round(km * 1000)} m`;
  }
  if (km < 10) {
    return `${km.toFixed(1)} km`;
  }
  return `${Math.round(km).toLocaleString('en-US')} km`;
}

export function formatBearingCompass(deg: number): string {
  const dirs = ['北', '东北', '东', '东南', '南', '西南', '西', '西北'];
  const idx = Math.round(deg / 45) % 8;
  return `${dirs[idx]} ${Math.round(deg)}°`;
}

export function formatCoords(lat: number, lon: number): string {
  const latRef = lat >= 0 ? 'N' : 'S';
  const lonRef = lon >= 0 ? 'E' : 'W';
  return `${Math.abs(lat).toFixed(4)}°${latRef}, ${Math.abs(lon).toFixed(4)}°${lonRef}`;
}

export type TransportMode = 'walk' | 'car' | 'train' | 'plane';

export function inferTransportMode(km: number): TransportMode {
  if (km < 5) return 'walk';
  if (km < 220) return 'car';
  if (km < 850) return 'train';
  return 'plane';
}

export function formatDurationDelta(fromIso: string, toIso: string): string {
  const diffMs = Math.max(0, new Date(toIso).getTime() - new Date(fromIso).getTime());
  const mins = Math.round(diffMs / 60000);
  if (mins < 2) {
    const secs = Math.max(1, Math.round(diffMs / 1000));
    return `${secs} 秒后`;
  }
  if (mins < 60) return `${mins} 分钟后`;
  const hours = Math.round(diffMs / 3600000);
  if (hours < 24) return `${hours} 小时后`;
  const days = Math.round(diffMs / 86400000);
  return `${days} 天后`;
}

export interface AtmospherePalette {
  seasonLabel: string;
  timeOfDayLabel: string;
  glowPrimary: string;
  glowSecondary: string;
  skyTint: string;
  badgeBg: string;
  badgeText: string;
  isRainbow?: boolean;
}

/**
 * Derive subtle seasonal + time-of-day atmospheric aura from photo EXIF month and local hour,
 * keeping the pure white picture-book canvas clean while gently shifting the underfoot mist & sky glow.
 */
export function getAtmosphereFromExif(
  month: number,
  hour: number,
  special?: 'rainbow' | 'sunset' | 'night'
): AtmospherePalette {
  let seasonLabel = '冬';
  let glowPrimary = 'rgba(13, 94, 216, 0.20)'; // winter indigo-blue
  let glowSecondary = 'rgba(138, 178, 248, 0.24)';
  let skyTint = 'rgba(219, 234, 254, 0.35)';
  let badgeBg = '#EEF4FF';
  let badgeText = '#0D5ED8';

  if (month >= 3 && month <= 5) {
    seasonLabel = '春';
    glowPrimary = 'rgba(244, 172, 198, 0.28)'; // spring sakura pink-blue
    glowSecondary = 'rgba(147, 197, 253, 0.26)';
    skyTint = 'rgba(252, 231, 243, 0.30)';
    badgeBg = '#FDF2F8';
    badgeText = '#BE185D';
  } else if (month >= 6 && month <= 8) {
    seasonLabel = '夏';
    glowPrimary = 'rgba(56, 189, 248, 0.26)'; // summer clear sky blue
    glowSecondary = 'rgba(13, 94, 216, 0.16)';
    skyTint = 'rgba(224, 242, 254, 0.38)';
    badgeBg = '#ECFEFF';
    badgeText = '#0369A1';
  } else if (month >= 9 && month <= 11) {
    seasonLabel = '秋';
    glowPrimary = 'rgba(246, 195, 36, 0.28)'; // autumn warm amber-gold
    glowSecondary = 'rgba(251, 146, 60, 0.22)';
    skyTint = 'rgba(254, 243, 199, 0.34)';
    badgeBg = '#FFFBEB';
    badgeText = '#B45309';
  }

  let timeOfDayLabel = '午后';
  if (hour >= 5 && hour < 9) {
    timeOfDayLabel = '清晨';
    glowSecondary = 'rgba(147, 197, 253, 0.30)';
    skyTint = 'rgba(224, 231, 255, 0.38)';
  } else if (hour >= 9 && hour < 13) {
    timeOfDayLabel = '上午';
  } else if (hour >= 13 && hour < 17) {
    timeOfDayLabel = '午后';
  } else if ((hour >= 17 && hour < 20) || special === 'sunset') {
    timeOfDayLabel = '黄昏';
    glowPrimary = 'rgba(251, 146, 60, 0.32)'; // warm sunset glow
    glowSecondary = 'rgba(244, 114, 182, 0.24)';
    skyTint = 'rgba(255, 237, 213, 0.42)';
  } else {
    timeOfDayLabel = '夜幕';
    glowPrimary = 'rgba(55, 48, 163, 0.24)'; // quiet night indigo
    glowSecondary = 'rgba(13, 94, 216, 0.22)';
    skyTint = 'rgba(224, 231, 255, 0.42)';
    badgeBg = '#EEF2FF';
    badgeText = '#3730A3';
  }

  if (special === 'rainbow') {
    glowPrimary = 'rgba(246, 195, 36, 0.26)';
    glowSecondary = 'rgba(56, 189, 248, 0.26)';
    skyTint = 'rgba(254, 249, 195, 0.28)';
  }

  return {
    seasonLabel,
    timeOfDayLabel,
    glowPrimary,
    glowSecondary,
    skyTint,
    badgeBg,
    badgeText,
    isRainbow: special === 'rainbow',
  };
}
