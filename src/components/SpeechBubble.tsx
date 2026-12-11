import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Plane, TrainFront, Car, Sparkles, Clock } from 'lucide-react';
import { MergedChapter } from '../data/chapters';
import { formatDistanceKm, haversineKm, inferTransportMode } from '../utils/geo';
import { Lang, UI_TEXT, localizeChapter } from '../i18n';

interface SpeechBubbleProps {
  chapter: MergedChapter;
  prevChapter: MergedChapter | null;
  transitionKey: number;
  isLoading?: boolean;
  lang?: Lang;
}

/**
 * Rock-steady top centered editorial speech bubble + frameless eyebrow meta:
 * - Only ONE crisp 2px-ink bubble on top (no double-stacked bordered pills) for maximum sky breathing room.
 * - Cross-city hops show transport icon + `From → To · distance km` (numbers only in mono-num).
 * - Same-city moments omit robotic "12 km" stats and show warm time-delta + landmark instead.
 * - Constant 308x48px bubble silhouette (never shrinks or wobbles), showing brief `...` loading dots before text updates.
 */
export const SpeechBubble: React.FC<SpeechBubbleProps> = ({
  chapter,
  prevChapter,
  transitionKey,
  isLoading = false,
  lang = 'zh',
}) => {
  const [isTyping, setIsTyping] = useState(false);

  useEffect(() => {
    if (transitionKey === 0) return;
    setIsTyping(true);
    const timer = window.setTimeout(() => setIsTyping(false), 260);
    return () => window.clearTimeout(timer);
  }, [transitionKey]);

  const showLoadingDots = isLoading || isTyping;
  const t = UI_TEXT[lang];
  const loc = localizeChapter(chapter, lang);
  const prevLoc = prevChapter ? localizeChapter(prevChapter, lang) : null;

  const liveDistanceKm = prevChapter
    ? haversineKm(
        { lat: prevChapter.lat, lon: prevChapter.lon },
        { lat: chapter.lat, lon: chapter.lon }
      )
    : 0;
  const liveMode = prevChapter ? inferTransportMode(liveDistanceKm) : chapter.transportMode;
  const isCrossCity = Boolean(
    prevChapter && prevChapter.city !== chapter.city && liveDistanceKm >= 50
  );
  const isSequentialForward = prevChapter !== null && chapter.order === prevChapter.order + 1;

  const shortLandmark = loc.landmark.includes('·')
    ? loc.landmark.split('·')[0].trim()
    : loc.landmark;

  const CrossCityIcon =
    liveMode === 'plane' ? Plane : liveMode === 'train' ? TrainFront : Car;

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        width: '100%',
        padding: '0 18px',
        height: '82px', // Fixed vertical reservation so content below NEVER shifts
        zIndex: 24,
        pointerEvents: 'none',
      }}
    >
      {/* Frameless airy editorial eyebrow meta (no border box, clean mixed CJK + mono-num typography) */}
      <div
        style={{
          height: '20px',
          marginBottom: '6px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={`route-${chapter.id}-${transitionKey}`}
            initial={{ opacity: 0, y: -3 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 3 }}
            transition={{ duration: 0.18, ease: 'easeOut' }}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '5px',
              fontSize: '11px',
              fontWeight: 700,
              color: '#5A606B',
              letterSpacing: '0.01em',
              whiteSpace: 'nowrap',
            }}
          >
            {isCrossCity && prevLoc ? (
              <>
                <CrossCityIcon
                  size={12}
                  strokeWidth={2.4}
                  color={liveMode === 'plane' ? '#DF2C1C' : '#0D5ED8'}
                />
                <span style={{ color: '#3D4043' }}>
                  {prevLoc.city} → {loc.city}
                </span>
                <span style={{ opacity: 0.45 }}>·</span>
                <span className="mono-num" style={{ color: '#5A606B', fontWeight: 700 }}>
                  {formatDistanceKm(liveDistanceKm)}
                </span>
              </>
            ) : prevChapter && isSequentialForward ? (
              <>
                <Clock size={11} strokeWidth={2.4} color="#DF2C1C" />
                <span>{loc.durationDeltaLabel}</span>
                <span style={{ opacity: 0.45 }}>·</span>
                <span style={{ color: '#3D4043' }}>{shortLandmark}</span>
              </>
            ) : !prevChapter ? (
              <>
                <Sparkles size={11} strokeWidth={2.4} color="#DF2C1C" />
                <span>
                  <span className="mono-num">{chapter.year}</span> {t.kickoff}
                </span>
                <span style={{ opacity: 0.45 }}>·</span>
                <span style={{ color: '#3D4043' }}>{shortLandmark}</span>
              </>
            ) : (
              <>
                <Sparkles size={11} strokeWidth={2.4} color="#0D5ED8" />
                <span style={{ color: '#3D4043' }}>{loc.landmark}</span>
              </>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Single rock-steady editorial speech bubble (constant 308x48px, crisp 2px ink outline) */}
      <div
        style={{
          position: 'relative',
          background: '#F6F7F9',
          border: '2px solid #111111',
          borderRadius: '22px',
          width: '308px',
          height: '48px',
          padding: '0 16px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          textAlign: 'center',
          boxShadow: '0 2.5px 0 rgba(17,17,17,0.06)',
        }}
      >
        <AnimatePresence mode="wait">
          {showLoadingDots ? (
            <motion.div
              key="typing-dots"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.12 }}
              style={{ display: 'flex', alignItems: 'center', gap: '6px', height: '16px' }}
            >
              {[0, 1, 2].map((dot) => (
                <motion.span
                  key={dot}
                  animate={{ y: [0, -4, 0] }}
                  transition={{ duration: 0.42, repeat: Infinity, delay: dot * 0.1 }}
                  style={{
                    width: '6px',
                    height: '6px',
                    borderRadius: '50%',
                    background: '#3D4043',
                    display: 'inline-block',
                  }}
                />
              ))}
            </motion.div>
          ) : (
            <motion.div
              key={`speech-${chapter.id}-${lang}`}
              initial={{ opacity: 0, y: 3 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -3 }}
              transition={{ duration: 0.16, ease: 'easeOut' }}
              style={{
                fontSize: lang === 'en' ? '11.8px' : '12.5px',
                lineHeight: 1.34,
                fontWeight: 700,
                color: '#111111',
                letterSpacing: '-0.01em',
                textWrap: 'balance',
                overflow: 'hidden',
                width: '100%',
              }}
            >
              {loc.speechTitle}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Crisp undistorted speech tail */}
        <svg
          width="15"
          height="9"
          viewBox="0 0 16 10"
          fill="none"
          style={{
            position: 'absolute',
            bottom: '-8px',
            left: '50%',
            transform: 'translateX(-50%)',
          }}
        >
          <path d="M2 0 L8 8.5 L14 0 Z" fill="#F6F7F9" />
          <path
            d="M1.5 0.5 L8 8.8 L14.5 0.5"
            stroke="#111111"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
    </div>
  );
};
