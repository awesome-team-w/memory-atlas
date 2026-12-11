import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, Copy, Download, Sparkles, X } from 'lucide-react';
import { ILLUSTRATED_MEMORY_ATLAS_SKILL_MD, copySkillToClipboard } from '../data/skillBundle';
import { Lang, UI_TEXT } from '../i18n';

interface SkillModalProps {
  open: boolean;
  lang?: Lang;
  onClose: () => void;
}

export const SkillModal: React.FC<SkillModalProps> = ({ open, lang = 'zh', onClose }) => {
  const [copied, setCopied] = useState(false);
  const t = UI_TEXT[lang];

  const handleCopy = async () => {
    const ok = await copySkillToClipboard();
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    }
  };

  const handleDownload = () => {
    const blob = new Blob([ILLUSTRATED_MEMORY_ATLAS_SKILL_MD], {
      type: 'text/markdown;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'illustrated-memory-atlas-SKILL.md';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(17, 17, 17, 0.44)',
            backdropFilter: 'blur(6px)',
            WebkitBackdropFilter: 'blur(6px)',
            zIndex: 80,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '20px',
          }}
        >
          <motion.div
            initial={{ scale: 0.94, y: 18, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.94, y: 18, opacity: 0 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            style={{
              width: 'min(640px, 100%)',
              maxHeight: '84vh',
              background: '#FFFFFF',
              border: '2.5px solid #111111',
              borderRadius: '26px',
              boxShadow: '6px 6px 0 #111111',
              display: 'flex',
              flexDirection: 'column',
              overflow: 'hidden',
            }}
          >
            {/* Header */}
            <div
              style={{
                padding: '16px 20px',
                borderBottom: '2px solid #111111',
                background: '#FFFBEA',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '12px',
              }}
            >
              <div>
                <div
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '5px',
                    fontSize: '10px',
                    fontWeight: 800,
                    color: '#DF2C1C',
                    letterSpacing: '0.06em',
                  }}
                >
                  <Sparkles size={12} strokeWidth={2.5} />
                  {t.skillBadge}
                </div>
                <div style={{ fontSize: '16px', fontWeight: 900, color: '#111111', marginTop: '2px' }}>
                  {t.skillModalTitle}
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="关闭 Skill 预览"
                className="icon-circle-btn"
                style={{ width: '34px', height: '34px', background: '#FFFFFF' }}
              >
                <X size={16} strokeWidth={2.6} color="#111111" />
              </button>
            </div>

            {/* Instructions banner */}
            <div
              style={{
                padding: '12px 20px',
                background: '#F6F7F9',
                borderBottom: '1.5px dashed rgba(17,17,17,0.18)',
                fontSize: '12px',
                fontWeight: 600,
                color: '#3D4043',
                lineHeight: 1.5,
              }}
            >
              {t.skillModalDesc}
            </div>

            {/* Scrollable Markdown body */}
            <pre
              className="mono-num"
              style={{
                margin: 0,
                padding: '16px 20px',
                flex: 1,
                overflowY: 'auto',
                fontSize: '11px',
                lineHeight: 1.55,
                color: '#1F2937',
                background: '#FFFFFF',
                whiteSpace: 'pre-wrap',
                wordBreak: 'break-word',
              }}
            >
              {ILLUSTRATED_MEMORY_ATLAS_SKILL_MD}
            </pre>

            {/* Footer actions */}
            <div
              style={{
                padding: '14px 20px',
                borderTop: '2px solid #111111',
                background: '#FFFFFF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '10px',
                flexWrap: 'wrap',
              }}
            >
              <button
                type="button"
                onClick={handleDownload}
                className="pill-white"
                style={{ padding: '8px 14px', fontSize: '12px' }}
              >
                <Download size={14} strokeWidth={2.4} />
                {t.downloadSkill}
              </button>

              <button
                type="button"
                onClick={handleCopy}
                className="btn-glossy-black"
                style={{ padding: '9px 18px', fontSize: '12.5px' }}
              >
                {copied ? (
                  <>
                    <Check size={14} strokeWidth={2.8} color="#F6C324" />
                    {t.copiedToClipboard}
                  </>
                ) : (
                  <>
                    <Copy size={14} strokeWidth={2.4} />
                    {t.copyFullSkill}
                  </>
                )}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
