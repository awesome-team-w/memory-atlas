import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, Heart, LogIn, Plus, Sparkles, Trash2, X } from 'lucide-react';
import { Lang, UI_TEXT } from '../i18n';
import {
  deleteDocuments,
  listDocuments,
  MEMBERS_ONLY,
  putDocuments,
  signIn,
  signOut,
  SymoraError,
  Viewer,
  viewer as loadViewer,
} from '../symora';

export interface TravelWish {
  id: string;
  destination: string;
  note: string;
  author: '我' | '老婆' | '一起';
  createdAt: string;
  done: boolean;
}

// The wishes live in the atlas's `wishes` collection on Symora: anyone who
// opens the atlas reads them, and members write them after signing in.
const COLLECTION = 'wishes';

type WishData = {
  destination: string;
  note?: string;
  author: TravelWish['author'];
  created?: string;
  done?: boolean;
};

const toWish = (key: string, data: WishData): TravelWish => ({
  id: key,
  destination: data.destination,
  note: data.note ?? '',
  author: data.author,
  createdAt: data.created ?? '',
  done: data.done ?? false,
});

const toData = (wish: TravelWish): WishData => ({
  destination: wish.destination,
  note: wish.note,
  author: wish.author,
  created: wish.createdAt,
  done: wish.done,
});

interface WishWallModalProps {
  open: boolean;
  totalKm: number;
  totalCities: number;
  totalPhotos: number;
  lang?: Lang;
  onClose: () => void;
}

/**
 * Clean personal Couple Travel Wish Collector ("愿望收集箱"):
 * - ZERO hardcoded recommendations, ZERO mascot dog.
 * - Lets the couple freely write & collect their own future travel wishes with author tags,
 *   kept on Symora as hand-drawn boarding-pass sticker cards that every visitor can read.
 */
export const WishWallModal: React.FC<WishWallModalProps> = ({
  open,
  totalKm,
  totalCities,
  totalPhotos,
  lang = 'zh',
  onClose,
}) => {
  const t = UI_TEXT[lang];
  const [wishes, setWishes] = useState<TravelWish[]>([]);
  const [who, setWho] = useState<Viewer | null>(null);
  const [failure, setFailure] = useState('');

  const [destination, setDestination] = useState('');
  const [note, setNote] = useState('');
  const [author, setAuthor] = useState<'我' | '老婆' | '一起'>('一起');
  const [justAddedId, setJustAddedId] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    let active = true;
    setFailure('');
    loadViewer()
      .then((v) => active && setWho(v))
      .catch(() => active && setWho({ signed_in: false, member: false }));
    listDocuments<WishData>(COLLECTION)
      .then((docs) => {
        if (!active) return;
        const sorted = [...docs].sort((a, b) => b.created_at - a.created_at);
        setWishes(sorted.map((doc) => toWish(doc.key, doc.data)));
      })
      .catch(() => active && setFailure(t.wishLoadFailed));
    return () => {
      active = false;
    };
  }, [open, t.wishLoadFailed]);

  const member = who?.member ?? false;

  const saveFailed = (cause: unknown) =>
    setFailure(cause instanceof SymoraError && cause.code === MEMBERS_ONLY ? t.membersOnly : t.saveFailed);

  const save = async (wish: TravelWish) => {
    try {
      await putDocuments<WishData>(COLLECTION, [{ key: wish.id, data: toData(wish) }]);
      return true;
    } catch (cause) {
      saveFailed(cause);
      return false;
    }
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanDest = destination.trim();
    if (!cleanDest) return;
    const now = new Date();
    const dateStr = `${now.getFullYear()}.${String(now.getMonth() + 1).padStart(2, '0')}.${String(now.getDate()).padStart(2, '0')}`;
    const newWish: TravelWish = {
      id: `wish-${Date.now()}`,
      destination: cleanDest,
      note: note.trim() || '想牵着你的手一起去看看～',
      author,
      createdAt: dateStr,
      done: false,
    };
    setFailure('');
    if (!(await save(newWish))) return;
    setWishes((prev) => [newWish, ...prev]);
    setJustAddedId(newWish.id);
    setDestination('');
    setNote('');
    window.setTimeout(() => setJustAddedId(null), 1200);
  };

  const toggleDone = async (id: string) => {
    const wish = wishes.find((w) => w.id === id);
    if (!wish) return;
    const next = { ...wish, done: !wish.done };
    setFailure('');
    if (!(await save(next))) return;
    setWishes((prev) => prev.map((w) => (w.id === id ? next : w)));
  };

  const removeWish = async (id: string) => {
    setFailure('');
    try {
      await deleteDocuments(COLLECTION, [id]);
      setWishes((prev) => prev.filter((w) => w.id !== id));
    } catch (cause) {
      saveFailed(cause);
    }
  };

  const leave = async () => {
    await signOut().catch(() => undefined);
    setWho({ signed_in: false, member: false });
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="wish-wall-backdrop"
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
            zIndex: 78,
            display: 'flex',
            alignItems: 'flex-end',
            justifyContent: 'center',
          }}
        >
          <motion.div
            key="wish-wall-sheet"
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', stiffness: 320, damping: 30 }}
            onClick={(e) => e.stopPropagation()}
            style={{
              width: '100%',
              maxWidth: '460px',
              maxHeight: '88vh',
              background: '#FFFFFF',
              border: '2.5px solid #111111',
              borderBottom: 'none',
              borderTopLeftRadius: '28px',
              borderTopRightRadius: '28px',
              overflow: 'hidden',
              display: 'flex',
              flexDirection: 'column',
              boxShadow: '0 -8px 28px rgba(17,17,17,0.18)',
            }}
          >
            {/* Header */}
            <div
              style={{
                background: '#F6C324',
                borderBottom: '2.2px solid #111111',
                padding: '15px 18px 13px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <div>
                <div
                  style={{
                    fontSize: '10px',
                    fontWeight: 800,
                    letterSpacing: '0.1em',
                    color: '#DF2C1C',
                  }}
                >
                  NEXT STOP · WISH JAR
                </div>
                <div
                  style={{
                    fontSize: '16px',
                    fontWeight: 900,
                    color: '#111111',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    marginTop: '1px',
                  }}
                >
                  <Sparkles size={15} strokeWidth={2.5} color="#111111" />
                  {t.wishTitle}
                </div>
                <div style={{ fontSize: '10.5px', fontWeight: 700, color: '#3D4043', marginTop: '2px' }}>
                  {lang === 'en'
                    ? `${totalKm.toLocaleString('en-US')} km · ${totalCities} Cities · ${totalPhotos} Memories`
                    : `已同行 ${totalKm.toLocaleString('en-US')} km · ${totalCities} 城 · ${totalPhotos} 张回忆`}
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="关闭愿望收集箱"
                style={{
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
                }}
              >
                <X size={15} strokeWidth={2.6} color="#111111" />
              </button>
            </div>

            {/* Body */}
            <div
              className="no-scrollbar"
              style={{
                padding: '14px 16px 20px',
                overflowY: 'auto',
                display: 'flex',
                flexDirection: 'column',
                gap: '14px',
              }}
            >
              {/* Members write; everyone else reads, with the way in */}
              {failure && (
                <div
                  role="alert"
                  style={{
                    border: '2px solid #DF2C1C',
                    borderRadius: '14px',
                    padding: '8px 12px',
                    fontSize: '11.5px',
                    fontWeight: 700,
                    color: '#DF2C1C',
                    background: '#FFF5F4',
                  }}
                >
                  {failure}
                </div>
              )}
              {member ? (
                <>
                {/* Wish Input Form */}
                <form
                  onSubmit={handleAdd}
                  style={{
                    background: '#F8F9FA',
                    border: '2px solid #111111',
                    borderRadius: '18px',
                    padding: '12px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '8px',
                  }}
                >
                  <input
                    type="text"
                    value={destination}
                    onChange={(e) => setDestination(e.target.value)}
                    placeholder={t.wishDestPlaceholder}
                    maxLength={32}
                    style={{
                      width: '100%',
                      padding: '9px 12px',
                      borderRadius: '12px',
                      border: '1.8px solid #111111',
                      background: '#FFFFFF',
                      fontSize: '12.5px',
                      fontWeight: 700,
                      color: '#111111',
                      outline: 'none',
                    }}
                  />
                  <input
                    type="text"
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder={t.wishNotePlaceholder}
                    maxLength={60}
                    style={{
                      width: '100%',
                      padding: '8px 12px',
                      borderRadius: '12px',
                      border: '1.6px solid #111111',
                      background: '#FFFFFF',
                      fontSize: '11.5px',
                      fontWeight: 600,
                      color: '#3D4043',
                      outline: 'none',
                    }}
                  />

                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '8px',
                      marginTop: '2px',
                    }}
                  >
                    {/* Who made the wish */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                      {(['一起', '我', '老婆'] as const).map((tag) => {
                        const active = author === tag;
                        const label =
                          tag === '一起' ? t.authorBoth : tag === '我' ? t.authorMe : t.authorWife;
                        return (
                          <button
                            key={tag}
                            type="button"
                            onClick={() => setAuthor(tag)}
                            style={{
                              padding: '4px 10px',
                              borderRadius: '999px',
                              border: '1.6px solid #111111',
                              background: active
                                ? tag === '老婆'
                                  ? '#DF2C1C'
                                  : tag === '我'
                                    ? '#0D5ED8'
                                    : '#111111'
                                : '#FFFFFF',
                              color: active ? '#FFFFFF' : '#111111',
                              fontSize: '11px',
                              fontWeight: 800,
                              cursor: 'pointer',
                            }}
                          >
                            {label}
                          </button>
                        );
                      })}
                    </div>

                    <button
                      type="submit"
                      disabled={!destination.trim()}
                      className="btn-glossy-black"
                      style={{
                        padding: '7px 14px',
                        fontSize: '12px',
                        opacity: destination.trim() ? 1 : 0.45,
                        cursor: destination.trim() ? 'pointer' : 'not-allowed',
                      }}
                    >
                      <Plus size={13} strokeWidth={2.8} />
                      {t.wishAddBtn}
                    </button>
                  </div>
                </form>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      fontSize: '10.5px',
                      fontWeight: 700,
                      color: '#6B7280',
                      marginTop: '-6px',
                    }}
                  >
                    <span>{t.signedInAs(who?.name ?? '')}</span>
                    <button
                      type="button"
                      onClick={() => void leave()}
                      style={{
                        background: 'transparent',
                        border: 'none',
                        padding: 0,
                        fontSize: '10.5px',
                        fontWeight: 800,
                        color: '#3D4043',
                        textDecoration: 'underline',
                        cursor: 'pointer',
                      }}
                    >
                      {t.signOut}
                    </button>
                  </div>
                </>
              ) : who?.signed_in ? (
                <div
                  style={{
                    background: '#F8F9FA',
                    border: '2px solid #111111',
                    borderRadius: '18px',
                    padding: '12px',
                    fontSize: '12px',
                    fontWeight: 700,
                    color: '#3D4043',
                  }}
                >
                  {t.membersOnly}
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => void signIn()}
                  className="btn-glossy-black"
                  style={{ padding: '10px 14px', fontSize: '12.5px', justifyContent: 'center' }}
                >
                  <LogIn size={14} strokeWidth={2.6} />
                  {t.signInToWish}
                </button>
              )}

              {/* Collected Wishes List */}
              {wishes.length === 0 ? (
                <div
                  style={{
                    textAlign: 'center',
                    padding: '24px 14px',
                    border: '2px dashed #D1D5DB',
                    borderRadius: '18px',
                    color: '#6B7280',
                  }}
                >
                  <svg
                    width="48"
                    height="36"
                    viewBox="0 0 54 40"
                    fill="none"
                    style={{ margin: '0 auto 8px', display: 'block' }}
                  >
                    <path
                      d="M4 22 L48 6 L34 34 L22 24 L4 22 Z"
                      fill="#EEF4FF"
                      stroke="#111111"
                      strokeWidth="2.2"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M48 6 L22 24 L24 34 L29 29"
                      stroke="#111111"
                      strokeWidth="2"
                      strokeLinejoin="round"
                    />
                  </svg>
                  <div style={{ fontSize: '12.5px', fontWeight: 800, color: '#3D4043' }}>
                    愿望箱还是空的
                  </div>
                  <div style={{ fontSize: '11px', fontWeight: 600, marginTop: '3px' }}>
                    把你们下一个想去的地方写进上面的手绘纸飞机里吧
                  </div>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '9px' }}>
                  <AnimatePresence initial={false}>
                    {wishes.map((wish) => {
                      const accent =
                        wish.author === '老婆'
                          ? '#DF2C1C'
                          : wish.author === '我'
                            ? '#0D5ED8'
                            : '#111111';
                      const isNew = wish.id === justAddedId;
                      return (
                        <motion.div
                          key={wish.id}
                          layout
                          initial={{ opacity: 0, y: -14, scale: 0.94 }}
                          animate={{
                            opacity: wish.done ? 0.65 : 1,
                            y: 0,
                            scale: isNew ? [0.96, 1.03, 1] : 1,
                          }}
                          exit={{ opacity: 0, x: 40, scale: 0.9 }}
                          style={{
                            background: wish.done ? '#F3F4F6' : '#FFFDF7',
                            border: '2px solid #111111',
                            borderRadius: '16px',
                            padding: '10px 12px',
                            boxShadow: wish.done ? 'none' : '3px 3px 0 #111111',
                            display: 'flex',
                            alignItems: 'flex-start',
                            gap: '10px',
                          }}
                        >
                          <button
                            type="button"
                            disabled={!member}
                            onClick={() => void toggleDone(wish.id)}
                            aria-label="标记达成"
                            style={{
                              width: '22px',
                              height: '22px',
                              borderRadius: '50%',
                              border: '2px solid #111111',
                              background: wish.done ? '#111111' : '#FFFFFF',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              cursor: member ? 'pointer' : 'default',
                              flexShrink: 0,
                              marginTop: '1px',
                            }}
                          >
                            {wish.done && <Check size={12} strokeWidth={3} color="#F6C324" />}
                          </button>

                          <div style={{ flex: 1, minWidth: 0 }}>
                            <div
                              style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '6px',
                                flexWrap: 'wrap',
                              }}
                            >
                              <span
                                style={{
                                  fontSize: '13.5px',
                                  fontWeight: 900,
                                  color: '#111111',
                                  textDecoration: wish.done ? 'line-through' : 'none',
                                }}
                              >
                                {wish.destination}
                              </span>
                              <span
                                style={{
                                  fontSize: '9.5px',
                                  fontWeight: 800,
                                  padding: '1px 7px',
                                  borderRadius: '999px',
                                  background: accent,
                                  color: '#FFFFFF',
                                }}
                              >
                                {wish.author}许愿
                              </span>
                            </div>
                            <div
                              style={{
                                fontSize: '11px',
                                fontWeight: 600,
                                color: '#4B5563',
                                marginTop: '3px',
                                lineHeight: 1.4,
                              }}
                            >
                              {wish.note}
                            </div>
                            <div
                              className="mono-num"
                              style={{
                                fontSize: '9.5px',
                                color: '#9CA3AF',
                                marginTop: '4px',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '4px',
                              }}
                            >
                              <Heart size={9} fill="#DF2C1C" color="#DF2C1C" />
                              {wish.createdAt}
                            </div>
                          </div>

                          {member && (
                          <button
                            type="button"
                            onClick={() => void removeWish(wish.id)}
                            aria-label="删除愿望"
                            style={{
                              background: 'transparent',
                              border: 'none',
                              padding: '4px',
                              cursor: 'pointer',
                              color: '#9CA3AF',
                            }}
                          >
                            <Trash2 size={14} strokeWidth={2.2} />
                          </button>
                          )}
                        </motion.div>
                      );
                    })}
                  </AnimatePresence>
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
