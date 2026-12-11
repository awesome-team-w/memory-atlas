import React, { useMemo, useRef } from 'react';
import { motion } from 'framer-motion';
import { MergedChapter } from '../data/chapters';

interface TimelineBarProps {
  chapters: MergedChapter[];
  activeIndex: number;
  onSelectIndex: (idx: number) => void;
}

/**
 * Thumb-zone bottom scrubbable timeline rail:
 * - Wide 26px invisible vertical touch target for effortless one-handed mobile scrubbing
 * - Clean hairline progress rail + micro chapter ticks + one-tap year markers (2023 / 2024 / 2025 / 2026)
 */
export const TimelineBar: React.FC<TimelineBarProps> = ({
  chapters,
  activeIndex,
  onSelectIndex,
}) => {
  const active = chapters[activeIndex];
  const railRef = useRef<HTMLDivElement | null>(null);
  const draggingRef = useRef(false);

  const count = chapters.length;
  const activePct = count <= 1 ? 50 : 2 + (activeIndex / (count - 1)) * 96;

  const yearMarkers = useMemo(() => {
    const seen = new Map<number, number>();
    chapters.forEach((ch, idx) => {
      if (!seen.has(ch.year)) seen.set(ch.year, idx);
    });
    return Array.from(seen.entries()).map(([year, firstIdx]) => ({
      year,
      firstIdx,
    }));
  }, [chapters]);

  const scrubToClientX = (clientX: number) => {
    const el = railRef.current;
    if (!el || count <= 1) return;
    const rect = el.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    const idx = Math.round(ratio * (count - 1));
    if (idx !== activeIndex) {
      onSelectIndex(idx);
    }
  };

  return (
    <div style={{ width: '100%' }}>
      {/* Thumb-friendly scrubbable hairline rail */}
      <div
        ref={railRef}
        onPointerDown={(e) => {
          draggingRef.current = true;
          e.currentTarget.setPointerCapture(e.pointerId);
          scrubToClientX(e.clientX);
        }}
        onPointerMove={(e) => {
          if (draggingRef.current) scrubToClientX(e.clientX);
        }}
        onPointerUp={(e) => {
          draggingRef.current = false;
          if (e.currentTarget.hasPointerCapture(e.pointerId)) {
            e.currentTarget.releasePointerCapture(e.pointerId);
          }
        }}
        aria-label="拖动切换时间轴回忆"
        style={{
          position: 'relative',
          height: '24px',
          display: 'flex',
          alignItems: 'center',
          cursor: 'pointer',
          touchAction: 'none',
        }}
      >
        <div
          style={{
            position: 'absolute',
            left: '2%',
            right: '2%',
            height: '3px',
            borderRadius: '999px',
            background: 'rgba(17, 17, 17, 0.14)',
            overflow: 'hidden',
          }}
        >
          <motion.div
            animate={{ width: `${activePct}%` }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            style={{
              height: '100%',
              background: '#111111',
              borderRadius: '999px',
            }}
          />
        </div>

        {chapters.map((ch, idx) => {
          const pct = count <= 1 ? 50 : 2 + (idx / (count - 1)) * 96;
          const isAct = idx === activeIndex;
          const isVisited = idx < activeIndex;
          return (
            <span
              key={ch.id}
              style={{
                position: 'absolute',
                left: `${pct}%`,
                top: '50%',
                transform: 'translate(-50%, -50%)',
                width: isAct ? '10px' : '4px',
                height: isAct ? '10px' : '4px',
                borderRadius: '50%',
                backgroundColor: isAct ? '#DF2C1C' : isVisited ? '#111111' : 'rgba(17,17,17,0.22)',
                boxShadow: isAct ? '0 0 0 2px #FFFFFF, 0 0 0 3.8px #111111' : 'none',
                transition: 'all 0.2s ease',
                zIndex: isAct ? 4 : 2,
                pointerEvents: 'none',
              }}
            />
          );
        })}
      </div>

      {/* One-tap year anchors */}
      {yearMarkers.length > 1 && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginTop: '0px',
            padding: '0 2px',
          }}
        >
          {yearMarkers.map((ym) => {
            const isCurrentYear = ym.year === active.year;
            return (
              <button
                key={ym.year}
                type="button"
                onClick={() => onSelectIndex(ym.firstIdx)}
                className="mono-num"
                style={{
                  background: 'transparent',
                  border: 'none',
                  padding: '1px 4px',
                  fontSize: '10px',
                  fontWeight: isCurrentYear ? 800 : 600,
                  color: isCurrentYear ? '#111111' : '#6B7280',
                  cursor: 'pointer',
                  lineHeight: 1.2,
                }}
              >
                {ym.year}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};
