import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Copy, Globe, Sparkles } from 'lucide-react';

export interface PromoHeadline {
  tag: string;
  zh: string;
  en: string;
  accent?: string;
}

export interface PromoCursorState {
  x: number;
  y: number;
  pressed: boolean;
  visible: boolean;
}

interface PromoOverlayProps {
  headline: PromoHeadline;
  cursor: PromoCursorState;
  showEndingCard: boolean;
  children: React.ReactNode;
}

/**
 * Editorial 2K 9:16 Promo Stage Wrapper (`576 x 1024` @ 2.5x = exact `1440 x 2560`):
 * - Warm golden graph paper (`#F2CF43` / `#E1BD32`)
 * - Crisp bilingual hand-drawn editorial title card above the centered iPhone frame
 * - Clean bottom project URL + Copy Skill badge
 * - Live translucent touch indicator showing real 3D globe drag & TimeDial flicks
 * - High-converting editorial CTA ending card
 */
export const PromoStageWrapper: React.FC<PromoOverlayProps> = ({
  headline,
  cursor,
  showEndingCard,
  children,
}) => {
  return (
    <div
      className="graph-paper-stage"
      style={{
        width: '576px',
        height: '1024px',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '20px 24px 16px',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* TOP BILINGUAL EDITORIAL FEATURE BANNER */}
      <div
        style={{
          width: '100%',
          height: '96px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 40,
          flexShrink: 0,
        }}
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={`${headline.tag}-${headline.zh}`}
            initial={{ opacity: 0, y: 8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.96 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            style={{
              width: '100%',
              maxWidth: '520px',
              background: '#FFFFFF',
              border: '2.5px solid #111111',
              borderRadius: '22px',
              padding: '10px 18px 11px',
              boxShadow: '5px 5px 0 #111111',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              textAlign: 'center',
              gap: '3px',
            }}
          >
            <div
              className="mono-num"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px',
                background: headline.accent || '#DF2C1C',
                color: '#FFFFFF',
                border: '1.6px solid #111111',
                borderRadius: '999px',
                padding: '1.5px 10px',
                fontSize: '10px',
                fontWeight: 800,
                letterSpacing: '0.06em',
              }}
            >
              {headline.tag}
            </div>
            <div
              style={{
                fontSize: '19.5px',
                fontWeight: 900,
                color: '#111111',
                lineHeight: 1.24,
                letterSpacing: '-0.02em',
                marginTop: '1px',
              }}
            >
              {headline.zh}
            </div>
            <div
              style={{
                fontSize: '11.5px',
                fontWeight: 700,
                color: '#5A606B',
                lineHeight: 1.2,
              }}
            >
              {headline.en}
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* CENTERED ROUNDED IPHONE FRAME (exact 393 x 832 native clarity) */}
      <div
        style={{
          flex: 1,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          position: 'relative',
          zIndex: 10,
        }}
      >
        {children}
      </div>

      {/* BOTTOM CLEAN LIVE LINK + COPY SKILL FOOTER */}
      <div
        style={{
          height: '32px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 40,
          flexShrink: 0,
        }}
      >
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            background: '#FFFFFF',
            border: '2px solid #111111',
            borderRadius: '999px',
            padding: '4px 14px',
            boxShadow: '3px 3px 0 #111111',
            fontSize: '11px',
            fontWeight: 800,
            color: '#111111',
          }}
        >
          <Globe size={12.5} strokeWidth={2.5} color="#0D5ED8" />
          <span className="mono-num">awesome-team-w.github.io/memory-atlas</span>
          <span style={{ opacity: 0.3 }}>·</span>
          <span style={{ color: '#DF2C1C', display: 'inline-flex', alignItems: 'center', gap: '3px' }}>
            <Copy size={11} strokeWidth={2.6} />
            Copy Skill
          </span>
        </div>
      </div>

      {/* SLEEK HAND-DRAWN TOUCH CURSOR INDICATOR (shows real drags & taps!) */}
      {cursor.visible && (
        <div
          style={{
            position: 'fixed',
            left: `${cursor.x}px`,
            top: `${cursor.y}px`,
            transform: `translate(-50%, -50%) scale(${cursor.pressed ? 0.84 : 1})`,
            transition: 'transform 110ms ease-out',
            pointerEvents: 'none',
            zIndex: 120,
          }}
        >
          {cursor.pressed && (
            <div
              style={{
                position: 'absolute',
                inset: '-10px',
                borderRadius: '50%',
                border: '2px solid rgba(223, 44, 28, 0.55)',
                background: 'rgba(223, 44, 28, 0.14)',
              }}
            />
          )}
          <div
            style={{
              width: '28px',
              height: '28px',
              borderRadius: '50%',
              background: cursor.pressed
                ? 'rgba(223, 44, 28, 0.88)'
                : 'rgba(255, 255, 255, 0.92)',
              border: '2.4px solid #111111',
              boxShadow: '0 3px 8px rgba(17,17,17,0.22)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <div
              style={{
                width: '7px',
                height: '7px',
                borderRadius: '50%',
                background: cursor.pressed ? '#FFFFFF' : '#DF2C1C',
              }}
            />
          </div>
        </div>
      )}

      {/* HIGH-CONVERTING EDITORIAL CTA ENDING CARD */}
      <AnimatePresence>
        {showEndingCard && (
          <motion.div
            key="promo-ending"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35 }}
            style={{
              position: 'fixed',
              inset: 0,
              background: 'rgba(242, 207, 67, 0.92)',
              backdropFilter: 'blur(8px)',
              WebkitBackdropFilter: 'blur(8px)',
              zIndex: 130,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '32px',
            }}
          >
            <motion.div
              initial={{ scale: 0.88, y: 24, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
              style={{
                width: '100%',
                maxWidth: '468px',
                background: '#FFFFFF',
                border: '3px solid #111111',
                borderRadius: '32px',
                padding: '34px 28px',
                boxShadow: '8px 8px 0 #111111',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                textAlign: 'center',
                gap: '14px',
              }}
            >
              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  background: '#FFFBEB',
                  border: '2px solid #111111',
                  borderRadius: '999px',
                  padding: '5px 14px',
                  fontSize: '12px',
                  fontWeight: 900,
                  color: '#DF2C1C',
                }}
              >
                <Sparkles size={14} strokeWidth={2.6} />
                OPEN SOURCE · BUILT-IN COPY SKILL
              </div>

              <div style={{ fontSize: '30px', fontWeight: 900, color: '#111111', lineHeight: 1.2 }}>
                3D 手绘环球纪念册
              </div>
              <div style={{ fontSize: '15px', fontWeight: 800, color: '#5A606B', marginTop: '-6px' }}>
                Illustrated 3D Memory Atlas
              </div>

              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  justifyContent: 'center',
                  gap: '8px',
                  marginTop: '4px',
                }}
              >
                {['60fps 3D Globe', 'EXIF Auto-Cluster', 'Mobile & PC Map', 'CN / EN'].map(
                  (pill) => (
                    <span
                      key={pill}
                      className="mono-num"
                      style={{
                        background: '#F6F7F9',
                        border: '1.8px solid #111111',
                        borderRadius: '999px',
                        padding: '4px 11px',
                        fontSize: '11px',
                        fontWeight: 800,
                        color: '#111111',
                      }}
                    >
                      {pill}
                    </span>
                  )
                )}
              </div>

              <div
                style={{
                  width: '100%',
                  background: '#111111',
                  color: '#FFFFFF',
                  borderRadius: '18px',
                  padding: '14px 16px',
                  marginTop: '6px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '4px',
                }}
              >
                <div style={{ fontSize: '11px', fontWeight: 800, color: '#F6C324', letterSpacing: '0.06em' }}>
                  LIVE DEMO & ONE-CLICK COPY SKILL
                </div>
                <div className="mono-num" style={{ fontSize: '15px', fontWeight: 900 }}>
                  awesome-team-w.github.io/memory-atlas
                </div>
              </div>

              <div style={{ fontSize: '13.5px', fontWeight: 800, color: '#111111', lineHeight: 1.45 }}>
                点右上角 <span style={{ color: '#DF2C1C' }}>Copy Skill</span>，发给 AI + 你的照片文件夹
                <br />
                <span style={{ fontSize: '11.5px', color: '#5A606B', fontWeight: 700 }}>
                  Copy the built-in Skill · Paste with your photos to build yours!
                </span>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
