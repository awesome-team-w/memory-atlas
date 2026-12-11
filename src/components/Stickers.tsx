import React from 'react';
import { motion } from 'framer-motion';
import { RollingText } from './RollingDate';

interface HelloStickerProps {
  shortDate: string;
  stopNumber: number;
  totalStops: number;
  direction: number;
  onClick?: () => void;
}

/**
 * Left tilted red-and-white "HELLO" die-cut white-bordered sticker
 * featuring a live flip-clock rolling date counter.
 */
export const HelloSticker: React.FC<HelloStickerProps> = ({
  shortDate,
  stopNumber,
  totalStops,
  direction,
  onClick,
}) => {
  return (
    <motion.button
      type="button"
      onClick={onClick}
      className="sticker-diecut"
      initial={false}
      whileHover={{ scale: 1.07, rotate: -7 }}
      whileTap={{ scale: 0.94, rotate: -13 }}
      animate={{ rotate: -11 }}
      transition={{ type: 'spring', stiffness: 360, damping: 20 }}
      aria-label="当前日期贴纸，点击查看原图"
      style={{
        padding: '4px',
        background: '#FFFFFF',
        borderRadius: '14px',
        border: 'none',
        boxShadow: '0 0 0 1px rgba(17,17,17,0.06)',
      }}
    >
      <div
        style={{
          width: '74px',
          borderRadius: '10px',
          border: '2px solid #111111',
          overflow: 'hidden',
          background: '#FFFFFF',
        }}
      >
        {/* Top vermilion red band */}
        <div
          style={{
            background: '#DF2C1C',
            color: '#FFFFFF',
            padding: '3px 4px 2px',
            textAlign: 'center',
            borderBottom: '2px solid #111111',
          }}
        >
          <div
            style={{
              fontSize: '11px',
              fontWeight: 900,
              letterSpacing: '0.08em',
              lineHeight: 1.05,
            }}
          >
            HELLO
          </div>
          <div
            style={{
              fontSize: '6.5px',
              fontWeight: 700,
              letterSpacing: '0.06em',
              opacity: 0.92,
              lineHeight: 1.1,
            }}
          >
            2026 · #{String(stopNumber).padStart(2, '0')}/{totalStops}
          </div>
        </div>
        {/* White name-tag body with flip-clock rolling date */}
        <div
          style={{
            background: '#FFFFFF',
            padding: '5px 4px 6px',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <RollingText
            value={shortDate}
            direction={direction}
            className="text-ink"
          />
        </div>
      </div>
    </motion.button>
  );
};

interface PassportStickerProps {
  unlockedCount: number;
  totalCities: number;
  onClick: () => void;
}

/**
 * Right tilted cobalt-blue "PASSPORT" die-cut white-bordered sticker.
 * Clicking slides out the Annual Memory Passport Stamp Book.
 */
export const PassportSticker: React.FC<PassportStickerProps> = ({
  unlockedCount,
  totalCities,
  onClick,
}) => {
  return (
    <motion.button
      type="button"
      onClick={onClick}
      className="sticker-diecut"
      initial={false}
      whileHover={{ scale: 1.08, rotate: 6 }}
      whileTap={{ scale: 0.93, rotate: 13 }}
      animate={{ rotate: 10 }}
      transition={{ type: 'spring', stiffness: 360, damping: 20 }}
      aria-label="打开年度回忆护照印章簿"
      style={{
        position: 'relative',
        padding: '4px',
        background: '#FFFFFF',
        borderRadius: '14px',
        border: 'none',
      }}
    >
      {/* Stamp count notification badge */}
      <motion.span
        key={unlockedCount}
        initial={{ scale: 0.6 }}
        animate={{ scale: 1 }}
        transition={{ type: 'spring', stiffness: 450, damping: 18 }}
        style={{
          position: 'absolute',
          top: '-6px',
          right: '-6px',
          minWidth: '22px',
          height: '22px',
          padding: '0 5px',
          borderRadius: '999px',
          background: '#F6C324',
          color: '#111111',
          border: '2px solid #111111',
          fontSize: '10px',
          fontWeight: 800,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 2,
        }}
      >
        {unlockedCount}/{totalCities}
      </motion.span>

      <div
        style={{
          width: '66px',
          height: '78px',
          borderRadius: '9px',
          border: '2px solid #111111',
          background: '#0D5ED8',
          color: '#FFFFFF',
          padding: '6px 5px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'space-between',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        {/* Spine crease */}
        <div
          style={{
            position: 'absolute',
            left: '4px',
            top: 0,
            bottom: 0,
            width: '1.5px',
            background: 'rgba(255,255,255,0.28)',
          }}
        />
        <span
          style={{
            fontSize: '7.5px',
            fontWeight: 800,
            letterSpacing: '0.07em',
            color: '#F6C324',
          }}
        >
          PASSPORT
        </span>

        {/* Hand-drawn miniature globe emblem */}
        <svg width="26" height="26" viewBox="0 0 28 28" fill="none">
          <circle cx="14" cy="14" r="10.5" stroke="#F6C324" strokeWidth="1.9" />
          <ellipse cx="14" cy="14" rx="5" ry="10.5" stroke="#F6C324" strokeWidth="1.5" />
          <path d="M4 14H24" stroke="#F6C324" strokeWidth="1.5" />
          <path d="M6 9.2H22" stroke="#F6C324" strokeWidth="1.3" />
          <path d="M6 18.8H22" stroke="#F6C324" strokeWidth="1.3" />
        </svg>

        <div
          style={{
            fontSize: '6.5px',
            fontWeight: 700,
            color: '#FFFFFF',
            letterSpacing: '0.04em',
            background: 'rgba(17,17,17,0.24)',
            padding: '1px 5px',
            borderRadius: '999px',
          }}
        >
          印章簿
        </div>
      </div>
    </motion.button>
  );
};
