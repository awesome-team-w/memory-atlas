import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { BookOpen, Check, Copy, Monitor, Pause, Play, Sparkles } from 'lucide-react';
import {
  INITIAL_PHOTOS,
  PhotoRecord,
  buildPassportStamps,
  clusterPhotosIntoChapters,
} from './data/chapters';
import { copySkillToClipboard } from './data/skillBundle';
import { Lang, UI_TEXT, localizeChapter } from './i18n';
import { TimeDial } from './components/TimeDial';
import { RollingText } from './components/RollingDate';
import { SpeechBubble } from './components/SpeechBubble';
import { PlanetaryStage } from './components/PlanetaryStage';
import { DesktopStudioLayout } from './components/DesktopStudioLayout';
import { PolaroidModal } from './components/PolaroidModal';
import { PassportModal } from './components/PassportModal';
import { WishWallModal } from './components/WishWallModal';
import { loadSharedPhotos } from './sharedPhotos';
import { MateButton, MateDrawer } from './components/MateDrawer';
import { SkillModal } from './components/SkillModal';
import {
  PromoCursorState,
  PromoHeadline,
  PromoStageWrapper,
} from './components/PromoStageOverlay';

const PRELOADED_IMAGE_CACHE = new Map<string, HTMLImageElement>();

const URL_PARAMS =
  typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : null;
const IS_RECORD_MODE = URL_PARAMS?.get('record') === '1';
const IS_PROMO_MODE = URL_PARAMS?.get('promo') === '1';
const AUTO_PLAY_INTERVAL_MS = (() => {
  const custom = Number(URL_PARAMS?.get('interval'));
  return Number.isFinite(custom) && custom >= 1200 && custom <= 15000 ? custom : 4600;
})();

/** Adds photos not already in the atlas, so a reload or a repeat never doubles one. */
function mergePhotos(current: PhotoRecord[], added: PhotoRecord[]): PhotoRecord[] {
  const known = new Set(current.map((p) => p.id));
  const fresh = added.filter((p) => !known.has(p.id));
  return fresh.length ? [...current, ...fresh] : current;
}

// Shared photos read again replace their earlier records: the Mate may have
// put one in a chapter since.
function withShared(current: PhotoRecord[], shared: PhotoRecord[]): PhotoRecord[] {
  const byId = new Map(shared.map((p) => [p.id, p]));
  const replaced = current.map((p) => byId.get(p.id) ?? p);
  return mergePhotos(replaced, shared);
}

export function App() {
  const [photos, setPhotos] = useState<PhotoRecord[]>(INITIAL_PHOTOS);
  const chapters = useMemo(() => clusterPhotosIntoChapters(photos), [photos]);
  const stamps = useMemo(() => buildPassportStamps(chapters), [chapters]);
  const totalKm = useMemo(
    () => Math.round(chapters[chapters.length - 1]?.cumulativeKm ?? 0),
    [chapters]
  );

  const [activeIndex, setActiveIndex] = useState(0);
  const [dialPreviewIndex, setDialPreviewIndex] = useState<number | null>(null);
  const [prevIndex, setPrevIndex] = useState<number | null>(null);
  const [direction, setDirection] = useState(1);
  const [transitionKey, setTransitionKey] = useState(0);
  const [visitedIndices, setVisitedIndices] = useState<Set<number>>(() => new Set([0]));

  const [isAutoPlaying, setIsAutoPlaying] = useState(!IS_PROMO_MODE);
  const [polaroidOpen, setPolaroidOpen] = useState(false);
  const [passportOpen, setPassportOpen] = useState(false);
  const [wishWallOpen, setWishWallOpen] = useState(false);
  const [skillModalOpen, setSkillModalOpen] = useState(false);
  const [mateOpen, setMateOpen] = useState(false);
  const [skillCopied, setSkillCopied] = useState(false);

  const [promoHeadline, setPromoHeadline] = useState<PromoHeadline>({
    tag: 'AI ILLUSTRATED ATLAS · 2023–2026',
    zh: '把 4 年手机照片，一键变成 3D 手绘环球绘本',
    en: 'Turn 4 years of Apple photos into an interactive 3D hand-drawn globe',
    accent: '#DF2C1C',
  });
  const [promoCursor, setPromoCursor] = useState<PromoCursorState>({
    x: 288,
    y: 640,
    pressed: false,
    visible: false,
  });
  const [promoEndingCard, setPromoEndingCard] = useState(false);
  const [lang, setLang] = useState<Lang>(() => {
    try {
      return localStorage.getItem('couple-atlas-lang') === 'en' ? 'en' : 'zh';
    } catch {
      return 'zh';
    }
  });

  const toggleLang = useCallback(() => {
    setLang((prev) => {
      const next: Lang = prev === 'zh' ? 'en' : 'zh';
      try {
        localStorage.setItem('couple-atlas-lang', next);
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  useEffect(() => {
    document.title =
      lang === 'en'
        ? '2023–2026 · Our 3D Illustrated Atlas'
        : '2023–2026 · 我们的环球手绘纪念册';
  }, [lang]);

  const t = UI_TEXT[lang];

  const [isWideDesktop, setIsWideDesktop] = useState(
    () => typeof window !== 'undefined' && window.innerWidth >= 960
  );
  const [forceMobilePreview, setForceMobilePreview] = useState(false);

  useEffect(() => {
    const onResize = () => setIsWideDesktop(window.innerWidth >= 960);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const showDesktopStudio = !IS_PROMO_MODE && isWideDesktop && !forceMobilePreview;

  const safeIndex = Math.min(activeIndex, Math.max(0, chapters.length - 1));
  const currentChapter = chapters[safeIndex];
  const displayMetaChapter =
    dialPreviewIndex !== null && chapters[dialPreviewIndex]
      ? chapters[dialPreviewIndex]
      : currentChapter;
  const displayMetaLoc = localizeChapter(displayMetaChapter, lang);
  const isDialing = dialPreviewIndex !== null;
  const prevChapter =
    prevIndex !== null && prevIndex < chapters.length ? chapters[prevIndex] : null;

  // Pre-decode and retain ALL chapter Frame A & Frame B bitmaps so transitions have 0ms decode jank!
  useEffect(() => {
    chapters.forEach((ch) => {
      [ch.frameA, ch.frameB].forEach((src) => {
        if (!src || PRELOADED_IMAGE_CACHE.has(src)) return;
        const img = new Image();
        img.decoding = 'async';
        img.src = src;
        PRELOADED_IMAGE_CACHE.set(src, img);
        if (typeof img.decode === 'function') {
          img.decode().catch(() => {});
        }
      });
    });
  }, [chapters]);

  const goToChapter = useCallback(
    (targetIdx: number, pauseAuto = false) => {
      if (chapters.length === 0) return;
      const clamped = ((targetIdx % chapters.length) + chapters.length) % chapters.length;
      if (pauseAuto) setIsAutoPlaying(false);
      if (clamped === safeIndex) return;

      setPrevIndex(safeIndex);
      setActiveIndex(clamped);
      setDirection(clamped > safeIndex ? 1 : -1);
      setTransitionKey((k) => k + 1);
      setVisitedIndices((prev) => {
        const next = new Set(prev);
        next.add(clamped);
        return next;
      });
    },
    [chapters.length, safeIndex]
  );

  const isPausedByModal = polaroidOpen || passportOpen || wishWallOpen || skillModalOpen;
  const isActivelyPlaying = isAutoPlaying && !isPausedByModal && chapters.length > 1;

  // Silky continuous auto-play reel
  useEffect(() => {
    if (!isActivelyPlaying) return;
    const timer = window.setInterval(() => {
      setActiveIndex((cur) => {
        const next = (cur + 1) % chapters.length;
        setPrevIndex(cur);
        setDirection(next > cur ? 1 : -1);
        setTransitionKey((k) => k + 1);
        setVisitedIndices((prev) => {
          const updated = new Set(prev);
          updated.add(next);
          return updated;
        });
        return next;
      });
    }, AUTO_PLAY_INTERVAL_MS);

    return () => window.clearInterval(timer);
  }, [isActivelyPlaying, chapters.length]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setPolaroidOpen(false);
        setPassportOpen(false);
        setWishWallOpen(false);
        setSkillModalOpen(false);
        return;
      }
      if (isPausedByModal) return;
      if (e.key === ' ') {
        e.preventDefault();
        setIsAutoPlaying((p) => !p);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        goToChapter(safeIndex + 1, true);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        goToChapter(safeIndex - 1, true);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isPausedByModal, goToChapter, safeIndex]);

  const handleCopySkill = useCallback(async () => {
    const ok = await copySkillToClipboard();
    if (ok) {
      setSkillCopied(true);
      window.setTimeout(() => setSkillCopied(false), 2600);
    } else {
      setSkillModalOpen(true);
    }
  }, []);

  const handleAddPhotos = useCallback((newPhotos: PhotoRecord[]) => {
    setPhotos((prev) => mergePhotos(prev, newPhotos));
    setIsAutoPlaying(false);
  }, []);

  const reloadSharedPhotos = useCallback(async () => {
    const shared = await loadSharedPhotos();
    if (shared.length) setPhotos((prev) => withShared(prev, shared));
  }, []);

  // Photos members added through Symora join the bundled ones for everyone.
  useEffect(() => {
    let active = true;
    loadSharedPhotos()
      .then((shared) => {
        if (active && shared.length) setPhotos((prev) => withShared(prev, shared));
      })
      .catch(() => {
        // Served without Symora (vite dev, a static preview): the bundled photos stand alone.
      });
    return () => {
      active = false;
    };
  }, []);

  // Choreographed demo director hook (strictly active only when ?promo=1)
  useEffect(() => {
    if (!IS_PROMO_MODE) return;
    (window as unknown as Record<string, unknown>).__promoApi = {
      goTo: (idx: number) => goToChapter(idx, true),
      setHeadline: (h: PromoHeadline) => setPromoHeadline(h),
      setCursor: (c: PromoCursorState) => setPromoCursor(c),
      setLang: (next: Lang) => setLang(next),
      setPassportOpen: (v: boolean) => setPassportOpen(v),
      setWishWallOpen: (v: boolean) => setWishWallOpen(v),
      triggerCopyToast: (v: boolean) => setSkillCopied(v),
      setEndingCard: (v: boolean) => setPromoEndingCard(v),
      getChapterCount: () => chapters.length,
    };
  }, [goToChapter, chapters.length]);

  const rootContent = (
    <>
      {/* One-click Copy Skill celebration toast */}
      <AnimatePresence>
        {skillCopied && (
          <motion.div
            initial={{ opacity: 0, y: -14, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12, scale: 0.96 }}
            transition={{ duration: 0.2 }}
            style={{
              position: 'fixed',
              top: IS_PROMO_MODE ? '132px' : '18px',
              left: '50%',
              transform: 'translateX(-50%)',
              zIndex: 95,
              display: 'inline-flex',
              alignItems: 'center',
              gap: '10px',
              background: '#111111',
              color: '#FFFFFF',
              border: '2px solid #111111',
              borderRadius: '999px',
              padding: '8px 14px',
              boxShadow: '0 6px 20px rgba(17,17,17,0.22)',
              fontSize: '12px',
              fontWeight: 700,
              whiteSpace: 'nowrap',
            }}
          >
            <Check size={14} strokeWidth={2.8} color="#F6C324" />
            <span>{t.copyToast}</span>
            <button
              type="button"
              onClick={() => setSkillModalOpen(true)}
              style={{
                background: '#F6C324',
                color: '#111111',
                border: 'none',
                borderRadius: '999px',
                padding: '3px 9px',
                fontSize: '11px',
                fontWeight: 800,
                cursor: 'pointer',
              }}
            >
              {t.previewDownload}
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {showDesktopStudio ? (
        <DesktopStudioLayout
          chapters={chapters}
          activeIndex={safeIndex}
          prevIndex={prevIndex}
          dialPreviewIndex={dialPreviewIndex}
          direction={direction}
          transitionKey={transitionKey}
          visitedIndices={visitedIndices}
          isAutoPlaying={isAutoPlaying}
          isActivelyPlaying={isActivelyPlaying}
          autoPlayIntervalMs={AUTO_PLAY_INTERVAL_MS}
          totalKm={totalKm}
          cityCount={stamps.length}
          photoCount={photos.length}
          skillCopied={skillCopied}
          lang={lang}
          onToggleLang={toggleLang}
          onToggleAutoPlay={() => setIsAutoPlaying((p) => !p)}
          onSelectChapter={(idx) => goToChapter(idx, true)}
          onDialPreview={setDialPreviewIndex}
          onUserInteract={() => setIsAutoPlaying(false)}
          onOpenPolaroid={() => {
            setIsAutoPlaying(false);
            setPolaroidOpen(true);
          }}
          onOpenPassport={() => {
            setIsAutoPlaying(false);
            setPassportOpen(true);
          }}
          onOpenWishWall={() => {
            setIsAutoPlaying(false);
            setWishWallOpen(true);
          }}
          onOpenMate={() => {
            setIsAutoPlaying(false);
            setMateOpen(true);
          }}
          onCopySkill={handleCopySkill}
          onOpenSkillModal={() => {
            setIsAutoPlaying(false);
            setSkillModalOpen(true);
          }}
          onSwitchToMobilePreview={() => setForceMobilePreview(true)}
        />
      ) : (
        <>
          {/* Subtle minimal desktop title badge & quick actions when previewing mobile frame on wide desktop */}
          <div className="desktop-side-note" style={{ left: '34px', top: '32px', pointerEvents: 'auto' }}>
            <div
              style={{
                background: '#FFFFFF',
                border: '2px solid #111111',
                borderRadius: '14px',
                padding: '10px 14px',
                boxShadow: '4px 4px 0 #111111',
                transform: 'rotate(-2deg)',
              }}
            >
              <div style={{ fontSize: '10px', fontWeight: 800, color: '#DF2C1C', letterSpacing: '0.08em' }}>
                OUR ILLUSTRATED ATLAS
              </div>
              <div style={{ fontSize: '16px', fontWeight: 900, marginTop: '2px' }}>
                {t.appTitle}
              </div>
              <div className="mono-num" style={{ fontSize: '11px', fontWeight: 700, color: '#6B7280', marginTop: '2px' }}>
                {totalKm.toLocaleString('en-US')} km · {stamps.length} Cities
              </div>
            </div>

            {isWideDesktop && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '14px' }}>
                <button
                  type="button"
                  onClick={() => setForceMobilePreview(false)}
                  className="pill-white"
                  style={{ padding: '7px 12px', fontSize: '11.5px', justifyContent: 'flex-start' }}
                >
                  <Monitor size={13.5} strokeWidth={2.4} color="#0D5ED8" />
                  {t.backToDesktop}
                </button>
                <button
                  type="button"
                  onClick={handleCopySkill}
                  className="pill-white"
                  style={{ padding: '7px 12px', fontSize: '11.5px', justifyContent: 'flex-start' }}
                >
                  {skillCopied ? (
                    <>
                      <Check size={13.5} strokeWidth={2.6} color="#DF2C1C" />
                      {t.copiedSkill}
                    </>
                  ) : (
                    <>
                      <Copy size={13.5} strokeWidth={2.4} color="#DF2C1C" />
                      {t.copySkill}
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={toggleLang}
                  className="pill-white"
                  style={{ padding: '7px 12px', fontSize: '11.5px', justifyContent: 'flex-start' }}
                >
                  <span style={{ color: lang === 'zh' ? '#111111' : '#9CA3AF', fontWeight: 900 }}>
                    中
                  </span>
                  <span style={{ color: '#D1D5DB' }}>/</span>
                  <span className="mono-num" style={{ color: lang === 'en' ? '#DF2C1C' : '#9CA3AF' }}>
                    EN
                  </span>
                </button>
              </div>
            )}
          </div>

          {/* Centered Rounded iPhone Dynamic Island Viewport (100% preserved Mobile UX!) */}
          <div
            className="iphone-frame"
            style={IS_PROMO_MODE ? { width: '393px', height: '832px' } : undefined}
          >
            <div className="iphone-screen">
              {/* iOS Status Bar + Dynamic Island (replaced by clean top breathing room in ?record=1 export) */}
              {IS_RECORD_MODE ? (
                <div style={{ height: '24px', flexShrink: 0 }} />
              ) : (
                <div
                  style={{
                    height: '44px',
                    padding: '0 22px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    position: 'relative',
                    zIndex: 30,
                    flexShrink: 0,
                  }}
                >
                  <span className="mono-num" style={{ fontSize: '12px', fontWeight: 800 }}>
                    9:41
                  </span>

                  <div
                    className="iphone-dynamic-island"
                    style={{
                      position: 'absolute',
                      left: '50%',
                      top: '10px',
                      transform: 'translateX(-50%)',
                      width: '104px',
                      height: '28px',
                      borderRadius: '999px',
                      background: '#111111',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'flex-end',
                      paddingRight: '9px',
                    }}
                  >
                    <span
                      style={{
                        width: '9px',
                        height: '9px',
                        borderRadius: '50%',
                        background: '#1E293B',
                        boxShadow: 'inset 0 0 2px #60A5FA',
                      }}
                    />
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                    <span style={{ fontSize: '10px', fontWeight: 800 }}>5G</span>
                    <div
                      style={{
                        width: '21px',
                        height: '10px',
                        borderRadius: '3px',
                        border: '1.6px solid #111111',
                        padding: '1px',
                        display: 'flex',
                        alignItems: 'center',
                      }}
                    >
                      <div style={{ width: '84%', height: '100%', borderRadius: '1px', background: '#111111' }} />
                    </div>
                  </div>
                </div>
              )}

              {/* Subtle frameless top-right language switcher for mobile one-tap switching */}
              {!IS_RECORD_MODE && (
                <button
                  type="button"
                  onClick={toggleLang}
                  aria-label="Switch Language 中/EN"
                  style={{
                    position: 'absolute',
                    top: '48px',
                    right: '14px',
                    zIndex: 32,
                    background: 'rgba(255,255,255,0.85)',
                    border: '1.4px solid rgba(17,17,17,0.2)',
                    borderRadius: '999px',
                    padding: '2px 7px',
                    fontSize: '10px',
                    fontWeight: 800,
                    color: '#5A606B',
                    cursor: 'pointer',
                    lineHeight: 1.3,
                  }}
                >
                  {lang === 'zh' ? 'EN' : '中'}
                </button>
              )}

              {/* Clean Top Centered Speech Bubble right below Dynamic Island */}
              <div style={{ marginTop: '4px', flexShrink: 0 }}>
                <SpeechBubble
                  chapter={currentChapter}
                  prevChapter={prevChapter}
                  transitionKey={transitionKey}
                  isLoading={isDialing}
                  lang={lang}
                />
              </div>

              {/* CORE CENTERPIECE: Drifting Sky Clouds + Landmark Backdrop + Couple + 60fps Canvas 3D Globe */}
              <PlanetaryStage
                chapters={chapters}
                activeIndex={safeIndex}
                previewIndex={dialPreviewIndex}
                prevChapter={prevChapter}
                visitedIndices={visitedIndices}
                transitionKey={transitionKey}
                isAutoPlaying={isActivelyPlaying}
                lang={lang}
                onSelectChapter={(idx) => goToChapter(idx, true)}
                onCoupleClick={() => {
                  setIsAutoPlaying(false);
                  setPolaroidOpen(true);
                }}
                onUserGlobeInteract={() => setIsAutoPlaying(false)}
              />

              {/* THUMB-ZONE ERGONOMIC BOTTOM DOCK: Controls + Unified Date + Scrubbable Cylindrical TimeDial */}
              <div
                style={{
                  position: 'absolute',
                  bottom: 0,
                  left: 0,
                  right: 0,
                  padding: '18px 16px 10px',
                  background:
                    'linear-gradient(180deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.88) 28%, rgba(255,255,255,0.98) 100%)',
                  zIndex: 26,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '2px',
                  pointerEvents: 'none',
                }}
              >
                {/* Row 1: Play/Pause icon + Unified single-format Date + Passport & Wish icons */}
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '8px',
                    pointerEvents: 'auto',
                  }}
                >
                  {/* Play / Pause circular icon button with animated countdown ring */}
                  <button
                    type="button"
                    onClick={() => setIsAutoPlaying((p) => !p)}
                    aria-label={isAutoPlaying ? '暂停自动播放' : '开始自动播放'}
                    className="icon-circle-btn"
                    style={{
                      width: '36px',
                      height: '36px',
                      background: isAutoPlaying ? '#111111' : '#FFFFFF',
                      color: isAutoPlaying ? '#FFFFFF' : '#111111',
                      flexShrink: 0,
                    }}
                  >
                    {isActivelyPlaying && (
                      <svg
                        width="36"
                        height="36"
                        viewBox="0 0 36 36"
                        style={{
                          position: 'absolute',
                          inset: '-2px',
                          transform: 'rotate(-90deg)',
                          pointerEvents: 'none',
                        }}
                      >
                        <motion.circle
                          key={`ring-${safeIndex}-${transitionKey}`}
                          cx="18"
                          cy="18"
                          r="16"
                          fill="none"
                          stroke="#F6C324"
                          strokeWidth="2.5"
                          strokeLinecap="round"
                          initial={{ pathLength: 0 }}
                          animate={{ pathLength: 1 }}
                          transition={{
                            duration: AUTO_PLAY_INTERVAL_MS / 1000,
                            ease: 'linear',
                          }}
                        />
                      </svg>
                    )}
                    {isAutoPlaying ? (
                      <Pause size={14} strokeWidth={2.8} color="#FFFFFF" />
                    ) : (
                      <Play size={14} strokeWidth={2.8} color="#111111" style={{ marginLeft: '2px' }} />
                    )}
                  </button>

                  {/* Center unified single-format rolling date + subtle country/season */}
                  <div
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'center',
                      minWidth: 0,
                    }}
                  >
                    <RollingText
                      value={`${displayMetaChapter.localDate} ${displayMetaChapter.localTime}`}
                      direction={
                        dialPreviewIndex !== null
                          ? dialPreviewIndex >= safeIndex
                            ? 1
                            : -1
                          : direction
                      }
                      style={{
                        fontSize: '13px',
                        fontWeight: 700,
                        color: isDialing ? '#DF2C1C' : '#111111',
                        letterSpacing: '-0.02em',
                        transition: 'color 140ms ease',
                      }}
                    />
                    <span
                      style={{
                        fontSize: '10px',
                        fontWeight: 700,
                        color: isDialing ? '#DF2C1C' : '#6B7280',
                        marginTop: '2px',
                        lineHeight: 1,
                        transition: 'color 140ms ease',
                      }}
                    >
                      {displayMetaLoc.country} · {displayMetaLoc.season}
                    </span>
                  </div>

                  {/* Right Passport + Wish Jar icons */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
                    <button
                      type="button"
                      onClick={() => {
                        setIsAutoPlaying(false);
                        setPassportOpen(true);
                      }}
                      aria-label="打开环球护照印章簿"
                      className="icon-circle-btn"
                      style={{
                        width: '36px',
                        height: '36px',
                        background: '#0D5ED8',
                        color: '#FFFFFF',
                      }}
                    >
                      <BookOpen size={15} strokeWidth={2.5} color="#FFFFFF" />
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setIsAutoPlaying(false);
                        setWishWallOpen(true);
                      }}
                      aria-label="打开愿望收集箱"
                      className="icon-circle-btn"
                      style={{
                        width: '36px',
                        height: '36px',
                        background: '#F6C324',
                        color: '#111111',
                      }}
                    >
                      <Sparkles size={15} strokeWidth={2.5} color="#DF2C1C" />
                    </button>

                    <MateButton
                      lang={lang}
                      size={36}
                      onOpen={() => {
                        setIsAutoPlaying(false);
                        setMateOpen(true);
                      }}
                    />
                  </div>
                </div>

                {/* Row 2: 60fps Cylindrical Rotary Monthly Time Dial */}
                <div style={{ pointerEvents: 'auto' }}>
                  <TimeDial
                    chapters={chapters}
                    activeIndex={safeIndex}
                    visitedIndices={visitedIndices}
                    onPreviewIndex={setDialPreviewIndex}
                    onCommitIndex={(idx) => goToChapter(idx, true)}
                    onUserInteract={() => setIsAutoPlaying(false)}
                  />
                </div>
              </div>
            </div>
          </div>
        </>
      )}

      {/* Shared Modals across both PC & Mobile layouts */}
      <PolaroidModal
        chapters={chapters}
        activeIndex={safeIndex}
        open={polaroidOpen}
        lang={lang}
        onChangeIndex={(idx) => goToChapter(idx, true)}
        onClose={() => setPolaroidOpen(false)}
      />

      <PassportModal
        open={passportOpen}
        chapters={chapters}
        stamps={stamps}
        totalKm={totalKm}
        totalPhotos={photos.length}
        visitedIndices={visitedIndices}
        activeIndex={safeIndex}
        onSelectChapter={(idx) => goToChapter(idx, true)}
        onAddPhotos={handleAddPhotos}
        onOpenWishWall={() => setWishWallOpen(true)}
        onCopySkill={handleCopySkill}
        skillCopied={skillCopied}
        lang={lang}
        onToggleLang={toggleLang}
        onClose={() => setPassportOpen(false)}
      />

      <WishWallModal
        open={wishWallOpen}
        totalKm={totalKm}
        totalCities={stamps.length}
        totalPhotos={photos.length}
        lang={lang}
        onClose={() => setWishWallOpen(false)}
      />

      <SkillModal open={skillModalOpen} lang={lang} onClose={() => setSkillModalOpen(false)} />

      <MateDrawer
        open={mateOpen}
        lang={lang}
        chapters={chapters}
        onClose={() => setMateOpen(false)}
        onAddPhotos={handleAddPhotos}
        onPhotosChanged={reloadSharedPhotos}
        onShowChapter={(idx) => goToChapter(idx, true)}
      />
    </>
  );

  if (IS_PROMO_MODE) {
    return (
      <PromoStageWrapper
        headline={promoHeadline}
        cursor={promoCursor}
        showEndingCard={promoEndingCard}
      >
        {rootContent}
      </PromoStageWrapper>
    );
  }

  return <div className="graph-paper-stage">{rootContent}</div>;
}

export default App;
