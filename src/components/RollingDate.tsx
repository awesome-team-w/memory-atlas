import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';

interface RollingTextProps {
  value: string;
  direction?: number;
  className?: string;
  style?: React.CSSProperties;
}

/**
 * Flip-clock style character-by-character rolling digits (e.g. "02.08" -> "09.26").
 */
export const RollingText: React.FC<RollingTextProps> = ({
  value,
  direction = 1,
  className = '',
  style,
}) => {
  const chars = value.split('');

  return (
    <span
      className={`mono-num ${className}`}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        overflow: 'hidden',
        lineHeight: 1,
        ...style,
      }}
    >
      {chars.map((char, idx) => {
        const isDigit = /\d/.test(char);
        if (!isDigit) {
          return (
            <span
              key={`sep-${idx}`}
              style={{
                display: 'inline-block',
                whiteSpace: 'pre',
                width: char === ' ' ? '0.45em' : undefined,
              }}
            >
              {char}
            </span>
          );
        }
        return (
          <span
            key={`slot-${idx}`}
            style={{
              position: 'relative',
              display: 'inline-flex',
              justifyContent: 'center',
              width: '0.64em',
              height: '1.15em',
              overflow: 'hidden',
            }}
          >
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.span
                key={`${idx}-${char}`}
                initial={{ y: direction >= 0 ? '100%' : '-100%', opacity: 0.25 }}
                animate={{ y: '0%', opacity: 1 }}
                exit={{ y: direction >= 0 ? '-100%' : '100%', opacity: 0.25 }}
                transition={{
                  type: 'spring',
                  stiffness: 340,
                  damping: 26,
                  mass: 0.7,
                  delay: idx * 0.025,
                }}
                style={{
                  position: 'absolute',
                  inset: 0,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                {char}
              </motion.span>
            </AnimatePresence>
          </span>
        );
      })}
    </span>
  );
};
