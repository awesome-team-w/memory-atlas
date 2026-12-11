import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';

export type LandmarkTheme =
  | 'beijing-spring'
  | 'xian-belltower'
  | 'chuanxi-snow'
  | 'ranwu-glacier'
  | 'lhasa-potala'
  | 'qhd-railway'
  | 'kyoto-torii'
  | 'osaka-dotonbori'
  | 'flight-clouds'
  | 'snow-umbrella'
  | 'cbd-proposal'
  | 'wedding-red'
  | 'anniversary-roses'
  | 'shanghai-bund'
  | 'luliang-cny'
  | 'beijing-rain'
  | 'taian-sunset'
  | 'beijing-hotpot'
  | 'yosemite-trip'
  | 'sierra-aspens'
  | 'kona-aloha'
  | 'southpoint-cliff'
  | 'oahu-skydive'
  | 'generic-travel';

interface LandmarkBackdropProps {
  theme: LandmarkTheme;
  chapterId: string;
  bottom?: number;
}

/**
 * Independent floating hand-drawn landmark backdrop layer (z-index behind the couple).
 * Pure GPU-only opacity & transform cross-fade for 60fps video-like smoothness.
 */
export const LandmarkBackdrop: React.FC<LandmarkBackdropProps> = ({
  theme,
  chapterId,
  bottom = 268,
}) => {
  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        display: 'flex',
        alignItems: 'flex-end',
        justifyContent: 'center',
        pointerEvents: 'none',
        zIndex: 3,
      }}
    >
      <AnimatePresence mode="sync" initial={false}>
        <motion.div
          key={`backdrop-${chapterId}`}
          initial={{ opacity: 0, scale: 0.84, y: 18 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.88, y: 14 }}
          transition={{ duration: 0.72, ease: [0.16, 1, 0.3, 1] }}
          style={{
            position: 'absolute',
            bottom: `${bottom}px`,
            width: '326px',
            height: '205px',
            willChange: 'transform, opacity',
            display: 'flex',
            alignItems: 'flex-end',
            justifyContent: 'center',
          }}
        >
          {renderBackdropSvg(theme)}
        </motion.div>
      </AnimatePresence>
    </div>
  );
};

function renderBackdropSvg(theme: LandmarkTheme) {
  switch (theme) {
    case 'beijing-spring':
      return (
        <svg viewBox="0 0 340 200" fill="none" width="100%" height="100%">
          <circle cx="170" cy="116" r="82" fill="#F0FDF4" />
          {/* Delicate spring willow branches & pink petals */}
          <path d="M24 38 Q 76 58 64 134" stroke="#111111" strokeWidth="1.9" strokeLinecap="round" opacity="0.65" />
          <path d="M44 28 Q 92 64 82 122" stroke="#111111" strokeWidth="1.7" strokeLinecap="round" opacity="0.45" />
          <path d="M316 38 Q 264 58 276 134" stroke="#111111" strokeWidth="1.9" strokeLinecap="round" opacity="0.65" />
          <circle cx="64" cy="96" r="8" fill="#FBCFE8" stroke="#111111" strokeWidth="1.6" />
          <circle cx="80" cy="76" r="6" fill="#BBF7D0" stroke="#111111" strokeWidth="1.5" />
          <circle cx="276" cy="94" r="8" fill="#FBCFE8" stroke="#111111" strokeWidth="1.6" />
          <circle cx="258" cy="72" r="6" fill="#BBF7D0" stroke="#111111" strokeWidth="1.5" />
        </svg>
      );

    case 'xian-belltower':
      return (
        <svg viewBox="0 0 340 200" fill="none" width="100%" height="100%">
          <circle cx="170" cy="112" r="82" fill="#FEF3C7" />
          {/* Golden illuminated Xi'an Bell Tower eaves silhouette */}
          <g opacity="0.92">
            <path d="M98 76 Q 170 46 242 76 L228 84 H112 Z" fill="#F6C324" stroke="#111111" strokeWidth="2" strokeLinejoin="round" />
            <rect x="118" y="84" width="104" height="22" fill="#FDE68A" stroke="#111111" strokeWidth="2" />
            <path d="M74 118 Q 170 94 266 118 L250 128 H90 Z" fill="#F6C324" stroke="#111111" strokeWidth="2" strokeLinejoin="round" />
            <rect x="86" y="128" width="168" height="44" fill="#F5E2D3" stroke="#111111" strokeWidth="2" />
            {/* Glowing red lanterns */}
            <circle cx="52" cy="74" r="10" fill="#F25A4B" stroke="#111111" strokeWidth="1.8" />
            <circle cx="288" cy="74" r="10" fill="#F25A4B" stroke="#111111" strokeWidth="1.8" />
          </g>
        </svg>
      );

    case 'chuanxi-snow':
      return (
        <svg viewBox="0 0 340 200" fill="none" width="100%" height="100%">
          <circle cx="170" cy="112" r="84" fill="#EBF5FF" />
          {/* Towering Sichuan snow peaks */}
          <path d="M18 172 L96 62 L152 130 L224 48 L298 134 L326 172 Z" fill="#E2E8F0" stroke="#111111" strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M74 93 L96 62 L117 90 L104 86 L95 95 L85 88 Z" fill="#FFFFFF" stroke="#111111" strokeWidth="1.5" strokeLinejoin="round" />
          <path d="M198 81 L224 48 L248 79 L234 74 L222 84 L211 76 Z" fill="#FFFFFF" stroke="#111111" strokeWidth="1.5" strokeLinejoin="round" />
          {/* Colorful Tibetan prayer flags string */}
          <path d="M24 128 Q 170 156 316 126" stroke="#111111" strokeWidth="1.7" />
          {[
            [46, 134, '#0D5ED8'],
            [68, 138, '#FFFFFF'],
            [90, 142, '#DF2C1C'],
            [250, 141, '#4ADE80'],
            [272, 137, '#F6C324'],
            [294, 132, '#DF2C1C'],
          ].map(([x, y, fill], i) => (
            <rect key={i} x={Number(x)} y={Number(y)} width="14" height="12" rx="1.5" fill={String(fill)} stroke="#111111" strokeWidth="1.4" />
          ))}
        </svg>
      );

    case 'ranwu-glacier':
      return (
        <svg viewBox="0 0 340 200" fill="none" width="100%" height="100%">
          <circle cx="170" cy="112" r="84" fill="#ECFEFF" />
          {/* Snowy Tibetan glacier peaks */}
          <path d="M16 156 L82 66 L142 122 L208 54 L276 118 L326 156 Z" fill="#F1F5F9" stroke="#111111" strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M16 156 H326" stroke="#111111" strokeWidth="2" />
          {/* Turquoise glacier lake waves */}
          <path d="M44 168 Q 74 162 104 168 T 164 168 T 224 168 T 288 168" stroke="#0891B2" strokeWidth="2.2" strokeLinecap="round" opacity="0.65" />
        </svg>
      );

    case 'lhasa-potala':
      return (
        <svg viewBox="0 0 340 200" fill="none" width="100%" height="100%">
          <circle cx="170" cy="114" r="82" fill="#FFF7ED" />
          {/* Stylized Potala Palace crimson & white terraced fortress */}
          <path d="M52 170 L66 108 H274 L288 170 Z" fill="#FFFFFF" stroke="#111111" strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M98 108 L108 62 H232 L242 108 Z" fill="#C24136" stroke="#111111" strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M128 62 L134 44 H206 L212 62 Z" fill="#F6C324" stroke="#111111" strokeWidth="2" strokeLinejoin="round" />
          {/* Tiny Tibetan windows */}
          {[76, 94, 240, 258].map((x) => (
            <rect key={x} x={x} y="122" width="8" height="10" rx="1" fill="#111111" opacity="0.7" />
          ))}
        </svg>
      );

    case 'qhd-railway':
      return (
        <svg viewBox="0 0 340 200" fill="none" width="100%" height="100%">
          <circle cx="170" cy="116" r="82" fill="#F0FDF4" />
          {/* Lush summer trees flanking */}
          <circle cx="52" cy="108" r="28" fill="#BBF7D0" stroke="#111111" strokeWidth="2" />
          <circle cx="288" cy="104" r="28" fill="#BBF7D0" stroke="#111111" strokeWidth="2" />
          {/* Charming converging railway tracks */}
          <path d="M88 174 L152 114 M252 174 L188 114" stroke="#111111" strokeWidth="2.2" strokeLinecap="round" opacity="0.55" />
          <path d="M104 162 H236 M122 146 H218 M138 132 H202" stroke="#111111" strokeWidth="2" strokeLinecap="round" opacity="0.35" />
        </svg>
      );

    case 'kyoto-torii':
      return (
        <svg viewBox="0 0 340 200" fill="none" width="100%" height="100%">
          <circle cx="170" cy="114" r="84" fill="#FFF1F2" />
          {/* Iconic Vermilion Kyoto Torii Gate */}
          <g>
            <path d="M44 58 Q 170 72 296 58 L292 48 Q 170 60 48 48 Z" fill="#DF2C1C" stroke="#111111" strokeWidth="2.2" strokeLinejoin="round" />
            <rect x="64" y="74" width="212" height="11" rx="2" fill="#DF2C1C" stroke="#111111" strokeWidth="2" />
            <rect x="82" y="64" width="15" height="108" fill="#DF2C1C" stroke="#111111" strokeWidth="2" />
            <rect x="243" y="64" width="15" height="108" fill="#DF2C1C" stroke="#111111" strokeWidth="2" />
            <rect x="158" y="62" width="24" height="24" rx="2" fill="#111111" />
          </g>
          {/* Floating sakura petals */}
          <circle cx="52" cy="96" r="4.5" fill="#FBCFE8" stroke="#111111" strokeWidth="1.4" />
          <circle cx="290" cy="92" r="5" fill="#FBCFE8" stroke="#111111" strokeWidth="1.4" />
        </svg>
      );

    case 'osaka-dotonbori':
      return (
        <svg viewBox="0 0 340 200" fill="none" width="100%" height="100%">
          <circle cx="170" cy="114" r="82" fill="#EEF2FF" />
          {/* Playful Osaka retro neon signboards */}
          <g transform="translate(30, 50) rotate(-6)">
            <rect x="0" y="0" width="60" height="34" rx="8" fill="#DBEAFE" stroke="#111111" strokeWidth="2" />
            <text x="30" y="21" textAnchor="middle" fill="#0D5ED8" fontSize="11" fontWeight="900">OSAKA</text>
          </g>
          <g transform="translate(248, 48) rotate(7)">
            <rect x="0" y="0" width="62" height="34" rx="8" fill="#FEE2E2" stroke="#111111" strokeWidth="2" />
            <text x="31" y="21" textAnchor="middle" fill="#DF2C1C" fontSize="11" fontWeight="900">道顿堀</text>
          </g>
          <circle cx="64" cy="116" r="4" fill="#F6C324" stroke="#111111" strokeWidth="1.4" />
          <circle cx="282" cy="112" r="4.5" fill="#F6C324" stroke="#111111" strokeWidth="1.4" />
        </svg>
      );

    case 'flight-clouds':
      return (
        <svg viewBox="0 0 340 200" fill="none" width="100%" height="100%">
          <rect x="74" y="28" width="192" height="148" rx="74" fill="#E0F2FE" stroke="#111111" strokeWidth="2.4" />
          <circle cx="212" cy="64" r="14" fill="#FDE68A" stroke="#111111" strokeWidth="1.8" />
          <path d="M84 132 Q 124 114 166 130 Q 214 112 256 134" stroke="#FFFFFF" strokeWidth="14" strokeLinecap="round" />
        </svg>
      );

    case 'snow-umbrella':
      return (
        <svg viewBox="0 0 340 200" fill="none" width="100%" height="100%">
          <circle cx="170" cy="114" r="82" fill="#E0E7FF" />
          {/* Hand-drawn snowflakes */}
          {[
            [56, 52], [92, 34], [248, 38], [286, 58], [46, 108], [294, 102],
          ].map(([x, y], i) => (
            <g key={i} transform={`translate(${x}, ${y})`}>
              <circle cx="0" cy="0" r="4" fill="#FFFFFF" stroke="#111111" strokeWidth="1.5" />
            </g>
          ))}
        </svg>
      );

    case 'cbd-proposal':
      return (
        <svg viewBox="0 0 340 200" fill="none" width="100%" height="100%">
          <circle cx="170" cy="112" r="84" fill="#E0E7FF" />
          {/* Night CBD skyline silhouettes */}
          <rect x="44" y="88" width="26" height="84" rx="3" fill="#CBD5E1" stroke="#111111" strokeWidth="2" />
          <rect x="74" y="64" width="24" height="108" rx="3" fill="#E2E8F0" stroke="#111111" strokeWidth="2" />
          <rect x="242" y="56" width="26" height="116" rx="3" fill="#E2E8F0" stroke="#111111" strokeWidth="2" />
          <rect x="272" y="82" width="24" height="90" rx="3" fill="#CBD5E1" stroke="#111111" strokeWidth="2" />
          {/* Romantic diamond ring / floating red hearts */}
          <path d="M56 54 C 56 54 48 48 48 43 C 48 40.5 50 39 52.3 39 C 54 39 55.3 40 56 41.3 C 56.7 40 58 39 59.7 39 C 62 39 64 40.5 64 43 C 64 48 56 54 56 54 Z" fill="#DF2C1C" stroke="#111111" strokeWidth="1.8" />
          <path d="M284 48 C 284 48 276 42 276 37 C 276 34.5 278 33 280.3 33 C 282 33 283.3 34 284 35.3 C 284.7 34 286 33 287.7 33 C 290 33 292 34.5 292 37 C 292 42 284 48 284 48 Z" fill="#DF2C1C" stroke="#111111" strokeWidth="1.8" />
          <circle cx="118" cy="40" r="3.5" fill="#F6C324" stroke="#111111" strokeWidth="1.3" />
          <circle cx="222" cy="36" r="3.5" fill="#F6C324" stroke="#111111" strokeWidth="1.3" />
        </svg>
      );

    case 'wedding-red':
      return (
        <svg viewBox="0 0 340 200" fill="none" width="100%" height="100%">
          {/* Festive wedding crimson medallion halo */}
          <circle cx="170" cy="112" r="84" fill="#FEE2E2" stroke="#DF2C1C" strokeWidth="2" strokeDasharray="6 6" />
          {/* Gold double-happiness inspired festive sparkles & hearts */}
          <path d="M54 68 L58 58 L62 68 L72 72 L62 76 L58 86 L54 76 L44 72 Z" fill="#F6C324" stroke="#111111" strokeWidth="1.7" strokeLinejoin="round" />
          <path d="M282 64 L286 54 L290 64 L300 68 L290 72 L286 82 L282 72 L272 68 Z" fill="#F6C324" stroke="#111111" strokeWidth="1.7" strokeLinejoin="round" />
          <path d="M62 128 C 62 128 54 122 54 117 C 54 114.5 56 113 58.3 113 C 60 113 61.3 114 62 115.3 C 62.7 114 64 113 65.7 113 C 68 113 70 114.5 70 117 C 70 122 62 128 62 128 Z" fill="#DF2C1C" stroke="#111111" strokeWidth="1.8" />
          <path d="M278 128 C 278 128 270 122 270 117 C 270 114.5 272 113 274.3 113 C 276 113 277.3 114 278 115.3 C 278.7 114 280 113 281.7 113 C 284 113 286 114.5 286 117 C 286 122 278 128 278 128 Z" fill="#DF2C1C" stroke="#111111" strokeWidth="1.8" />
        </svg>
      );

    case 'anniversary-roses':
      return (
        <svg viewBox="0 0 340 200" fill="none" width="100%" height="100%">
          <circle cx="170" cy="112" r="82" fill="#FFFBEB" />
          {/* Warm romantic candlelight fairy lights & red roses */}
          <path d="M36 52 Q 170 80 304 52" stroke="#111111" strokeWidth="1.6" opacity="0.4" />
          {[62, 108, 232, 278].map((x, i) => (
            <circle key={i} cx={x} cy={i === 1 || i === 2 ? 64 : 58} r="5.5" fill="#F6C324" stroke="#111111" strokeWidth="1.6" />
          ))}
          <circle cx="54" cy="126" r="11" fill="#F25A4B" stroke="#111111" strokeWidth="1.8" />
          <circle cx="286" cy="126" r="11" fill="#F25A4B" stroke="#111111" strokeWidth="1.8" />
        </svg>
      );

    case 'shanghai-bund':
      return (
        <svg viewBox="0 0 340 200" fill="none" width="100%" height="100%">
          <circle cx="170" cy="118" r="82" fill="#EEF4FF" />
          <g opacity="0.92">
            <line x1="66" y1="22" x2="66" y2="165" stroke="#111111" strokeWidth="2.2" strokeLinecap="round" />
            <line x1="60" y1="68" x2="60" y2="165" stroke="#111111" strokeWidth="1.8" />
            <line x1="72" y1="68" x2="72" y2="165" stroke="#111111" strokeWidth="1.8" />
            <circle cx="66" cy="54" r="10.5" fill="#F5D0D6" stroke="#111111" strokeWidth="2" />
            <circle cx="66" cy="114" r="15" fill="#F5D0D6" stroke="#111111" strokeWidth="2" />
            <circle cx="66" cy="140" r="5" fill="#FFFFFF" stroke="#111111" strokeWidth="1.6" />
            <path d="M52 165 L61 128 M80 165 L71 128" stroke="#111111" strokeWidth="2" strokeLinecap="round" />
          </g>
          <g opacity="0.9">
            <path d="M236 165 L242 42 L255 34 L261 165 Z" fill="#DCEBFB" stroke="#111111" strokeWidth="2" strokeLinejoin="round" />
            <path d="M270 165 L273 56 L293 56 L296 165 Z" fill="#F1F5F9" stroke="#111111" strokeWidth="2" strokeLinejoin="round" />
            <rect x="278" y="64" width="10" height="8" rx="1" fill="#FFFFFF" stroke="#111111" strokeWidth="1.6" />
            <rect x="206" y="102" width="24" height="63" rx="3" fill="#F5E2D3" stroke="#111111" strokeWidth="2" />
            <rect x="301" y="96" width="22" height="69" rx="3" fill="#FEF3C7" stroke="#111111" strokeWidth="2" />
          </g>
          <path d="M24 172 Q 56 165 88 172 T 152 172 T 216 172 T 280 172 T 322 172" stroke="#0D5ED8" strokeWidth="2" strokeLinecap="round" opacity="0.45" />
        </svg>
      );

    case 'luliang-cny':
      return (
        <svg viewBox="0 0 340 200" fill="none" width="100%" height="100%">
          <circle cx="170" cy="115" r="80" fill="#FFF4ED" />
          <path d="M36 62 Q 170 40 304 62" stroke="#111111" strokeWidth="2.2" strokeLinecap="round" strokeDasharray="5 5" opacity="0.4" />
          <g transform="translate(56, 56)">
            <line x1="0" y1="-16" x2="0" y2="4" stroke="#111111" strokeWidth="2" />
            <rect x="-8" y="4" width="16" height="5" rx="2" fill="#F6C324" stroke="#111111" strokeWidth="1.8" />
            <ellipse cx="0" cy="24" rx="19" ry="16" fill="#F25A4B" stroke="#111111" strokeWidth="2" />
            <ellipse cx="0" cy="24" rx="9" ry="16" stroke="#111111" strokeWidth="1.4" opacity="0.5" />
            <rect x="-7" y="39" width="14" height="4" rx="1.5" fill="#F6C324" stroke="#111111" strokeWidth="1.6" />
            <path d="M-3 43 L-5 56 M0 43 L0 58 M3 43 L5 56" stroke="#DF2C1C" strokeWidth="1.8" strokeLinecap="round" />
          </g>
          <g transform="translate(284, 56)">
            <line x1="0" y1="-16" x2="0" y2="4" stroke="#111111" strokeWidth="2" />
            <rect x="-8" y="4" width="16" height="5" rx="2" fill="#F6C324" stroke="#111111" strokeWidth="1.8" />
            <ellipse cx="0" cy="24" rx="19" ry="16" fill="#F25A4B" stroke="#111111" strokeWidth="2" />
            <ellipse cx="0" cy="24" rx="9" ry="16" stroke="#111111" strokeWidth="1.4" opacity="0.5" />
            <rect x="-7" y="39" width="14" height="4" rx="1.5" fill="#F6C324" stroke="#111111" strokeWidth="1.6" />
            <path d="M-3 43 L-5 56 M0 43 L0 58 M3 43 L5 56" stroke="#DF2C1C" strokeWidth="1.8" strokeLinecap="round" />
          </g>
          <rect x="44" y="132" width="18" height="18" rx="2" transform="rotate(45 53 141)" fill="#DF2C1C" stroke="#111111" strokeWidth="1.8" opacity="0.85" />
          <rect x="278" y="132" width="18" height="18" rx="2" transform="rotate(45 287 141)" fill="#DF2C1C" stroke="#111111" strokeWidth="1.8" opacity="0.85" />
        </svg>
      );

    case 'beijing-rain':
      return (
        <svg viewBox="0 0 340 200" fill="none" width="100%" height="100%">
          <circle cx="170" cy="118" r="82" fill="#F0FDF4" />
          <g>
            <line x1="56" y1="126" x2="56" y2="170" stroke="#111111" strokeWidth="2.4" strokeLinecap="round" />
            <circle cx="56" cy="106" r="28" fill="#BBF7D0" stroke="#111111" strokeWidth="2" />
            <circle cx="38" cy="116" r="18" fill="#DCFCE7" stroke="#111111" strokeWidth="2" />
          </g>
          <g>
            <line x1="286" y1="124" x2="286" y2="170" stroke="#111111" strokeWidth="2.4" strokeLinecap="round" />
            <circle cx="286" cy="102" r="26" fill="#BBF7D0" stroke="#111111" strokeWidth="2" />
            <circle cx="304" cy="114" r="17" fill="#DCFCE7" stroke="#111111" strokeWidth="2" />
          </g>
          {[[92, 42], [116, 26], [226, 32], [254, 48], [76, 68], [268, 72]].map(([x, y], i) => (
            <line key={i} x1={x} y1={y} x2={x - 6} y2={y + 14} stroke="#0D5ED8" strokeWidth="2" strokeLinecap="round" opacity="0.45" />
          ))}
          <path d="M26 168 H314" stroke="#111111" strokeWidth="2" strokeLinecap="round" opacity="0.32" />
        </svg>
      );

    case 'taian-sunset':
      return (
        <svg viewBox="0 0 340 200" fill="none" width="100%" height="100%">
          <circle cx="170" cy="112" r="82" fill="#FFF0E5" />
          <circle cx="268" cy="64" r="24" fill="#FDE68A" stroke="#111111" strokeWidth="2" />
          <path d="M268 32 V24 M298 64 H306 M290 42 L296 36 M246 42 L240 36" stroke="#111111" strokeWidth="1.8" strokeLinecap="round" opacity="0.55" />
          <path d="M16 172 L78 86 L124 128 L178 72 L238 134 L286 98 L326 172 Z" fill="#F5E2D3" stroke="#111111" strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M42 172 L106 118 L156 154 L224 114 L302 172 Z" fill="#E0E7FF" stroke="#111111" strokeWidth="2" strokeLinejoin="round" opacity="0.88" />
        </svg>
      );

    case 'beijing-hotpot':
      return (
        <svg viewBox="0 0 340 200" fill="none" width="100%" height="100%">
          <circle cx="170" cy="116" r="82" fill="#EEF2FF" />
          <g transform="translate(36, 56) rotate(-7)">
            <rect x="0" y="0" width="56" height="32" rx="8" fill="#FCE7F3" stroke="#111111" strokeWidth="2" />
            <text x="28" y="21" textAnchor="middle" fill="#DF2C1C" fontSize="13" fontWeight="900">北京</text>
          </g>
          <g transform="translate(244, 52) rotate(6)">
            <rect x="0" y="0" width="64" height="32" rx="8" fill="#FEF3C7" stroke="#111111" strokeWidth="2" />
            <text x="32" y="21" textAnchor="middle" fill="#111111" fontSize="12" fontWeight="900">老火锅</text>
          </g>
          <path d="M56 118 Q 48 106 56 96" stroke="#111111" strokeWidth="1.8" strokeLinecap="round" opacity="0.35" />
          <path d="M286 118 Q 294 106 286 96" stroke="#111111" strokeWidth="1.8" strokeLinecap="round" opacity="0.35" />
          <circle cx="88" cy="40" r="3" fill="#F6C324" stroke="#111111" strokeWidth="1.2" />
          <circle cx="240" cy="36" r="3.5" fill="#F6C324" stroke="#111111" strokeWidth="1.2" />
        </svg>
      );

    case 'yosemite-trip':
      return (
        <svg viewBox="0 0 340 200" fill="none" width="100%" height="100%">
          <circle cx="170" cy="116" r="84" fill="#EBF5FF" />
          <path d="M24 170 L92 78 L142 132 L212 62 L274 128 L322 170 Z" fill="#E2E8F0" stroke="#111111" strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M74 102 L92 78 L108 98 L98 95 L90 103 L82 97 Z" fill="#FFFFFF" stroke="#111111" strokeWidth="1.5" strokeLinejoin="round" />
          <path d="M192 88 L212 62 L230 84 L218 81 L210 90 L201 82 Z" fill="#FFFFFF" stroke="#111111" strokeWidth="1.5" strokeLinejoin="round" />
          {[[42, 168, 1], [68, 170, 0.8], [274, 170, 0.85], [300, 168, 1.05]].map(([x, y, s], i) => (
            <g key={i} transform={`translate(${x}, ${y}) scale(${s})`}>
              <path d="M0 -52 L-14 -16 H14 Z" fill="#86EFAC" stroke="#111111" strokeWidth="1.8" strokeLinejoin="round" />
              <path d="M0 -34 L-17 -4 H17 Z" fill="#4ADE80" stroke="#111111" strokeWidth="1.8" strokeLinejoin="round" opacity="0.7" />
              <line x1="0" y1="-4" x2="0" y2="4" stroke="#111111" strokeWidth="2.2" />
            </g>
          ))}
        </svg>
      );

    case 'sierra-aspens':
      return (
        <svg viewBox="0 0 340 200" fill="none" width="100%" height="100%">
          <circle cx="170" cy="116" r="82" fill="#FFFBEB" />
          <path d="M20 170 L84 82 L148 134 L224 68 L296 132 L324 170 Z" fill="#E2E8F0" stroke="#111111" strokeWidth="2.2" strokeLinejoin="round" />
          {[[48, 134, 19, '#FDE047'], [72, 144, 16, '#FDBA74'], [268, 142, 17, '#FDBA74'], [292, 132, 20, '#FDE047']].map(([x, y, r, fill], i) => (
            <g key={i}>
              <line x1={Number(x)} y1={Number(y) + Number(r)} x2={Number(x)} y2="172" stroke="#111111" strokeWidth="2" />
              <circle cx={Number(x)} cy={Number(y)} r={Number(r)} fill={String(fill)} stroke="#111111" strokeWidth="2" />
            </g>
          ))}
        </svg>
      );

    case 'kona-aloha':
      return (
        <svg viewBox="0 0 340 200" fill="none" width="100%" height="100%">
          <circle cx="170" cy="116" r="82" fill="#FFFCEB" />
          <circle cx="272" cy="54" r="18" fill="#F6C324" stroke="#111111" strokeWidth="2" />
          <g>
            <path d="M56 172 Q 48 126 62 84" stroke="#111111" strokeWidth="3.2" strokeLinecap="round" />
            <path d="M62 84 Q 36 72 22 92 Q 44 88 62 84 Z" fill="#86EFAC" stroke="#111111" strokeWidth="1.8" />
            <path d="M62 84 Q 42 54 60 44 Q 64 64 62 84 Z" fill="#86EFAC" stroke="#111111" strokeWidth="1.8" />
            <path d="M62 84 Q 88 58 104 74 Q 84 82 62 84 Z" fill="#86EFAC" stroke="#111111" strokeWidth="1.8" />
            <path d="M62 84 Q 90 86 96 104 Q 78 96 62 84 Z" fill="#86EFAC" stroke="#111111" strokeWidth="1.8" />
          </g>
          <g>
            <path d="M290 172 Q 296 136 284 102" stroke="#111111" strokeWidth="2.8" strokeLinecap="round" />
            <path d="M284 102 Q 260 92 250 108 Q 268 105 284 102 Z" fill="#86EFAC" stroke="#111111" strokeWidth="1.8" />
            <path d="M284 102 Q 308 86 322 100 Q 302 104 284 102 Z" fill="#86EFAC" stroke="#111111" strokeWidth="1.8" />
            <path d="M284 102 Q 280 76 296 72 Q 292 88 284 102 Z" fill="#86EFAC" stroke="#111111" strokeWidth="1.8" />
          </g>
        </svg>
      );

    case 'southpoint-cliff':
      return (
        <svg viewBox="0 0 340 200" fill="none" width="100%" height="100%">
          <circle cx="170" cy="108" r="84" fill="#DBEAFE" />
          <path d="M24 126 H316" stroke="#0D5ED8" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M30 142 Q 54 136 78 142 T 126 142" stroke="#0D5ED8" strokeWidth="2" strokeLinecap="round" opacity="0.6" />
          <path d="M214 146 Q 238 140 262 146 T 308 146" stroke="#0D5ED8" strokeWidth="2" strokeLinecap="round" opacity="0.6" />
          <path d="M46 46 Q 54 38 61 46 Q 68 38 76 46" stroke="#111111" strokeWidth="2.1" strokeLinecap="round" fill="none" />
          <path d="M260 40 Q 267 33 274 40 Q 281 33 288 40" stroke="#111111" strokeWidth="2.1" strokeLinecap="round" fill="none" />
          <path d="M292 84 C 292 84 285 79 285 74.5 C 285 72.5 286.8 71 288.8 71 C 290.2 71 291.4 71.8 292 73 C 292.6 71.8 293.8 71 295.2 71 C 297.2 71 299 72.5 299 74.5 C 299 79 292 84 292 84 Z" fill="#DF2C1C" stroke="#111111" strokeWidth="1.6" />
        </svg>
      );

    case 'oahu-skydive':
      return (
        <svg viewBox="0 0 340 200" fill="none" width="100%" height="100%">
          <path d="M18 180 A 152 152 0 0 1 322 180" stroke="#DF2C1C" strokeWidth="4" strokeLinecap="round" opacity="0.22" />
          <path d="M25 180 A 145 145 0 0 1 315 180" stroke="#F6C324" strokeWidth="4" strokeLinecap="round" opacity="0.24" />
          <path d="M32 180 A 138 138 0 0 1 308 180" stroke="#0D5ED8" strokeWidth="4" strokeLinecap="round" opacity="0.22" />
          <path d="M46 180 A 124 124 0 0 1 294 180" stroke="#DF2C1C" strokeWidth="6.5" strokeLinecap="round" opacity="0.62" />
          <path d="M54 180 A 116 116 0 0 1 286 180" stroke="#F6C324" strokeWidth="6.5" strokeLinecap="round" opacity="0.72" />
          <path d="M62 180 A 108 108 0 0 1 278 180" stroke="#4ADE80" strokeWidth="6" strokeLinecap="round" opacity="0.52" />
          <path d="M70 180 A 100 100 0 0 1 270 180" stroke="#0D5ED8" strokeWidth="6.5" strokeLinecap="round" opacity="0.6" />
          <g transform="translate(274, 48) rotate(8)">
            <path d="M-18 0 A 18 14 0 0 1 18 0 Z" fill="#DF2C1C" stroke="#111111" strokeWidth="2" strokeLinejoin="round" />
            <path d="M-7 0 A 7 14 0 0 1 7 0 Z" fill="#F6C324" stroke="#111111" strokeWidth="1.6" />
            <line x1="-15" y1="0" x2="0" y2="18" stroke="#111111" strokeWidth="1.4" />
            <line x1="15" y1="0" x2="0" y2="18" stroke="#111111" strokeWidth="1.4" />
            <circle cx="0" cy="20" r="3.5" fill="#FFFFFF" stroke="#111111" strokeWidth="1.6" />
          </g>
        </svg>
      );

    default:
      return (
        <svg viewBox="0 0 340 200" fill="none" width="100%" height="100%">
          <circle cx="170" cy="116" r="80" fill="#F5F7FF" />
          <path d="M40 164 Q 170 130 300 164" stroke="#111111" strokeWidth="2" strokeDasharray="5 5" opacity="0.3" />
        </svg>
      );
  }
}
