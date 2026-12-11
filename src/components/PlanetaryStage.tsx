import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { MergedChapter } from '../data/chapters';
import { Globe3D, GlobePin } from './Globe3D';
import { LandmarkBackdrop } from './LandmarkBackdrop';
import { HandDrawnCloud, SkyWeatherLayer, getHorizonCloudFill } from './SkyWeatherLayer';
import { MicroMotionOverlay } from './MicroMotionOverlay';
import { Lang, localizeCity } from '../i18n';

interface PlanetaryStageProps {
  chapters: MergedChapter[];
  activeIndex: number;
  previewIndex?: number | null;
  prevChapter: MergedChapter | null;
  visitedIndices: Set<number>;
  transitionKey: number;
  isAutoPlaying: boolean;
  lang?: Lang;
  onSelectChapter: (idx: number) => void;
  onCoupleClick: () => void;
  onUserGlobeInteract: () => void;
}

/**
 * One-shot living gesture transition:
 * Arrives smoothly in Frame A, ensures Frame B is 100% GPU-decoded, then performs an atomic
 * single-VSync 2D cel swap (transition: 'none') so Frame A and Frame B NEVER overlap or ghost
 * even on energetic hand/arm gestures (Shanghai V-sign, Yosemite arms, Kona hat, Skydive fists).
 */
export const OneShotLivingPortrait: React.FC<{
  chapter: MergedChapter;
  maxHeight?: number;
}> = ({ chapter, maxHeight = 214 }) => {
  const [playedGesture, setPlayedGesture] = useState(false);

  useEffect(() => {
    setPlayedGesture(false);
    let cancelled = false;
    const customInterval =
      typeof window !== 'undefined'
        ? Number(new URLSearchParams(window.location.search).get('interval'))
        : NaN;
    // Fire cleanly AFTER the 820ms couple entrance finishes so the living micro-gesture is unmistakable!
    const delayMs = Number.isFinite(customInterval) && customInterval < 2800 ? 780 : 1120;

    // Ensure Frame B bitmap is already decoded before swapping cels
    let decodePromise: Promise<void> = Promise.resolve();
    if (chapter.frameB && typeof Image !== 'undefined') {
      const preload = new Image();
      preload.src = chapter.frameB;
      decodePromise =
        typeof preload.decode === 'function'
          ? preload.decode().catch(() => {})
          : Promise.resolve();
    }

    const timer = window.setTimeout(() => {
      decodePromise.finally(() => {
        if (!cancelled) setPlayedGesture(true);
      });
    }, delayMs);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [chapter.id, chapter.frameB]);

  const showFrameB = Boolean(playedGesture && chapter.frameB);

  return (
    <div
      className="gpu-couple-breath"
      style={{
        position: 'relative',
        height: `${maxHeight}px`,
        display: 'flex',
        alignItems: 'flex-end',
        justifyContent: 'center',
      }}
    >
      {/* Tight exact-fit wrapper so Frame B matches Frame A's exact pixel box (0.00px subpixel drift) */}
      <div
        style={{
          position: 'relative',
          display: 'inline-flex',
          alignItems: 'flex-end',
          justifyContent: 'center',
        }}
      >
        {/* Frame A (base cel) — hidden atomically on the exact same paint frame as Frame B appears */}
        <img
          src={chapter.frameA}
          alt={`${chapter.city} 手绘立绘`}
          draggable={false}
          loading="eager"
          decoding="sync"
          style={{
            maxHeight: `${maxHeight}px`,
            maxWidth: `${Math.round(maxHeight * 1.12)}px`,
            width: 'auto',
            height: 'auto',
            objectFit: 'contain',
            display: 'block',
            userSelect: 'none',
            opacity: showFrameB ? 0 : 1,
            transition: 'none',
          }}
        />
        {/* Frame B (gesture cel) — atomic 1-frame cel swap with ZERO double-exposure overlap */}
        {chapter.frameB && (
          <img
            src={chapter.frameB}
            alt={`${chapter.city} 手绘微动作`}
            draggable={false}
            loading="eager"
            decoding="sync"
            style={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              objectFit: 'contain',
              display: 'block',
              userSelect: 'none',
              pointerEvents: 'none',
              opacity: showFrameB ? 1 : 0,
              transition: 'none',
            }}
          />
        )}
        {/* Localized 2D hand-drawn action props (zZ, finger-heart, camera flash, diamond gleam, etc.) */}
        <MicroMotionOverlay primaryPhotoId={chapter.primaryPhoto.id} active={playedGesture} />
      </div>
    </div>
  );
};

export const PlanetaryStage: React.FC<PlanetaryStageProps> = ({
  chapters,
  activeIndex,
  previewIndex = null,
  prevChapter,
  visitedIndices,
  transitionKey,
  isAutoPlaying,
  lang = 'zh',
  onSelectChapter,
  onCoupleClick,
  onUserGlobeInteract,
}) => {
  const chapter = chapters[activeIndex];
  const [dragCandidateIndex, setDragCandidateIndex] = useState<number | null>(null);

  const isDialPreviewing = previewIndex !== null && chapters[previewIndex] !== undefined;
  const globeFocusIndex = isDialPreviewing ? (previewIndex as number) : activeIndex;
  const globeFocusChapter = chapters[globeFocusIndex] || chapter;

  const displayAnchorChapter =
    dragCandidateIndex !== null && chapters[dragCandidateIndex]
      ? chapters[dragCandidateIndex]
      : globeFocusChapter;
  const isMagnetDragging = dragCandidateIndex !== null || isDialPreviewing;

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

  const GLOBE_RADIUS = 196;

  return (
    <div
      style={{
        position: 'relative',
        flex: 1,
        width: '100%',
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'flex-end',
      }}
    >
      {/* Subtle EXIF-driven seasonal sky tint (continuous crossfade — never unmount-flashes!) */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: `radial-gradient(ellipse 92% 58% at 50% 24%, ${chapter.atmosphere.skyTint} 0%, rgba(255,255,255,0) 74%)`,
          pointerEvents: 'none',
          zIndex: 0,
          transition: 'background 550ms ease-out',
        }}
      />

      {/* PHOTO-MATCHED HAND-DRAWN SKY WEATHER — pure GPU clouds, sun, moon, stars, rain, snow, petals! */}
      <SkyWeatherLayer weather={chapter.weather} />

      {/* Independent Hand-Drawn Landmark Backdrop Floating Layer */}
      <LandmarkBackdrop theme={chapter.landmarkTheme} chapterId={chapter.id} />

      {/* Soft seasonal underfoot glow (continuous radial glow — never unmount-flashes!) */}
      <div
        style={{
          position: 'absolute',
          bottom: '220px',
          width: '260px',
          height: '86px',
          borderRadius: '50%',
          background: `radial-gradient(ellipse at center, ${chapter.atmosphere.glowPrimary} 0%, ${chapter.atmosphere.glowSecondary} 42%, rgba(255,255,255,0) 74%)`,
          pointerEvents: 'none',
          zIndex: 5,
          transition: 'background 550ms ease-out',
        }}
      />

      {/* HERO COUPLE LAYER: Emerges cleanly above the persistent horizon anchor pill */}
      <div
        style={{
          position: 'absolute',
          bottom: '278px',
          left: '50%',
          transform: 'translateX(-50%)',
          width: '250px',
          height: '220px',
          zIndex: 12,
          pointerEvents: 'none',
          display: 'flex',
          alignItems: 'flex-end',
          justifyContent: 'center',
        }}
      >
        <AnimatePresence mode="sync" initial={false}>
          <motion.div
            key={chapter.id}
            initial={{
              scale: 0.36,
              y: 52,
              opacity: 0,
            }}
            animate={{
              scale: 1,
              y: 0,
              opacity: 1,
              transition: {
                duration: 0.82,
                ease: [0.16, 1, 0.3, 1],
              },
            }}
            exit={{
              scale: 0.38,
              y: 44,
              opacity: 0,
              transition: {
                duration: 0.52,
                ease: [0.4, 0, 0.6, 1],
              },
            }}
            style={{
              position: 'absolute',
              bottom: 0,
              transformOrigin: '50% 100%',
              willChange: 'transform, opacity',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
            }}
          >
            <button
              type="button"
              onClick={onCoupleClick}
              aria-label={`查看 ${chapter.city} 原图`}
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
              {chapter.isIllustrated ? (
                <OneShotLivingPortrait chapter={chapter} />
              ) : (
                /* Editorial hand-drawn Polaroid sticker frame for photos pending 2D illustration */
                <div
                  className="gpu-couple-breath"
                  style={{
                    position: 'relative',
                    width: '182px',
                    height: '188px',
                    borderRadius: '20px',
                    border: '2.4px solid #111111',
                    background: '#FFFFFF',
                    padding: '6px 6px 14px',
                    boxShadow: '4px 5px 0 #111111',
                    transform: 'rotate(-1.8deg)',
                  }}
                >
                  {/* Cute mustard masking tape strip */}
                  <div
                    style={{
                      position: 'absolute',
                      top: '-9px',
                      left: '50%',
                      transform: 'translateX(-50%) rotate(2.5deg)',
                      width: '54px',
                      height: '15px',
                      borderRadius: '3px',
                      background: '#F6C324',
                      border: '1.8px solid #111111',
                    }}
                  />
                  <img
                    src={chapter.frameA}
                    alt={chapter.city}
                    style={{
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover',
                      objectPosition: 'center 25%',
                      borderRadius: '13px',
                      border: '1.6px solid #111111',
                      display: 'block',
                    }}
                  />
                </div>
              )}
            </button>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* UNIFIED HORIZON ANCHOR PILL: Physically tethered straight down into the live 3D globe pin! */}
      <button
        type="button"
        onClick={onCoupleClick}
        aria-label={`当前锚点 ${displayAnchorChapter.city}，点击查看原图`}
        style={{
          position: 'absolute',
          bottom: '254px',
          left: '50%',
          transform: `translateX(-50%) scale(${isMagnetDragging ? 1.06 : 1})`,
          transition: 'transform 140ms ease-out, border-color 140ms ease-out, box-shadow 140ms ease-out',
          zIndex: 14,
          display: 'inline-flex',
          alignItems: 'center',
          gap: '5px',
          background: isMagnetDragging ? '#FFF5F3' : '#FFFFFF',
          border: `2px solid ${isMagnetDragging ? '#DF2C1C' : '#111111'}`,
          borderRadius: '999px',
          padding: '3px 12px 3px 8px',
          boxShadow: isMagnetDragging ? '0 2.5px 0 #DF2C1C' : '0 2.5px 0 #111111',
          cursor: 'pointer',
          whiteSpace: 'nowrap',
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
            fontSize: '11.5px',
            fontWeight: 900,
            color: isMagnetDragging ? '#DF2C1C' : '#111111',
          }}
        >
          {localizeCity(displayAnchorChapter.city, lang)}
        </span>
      </button>

      {/* 60FPS HIGH-DPI CANVAS 3D ROTATABLE HAND-DRAWN GLOBE */}
      <div
        style={{
          position: 'relative',
          marginBottom: `-${GLOBE_RADIUS * 0.65}px`,
          zIndex: 10,
        }}
      >
        <Globe3D
          radius={GLOBE_RADIUS}
          targetLat={globeFocusChapter.lat}
          targetLon={globeFocusChapter.lon}
          fromLat={isDialPreviewing ? chapter.lat : prevChapter?.lat}
          fromLon={isDialPreviewing ? chapter.lon : prevChapter?.lon}
          showArc={!isDialPreviewing && transitionKey > 0 && prevChapter !== null}
          arcColor={chapter.transportMode === 'plane' ? '#DF2C1C' : '#0D5ED8'}
          isAutoPlaying={isAutoPlaying}
          isScrubbing={isDialPreviewing}
          pins={globePins}
          activeIndex={globeFocusIndex}
          anchorOffsetFromCenter={187}
          onSelectPin={onSelectChapter}
          onCandidateChange={setDragCandidateIndex}
          onUserInteract={onUserGlobeInteract}
        />
      </div>

      {/* Subtle flanking low horizon clouds */}
      <div
        style={{
          position: 'absolute',
          bottom: '202px',
          left: '-14px',
          right: '-14px',
          height: '44px',
          pointerEvents: 'none',
          zIndex: 13,
        }}
      >
        <div style={{ position: 'absolute', left: '2px', bottom: 0 }}>
          <HandDrawnCloud width={66} opacity={0.92} fill={getHorizonCloudFill(chapter.weather)} />
        </div>
        <div style={{ position: 'absolute', right: '2px', bottom: '2px' }}>
          <HandDrawnCloud width={62} opacity={0.92} fill={getHorizonCloudFill(chapter.weather)} />
        </div>
      </div>
    </div>
  );
};
