/**
 * Lightweight zero-dependency browser EXIF reader for JPEG files (DateTimeOriginal, GPS, Camera Model),
 * allowing users to drop new photos (from past or future years!) right into the app and immediately
 * plot & auto-cluster them onto the 3D globe!
 */

export interface BrowserParsedPhoto {
  fileName: string;
  photoUrl: string;
  utcIso: string;
  localDate: string;
  shortDate: string;
  localTime: string;
  year: number;
  month: number;
  day: number;
  hour: number;
  lat: number | null;
  lon: number | null;
  camera: string;
}

function readAscii(view: DataView, offset: number, length: number): string {
  let out = '';
  for (let i = 0; i < length; i++) {
    const code = view.getUint8(offset + i);
    if (code === 0) break;
    out += String.fromCharCode(code);
  }
  return out.trim();
}

function readRational(view: DataView, offset: number, little: boolean): number {
  const num = view.getUint32(offset, little);
  const den = view.getUint32(offset + 4, little);
  return den ? num / den : 0;
}

function parseDms(view: DataView, offset: number, little: boolean, ref: string): number {
  const d = readRational(view, offset, little);
  const m = readRational(view, offset + 8, little);
  const s = readRational(view, offset + 16, little);
  let val = d + m / 60 + s / 3600;
  if (ref === 'S' || ref === 'W') val = -val;
  return val;
}

function parseExifFromBuffer(buffer: ArrayBuffer): {
  dateTimeOriginal?: string;
  camera?: string;
  lat?: number;
  lon?: number;
} {
  const view = new DataView(buffer);
  if (view.byteLength < 12 || view.getUint16(0, false) !== 0xffd8) return {};

  let offset = 2;
  while (offset + 4 < view.byteLength) {
    const marker = view.getUint16(offset, false);
    offset += 2;
    if (marker === 0xffe1) {
      const exifHeader = readAscii(view, offset + 2, 4);
      if (exifHeader !== 'Exif') break;
      const tiffStart = offset + 8;
      const little = view.getUint16(tiffStart, false) === 0x4949;
      const ifd0Offset = view.getUint32(tiffStart + 4, little);

      let dateTimeOriginal: string | undefined;
      let camera: string | undefined;
      let exifIfdOffset: number | undefined;
      let gpsIfdOffset: number | undefined;

      const parseIfd = (start: number, cb: (tag: number, type: number, count: number, valOff: number) => void) => {
        if (start + 2 > view.byteLength) return;
        const entries = view.getUint16(start, little);
        for (let i = 0; i < entries; i++) {
          const entry = start + 2 + i * 12;
          if (entry + 12 > view.byteLength) break;
          const tag = view.getUint16(entry, little);
          const type = view.getUint16(entry + 2, little);
          const count = view.getUint32(entry + 4, little);
          const valOff = entry + 8;
          cb(tag, type, count, valOff);
        }
      };

      const readStringTag = (count: number, valOff: number) => {
        const ptr = count > 4 ? tiffStart + view.getUint32(valOff, little) : valOff;
        if (ptr + count > view.byteLength) return '';
        return readAscii(view, ptr, count);
      };

      parseIfd(tiffStart + ifd0Offset, (tag, _type, count, valOff) => {
        if (tag === 0x0110) camera = readStringTag(count, valOff);
        if (tag === 0x8769) exifIfdOffset = view.getUint32(valOff, little);
        if (tag === 0x8825) gpsIfdOffset = view.getUint32(valOff, little);
      });

      if (exifIfdOffset) {
        parseIfd(tiffStart + exifIfdOffset, (tag, _type, count, valOff) => {
          if (tag === 0x9003) dateTimeOriginal = readStringTag(count, valOff);
        });
      }

      let lat: number | undefined;
      let lon: number | undefined;
      if (gpsIfdOffset) {
        let latRef = 'N';
        let lonRef = 'E';
        let latPtr: number | undefined;
        let lonPtr: number | undefined;
        parseIfd(tiffStart + gpsIfdOffset, (tag, _type, count, valOff) => {
          if (tag === 0x0001) latRef = readStringTag(count, valOff) || 'N';
          if (tag === 0x0002) latPtr = tiffStart + view.getUint32(valOff, little);
          if (tag === 0x0003) lonRef = readStringTag(count, valOff) || 'E';
          if (tag === 0x0004) lonPtr = tiffStart + view.getUint32(valOff, little);
        });
        if (latPtr !== undefined && latPtr + 24 <= view.byteLength) {
          lat = parseDms(view, latPtr, little, latRef);
        }
        if (lonPtr !== undefined && lonPtr + 24 <= view.byteLength) {
          lon = parseDms(view, lonPtr, little, lonRef);
        }
      }

      return { dateTimeOriginal, camera, lat, lon };
    } else if ((marker & 0xff00) !== 0xff00) {
      break;
    } else {
      const size = view.getUint16(offset, false);
      offset += size;
    }
  }
  return {};
}

export async function parsePhotoFileInBrowser(file: File): Promise<BrowserParsedPhoto> {
  const photoUrl = URL.createObjectURL(file);
  const buffer = await file.arrayBuffer();
  const exif = parseExifFromBuffer(buffer);

  let date = new Date(file.lastModified || Date.now());
  if (exif.dateTimeOriginal) {
    const [dPart, tPart] = exif.dateTimeOriginal.split(' ');
    if (dPart && tPart) {
      const parsed = new Date(`${dPart.replace(/:/g, '-')}T${tPart}`);
      if (!Number.isNaN(parsed.getTime())) {
        date = parsed;
      }
    }
  }

  const year = date.getFullYear();
  const month = date.getMonth() + 1;
  const day = date.getDate();
  const hour = date.getHours();
  const min = date.getMinutes();
  const pad = (n: number) => String(n).padStart(2, '0');

  return {
    fileName: file.name,
    photoUrl,
    utcIso: date.toISOString(),
    localDate: `${year}.${pad(month)}.${pad(day)}`,
    shortDate: `${pad(month)}.${pad(day)}`,
    localTime: `${pad(hour)}:${pad(min)}`,
    year,
    month,
    day,
    hour,
    lat: exif.lat ?? null,
    lon: exif.lon ?? null,
    camera: exif.camera || 'Apple iPhone',
  };
}
