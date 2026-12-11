import React, { useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, Copy, Globe2, ImagePlus, MapPin, Navigation, Sparkles, X } from 'lucide-react';
import {
  MergedChapter,
  PassportStampSummary,
  PhotoRecord,
} from '../data/chapters';
import { parsePhotoFileInBrowser } from '../utils/exifBrowser';
import { Lang, UI_TEXT, localizeCity, localizeCountry } from '../i18n';

interface PassportModalProps {
  open: boolean;
  chapters: MergedChapter[];
  stamps: PassportStampSummary[];
  totalKm: number;
  totalPhotos: number;
  visitedIndices: Set<number>;
  activeIndex: number;
  onSelectChapter: (index: number) => void;
  onAddPhotos: (newPhotos: PhotoRecord[]) => void;
  onOpenWishWall: () => void;
  onCopySkill?: () => void;
  skillCopied?: boolean;
  lang?: Lang;
  onToggleLang?: () => void;
  onClose: () => void;
}

export const PassportModal: React.FC<PassportModalProps> = ({
  open,
  chapters,
  stamps,
  totalKm,
  totalPhotos,
  visitedIndices,
  activeIndex,
  onSelectChapter,
  onAddPhotos,
  onOpenWishWall,
  onCopySkill,
  skillCopied = false,
  lang = 'zh',
  onToggleLang,
  onClose,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const t = UI_TEXT[lang];

  const litCitiesCount = stamps.filter((s) =>
    s.chapterIndices.some((i) => visitedIndices.has(i))
  ).length;

  const currentCity = chapters[activeIndex]?.city ?? '';
  const tilts = [-2.6, 2.2, -1.8, 2.5, -2.2, 1.8, -1.5, 2.4];

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    const added: PhotoRecord[] = [];
    for (const file of files) {
      const parsed = await parsePhotoFileInBrowser(file);
      // If photo has no GPS EXIF, place near Beijing / Shanghai fallback so it still lands on globe
      const lat = parsed.lat ?? 31.23 + (Math.random() - 0.5) * 4;
      const lon = parsed.lon ?? 121.47 + (Math.random() - 0.5) * 4;
      added.push({
        id: `user-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        fileName: parsed.fileName,
        photoUrl: parsed.photoUrl,
        utcIso: parsed.utcIso,
        localDate: parsed.localDate,
        shortDate: parsed.shortDate,
        localTime: parsed.localTime,
        timezoneOffset: 'LOCAL',
        year: parsed.year,
        month: parsed.month,
        day: parsed.day,
        hour: parsed.hour,
        lat,
        lon,
        isEstimatedGps: parsed.lat === null,
        camera: parsed.camera,
        country: parsed.lon !== null && parsed.lon < -30 ? '海外' : '新足迹',
        city: `${parsed.year}新记忆`,
        landmark: parsed.fileName.replace(/\.[^.]+$/, ''),
        cityCode: 'NEW',
        caption: `${parsed.localDate} 新收录的甜蜜瞬间！`,
        isUserAdded: true,
      });
    }
    onAddPhotos(added);
    e.target.value = '';
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="passport-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(17, 17, 17, 0.45)',
            backdropFilter: 'blur(5px)',
            WebkitBackdropFilter: 'blur(5px)',
            zIndex: 78,
            display: 'flex',
            alignItems: 'flex-end',
            justifyContent: 'center',
          }}
        >
          <motion.div
            key="passport-sheet"
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', stiffness: 320, damping: 30 }}
            onClick={(e) => e.stopPropagation()}
            style={{
              width: '100%',
              maxWidth: '460px',
              maxHeight: '88vh',
              background: '#FDFBF5',
              border: '2.5px solid #111111',
              borderBottom: 'none',
              borderTopLeftRadius: '28px',
              borderTopRightRadius: '28px',
              overflow: 'hidden',
              display: 'flex',
              flexDirection: 'column',
              boxShadow: '0 -8px 28px rgba(17,17,17,0.18)',
            }}
          >
            {/* Cobalt-blue passport header */}
            <div
              style={{
                background: '#0D5ED8',
                color: '#FFFFFF',
                padding: '15px 18px 13px',
                borderBottom: '2.5px solid #111111',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <div
                    style={{
                      width: '32px',
                      height: '32px',
                      borderRadius: '10px',
                      background: '#F6C324',
                      border: '2px solid #111111',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <Globe2 size={18} strokeWidth={2.4} color="#111111" />
                  </div>
                  <div>
                    <div
                      style={{
                        fontSize: '9.5px',
                        fontWeight: 800,
                        letterSpacing: '0.12em',
                        color: '#F6C324',
                      }}
                    >
                      OUR LOVE PASSPORT
                    </div>
                    <div style={{ fontSize: '15.5px', fontWeight: 900 }}>
                      {t.passportTitle}
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  {onToggleLang && (
                    <button
                      type="button"
                      onClick={onToggleLang}
                      style={{
                        height: '30px',
                        padding: '0 9px',
                        borderRadius: '999px',
                        background: '#FFFFFF',
                        border: '2px solid #111111',
                        fontSize: '10.5px',
                        fontWeight: 900,
                        color: '#111111',
                        cursor: 'pointer',
                      }}
                    >
                      {lang === 'zh' ? 'EN' : '中文'}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={onClose}
                    aria-label="关闭护照"
                    style={{
                      width: '30px',
                      height: '30px',
                      borderRadius: '50%',
                      background: '#FFFFFF',
                      border: '2px solid #111111',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      cursor: 'pointer',
                    }}
                  >
                    <X size={15} strokeWidth={2.6} color="#111111" />
                  </button>
                </div>
              </div>

              {/* Stats row */}
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(3, 1fr)',
                  gap: '8px',
                  marginTop: '11px',
                }}
              >
                <div
                  style={{
                    background: 'rgba(255,255,255,0.14)',
                    border: '1.5px solid rgba(255,255,255,0.38)',
                    borderRadius: '12px',
                    padding: '6px 6px',
                    textAlign: 'center',
                  }}
                >
                  <div className="mono-num" style={{ fontSize: '14.5px', fontWeight: 900, color: '#F6C324' }}>
                    {totalKm.toLocaleString('en-US')}
                  </div>
                  <div style={{ fontSize: '9.5px', fontWeight: 700, opacity: 0.92 }}>{t.statKm}</div>
                </div>
                <div
                  style={{
                    background: 'rgba(255,255,255,0.14)',
                    border: '1.5px solid rgba(255,255,255,0.38)',
                    borderRadius: '12px',
                    padding: '6px 6px',
                    textAlign: 'center',
                  }}
                >
                  <div className="mono-num" style={{ fontSize: '14.5px', fontWeight: 900 }}>
                    {litCitiesCount}/{stamps.length}
                  </div>
                  <div style={{ fontSize: '9.5px', fontWeight: 700, opacity: 0.92 }}>{t.statCities}</div>
                </div>
                <div
                  style={{
                    background: 'rgba(255,255,255,0.14)',
                    border: '1.5px solid rgba(255,255,255,0.38)',
                    borderRadius: '12px',
                    padding: '6px 6px',
                    textAlign: 'center',
                  }}
                >
                  <div className="mono-num" style={{ fontSize: '14.5px', fontWeight: 900 }}>
                    {totalPhotos}
                  </div>
                  <div style={{ fontSize: '9.5px', fontWeight: 700, opacity: 0.92 }}>{t.statPhotos}</div>
                </div>
              </div>
            </div>

            {/* Scrollable stamps + Extensible Photo Upload & Wish Jar shortcuts */}
            <div
              className="no-scrollbar"
              style={{
                padding: '13px 16px 20px',
                overflowY: 'auto',
                backgroundImage: 'radial-gradient(rgba(13,94,216,0.08) 1px, transparent 1px)',
                backgroundSize: '14px 14px',
              }}
            >
              {/* Action bar: Add new photos (past/future years) + Wish Jar */}
              <div style={{ display: 'flex', gap: '8px', marginBottom: '13px' }}>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  multiple
                  onChange={handleFileChange}
                  style={{ display: 'none' }}
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="pill-white"
                  style={{ flex: 1, padding: '7px 10px', fontSize: '11px' }}
                >
                  <ImagePlus size={13} strokeWidth={2.5} color="#0D5ED8" />
                  {t.importPhotos}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenWishWall();
                  }}
                  className="pill-white"
                  style={{
                    padding: '7px 10px',
                    fontSize: '11px',
                    background: '#FFFBEB',
                  }}
                >
                  <Sparkles size={13} strokeWidth={2.5} color="#DF2C1C" />
                  {t.wishBtn}
                </button>
                {onCopySkill && (
                  <button
                    type="button"
                    onClick={onCopySkill}
                    className="pill-white"
                    style={{
                      padding: '7px 10px',
                      fontSize: '11px',
                      background: skillCopied ? '#111111' : '#FFFFFF',
                      color: skillCopied ? '#FFFFFF' : '#111111',
                    }}
                  >
                    {skillCopied ? (
                      <>
                        <Check size={13} strokeWidth={2.6} color="#F6C324" />
                        {t.copiedSkill}
                      </>
                    ) : (
                      <>
                        <Copy size={12.5} strokeWidth={2.4} color="#DF2C1C" />
                        {t.copySkill}
                      </>
                    )}
                  </button>
                )}
              </div>

              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '5px',
                  fontSize: '11px',
                  fontWeight: 700,
                  color: '#3D4043',
                  marginBottom: '10px',
                }}
              >
                <Navigation size={12} color="#DF2C1C" strokeWidth={2.5} />
                {t.passportHint}
              </div>

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(2, 1fr)',
                  gap: '11px',
                }}
              >
                {stamps.map((stamp, idx) => {
                  const isLit = stamp.chapterIndices.some((i) => visitedIndices.has(i));
                  const isCurrent = stamp.city === currentCity;
                  return (
                    <motion.button
                      key={stamp.city}
                      type="button"
                      onClick={() => {
                        onSelectChapter(stamp.firstChapterIndex);
                        onClose();
                      }}
                      whileHover={{ scale: 1.04, rotate: 0 }}
                      whileTap={{ scale: 0.94 }}
                      style={{
                        position: 'relative',
                        background: isCurrent ? '#FFFBEB' : '#FFFFFF',
                        border: `2px ${isLit ? 'solid' : 'dashed'} ${isLit ? stamp.color : '#9CA3AF'}`,
                        borderRadius: '14px',
                        padding: '9px 8px 8px',
                        cursor: 'pointer',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        gap: '2px',
                        transform: `rotate(${tilts[idx % tilts.length]}deg)`,
                        opacity: isLit ? 1 : 0.65,
                        boxShadow: isCurrent ? '0 0 0 2px #111111, 3px 3px 0 #111111' : 'none',
                      }}
                    >
                      <span
                        className="mono-num"
                        style={{
                          fontSize: '9px',
                          fontWeight: 800,
                          letterSpacing: '0.1em',
                          color: isLit ? stamp.color : '#6B7280',
                        }}
                      >
                        {localizeCountry(stamp.country, lang)} · {stamp.cityCode}
                      </span>
                      <span style={{ fontSize: '14px', fontWeight: 900, color: '#111111' }}>
                        {localizeCity(stamp.city, lang)}
                      </span>
                      <span
                        className="mono-num"
                        style={{
                          fontSize: '9px',
                          fontWeight: 700,
                          padding: '1px 6px',
                          borderRadius: '999px',
                          background: isLit ? stamp.color : '#E5E7EB',
                          color: isLit ? '#FFFFFF' : '#4B5563',
                        }}
                      >
                        {stamp.dateRange}
                      </span>
                      <span style={{ fontSize: '9px', fontWeight: 700, color: '#6B7280' }}>
                        {lang === 'en' ? `${stamp.photoCount} photos` : `${stamp.photoCount} 张原图`}
                      </span>
                    </motion.button>
                  );
                })}
              </div>

              {/* All merged chapters quick index */}
              <div style={{ marginTop: '15px' }}>
                <div
                  style={{
                    fontSize: '11px',
                    fontWeight: 800,
                    color: '#111111',
                    marginBottom: '7px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px',
                  }}
                >
                  <MapPin size={12} color="#0D5ED8" strokeWidth={2.5} />
                  全部 {chapters.length} 个合并章节直达
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                  {chapters.map((ch, i) => (
                    <button
                      key={ch.id}
                      type="button"
                      onClick={() => {
                        onSelectChapter(i);
                        onClose();
                      }}
                      style={{
                        padding: '4px 9px',
                        borderRadius: '999px',
                        border: '1.6px solid #111111',
                        background:
                          i === activeIndex
                            ? '#DF2C1C'
                            : visitedIndices.has(i)
                              ? '#EEF4FF'
                              : '#FFFFFF',
                        color: i === activeIndex ? '#FFFFFF' : '#111111',
                        fontSize: '10.5px',
                        fontWeight: 700,
                        cursor: 'pointer',
                      }}
                    >
                      {ch.shortDate} {ch.city}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
