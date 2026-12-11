import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Heart, Plane, RotateCcw, Sparkles, X } from 'lucide-react';
import {
  MEMORIES,
  NEXT_YEAR_OPTIONS,
  NextYearDestination,
  PASSPORT_STAMPS,
  TOTAL_JOURNEY_KM,
} from '../data/memories';

interface FinaleVoteOverlayProps {
  open: boolean;
  onClose: () => void;
  onReplay: () => void;
}

interface ConfettiPiece {
  id: number;
  x: number;
  y: number;
  rotate: number;
  color: string;
  size: number;
  shape: 'rect' | 'circle' | 'star';
  delay: number;
}

export const FinaleVoteOverlay: React.FC<FinaleVoteOverlayProps> = ({
  open,
  onClose,
  onReplay,
}) => {
  const [selected, setSelected] = useState<NextYearDestination | null>(null);
  const [confirmed, setConfirmed] = useState(false);

  const confetti = useMemo<ConfettiPiece[]>(() => {
    const colors = ['#DF2C1C', '#0D5ED8', '#F6C324', '#111111', '#F5E2D3'];
    return Array.from({ length: 34 }, (_, i) => {
      const angle = (i / 34) * Math.PI * 2 + (i % 3) * 0.14;
      const dist = 70 + ((i * 37) % 130);
      return {
        id: i,
        x: Math.cos(angle) * dist,
        y: Math.sin(angle) * dist - 30,
        rotate: ((i * 53) % 360) - 180,
        color: colors[i % colors.length],
        size: 7 + (i % 5) * 2,
        shape: i % 3 === 0 ? 'star' : i % 3 === 1 ? 'circle' : 'rect',
        delay: (i % 7) * 0.03,
      };
    });
  }, []);

  const handleVote = (option: NextYearDestination) => {
    setSelected(option);
    setConfirmed(true);
  };

  const resetVote = () => {
    setSelected(null);
    setConfirmed(false);
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="finale-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          style={{
            position: 'absolute',
            inset: 0,
            background: '#FFFFFF',
            zIndex: 70,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '54px 18px 22px',
            overflow: 'hidden',
          }}
        >
          {/* Close button cleanly above speech bubble */}
          <button
            type="button"
            onClick={onClose}
            aria-label="返回地球仪画面"
            style={{
              position: 'absolute',
              top: '48px',
              right: '16px',
              width: '30px',
              height: '30px',
              borderRadius: '50%',
              background: '#FFFFFF',
              border: '2px solid #111111',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              boxShadow: '0 2px 0 #111111',
              zIndex: 10,
            }}
          >
            <X size={15} strokeWidth={2.5} color="#111111" />
          </button>

          {/* Top Speech Bubble */}
          <motion.div
            initial={{ y: -16, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            style={{
              background: '#F1F2F4',
              border: '2px solid #111111',
              borderRadius: '22px',
              padding: '10px 16px',
              maxWidth: '304px',
              textAlign: 'center',
              position: 'relative',
              marginTop: '34px',
            }}
          >
            <div style={{ fontSize: '13px', fontWeight: 900, color: '#111111', textWrap: 'balance' }}>
              {confirmed && selected
                ? `耶！2027 第一站锁定：${selected.name}！`
                : `2026 一起跨越 ${TOTAL_JOURNEY_KM.toLocaleString('en-US')} km，明年第一站去哪？`}
            </div>
            <div style={{ fontSize: '11px', fontWeight: 600, color: '#4B5563', marginTop: '3px', textWrap: 'balance' }}>
              {confirmed && selected
                ? selected.tagline
                : `${PASSPORT_STAMPS.length} 座城市 · ${MEMORIES.length} 张回忆，点击红/蓝胶囊投票！`}
            </div>
          </motion.div>

          {/* Center Celebration Visual Stage */}
          <div
            style={{
              position: 'relative',
              flex: 1,
              width: '100%',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            {/* Bursting hand-drawn flat-color confetti on confirm! */}
            <AnimatePresence>
              {confirmed &&
                confetti.map((p) => (
                  <motion.div
                    key={`confetti-${p.id}`}
                    initial={{ x: 0, y: 10, scale: 0, rotate: 0, opacity: 1 }}
                    animate={{
                      x: p.x,
                      y: [10, p.y - 24, p.y + 40],
                      scale: [0, 1.15, 0.9],
                      rotate: p.rotate,
                      opacity: [1, 1, 0],
                    }}
                    transition={{
                      duration: 1.45,
                      delay: p.delay,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                    style={{
                      position: 'absolute',
                      zIndex: 5,
                      pointerEvents: 'none',
                    }}
                  >
                    {p.shape === 'star' ? (
                      <svg width={p.size + 4} height={p.size + 4} viewBox="0 0 16 16" fill="none">
                        <path
                          d="M8 1L9.8 6.2L15 8L9.8 9.8L8 15L6.2 9.8L1 8L6.2 6.2L8 1Z"
                          fill={p.color}
                          stroke="#111111"
                          strokeWidth="1.4"
                        />
                      </svg>
                    ) : (
                      <div
                        style={{
                          width: p.size,
                          height: p.shape === 'rect' ? p.size * 0.65 : p.size,
                          borderRadius: p.shape === 'circle' ? '50%' : '2px',
                          background: p.color,
                          border: '1.5px solid #111111',
                        }}
                      />
                    )}
                  </motion.div>
                ))}
            </AnimatePresence>

            <AnimatePresence mode="wait">
              {confirmed && selected ? (
                <motion.div
                  key="confirmed-mascot"
                  initial={{ scale: 0.4, y: 40, rotate: -10, opacity: 0 }}
                  animate={{ scale: 1, y: 0, rotate: 0, opacity: 1 }}
                  exit={{ scale: 0.8, opacity: 0 }}
                  transition={{ type: 'spring', stiffness: 280, damping: 18 }}
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: '10px',
                    zIndex: 6,
                  }}
                >
                  {/* Hand-drawn pilot Shiba Inu mascot easter egg! */}
                  <motion.img
                    src="/cutouts/16_celebration_puppy.png"
                    alt="手绘庆祝飞行员柴犬彩蛋"
                    animate={{ y: [0, -10, 0], rotate: [-2, 3, -2] }}
                    transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
                    style={{
                      width: '188px',
                      height: '188px',
                      objectFit: 'contain',
                    }}
                  />

                  {/* 2027 Boarding Pass keepsake */}
                  <div
                    style={{
                      background: selected.variant === 'red' ? '#FFF5F4' : '#EEF4FF',
                      border: '2px solid #111111',
                      borderRadius: '18px',
                      padding: '10px 16px',
                      width: '286px',
                      boxShadow: '4px 4px 0 #111111',
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        fontSize: '10px',
                        fontWeight: 800,
                        color: selected.variant === 'red' ? '#DF2C1C' : '#0D5ED8',
                      }}
                    >
                      <span className="mono-num">2027 BOARDING PASS</span>
                      <span className="mono-num">~{selected.distanceFromHomeKm.toLocaleString()} KM</span>
                    </div>
                    <div
                      style={{
                        fontSize: '16px',
                        fontWeight: 900,
                        marginTop: '4px',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px',
                      }}
                    >
                      <Plane size={16} strokeWidth={2.5} />
                      {selected.country} · {selected.name}
                    </div>
                    <div style={{ fontSize: '11px', color: '#3D4043', marginTop: '3px', fontWeight: 600 }}>
                      乘客：我 & 老婆 · 座位：永远靠窗连座 ♥
                    </div>
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key="pre-vote-couple"
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.85 }}
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                  }}
                >
                  {/* Show the couple's sweetest kiss illustration above a miniature golden sun ring */}
                  <div
                    style={{
                      position: 'relative',
                      width: '220px',
                      height: '220px',
                      borderRadius: '50%',
                      background: '#FFFBEB',
                      border: '2.4px solid #111111',
                      display: 'flex',
                      alignItems: 'flex-end',
                      justifyContent: 'center',
                      overflow: 'hidden',
                      boxShadow: '0 6px 0 rgba(17,17,17,0.08)',
                    }}
                  >
                    <img
                      src="/cutouts/13_southpoint_kiss.png"
                      alt="2026 年度收官"
                      style={{
                        height: '198px',
                        objectFit: 'contain',
                        marginBottom: '-4px',
                      }}
                    />
                  </div>
                  <div
                    style={{
                      marginTop: '12px',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '5px',
                      background: '#F6C324',
                      border: '2px solid #111111',
                      borderRadius: '999px',
                      padding: '4px 12px',
                      fontSize: '11.5px',
                      fontWeight: 800,
                    }}
                  >
                    <Heart size={13} fill="#DF2C1C" color="#111111" strokeWidth={2.2} />
                    2026 年度记忆已全部集齐
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Bottom Interactive Action Area: Iconic Red & Blue Glossy Dual Pill Buttons! */}
          <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '10px', zIndex: 8 }}>
            {!confirmed ? (
              <>
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '1fr 1fr',
                    gap: '10px',
                  }}
                >
                  {NEXT_YEAR_OPTIONS.map((opt) => (
                    <motion.button
                      key={opt.id}
                      type="button"
                      onClick={() => handleVote(opt)}
                      whileHover={{ y: -2 }}
                      whileTap={{ scale: 0.96 }}
                      className={opt.variant === 'red' ? 'btn-glossy-red' : 'btn-glossy-blue'}
                      style={{
                        padding: '13px 10px',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        gap: '2px',
                      }}
                    >
                      <span style={{ fontSize: '10px', opacity: 0.9, fontWeight: 700 }}>
                        {opt.badge}
                      </span>
                      <span style={{ fontSize: '14px', fontWeight: 900 }}>
                        {opt.name.split(' · ')[0]}
                      </span>
                      <span style={{ fontSize: '10.5px', opacity: 0.92 }}>
                        {opt.name.split(' · ')[1]}
                      </span>
                    </motion.button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={onReplay}
                  className="pill-white"
                  style={{ padding: '9px 14px', fontSize: '12px', width: '100%' }}
                >
                  <RotateCcw size={13} strokeWidth={2.5} />
                  回到上海外滩 · 重温 2026 旅程
                </button>
              </>
            ) : (
              <div style={{ display: 'flex', gap: '10px' }}>
                <button
                  type="button"
                  onClick={resetVote}
                  className="pill-white"
                  style={{ flex: 1, padding: '12px 10px', fontSize: '12.5px' }}
                >
                  <Sparkles size={14} strokeWidth={2.4} />
                  换一个目的地
                </button>
                <button
                  type="button"
                  onClick={onReplay}
                  className="btn-glossy-black"
                  style={{ flex: 1.2, padding: '12px 10px', fontSize: '13px' }}
                >
                  <RotateCcw size={14} strokeWidth={2.4} />
                  再走一遍 2026
                </button>
              </div>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
