import React from 'react';
import { motion } from 'framer-motion';

export type MicroMotionKind =
  | 'sleep-zzz'
  | 'finger-heart'
  | 'lhasa-heart'
  | 'rose-hearts'
  | 'pinch-blush'
  | 'camera-flash'
  | 'comic-cheer'
  | 'snow-gasp'
  | 'ring-sparkle'
  | 'wedding-hearts'
  | 'v-sparkle'
  | 'music-breeze'
  | 'cat-paws';

const MOTION_BY_PRIMARY_ID: Record<string, MicroMotionKind> = {
  'p23-02-bj-park': 'v-sparkle',
  'p23-05-xian-hanfu': 'v-sparkle',
  'p23-09-chuanxi-hug': 'comic-cheer',
  'p23-12-ranwu': 'comic-cheer',
  'p23-15-lhasa-2': 'lhasa-heart',
  'p23-17-qhd-2': 'music-breeze',
  'p23-24-huairou': 'camera-flash',
  'p23-19-kyoto-2': 'v-sparkle',
  'p23-22-osaka-1': 'comic-cheer',
  'p23-25-aosen': 'v-sparkle',
  'p23-26-flight': 'sleep-zzz',
  'p24-01-luliang': 'v-sparkle',
  'p24-02-snow': 'snow-gasp',
  'p24-04-hanfu-1': 'cat-paws',
  'p24-07-june2': 'finger-heart',
  'p24-12-prop-4': 'ring-sparkle',
  'p24-13-engagement': 'pinch-blush',
  'p24-14-married-1': 'wedding-hearts',
  'p25-01-anniversary': 'rose-hearts',
};

const InkHeart: React.FC<{ size?: number; fill?: string }> = ({
  size = 15,
  fill = '#DF2C1C',
}) => (
  <svg width={size} height={size} viewBox="0 0 20 18" fill="none">
    <path
      d="M10 16.2C10 16.2 2.2 11.4 2.2 6.2C2.2 3.5 4.3 1.6 6.8 1.6C8.3 1.6 9.5 2.4 10 3.6C10.5 2.4 11.7 1.6 13.2 1.6C15.7 1.6 17.8 3.5 17.8 6.2C17.8 11.4 10 16.2 10 16.2Z"
      fill={fill}
      stroke="#111111"
      strokeWidth="1.8"
      strokeLinejoin="round"
    />
  </svg>
);

const InkSparkle: React.FC<{ size?: number; fill?: string }> = ({
  size = 16,
  fill = '#F6C324',
}) => (
  <svg width={size} height={size} viewBox="0 0 22 22" fill="none">
    <path
      d="M11 1.5L13.4 8.6L20.5 11L13.4 13.4L11 20.5L8.6 13.4L1.5 11L8.6 8.6L11 1.5Z"
      fill={fill}
      stroke="#111111"
      strokeWidth="1.7"
      strokeLinejoin="round"
    />
  </svg>
);

interface MicroMotionOverlayProps {
  primaryPhotoId: string;
  active: boolean;
}

/**
 * Lightweight localized 2D hand-drawn action overlays positioned over the exact
 * interactive prop/gesture zone of each chapter (zero full-image regeneration needed!).
 */
export const MicroMotionOverlay: React.FC<MicroMotionOverlayProps> = ({
  primaryPhotoId,
  active,
}) => {
  const kind = MOTION_BY_PRIMARY_ID[primaryPhotoId];
  if (!kind || !active) return null;

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        pointerEvents: 'none',
        zIndex: 6,
      }}
    >
      {/* Floating hand-drawn z z Z sleep bubbles above her sleeping head */}
      {kind === 'sleep-zzz' && (
        <>
          {[
            { label: 'z', left: '28%', top: '18%', size: 13, delay: 0 },
            { label: 'z', left: '20%', top: '6%', size: 16, delay: 0.45 },
            { label: 'Z', left: '12%', top: '-7%', size: 20, delay: 0.9 },
          ].map((z, i) => (
            <motion.span
              key={i}
              initial={{ opacity: 0, y: 10, scale: 0.7 }}
              animate={{ opacity: [0, 1, 1, 0], y: [10, -4, -14, -22], scale: [0.75, 1.05, 1, 0.9] }}
              transition={{ duration: 2.3, repeat: Infinity, delay: z.delay, ease: 'easeOut' }}
              style={{
                position: 'absolute',
                left: z.left,
                top: z.top,
                fontSize: `${z.size}px`,
                fontWeight: 900,
                color: '#0D5ED8',
                textShadow:
                  '-1.2px -1.2px 0 #111, 1.2px -1.2px 0 #111, -1.2px 1.2px 0 #111, 1.2px 1.2px 0 #111',
                fontFamily: 'Fredoka, sans-serif',
              }}
            >
              {z.label}
            </motion.span>
          ))}
        </>
      )}

      {/* Tiny vermilion heart popping right out of her Korean finger-heart! */}
      {kind === 'finger-heart' && (
        <motion.div
          initial={{ opacity: 0, y: 8, scale: 0.3 }}
          animate={{ opacity: [0, 1, 1], y: [8, -8, -12], scale: [0.3, 1.2, 1] }}
          transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
          style={{ position: 'absolute', left: '53%', top: '42%' }}
        >
          <InkHeart size={18} />
        </motion.div>
      )}

      {/* Gentle heart floating between their Lhasa smiling gaze */}
      {kind === 'lhasa-heart' && (
        <motion.div
          initial={{ opacity: 0, y: 12, scale: 0.4 }}
          animate={{ opacity: [0, 1, 1], y: [12, -4, -9], scale: [0.4, 1.15, 1] }}
          transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
          style={{ position: 'absolute', left: '44%', top: '6%' }}
        >
          <InkHeart size={19} />
        </motion.div>
      )}

      {/* Glowing hearts + gold sparkle rising from the 1st Anniversary red roses */}
      {kind === 'rose-hearts' && (
        <>
          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.4 }}
            animate={{ opacity: [0, 1, 1], y: [12, -6, -12], scale: [0.4, 1.18, 1] }}
            transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
            style={{ position: 'absolute', right: '14%', top: '26%' }}
          >
            <InkHeart size={17} />
          </motion.div>
          <motion.div
            initial={{ opacity: 0, scale: 0.3, rotate: -20 }}
            animate={{ opacity: [0, 1, 0.85], scale: [0.3, 1.15, 0.95], rotate: [0, 14, 0] }}
            transition={{ duration: 1.4, repeat: Infinity, repeatType: 'reverse' }}
            style={{ position: 'absolute', right: '4%', top: '40%' }}
          >
            <InkSparkle size={16} />
          </motion.div>
        </>
      )}

      {/* Playful blush heart right where she pinches his puffed cheek at Engagement */}
      {kind === 'pinch-blush' && (
        <>
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.3 }}
            animate={{ opacity: [0, 1, 1], y: [8, -6, -10], scale: [0.3, 1.2, 1] }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            style={{ position: 'absolute', left: '46%', top: '6%' }}
          >
            <InkHeart size={16} />
          </motion.div>
          <motion.div
            initial={{ opacity: 0, scale: 0.4 }}
            animate={{ opacity: [0, 1, 0.8], scale: [0.4, 1.1, 0.95] }}
            transition={{ duration: 1.1, repeat: Infinity, repeatType: 'reverse' }}
            style={{ position: 'absolute', right: '16%', top: '12%' }}
          >
            <InkSparkle size={14} />
          </motion.div>
        </>
      )}

      {/* Crisp iPhone camera flash star on mirror selfie */}
      {kind === 'camera-flash' && (
        <motion.div
          initial={{ opacity: 0, scale: 0.2, rotate: -35 }}
          animate={{ opacity: [0, 1, 0.9, 0.25, 0.95], scale: [0.2, 1.4, 1.05, 0.75, 1.1], rotate: 12 }}
          transition={{ duration: 1.1, ease: 'easeOut' }}
          style={{ position: 'absolute', left: '39%', top: '40%' }}
        >
          <InkSparkle size={22} fill="#FFFFFF" />
        </motion.div>
      )}

      {/* Comic celebration burst lines above raised Glico / Chuanxi / Ranwu arms */}
      {kind === 'comic-cheer' && (
        <>
          <motion.svg
            width="32"
            height="24"
            viewBox="0 0 36 26"
            fill="none"
            initial={{ opacity: 0, scale: 0.4, y: 6 }}
            animate={{ opacity: [0, 1, 1], scale: [0.4, 1.15, 1], y: [6, -2, 0] }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            style={{ position: 'absolute', left: '8%', top: '4%' }}
          >
            <line x1="14" y1="22" x2="6" y2="8" stroke="#DF2C1C" strokeWidth="2.4" strokeLinecap="round" />
            <line x1="20" y1="18" x2="18" y2="4" stroke="#111111" strokeWidth="2.4" strokeLinecap="round" />
            <line x1="26" y1="20" x2="31" y2="9" stroke="#F6C324" strokeWidth="2.4" strokeLinecap="round" />
          </motion.svg>
          <motion.div
            initial={{ opacity: 0, scale: 0.3 }}
            animate={{ opacity: [0, 1, 0.9], scale: [0.3, 1.18, 1] }}
            transition={{ duration: 0.65, delay: 0.12 }}
            style={{ position: 'absolute', right: '8%', top: '6%' }}
          >
            <InkSparkle size={17} />
          </motion.div>
        </>
      )}

      {/* Cute comic surprise sparkle beside her snowy night "O" expression */}
      {kind === 'snow-gasp' && (
        <motion.svg
          width="24"
          height="24"
          viewBox="0 0 26 26"
          fill="none"
          initial={{ opacity: 0, scale: 0.3, rotate: -15 }}
          animate={{ opacity: [0, 1, 1], scale: [0.3, 1.2, 1], rotate: 6 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          style={{ position: 'absolute', right: '14%', top: '34%' }}
        >
          <path d="M13 3L14.5 14H11.5L13 3Z" fill="#DF2C1C" stroke="#111111" strokeWidth="1.6" strokeLinejoin="round" />
          <circle cx="13" cy="20" r="2.2" fill="#DF2C1C" stroke="#111111" strokeWidth="1.5" />
        </motion.svg>
      )}

      {/* Radiant diamond glint pulsing over her Proposal ring hand + floating heart */}
      {kind === 'ring-sparkle' && (
        <>
          <motion.div
            initial={{ opacity: 0, scale: 0.2, rotate: -25 }}
            animate={{ opacity: [0, 1, 0.6, 1], scale: [0.2, 1.3, 0.85, 1.15], rotate: [0, 18, 0, 18] }}
            transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
            style={{ position: 'absolute', right: '15%', top: '26%' }}
          >
            <InkSparkle size={20} fill="#F6C324" />
          </motion.div>
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.4 }}
            animate={{ opacity: [0, 1, 1], y: [10, -4, -9], scale: [0.4, 1.15, 1] }}
            transition={{ duration: 0.75, delay: 0.15 }}
            style={{ position: 'absolute', left: '26%', top: '12%' }}
          >
            <InkHeart size={16} />
          </motion.div>
        </>
      )}

      {/* Two vermilion hearts popping out of their cheek-hearts on "我们结婚啦" */}
      {kind === 'wedding-hearts' && (
        <>
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.3 }}
            animate={{ opacity: [0, 1, 1], y: [10, -4, -8], scale: [0.3, 1.2, 1] }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            style={{ position: 'absolute', left: '16%', top: '10%' }}
          >
            <InkHeart size={16} />
          </motion.div>
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.3 }}
            animate={{ opacity: [0, 1, 1], y: [10, -5, -10], scale: [0.3, 1.2, 1] }}
            transition={{ duration: 0.7, delay: 0.14, ease: [0.16, 1, 0.3, 1] }}
            style={{ position: 'absolute', right: '18%', top: '8%' }}
          >
            <InkHeart size={16} />
          </motion.div>
        </>
      )}

      {/* Playful cat-paw wiggle lines on Spring Hanfu */}
      {kind === 'cat-paws' && (
        <>
          <motion.div
            initial={{ opacity: 0, scale: 0.3 }}
            animate={{ opacity: [0, 1, 1], scale: [0.3, 1.18, 1], rotate: [-12, 8, 0] }}
            transition={{ duration: 0.6 }}
            style={{ position: 'absolute', left: '10%', top: '24%' }}
          >
            <InkSparkle size={16} fill="#FFB7C5" />
          </motion.div>
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.3 }}
            animate={{ opacity: [0, 1, 1], y: [8, -4, -6], scale: [0.3, 1.15, 1] }}
            transition={{ duration: 0.65, delay: 0.15 }}
            style={{ position: 'absolute', left: '42%', top: '12%' }}
          >
            <InkHeart size={14} fill="#DF2C1C" />
          </motion.div>
        </>
      )}

      {/* Cheerful hand-drawn musical note fluttering on Qinhuangdao summer railway */}
      {kind === 'music-breeze' && (
        <motion.svg
          width="22"
          height="22"
          viewBox="0 0 24 24"
          fill="none"
          initial={{ opacity: 0, y: 10, scale: 0.4 }}
          animate={{ opacity: [0, 1, 1], y: [10, -4, -9], scale: [0.4, 1.15, 1], rotate: [-10, 8, 4] }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          style={{ position: 'absolute', right: '12%', top: '10%' }}
        >
          <path
            d="M9 17V6L19 4V15"
            stroke="#111111"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="7" cy="17.5" r="2.8" fill="#0D5ED8" stroke="#111111" strokeWidth="1.8" />
          <circle cx="17" cy="15.5" r="2.8" fill="#DF2C1C" stroke="#111111" strokeWidth="1.8" />
        </motion.svg>
      )}

      {/* Crisp playful golden sparkle beside V-sign / smile */}
      {kind === 'v-sparkle' && (
        <motion.div
          initial={{ opacity: 0, scale: 0.25, rotate: -25 }}
          animate={{ opacity: [0, 1, 0.9], scale: [0.25, 1.25, 1], rotate: 12 }}
          transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
          style={{ position: 'absolute', right: '11%', top: '12%' }}
        >
          <InkSparkle size={18} />
        </motion.div>
      )}
    </div>
  );
};
