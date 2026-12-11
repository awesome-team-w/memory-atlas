import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeftRight,
  Camera,
  ChevronLeft,
  ChevronRight,
  Clock,
  Compass,
  MapPin,
  Sparkles,
  X,
} from 'lucide-react';
import { MergedChapter } from '../data/chapters';
import { formatCoords } from '../utils/geo';
import { Lang, UI_TEXT, localizeChapter, localizeCity, localizeCountry } from '../i18n';

interface PolaroidModalProps {
  chapter: MergedChapter | null;
  lang?: Lang;
  onClose: () => void;
}

/**
 * Tilted hand-drawn Polaroid album popup:
 * - Supports multi-photo merged chapters (swipe / prev-next through all photos merged in that stop!)
 * - Supports one-tap "原始照片 ↔ 2D 手绘动图" comparison!
 * - Displays full Apple EXIF metadata for the currently viewed photo.
 */
const IS_PUBLIC_ILLUSTRATED_ONLY = import.meta.env.VITE_PUBLIC_ILLUSTRATED_ONLY === 'true';

export const PolaroidModal: React.FC<PolaroidModalProps> = ({ chapter, lang = 'zh', onClose }) => {
  const [viewMode, setViewMode] = useState<'photo' | 'cutout'>(
    IS_PUBLIC_ILLUSTRATED_ONLY ? 'cutout' : 'photo'
  );
  const [photoIdx, setPhotoIdx] = useState(0);
  const t = UI_TEXT[lang];

  useEffect(() => {
    setPhotoIdx(0);
    setViewMode(IS_PUBLIC_ILLUSTRATED_ONLY ? 'cutout' : 'photo');
  }, [chapter?.id]);

  const activePhoto = chapter ? chapter.photos[Math.min(photoIdx, chapter.photos.length - 1)] : null;
  const hasMultiple = (chapter?.photos.length ?? 0) > 1;

  return (
    <AnimatePresence>
      {chapter && activePhoto && (
        <motion.div
          key="polaroid-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(17, 17, 17, 0.48)',
            backdropFilter: 'blur(6px)',
            WebkitBackdropFilter: 'blur(6px)',
            zIndex: 78,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '18px',
          }}
        >
          <motion.div
            key={`polaroid-card-${chapter.id}`}
            initial={{ opacity: 0, scale: 0.85, y: 36, rotate: -5 }}
            animate={{ opacity: 1, scale: 1, y: 0, rotate: -1.5 }}
            exit={{ opacity: 0, scale: 0.88, y: 32, rotate: 4 }}
            transition={{ type: 'spring', stiffness: 320, damping: 24 }}
            onClick={(e) => e.stopPropagation()}
            style={{
              width: '100%',
              maxWidth: '336px',
              background: '#FFFFFF',
              border: '2.5px solid #111111',
              borderRadius: '20px',
              padding: '12px 12px 14px',
              boxShadow: '6px 8px 0 #111111',
              position: 'relative',
            }}
          >
            {/* Masking tape accent */}
            <div
              style={{
                position: 'absolute',
                top: '-11px',
                left: '50%',
                transform: 'translateX(-50%) rotate(2deg)',
                width: '74px',
                height: '19px',
                background: '#F6C324',
                border: '2px solid #111111',
                borderRadius: '4px',
              }}
            />

            {/* Close button */}
            <button
              type="button"
              onClick={onClose}
              aria-label="关闭拍立得"
              style={{
                position: 'absolute',
                top: '-12px',
                right: '-10px',
                width: '32px',
                height: '32px',
                borderRadius: '50%',
                background: '#FFFFFF',
                border: '2px solid #111111',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                boxShadow: '0 2px 0 #111111',
                zIndex: 5,
              }}
            >
              <X size={16} strokeWidth={2.6} color="#111111" />
            </button>

            {/* Photo / Cutout frame */}
            <div
              style={{
                position: 'relative',
                width: '100%',
                aspectRatio: '4 / 3.4',
                borderRadius: '12px',
                border: '2px solid #111111',
                overflow: 'hidden',
                background:
                  viewMode === 'cutout'
                    ? 'radial-gradient(circle at 50% 72%, #F5E2D3 0%, #FFFFFF 70%)'
                    : '#18181B',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <AnimatePresence mode="wait">
                {viewMode === 'photo' ? (
                  <motion.img
                    key={`orig-${activePhoto.id}`}
                    src={activePhoto.photoUrl}
                    alt={activePhoto.landmark}
                    initial={{ opacity: 0, scale: 1.03 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.97 }}
                    transition={{ duration: 0.2 }}
                    style={{
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover',
                      display: 'block',
                    }}
                  />
                ) : (
                  <motion.div
                    key="cutout-view"
                    initial={{ opacity: 0, scale: 0.92 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.94 }}
                    transition={{ duration: 0.2 }}
                    style={{
                      width: '100%',
                      height: '100%',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      padding: '12px',
                    }}
                  >
                    <img
                      src={chapter.frameA}
                      alt={`${chapter.city} 手绘`}
                      style={{
                        maxWidth: '90%',
                        maxHeight: '92%',
                        objectFit: 'contain',
                      }}
                    />
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Multi-photo carousel arrows when a chapter merges 2+ shots */}
              {viewMode === 'photo' && hasMultiple && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      setPhotoIdx((i) => (i - 1 + chapter.photos.length) % chapter.photos.length)
                    }
                    aria-label="上一张原图"
                    style={{
                      position: 'absolute',
                      left: '8px',
                      top: '50%',
                      transform: 'translateY(-50%)',
                      width: '28px',
                      height: '28px',
                      borderRadius: '50%',
                      background: 'rgba(255,255,255,0.92)',
                      border: '1.8px solid #111111',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      cursor: 'pointer',
                    }}
                  >
                    <ChevronLeft size={15} strokeWidth={2.8} color="#111111" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setPhotoIdx((i) => (i + 1) % chapter.photos.length)}
                    aria-label="下一张原图"
                    style={{
                      position: 'absolute',
                      right: '8px',
                      top: '50%',
                      transform: 'translateY(-50%)',
                      width: '28px',
                      height: '28px',
                      borderRadius: '50%',
                      background: 'rgba(255,255,255,0.92)',
                      border: '1.8px solid #111111',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      cursor: 'pointer',
                    }}
                  >
                    <ChevronRight size={15} strokeWidth={2.8} color="#111111" />
                  </button>
                </>
              )}

              {/* Top-left badge */}
              <div
                style={{
                  position: 'absolute',
                  top: '8px',
                  left: '8px',
                  background: viewMode === 'photo' ? '#111111' : '#0D5ED8',
                  color: '#FFFFFF',
                  border: '1.5px solid #111111',
                  borderRadius: '999px',
                  padding: '2px 8px',
                  fontSize: '10px',
                  fontWeight: 800,
                }}
              >
                {viewMode === 'photo'
                  ? hasMultiple
                    ? `${t.originalPhoto} ${photoIdx + 1}/${chapter.photos.length}`
                    : t.originalPhoto
                  : t.illustratedCutout}
              </div>

              {/* One-tap compare button (hidden in public illustrated-only builds where raw photos are excluded) */}
              {chapter.isIllustrated && !IS_PUBLIC_ILLUSTRATED_ONLY && (
                <button
                  type="button"
                  onClick={() => setViewMode((v) => (v === 'photo' ? 'cutout' : 'photo'))}
                  className="pill-white"
                  style={{
                    position: 'absolute',
                    bottom: '8px',
                    right: '8px',
                    padding: '4px 10px',
                    fontSize: '10.5px',
                  }}
                >
                  <ArrowLeftRight size={11} strokeWidth={2.5} />
                  {viewMode === 'photo' ? t.illustratedCutout : t.originalPhoto}
                </button>
              )}
            </div>

            {/* Thumbnail dots for merged multi-photo chapter */}
            {viewMode === 'photo' && hasMultiple && (
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '6px',
                  marginTop: '8px',
                }}
              >
                {chapter.photos.map((p, idx) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setPhotoIdx(idx)}
                    style={{
                      padding: '2px 8px',
                      borderRadius: '999px',
                      border: '1.4px solid #111111',
                      background: idx === photoIdx ? '#111111' : '#FFFFFF',
                      color: idx === photoIdx ? '#F6C324' : '#3D4043',
                      fontSize: '9.5px',
                      fontWeight: 800,
                      cursor: 'pointer',
                    }}
                  >
                    {p.localTime}
                  </button>
                ))}
              </div>
            )}

            {/* Caption & EXIF */}
            <div style={{ marginTop: '9px', padding: '0 2px' }}>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'baseline',
                  justifyContent: 'space-between',
                }}
              >
                <div style={{ fontSize: '14.5px', fontWeight: 900, color: '#111111' }}>
                  {localizeCountry(activePhoto.country, lang)} · {localizeCity(activePhoto.city, lang)}
                </div>
                <span className="mono-num" style={{ fontSize: '10.5px', fontWeight: 800, color: '#DF2C1C' }}>
                  CH.{String(chapter.order).padStart(2, '0')}
                </span>
              </div>
              <div style={{ fontSize: '11.5px', fontWeight: 700, color: '#3D4043', marginTop: '1px' }}>
                {lang === 'en' ? localizeChapter(chapter, 'en').landmark : activePhoto.landmark}
              </div>
              <p
                style={{
                  fontSize: '11px',
                  lineHeight: 1.45,
                  color: '#4B5563',
                  margin: '5px 0 9px',
                }}
              >
                {lang === 'en' ? localizeChapter(chapter, 'en').diaryNote : activePhoto.caption}
              </p>

              {/* EXIF block */}
              <div
                style={{
                  background: '#F7F8FA',
                  border: '1.8px solid #111111',
                  borderRadius: '12px',
                  padding: '7px 9px',
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr',
                  gap: '5px 8px',
                  fontSize: '9.8px',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <Clock size={11} strokeWidth={2.4} color="#0D5ED8" />
                  <span className="mono-num" style={{ fontWeight: 700 }}>
                    {activePhoto.localDate} {activePhoto.localTime}
                  </span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <Camera size={11} strokeWidth={2.4} color="#DF2C1C" />
                  <span style={{ fontWeight: 700, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {activePhoto.camera}
                  </span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '4px', color: '#3D4043', gridColumn: '1 / -1' }}>
                  <MapPin size={11} strokeWidth={2.4} color="#DF2C1C" />
                  <span className="mono-num" style={{ fontWeight: 700 }}>
                    {formatCoords(activePhoto.lat, activePhoto.lon)}
                    {activePhoto.altMeters !== undefined ? ` · ${Math.round(activePhoto.altMeters)}m` : ''}
                    {activePhoto.isEstimatedGps ? ' (行程推定)' : ' (EXIF GPS)'}
                  </span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '4px', color: '#3D4043', gridColumn: '1 / -1' }}>
                  <Compass size={11} strokeWidth={2.4} color="#0D5ED8" />
                  <span style={{ fontWeight: 700 }}>
                    {chapter.order === 1
                      ? `${activePhoto.fileName} · 旅程起点`
                      : `航向 ${chapter.bearingLabel} · ${chapter.journeyBadge}`}
                  </span>
                </div>
                {activePhoto.lens && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '4px', color: '#6B7280', gridColumn: '1 / -1' }}>
                    <Sparkles size={10} color="#F6C324" />
                    <span className="mono-num" style={{ fontSize: '9px' }}>
                      {activePhoto.lens}
                    </span>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
