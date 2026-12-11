import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  BookOpen,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Eye,
  Globe,
  Map as MapIcon,
  Pause,
  Play,
  Smartphone,
  Sparkles,
} from 'lucide-react';
import { MergedChapter } from '../data/chapters';
import { Globe3D, GlobePin } from './Globe3D';
import { WorldMap2D } from './WorldMap2D';
import { SpeechBubble } from './SpeechBubble';
import { SkyWeatherLayer, HandDrawnCloud, getHorizonCloudFill } from './SkyWeatherLayer';
import { LandmarkBackdrop } from './LandmarkBackdrop';
import { OneShotLivingPortrait } from './PlanetaryStage';
import { RollingText } from './RollingDate';
import { TimeDial } from './TimeDial';
import { MateButton } from './MateDrawer';
import { Lang, UI_TEXT, localizeChapter, localizeCity } from '../i18n';

interface DesktopStudioLayoutProps {
  chapters: MergedChapter[];
  activeIndex: number;
  prevIndex: number | null;
  dialPreviewIndex: number | null;
  direction: number;
  transitionKey: number;
  visitedIndices: Set<number>;
  isAutoPlaying: boolean;
  isActivelyPlaying: boolean;
  autoPlayIntervalMs: number;
  totalKm: number;
  cityCount: number;
  photoCount: number;
  skillCopied: boolean;
  lang: Lang;
  onToggleLang: () => void;
  onToggleAutoPlay: () => void;
  onSelectChapter: (idx: number) => void;
  onDialPreview: (idx: number | null) => void;
  onUserInteract: () => void;
  onOpenPolaroid: () => void;
  onOpenPassport: () => void;
  onOpenWishWall: () => void;
  onOpenMate: () => void;
  onCopySkill: () => void;
  onOpenSkillModal: () => void;
  onSwitchToMobilePreview: () => void;
}

/**
 * Editorial PC Left-Right Split Workspace (>= 960px):
 * - Top slim studio bar with stats, Passport, Wish Collector, Mobile Preview toggle, and One-Click Copy Skill.
 * - Left Card: Pure storytelling stage (Frameless eyebrow + steady SpeechBubble + SkyWeather + Landmark + Couple + 60fps TimeDial).
 * - Right Card: Interactive Full-Sphere 3D Globe <-> Smoothly Unfolded 2D Hand-Drawn Flat World Map!
 */
const IS_PUBLIC_ILLUSTRATED_ONLY = import.meta.env.VITE_PUBLIC_ILLUSTRATED_ONLY === 'true';

export const DesktopStudioLayout: React.FC<DesktopStudioLayoutProps> = ({
  chapters,
  activeIndex,
  prevIndex,
  dialPreviewIndex,
  direction,
  transitionKey,
  visitedIndices,
  isAutoPlaying,
  isActivelyPlaying,
  autoPlayIntervalMs,
  totalKm,
  cityCount,
  photoCount,
  skillCopied,
  lang,
  onToggleLang,
  onToggleAutoPlay,
  onSelectChapter,
  onDialPreview,
  onUserInteract,
  onOpenPolaroid,
  onOpenPassport,
  onOpenWishWall,
  onOpenMate,
  onCopySkill,
  onOpenSkillModal,
  onSwitchToMobilePreview,
}) => {
  const [worldView, setWorldView] = useState<'globe' | 'map'>('globe');
  const [globeCandidateIdx, setGlobeCandidateIdx] = useState<number | null>(null);
  const globeHostRef = useRef<HTMLDivElement | null>(null);
  const [globeRadius, setGlobeRadius] = useState(206);
  const t = UI_TEXT[lang];

  const currentChapter = chapters[activeIndex];
  const prevChapter = prevIndex !== null && chapters[prevIndex] ? chapters[prevIndex] : null;
  const isDialing = dialPreviewIndex !== null && chapters[dialPreviewIndex] !== undefined;

  const focusIndex =
    globeCandidateIdx !== null
      ? globeCandidateIdx
      : isDialing
        ? (dialPreviewIndex as number)
        : activeIndex;
  const displayMetaChapter = chapters[focusIndex] || currentChapter;
  const displayLoc = localizeChapter(displayMetaChapter, lang);
  const isLivePreviewing = globeCandidateIdx !== null || isDialing;

  const globePins: GlobePin[] = useMemo(
    () =>
      chapters.map((ch, idx) => ({
        id: ch.id,
        index: idx,
        lat: ch.lat,
        lon: ch.lon,
        city: localizeCity(ch.city, lang),
        isVisited: visitedIndices.has(idx),
      })),
    [chapters, visitedIndices, lang]
  );

  // Dynamically size full 3D globe to fit right panel gracefully on any PC viewport
  useEffect(() => {
    const el = globeHostRef.current;
    if (!el) return;
    const measure = () => {
      const minDim = Math.min(el.clientWidth, el.clientHeight);
      if (minDim > 100) {
        const nextR = Math.max(152, Math.min(226, Math.floor(minDim * 0.41)));
        setGlobeRadius(nextR);
      }
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [worldView]);

  const coordText = `${Math.abs(displayMetaChapter.lat).toFixed(2)}°${
    displayMetaChapter.lat >= 0 ? 'N' : 'S'
  }, ${Math.abs(displayMetaChapter.lon).toFixed(2)}°${displayMetaChapter.lon >= 0 ? 'E' : 'W'}`;

  return (
    <div
      style={{
        width: 'min(1220px, 95vw)',
        height: 'min(770px, 91vh)',
        display: 'flex',
        flexDirection: 'column',
        gap: '14px',
        zIndex: 10,
      }}
    >
      {/* TOP EDITORIAL STUDIO BAR */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '12px',
          flexShrink: 0,
        }}
      >
        {/* Left brand & live mileage badge */}
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '12px',
            background: '#FFFFFF',
            border: '2.2px solid #111111',
            borderRadius: '18px',
            padding: '8px 15px',
            boxShadow: '4px 4px 0 #111111',
          }}
        >
          <div
            style={{
              width: '10px',
              height: '10px',
              borderRadius: '50%',
              background: '#DF2C1C',
              border: '1.8px solid #111111',
              flexShrink: 0,
            }}
          />
          <div style={{ display: 'flex', alignItems: 'baseline', gap: '10px', flexWrap: 'wrap' }}>
            <span style={{ fontSize: '15px', fontWeight: 900, color: '#111111' }}>
              {t.appTitle}
            </span>
            <span
              className="mono-num"
              style={{ fontSize: '11.5px', fontWeight: 700, color: '#5A606B' }}
            >
              {totalKm.toLocaleString('en-US')} km · {cityCount} Cities · {photoCount} Photos
            </span>
          </div>
        </div>

        {/* Right studio actions: Passport, Wish Jar, Copy Skill, Language Toggle, Mobile Preview */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <button
            type="button"
            onClick={onOpenPassport}
            className="pill-white"
            style={{ padding: '7px 13px', fontSize: '12px' }}
          >
            <BookOpen size={14} strokeWidth={2.4} color="#0D5ED8" />
            {t.passportBtn}
          </button>

          <button
            type="button"
            onClick={onOpenWishWall}
            className="pill-white"
            style={{ padding: '7px 13px', fontSize: '12px', background: '#FFFBEB' }}
          >
            <Sparkles size={14} strokeWidth={2.4} color="#DF2C1C" />
            {t.wishBtn}
          </button>

          <MateButton lang={lang} size={34} onOpen={onOpenMate} />

          {/* Split pill: One-click Copy Skill + Preview modal */}
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              background: skillCopied ? '#111111' : '#FFFFFF',
              border: '2px solid #111111',
              borderRadius: '999px',
              boxShadow: '0 3px 0 #111111',
              overflow: 'hidden',
              transition: 'background 180ms ease',
            }}
          >
            <button
              type="button"
              onClick={onCopySkill}
              aria-label="Copy Skill"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                background: 'transparent',
                color: skillCopied ? '#FFFFFF' : '#111111',
                border: 'none',
                padding: '7px 11px 7px 13px',
                fontSize: '12px',
                fontWeight: 800,
                cursor: 'pointer',
                outline: 'none',
              }}
            >
              {skillCopied ? (
                <>
                  <Check size={14} strokeWidth={2.8} color="#F6C324" />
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
              onClick={onOpenSkillModal}
              title={t.previewDownload}
              aria-label={t.previewDownload}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: skillCopied ? 'rgba(255,255,255,0.12)' : '#F6F7F9',
                color: skillCopied ? '#FFFFFF' : '#3D4043',
                border: 'none',
                borderLeft: `1.5px solid ${skillCopied ? 'rgba(255,255,255,0.22)' : '#111111'}`,
                padding: '7px 10px',
                cursor: 'pointer',
                outline: 'none',
              }}
            >
              <Eye size={13.5} strokeWidth={2.4} />
            </button>
          </div>

          {/* Crisp Bilingual 中 / EN toggle */}
          <button
            type="button"
            onClick={onToggleLang}
            aria-label="Switch Language 中/EN"
            className="pill-white"
            style={{
              padding: '6px 10px',
              fontSize: '11.5px',
              gap: '4px',
            }}
          >
            <span style={{ color: lang === 'zh' ? '#111111' : '#9CA3AF', fontWeight: 900 }}>
              中
            </span>
            <span style={{ color: '#D1D5DB' }}>/</span>
            <span
              className="mono-num"
              style={{ color: lang === 'en' ? '#DF2C1C' : '#9CA3AF', fontWeight: 800 }}
            >
              EN
            </span>
          </button>

          <button
            type="button"
            onClick={onSwitchToMobilePreview}
            title={t.mobileViewTip}
            aria-label={t.mobileViewTip}
            className="icon-circle-btn"
            style={{ width: '36px', height: '36px', background: '#FFFFFF' }}
          >
            <Smartphone size={15} strokeWidth={2.4} color="#111111" />
          </button>
        </div>
      </div>

      {/* MAIN LEFT-RIGHT SPLIT WORKSPACE */}
      <div
        style={{
          flex: 1,
          minHeight: 0,
          display: 'grid',
          gridTemplateColumns: '416px minmax(0, 1fr)',
          gap: '18px',
        }}
      >
        {/* LEFT COLUMN: Editorial Picture-Book Storytelling Card */}
        <div
          style={{
            position: 'relative',
            background: '#FFFFFF',
            border: '2.5px solid #111111',
            borderRadius: '30px',
            boxShadow: '6px 6px 0 #111111',
            overflow: 'hidden',
            display: 'flex',
            flexDirection: 'column',
            minHeight: 0,
          }}
        >
          {/* Top frameless eyebrow + rock-steady SpeechBubble */}
          <div style={{ paddingTop: '18px', flexShrink: 0, zIndex: 20 }}>
            <SpeechBubble
              chapter={currentChapter}
              prevChapter={prevChapter}
              transitionKey={transitionKey}
              isLoading={isDialing}
              lang={lang}
            />
          </div>

          {/* Spacious Gallery Stage: Weather Sky + Landmark Backdrop + Couple + Anchor Pill */}
          <div
            style={{
              position: 'relative',
              flex: 1,
              minHeight: 0,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'flex-end',
              overflow: 'hidden',
            }}
          >
            {/* Seasonal EXIF ambient sky tint */}
            <motion.div
              key={`pc-sky-${currentChapter.id}`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.85, ease: 'easeOut' }}
              style={{
                position: 'absolute',
                inset: 0,
                background: `radial-gradient(ellipse 92% 64% at 50% 24%, ${currentChapter.atmosphere.skyTint} 0%, rgba(255,255,255,0) 76%)`,
                pointerEvents: 'none',
                zIndex: 0,
              }}
            />

            {/* Photo-matched pure-GPU sky weather layer */}
            <SkyWeatherLayer weather={currentChapter.weather} />

            {/* Independent hand-drawn landmark backdrop */}
            <LandmarkBackdrop
              theme={currentChapter.landmarkTheme}
              chapterId={currentChapter.id}
              bottom={54}
            />

            {/* Soft seasonal underfoot glow */}
            <motion.div
              key={`pc-mist-${currentChapter.id}`}
              initial={{ scale: 0.55, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
              style={{
                position: 'absolute',
                bottom: '22px',
                width: '286px',
                height: '84px',
                borderRadius: '50%',
                background: `radial-gradient(ellipse at center, ${currentChapter.atmosphere.glowPrimary} 0%, ${currentChapter.atmosphere.glowSecondary} 44%, rgba(255,255,255,0) 76%)`,
                pointerEvents: 'none',
                zIndex: 4,
              }}
            />

            {/* Hero Couple Illustration (click to open Polaroid album) */}
            <div
              style={{
                position: 'absolute',
                bottom: '64px',
                left: '50%',
                transform: 'translateX(-50%)',
                width: '276px',
                height: '248px',
                zIndex: 12,
                pointerEvents: 'none',
                display: 'flex',
                alignItems: 'flex-end',
                justifyContent: 'center',
              }}
            >
              <AnimatePresence mode="sync" initial={false}>
                <motion.div
                  key={currentChapter.id}
                  initial={{ scale: 0.44, y: 42, opacity: 0 }}
                  animate={{
                    scale: 1,
                    y: 0,
                    opacity: 1,
                    transition: { duration: 0.74, ease: [0.16, 1, 0.3, 1] },
                  }}
                  exit={{
                    scale: 0.46,
                    y: 34,
                    opacity: 0,
                    transition: { duration: 0.46, ease: [0.4, 0, 0.6, 1] },
                  }}
                  style={{
                    position: 'absolute',
                    bottom: 0,
                    transformOrigin: '50% 100%',
                    willChange: 'transform, opacity',
                  }}
                >
                  <button
                    type="button"
                    onClick={onOpenPolaroid}
                    aria-label={`查看 ${currentChapter.city} 原图`}
                    style={{
                      background: 'transparent',
                      border: 'none',
                      padding: 0,
                      cursor: 'pointer',
                      pointerEvents: 'auto',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                    }}
                  >
                    <OneShotLivingPortrait chapter={currentChapter} maxHeight={234} />
                  </button>
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Clean grounded city anchor pill right beneath the couple */}
            <button
              type="button"
              onClick={onOpenPolaroid}
              style={{
                position: 'relative',
                marginBottom: '18px',
                zIndex: 14,
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                background: isLivePreviewing ? '#FFF5F3' : '#FFFFFF',
                border: `2px solid ${isLivePreviewing ? '#DF2C1C' : '#111111'}`,
                borderRadius: '999px',
                padding: '4px 13px 4px 9px',
                boxShadow: isLivePreviewing ? '0 2.5px 0 #DF2C1C' : '0 2.5px 0 #111111',
                cursor: 'pointer',
                transition: 'all 140ms ease',
              }}
            >
              <svg width="12" height="14" viewBox="0 0 14 17" fill="none">
                <path
                  d="M7 16C7 16 1.5 10.6 1.5 6.5C1.5 3.46 3.96 1 7 1C10.04 1 12.5 3.46 12.5 6.5C12.5 10.6 7 16 7 16Z"
                  fill="#DF2C1C"
                  stroke="#111111"
                  strokeWidth="1.8"
                  strokeLinejoin="round"
                />
                <circle cx="7" cy="6.4" r="2.1" fill="#FFFFFF" />
              </svg>
              <span
                style={{
                  fontSize: '12px',
                  fontWeight: 900,
                  color: isLivePreviewing ? '#DF2C1C' : '#111111',
                }}
              >
                {displayLoc.city}
              </span>
              <span style={{ fontSize: '10.5px', fontWeight: 700, color: '#6B7280' }}>
                · {IS_PUBLIC_ILLUSTRATED_ONLY ? t.tapForStoryCard : t.tapForOriginals}
              </span>
            </button>
          </div>

          {/* Bottom Control & 60fps Cylindrical TimeDial Dock */}
          <div
            style={{
              padding: '10px 18px 12px',
              borderTop: '1.5px dashed rgba(17,17,17,0.12)',
              background: '#FFFFFF',
              display: 'flex',
              flexDirection: 'column',
              gap: '4px',
              flexShrink: 0,
              zIndex: 20,
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '8px',
              }}
            >
              {/* Play / Pause circular icon with countdown ring */}
              <button
                type="button"
                onClick={onToggleAutoPlay}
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
                      key={`pc-ring-${activeIndex}-${transitionKey}`}
                      cx="18"
                      cy="18"
                      r="16"
                      fill="none"
                      stroke="#F6C324"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      initial={{ pathLength: 0 }}
                      animate={{ pathLength: 1 }}
                      transition={{ duration: autoPlayIntervalMs / 1000, ease: 'linear' }}
                    />
                  </svg>
                )}
                {isAutoPlaying ? (
                  <Pause size={14} strokeWidth={2.8} color="#FFFFFF" />
                ) : (
                  <Play size={14} strokeWidth={2.8} color="#111111" style={{ marginLeft: '2px' }} />
                )}
              </button>

              {/* Center rolling date & region */}
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  minWidth: 0,
                }}
              >
                <RollingText
                  value={`${displayMetaChapter.localDate} ${displayMetaChapter.localTime}`}
                  direction={
                    isLivePreviewing ? (focusIndex >= activeIndex ? 1 : -1) : direction
                  }
                  style={{
                    fontSize: '13.5px',
                    fontWeight: 700,
                    color: isLivePreviewing ? '#DF2C1C' : '#111111',
                    letterSpacing: '-0.02em',
                    transition: 'color 140ms ease',
                  }}
                />
                <span
                  style={{
                    fontSize: '10.5px',
                    fontWeight: 700,
                    color: isLivePreviewing ? '#DF2C1C' : '#6B7280',
                    marginTop: '2px',
                    lineHeight: 1,
                    transition: 'color 140ms ease',
                  }}
                >
                  {displayLoc.country} · {displayLoc.season}
                </span>
              </div>

              {/* Prev / Next quick stepper buttons for desktop mouse convenience */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexShrink: 0 }}>
                <button
                  type="button"
                  onClick={() => onSelectChapter(activeIndex - 1)}
                  aria-label="上一站"
                  className="icon-circle-btn"
                  style={{ width: '32px', height: '32px', background: '#FFFFFF' }}
                >
                  <ChevronLeft size={15} strokeWidth={2.6} color="#111111" />
                </button>
                <button
                  type="button"
                  onClick={() => onSelectChapter(activeIndex + 1)}
                  aria-label="下一站"
                  className="icon-circle-btn"
                  style={{ width: '32px', height: '32px', background: '#FFFFFF' }}
                >
                  <ChevronRight size={15} strokeWidth={2.6} color="#111111" />
                </button>
              </div>
            </div>

            <TimeDial
              chapters={chapters}
              activeIndex={activeIndex}
              visitedIndices={visitedIndices}
              onPreviewIndex={onDialPreview}
              onCommitIndex={onSelectChapter}
              onUserInteract={onUserInteract}
            />
          </div>
        </div>

        {/* RIGHT COLUMN: Full-Sphere 3D Globe <-> Unfolded 2D Flat Map Studio Panel */}
        <div
          style={{
            position: 'relative',
            background: '#FFFFFF',
            border: '2.5px solid #111111',
            borderRadius: '30px',
            boxShadow: '6px 6px 0 #111111',
            overflow: 'hidden',
            display: 'flex',
            flexDirection: 'column',
            minHeight: 0,
          }}
        >
          {/* Subtle graph-dot studio paper background inside right panel */}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              backgroundImage: 'radial-gradient(rgba(17, 17, 17, 0.08) 1px, transparent 1px)',
              backgroundSize: '18px 18px',
              pointerEvents: 'none',
            }}
          />

          {/* Right Panel Top Header: Live stop telemetry + 3D Globe / 2D Map segmented switch */}
          <div
            style={{
              position: 'relative',
              zIndex: 10,
              padding: '16px 20px 8px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '12px',
              flexShrink: 0,
            }}
          >
            <div style={{ display: 'flex', flexDirection: 'column', gap: '2px', minWidth: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '7px' }}>
                <span
                  style={{
                    width: '8px',
                    height: '8px',
                    borderRadius: '50%',
                    background: '#DF2C1C',
                    flexShrink: 0,
                  }}
                />
                <span
                  style={{
                    fontSize: '14px',
                    fontWeight: 900,
                    color: '#111111',
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                  }}
                >
                  {displayLoc.city} · {displayLoc.landmark}
                </span>
              </div>
              <span
                className="mono-num"
                style={{ fontSize: '10.5px', fontWeight: 700, color: '#6B7280', paddingLeft: '15px' }}
              >
                {coordText}
              </span>
            </div>

            {/* Crisp 2px-ink segmented toggle: 3D Globe <-> Unfolded 2D Map */}
            <div
              role="tablist"
              aria-label="地球仪与展开地图切换"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                padding: '3px',
                background: '#F4F5F7',
                border: '2px solid #111111',
                borderRadius: '999px',
                boxShadow: '0 2.5px 0 #111111',
                flexShrink: 0,
              }}
            >
              <button
                type="button"
                role="tab"
                aria-selected={worldView === 'globe'}
                onClick={() => setWorldView('globe')}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '5px',
                  padding: '5px 12px',
                  borderRadius: '999px',
                  border: 'none',
                  background: worldView === 'globe' ? '#111111' : 'transparent',
                  color: worldView === 'globe' ? '#FFFFFF' : '#3D4043',
                  fontSize: '11.5px',
                  fontWeight: 800,
                  cursor: 'pointer',
                  transition: 'all 150ms ease',
                }}
              >
                <Globe size={13} strokeWidth={2.4} />
                {t.globeTab}
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={worldView === 'map'}
                onClick={() => setWorldView('map')}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '5px',
                  padding: '5px 12px',
                  borderRadius: '999px',
                  border: 'none',
                  background: worldView === 'map' ? '#111111' : 'transparent',
                  color: worldView === 'map' ? '#FFFFFF' : '#3D4043',
                  fontSize: '11.5px',
                  fontWeight: 800,
                  cursor: 'pointer',
                  transition: 'all 150ms ease',
                }}
              >
                <MapIcon size={13} strokeWidth={2.4} />
                {t.mapTab}
              </button>
            </div>
          </div>

          {/* Center Interactive World Viewport */}
          <div
            ref={globeHostRef}
            style={{
              position: 'relative',
              flex: 1,
              minHeight: 0,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              overflow: 'hidden',
            }}
          >
            <AnimatePresence mode="wait">
              {worldView === 'globe' ? (
                <motion.div
                  key="pc-full-globe"
                  initial={{ opacity: 0, scale: 0.88 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                  style={{
                    position: 'relative',
                    width: '100%',
                    height: '100%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  {/* Soft ambient atmospheric halo behind floating full planet */}
                  <div
                    style={{
                      position: 'absolute',
                      width: `${globeRadius * 2.26}px`,
                      height: `${globeRadius * 2.26}px`,
                      borderRadius: '50%',
                      background: `radial-gradient(circle, ${currentChapter.atmosphere.glowPrimary} 0%, rgba(220,235,251,0.32) 48%, rgba(255,255,255,0) 74%)`,
                      pointerEvents: 'none',
                    }}
                  />

                  {/* Subtle decorative floating hand-drawn clouds flanking the full planet */}
                  <div
                    style={{
                      position: 'absolute',
                      top: '14%',
                      left: '8%',
                      pointerEvents: 'none',
                      opacity: 0.88,
                    }}
                  >
                    <HandDrawnCloud
                      width={66}
                      fill={getHorizonCloudFill(currentChapter.weather)}
                    />
                  </div>
                  <div
                    style={{
                      position: 'absolute',
                      bottom: '16%',
                      right: '7%',
                      pointerEvents: 'none',
                      opacity: 0.88,
                    }}
                  >
                    <HandDrawnCloud
                      width={60}
                      fill={getHorizonCloudFill(currentChapter.weather)}
                    />
                  </div>

                  {/* Full-Sphere 60fps High-DPI Canvas 3D Globe */}
                  <Globe3D
                    radius={globeRadius}
                    mode="full"
                    targetLat={displayMetaChapter.lat}
                    targetLon={displayMetaChapter.lon}
                    fromLat={isDialing ? currentChapter.lat : prevChapter?.lat}
                    fromLon={isDialing ? currentChapter.lon : prevChapter?.lon}
                    showArc={!isDialing && transitionKey > 0 && prevChapter !== null}
                    arcColor={currentChapter.transportMode === 'plane' ? '#DF2C1C' : '#0D5ED8'}
                    isAutoPlaying={isActivelyPlaying}
                    isScrubbing={isDialing}
                    pins={globePins}
                    activeIndex={focusIndex}
                    onSelectPin={onSelectChapter}
                    onCandidateChange={setGlobeCandidateIdx}
                    onUserInteract={onUserInteract}
                  />
                </motion.div>
              ) : (
                <motion.div
                  key="pc-unfolded-map"
                  initial={{ opacity: 0, scale: 0.94 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.94 }}
                  transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                  style={{
                    width: '100%',
                    height: '100%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <WorldMap2D
                    pins={globePins}
                    activeIndex={focusIndex}
                    prevIndex={isDialing ? activeIndex : prevIndex}
                    arcColor={currentChapter.transportMode === 'plane' ? '#DF2C1C' : '#0D5ED8'}
                    lang={lang}
                    onSelectPin={onSelectChapter}
                  />
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Right Panel Bottom Compact Telemetry Footer */}
          <div
            style={{
              position: 'relative',
              zIndex: 10,
              padding: '8px 22px 14px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              fontSize: '11px',
              fontWeight: 700,
              color: '#6B7280',
              flexShrink: 0,
            }}
          >
            <span className="mono-num">
              {t.stopLabel} {String(activeIndex + 1).padStart(2, '0')} /{' '}
              {String(chapters.length).padStart(2, '0')}
              {' · '}
              {Math.round(currentChapter.cumulativeKm).toLocaleString('en-US')} km
            </span>
            <span>{worldView === 'globe' ? t.globeHint : t.mapHint}</span>
          </div>
        </div>
      </div>
    </div>
  );
};
