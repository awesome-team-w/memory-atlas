import { PhotoRecord } from './data/chapters';
import { parsePhotoFileInBrowser } from './utils/exifBrowser';
import { fileURL, listDocuments, putDocuments, uploadFiles } from './symora';

/**
 * Photos members add to the atlas, kept by Symora.
 *
 * The image itself is stored by Symora, which shows visitors a re-encoded copy
 * without the camera's metadata. What the atlas needs to place it — the day it
 * was taken and roughly where — is read here from the original and published
 * on purpose, with the location rounded to about ten kilometres so a photo
 * lands on its city without pinpointing an address. The camera is not kept.
 */

const COLLECTION = 'photos';

type PhotoDocument = {
  file_id: string;
  file_name?: string;
  utc_iso?: string;
  local_date?: string;
  short_date?: string;
  local_time?: string;
  year?: number;
  month?: number;
  day?: number;
  hour?: number;
  lat?: number;
  lon?: number;
  estimated?: boolean;
};

const roughly = (value: number) => Math.round(value * 10) / 10;

function toRecord(doc: PhotoDocument): PhotoRecord {
  const year = doc.year ?? new Date().getFullYear();
  const lat = doc.lat ?? 31.2;
  const lon = doc.lon ?? 121.5;
  const localDate = doc.local_date ?? '';
  return {
    id: `shared-${doc.file_id}`,
    fileName: doc.file_name ?? '',
    photoUrl: fileURL(doc.file_id, 'large'),
    utcIso: doc.utc_iso ?? '',
    localDate,
    shortDate: doc.short_date ?? '',
    localTime: doc.local_time ?? '',
    timezoneOffset: 'LOCAL',
    year,
    month: doc.month ?? 1,
    day: doc.day ?? 1,
    hour: doc.hour ?? 12,
    lat,
    lon,
    isEstimatedGps: doc.estimated ?? doc.lat === undefined,
    camera: '',
    country: lon < -30 ? '海外' : '新足迹',
    city: `${year}新记忆`,
    landmark: (doc.file_name ?? '').replace(/\.[^.]+$/, ''),
    cityCode: 'NEW',
    caption: `${localDate} 新收录的甜蜜瞬间！`,
    isUserAdded: true,
  };
}

/**
 * A chapter the owner's Mate drew for added photos: where they were, what to
 * call the day, and the hand-drawn portrait pair, uploaded as transparent PNGs
 * beside the photos. Only the owner writes these, so every visitor sees the
 * same story.
 */
type ChapterDocument = {
  photo_ids: string[];
  hero_photo_id: string;
  /** Joins the photos to a bundled trip instead of starting a chapter of their own. */
  trip_group?: string;
  country: string;
  city: string;
  city_code?: string;
  landmark?: string;
  lat?: number;
  lon?: number;
  title: string;
  note?: string;
  /** A caption per photo, keyed by its file id. */
  captions?: Record<string, string>;
  frame_a?: string;
  frame_b?: string;
  en?: { city?: string; country?: string; landmark?: string; title?: string; note?: string };
};

const CHAPTERS = 'chapters';

/** Places a photo in the chapter the Mate made for it. */
function inChapter(photo: PhotoRecord, fileID: string, key: string, chapter: ChapterDocument): PhotoRecord {
  const placed: PhotoRecord = {
    ...photo,
    tripGroup: chapter.trip_group || `symora-${key}`,
    country: chapter.country,
    city: chapter.city,
    cityCode: chapter.city_code || photo.cityCode,
    landmark: chapter.landmark || photo.landmark,
    caption: chapter.captions?.[fileID] || photo.caption,
  };
  if (chapter.lat !== undefined && chapter.lon !== undefined) {
    placed.lat = chapter.lat;
    placed.lon = chapter.lon;
    placed.isEstimatedGps = false;
  }
  if (fileID !== chapter.hero_photo_id) return placed;
  return {
    ...placed,
    chapterTitle: chapter.title,
    chapterNote: chapter.note,
    frameA: chapter.frame_a ? fileURL(chapter.frame_a, 'large') : undefined,
    frameB: chapter.frame_b ? fileURL(chapter.frame_b, 'large') : undefined,
    chapterEn: chapter.en
      ? {
          city: chapter.en.city,
          country: chapter.en.country,
          landmark: chapter.en.landmark,
          speechTitle: chapter.en.title,
          diaryNote: chapter.en.note,
        }
      : undefined,
  };
}

/**
 * Every photo members have added, for anyone who opens the atlas, each in the
 * chapter the Mate made for it; a photo still waiting for one keeps its
 * placeholder city.
 */
export async function loadSharedPhotos(): Promise<PhotoRecord[]> {
  const [docs, chapters] = await Promise.all([
    listDocuments<PhotoDocument>(COLLECTION),
    listDocuments<ChapterDocument>(CHAPTERS),
  ]);
  const chapterOf = new Map<string, { key: string; data: ChapterDocument }>();
  chapters.forEach((chapter) => chapter.data.photo_ids.forEach((id) => chapterOf.set(id, chapter)));
  return docs.map((doc) => {
    const photo = toRecord(doc.data);
    const chapter = chapterOf.get(doc.data.file_id);
    return chapter ? inChapter(photo, doc.data.file_id, chapter.key, chapter.data) : photo;
  });
}

/** Uploads a member's photos and publishes where they belong on the atlas. */
export async function addSharedPhotos(files: File[]): Promise<PhotoRecord[]> {
  const images = files.filter((file) => file.type === 'image/jpeg' || file.type === 'image/png');
  if (images.length === 0) return [];
  const parsed = await Promise.all(images.map((file) => parsePhotoFileInBrowser(file)));
  parsed.forEach((p) => URL.revokeObjectURL(p.photoUrl));
  const stored = await uploadFiles(images);
  const documents = stored.map((file, i) => {
    const p = parsed[i];
    const data: PhotoDocument = {
      file_id: file.id,
      file_name: p.fileName,
      utc_iso: p.utcIso,
      local_date: p.localDate,
      short_date: p.shortDate,
      local_time: p.localTime,
      year: p.year,
      month: p.month,
      day: p.day,
      hour: p.hour,
      estimated: p.lat === null || p.lon === null,
      ...(p.lat !== null && p.lon !== null ? { lat: roughly(p.lat), lon: roughly(p.lon) } : {}),
    };
    return { key: file.id, data };
  });
  // Symora writes at most 100 documents in one request.
  const saved = [];
  for (let i = 0; i < documents.length; i += 100) {
    saved.push(...(await putDocuments<PhotoDocument>(COLLECTION, documents.slice(i, i + 100))));
  }
  return saved.map((doc) => toRecord(doc.data));
}
