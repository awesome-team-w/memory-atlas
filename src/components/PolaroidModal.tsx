import React, { useCallback, useEffect, useRef, useState } from 'react';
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
  chapters: MergedChapter[];
  activeIndex: number;
  open: boolean;
  lang?: Lang;
  onChangeIndex: (nextIndex: number) => void;
  onClose: () => void;
}

/**
 * Tilted hand-drawn Polaroid Album Lightbox (影集模式):
 * - PC: Flanking tactile left/right circular arrows + keyboard ← / → navigation
 * - Mobile: Horizontal touch swipe directly on the card + ergonomic bottom ‹ 16/29 › dock
 * - Keeps multi-photo merged chapter switching + "原始照片 ↔ 手绘立绘" comparison (local mode)
 * - Syncs chapter index live with the main 3D globe & stage behind the backdrop!
 */
const IS_PUBLIC_ILLUSTRATED_ONLY = import.meta.env.VITE_PUBLIC_ILLUSTRATED_ONLY === 'true';

export const PolaroidModal: React.FC<PolaroidModalProps> = ({
  chapters,
  activeIndex,
  open,
  lang = 'zh',
  onChangeIndex,
  onClose,
}) => {
  const [viewMode, setViewMode] = useState<'photo' | 'cutout'>(
    IS_PUBLIC_ILLUSTRATED_ONLY ? 'cutout' : 'photo'
  );
  const [photoIdx, setPhotoIdx] = useState(0);
  const [slideDir, setSlideDir] = useState<1 | -1>(1);
  const [swipeOffsetX, setSwipeOffsetX] = useState(0);
  const [isWideViewport, setIsWideViewport] = useState(
    () => typeof window !== 'undefined' && window.innerWidth >= 560
  );

  const touchStartRef = useRef<{ x: number; y: number; lockedAxis: 'x' | 'y' | null } | null>(null);

  const chapter = open && chapters.length > 0 ? chapters[activeIndex] ?? chapters[0] : null;
  const totalChapters = chapters.length;
  const t = UI_TEXT[lang];

  useEffect(() => {
    const onResize = () => setIsWideViewport(window.innerWidth >= 560);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useEffect(() => {
    setPhotoIdx(0);
    setViewMode(IS_PUBLIC_ILLUSTRATED_ONLY ? 'cutout' : 'photo');
  }, [chapter?.id]);

  const goPrevChapter = useCallback(() => {
    if (totalChapters <= 1) return;
    setSlideDir(-1);
    onChangeIndex((activeIndex - 1 + totalChapters) % totalChapters);
  }, [activeIndex, totalChapters, onChangeIndex]);

  const goNextChapter = useCallback(() => {
    if (totalChapters <= 1) return;
    setSlideDir(1);
    onChangeIndex((activeIndex + 1) % totalChapters);
  }, [activeIndex, totalChapters, onChangeIndex]);

  // Keyboard ← / → support when Album Lightbox is open
  useEffect(() => {
    if (!open || totalChapters <= 1) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        goPrevChapter();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        goNextChapter();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, totalChapters, goPrevChapter, goNextChapter]);

  // Lightweight horizontal touch swipe on mobile / tablet
  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length !== 1 || totalChapters <= 1) return;
    touchStartRef.current = {
      x: e.touches[0].clientX,
      y: e.touches[0].clientY,
      lockedAxis: null,
    };
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    const start = touchStartRef.current;
    if (!start || e.touches.length !== 1) return;
    const dx = e.touches[0].clientX - start.x;
    const dy = e.touches[0].clientY - start.y;

    if (!start.lockedAxis) {
      if (Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy) * 1.15) {
        start.lockedAxis = 'x';
      } else if (Math.abs(dy) > 10) {
        start.lockedAxis = 'y';
      }
    }

    if (start.lockedAxis === 'x') {
      const clamped = Math.max(-56, Math.min(56, dx * 0.6));
      setSwipeOffsetX(clamped);
    }
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    const start = touchStartRef.current;
    touchStartRef.current = null;
    setSwipeOffsetX(0);
    if (!start || start.lockedAxis !== 'x') return;
    const endX = e.changedTouches[0]?.clientX ?? start.x;
    const dx = endX - start.x;
    if (dx <= -40) {
      goNextChapter();
    } else if (dx >= 40) {
      goPrevChapter();
    }
  };

  const activePhoto = chapter ? chapter.photos[Math.min(photoIdx, chapter.photos.length - 1)] : null;
  const hasMultiple = (chapter?.photos.length ?? 0) > 1;
  const loc = chapter ? localizeChapter(chapter, lang) : null;

  return (
    <AnimatePresence>
      {open && chapter && activePhoto && loc && (
        <motion.div
          key="polaroid-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(17, 17, 17, 0.5)',
            backdropFilter: 'blur(6px)',
            WebkitBackdropFilter: 'blur(6px)',
            zIndex: 78,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            padding: isWideViewport ? '24px' : '16px',
            gap: '14px',
          }}
        >
          {/* Main row: [PC Left Arrow]  [Polaroid Card]  [PC Right Arrow] */}
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: isWideViewport ? '22px' : '0px',
              width: '100%',
              maxWidth: isWideViewport ? '492px' : '340px',
            }}
          >
            {/* PC Flanking Prev Button */}
            {isWideViewport && totalChapters > 1 && (
              <button
                type="button"
                onClick={goPrevChapter}
                aria-label={t.prevAria}
                className="icon-circle-btn"
                style={{
                  width: '44px',
                  height: '44px',
                  background: '#FFFFFF',
                  color: '#111111',
                  border: '2.4px solid #111111',
                  boxShadow: '3px 4px 0 #111111',
                  flexShrink: 0,
                }}
              >
                <ChevronLeft size={22} strokeWidth={2.8} color="#111111" />
              </button>
            )}

            {/* Rock-steady Polaroid Frame (supports touch swipe on mobile!) */}
            <motion.div
              key="polaroid-card"
              initial={{ opacity: 0, scale: 0.86, y: 34, rotate: -4.5 }}
              animate={{
                opacity: 1,
                scale: 1,
                y: 0,
                x: swipeOffsetX,
                rotate: -1.4 + swipeOffsetX * 0.045,
              }}
              exit={{ opacity: 0, scale: 0.88, y: 30, rotate: 3.5 }}
              transition={
                swipeOffsetX !== 0
                  ? { type: 'tween', duration: 0.04 }
                  : { type: 'spring', stiffness: 320, damping: 24 }
              }
              onTouchStart={handleTouchStart}
              onTouchMove={handleTouchMove}
              onTouchEnd={handleTouchEnd}
              style={{
                width: '100%',
                maxWidth: '340px',
                background: '#FFFFFF',
                border: '2.5px solid #111111',
                borderRadius: '20px',
                padding: '12px 12px 14px',
                boxShadow: '6px 8px 0 #111111',
                position: 'relative',
                touchAction: 'pan-y',
                userSelect: 'none',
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
                  zIndex: 4,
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
                  zIndex: 6,
                }}
              >
                <X size={16} strokeWidth={2.6} color="#111111" />
              </button>

              {/* Directional chapter flip animation inside the steady Polaroid frame */}
              <div style={{ overflow: 'hidden' }}>
                <AnimatePresence mode="wait" initial={false} custom={slideDir}>
                  <motion.div
                    key={chapter.id}
                    custom={slideDir}
                    initial={{ opacity: 0, x: slideDir * 24 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -slideDir * 24 }}
                    transition={{ duration: 0.16, ease: 'easeOut' }}
                  >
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
                            transition={{ duration: 0.16 }}
                            style={{
                              width: '100%',
                              height: '100%',
                              objectFit: 'cover',
                              display: 'block',
                            }}
                          />
                        ) : (
                          <motion.div
                            key={`cutout-${chapter.id}`}
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.96 }}
                            transition={{ duration: 0.16 }}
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
                              draggable={false}
                              style={{
                                maxWidth: '90%',
                                maxHeight: '92%',
                                objectFit: 'contain',
                              }}
                            />
                          </motion.div>
                        )}
                      </AnimatePresence>

                      {/* Multi-photo sub-carousel arrows when a chapter merges 2+ local raw shots */}
                      {viewMode === 'photo' && hasMultiple && (
                        <>
                          <button
                            type="button"
                            onClick={() =>
                              setPhotoIdx(
                                (i) => (i - 1 + chapter.photos.length) % chapter.photos.length
                              )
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

                      {/* One-tap compare button (local mode only) */}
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

                    {/* Sub-photo timestamp pills for merged multi-photo chapter */}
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
                          {localizeCountry(activePhoto.country, lang)} ·{' '}
                          {localizeCity(activePhoto.city, lang)}
                        </div>
                        <span
                          className="mono-num"
                          style={{ fontSize: '10.5px', fontWeight: 800, color: '#DF2C1C' }}
                        >
                          CH.{String(chapter.order).padStart(2, '0')}
                        </span>
                      </div>
                      <div
                        style={{
                          fontSize: '11.5px',
                          fontWeight: 700,
                          color: '#3D4043',
                          marginTop: '1px',
                        }}
                      >
                        {lang === 'en' ? loc.landmark : activePhoto.landmark}
                      </div>
                      <p
                        style={{
                          fontSize: '11px',
                          lineHeight: 1.45,
                          color: '#4B5563',
                          margin: '5px 0 9px',
                        }}
                      >
                        {lang === 'en' ? loc.diaryNote : activePhoto.caption}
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
                          <span
                            style={{
                              fontWeight: 700,
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                              whiteSpace: 'nowrap',
                            }}
                          >
                            {activePhoto.camera}
                          </span>
                        </div>
                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '4px',
                            color: '#3D4043',
                            gridColumn: '1 / -1',
                          }}
                        >
                          <MapPin size={11} strokeWidth={2.4} color="#DF2C1C" />
                          <span className="mono-num" style={{ fontWeight: 700 }}>
                            {formatCoords(activePhoto.lat, activePhoto.lon)}
                            {activePhoto.altMeters !== undefined
                              ? ` · ${Math.round(activePhoto.altMeters)}m`
                              : ''}
                            {activePhoto.isEstimatedGps
                              ? ` (${t.exifEstimated})`
                              : ' (EXIF GPS)'}
                          </span>
                        </div>
                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '4px',
                            color: '#3D4043',
                            gridColumn: '1 / -1',
                          }}
                        >
                          <Compass size={11} strokeWidth={2.4} color="#0D5ED8" />
                          <span style={{ fontWeight: 700 }}>
                            {chapter.order === 1
                              ? `${activePhoto.fileName} · ${t.exifOrigin}`
                              : lang === 'en'
                                ? `${loc.durationDeltaLabel} · ${Math.round(chapter.distanceFromPrevKm).toLocaleString('en-US')} km`
                                : `航向 ${chapter.bearingLabel} · ${chapter.journeyBadge}`}
                          </span>
                        </div>
                        {activePhoto.lens && (
                          <div
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: '4px',
                              color: '#6B7280',
                              gridColumn: '1 / -1',
                            }}
                          >
                            <Sparkles size={10} color="#F6C324" />
                            <span className="mono-num" style={{ fontSize: '9px' }}>
                              {activePhoto.lens}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>
            </motion.div>

            {/* PC Flanking Next Button */}
            {isWideViewport && totalChapters > 1 && (
              <button
                type="button"
                onClick={goNextChapter}
                aria-label={t.nextAria}
                className="icon-circle-btn"
                style={{
                  width: '44px',
                  height: '44px',
                  background: '#FFFFFF',
                  color: '#111111',
                  border: '2.4px solid #111111',
                  boxShadow: '3px 4px 0 #111111',
                  flexShrink: 0,
                }}
              >
                <ChevronRight size={22} strokeWidth={2.8} color="#111111" />
              </button>
            )}
          </div>

          {/* Bottom Album Navigation Bar: thumb-friendly ‹ 16 / 29 › on Mobile, sleek counter + key hint on PC */}
          {totalChapters > 1 && (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              transition={{ duration: 0.18 }}
              onClick={(e) => e.stopPropagation()}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: isWideViewport ? '10px' : '12px',
              }}
            >
              {!isWideViewport && (
                <button
                  type="button"
                  onClick={goPrevChapter}
                  aria-label={t.prevAria}
                  className="icon-circle-btn"
                  style={{
                    width: '40px',
                    height: '40px',
                    background: '#FFFFFF',
                    color: '#111111',
                    border: '2.2px solid #111111',
                    boxShadow: '2px 3px 0 #111111',
                  }}
                >
                  <ChevronLeft size={20} strokeWidth={2.8} color="#111111" />
                </button>
              )}

              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                  background: '#111111',
                  color: '#FFFFFF',
                  border: '2px solid #111111',
                  borderRadius: '999px',
                  padding: '6px 14px',
                  boxShadow: '0 4px 14px rgba(17,17,17,0.28)',
                  fontSize: '11.5px',
                  fontWeight: 800,
                  whiteSpace: 'nowrap',
                }}
              >
                <span className="mono-num" style={{ color: '#F6C324', fontWeight: 900 }}>
                  {String(activeIndex + 1).padStart(2, '0')} /{' '}
                  {String(totalChapters).padStart(2, '0')}
                </span>
                <span style={{ opacity: 0.35 }}>·</span>
                <span style={{ fontSize: '11px', opacity: 0.92 }}>
                  {isWideViewport ? t.albumKeyHint : t.albumSwipeHint}
                </span>
              </div>

              {!isWideViewport && (
                <button
                  type="button"
                  onClick={goNextChapter}
                  aria-label={t.nextAria}
                  className="icon-circle-btn"
                  style={{
                    width: '40px',
                    height: '40px',
                    background: '#FFFFFF',
                    color: '#111111',
                    border: '2.2px solid #111111',
                    boxShadow: '2px 3px 0 #111111',
                  }}
                >
                  <ChevronRight size={20} strokeWidth={2.8} color="#111111" />
                </button>
              )}
            </motion.div>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
};
