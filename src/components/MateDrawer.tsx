import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUp, Camera, Check, ChevronDown, Clock, ImagePlus, MapPin } from 'lucide-react';
import { Lang, MATE_TEXT } from '../i18n';
import type { MergedChapter, PhotoRecord } from '../data/chapters';
import { addSharedPhotos } from '../sharedPhotos';
import {
  cancelMateRun,
  fileURL,
  MATE_NOT_AGREED,
  MATE_OFFLINE,
  MATE_OFFLINE_EXPIRED,
  MateLogEntry,
  MEMBERS_ONLY,
  NO_MATE,
  openMateSession,
  readMateLog,
  sendMateMessage,
  signedIn,
  signIn,
  SymoraError,
  UNAUTHORIZED,
} from '../symora';

/**
 * The Album Mate drawer: a member's conversation with the Mate the owner bound
 * to the atlas, read from its session log on this site's own origin. The Mate
 * runs on the owner's computer, so a message may queue until it comes online.
 */

type Text = (typeof MATE_TEXT)['zh'];
type Blocked = 'membersOnly' | 'noMate' | 'agree' | 'loadFailed';
type Phase = { kind: 'closed' } | { kind: 'loading' } | { kind: 'signIn' } | { kind: 'blocked'; reason: Blocked } | { kind: 'ready' };

type Step = { id: string; label: string; done: boolean };
type Wait = { kind: string; resumeAt?: number };
type Run = {
  id: string;
  status: 'queued' | 'running' | 'succeeded' | 'failed' | 'canceled';
  failureCode: number;
  steps: Step[];
  wait: Wait | null;
  startedAt: number;
};
type Item =
  | { kind: 'user'; key: string; runId: string; text: string; photoIds: string[]; at: number }
  | { kind: 'assistant'; key: string; runId: string; text: string };

// A message that carries photos ends with this line, so the Mate knows which
// uploads it is about and the drawer can show them again.
const PHOTOS_LINE = /\n*\[photos: ([^\]]*)\]\s*$/;
const ACTIVE_POLL_MS = 2500;
const IDLE_POLL_MS = 15000;
const LOG_PAGE = 1000;

const ink = '#111111';
const sheetFont = "'Fredoka', 'Noto Sans SC', sans-serif";
const mono = "'Space Mono', monospace";

function parse(payload: string): unknown {
  try {
    return JSON.parse(payload);
  } catch {
    return null;
  }
}

function record(value: unknown): Record<string, unknown> {
  return value && typeof value === 'object' && !Array.isArray(value) ? (value as Record<string, unknown>) : {};
}

function str(value: unknown): string {
  return typeof value === 'string' ? value : '';
}

function assistantText(payload: unknown): string {
  const parts = Array.isArray(payload) ? payload : (record(payload).content as unknown);
  if (typeof parts === 'string') return parts;
  if (!Array.isArray(parts)) return str(record(payload).text);
  return parts
    .map((part) => (record(part).type === 'text' ? str(record(part).text) : ''))
    .filter(Boolean)
    .join('\n');
}

// What a step reads as: the agent's own description of a tool call when it gives one.
function stepLabel(data: Record<string, unknown>): string {
  const input = record(data.input);
  const label = str(input.description) || str(input.title) || str(input.command) || str(input.path) || str(data.tool_name);
  return label.length > 48 ? `${label.slice(0, 47)}…` : label;
}

function splitPhotos(content: string): { text: string; photoIds: string[] } {
  const match = content.match(PHOTOS_LINE);
  if (!match) return { text: content, photoIds: [] };
  const photoIds = match[1].split(',').map((id) => id.trim()).filter(Boolean);
  return { text: content.slice(0, match.index).trim(), photoIds };
}

function project(entries: MateLogEntry[]): { items: Item[]; runs: Map<string, Run>; order: string[] } {
  const items: Item[] = [];
  const runs = new Map<string, Run>();
  const order: string[] = [];
  const runOf = (id: string, at: number): Run => {
    let run = runs.get(id);
    if (!run) {
      run = { id, status: 'queued', failureCode: 0, steps: [], wait: null, startedAt: at };
      runs.set(id, run);
      order.push(id);
    }
    return run;
  };
  for (const entry of entries) {
    const data = parse(entry.payload);
    const fields = record(data);
    if (entry.type === 'message.user') {
      const { text, photoIds } = splitPhotos(str(fields.text) || str(fields.content));
      if (entry.run_id) runOf(entry.run_id, entry.created_at);
      items.push({ kind: 'user', key: entry.id, runId: entry.run_id, text, photoIds, at: entry.created_at });
      continue;
    }
    if (entry.type === 'message.assistant.completed') {
      const text = assistantText(data);
      if (text) items.push({ kind: 'assistant', key: entry.id, runId: entry.run_id, text });
      continue;
    }
    // A child run (a subagent, the memory extractor) is not a turn of the conversation.
    if (!entry.run_id || (entry.root_run_id && entry.root_run_id !== entry.run_id)) continue;
    const run = entry.type.startsWith('run.') ? runOf(entry.run_id, entry.created_at) : runs.get(entry.run_id);
    if (!run) continue;
    switch (entry.type) {
      case 'run.queued':
        run.status = 'queued';
        break;
      case 'run.started':
        run.status = 'running';
        break;
      case 'run.completed':
        run.status = 'succeeded';
        run.wait = null;
        break;
      case 'run.failed':
        run.status = 'failed';
        run.failureCode = typeof fields.code === 'number' ? fields.code : 0;
        run.wait = null;
        break;
      case 'run.canceled':
        run.status = 'canceled';
        run.wait = null;
        break;
      case 'bridge.run.waiting': {
        const kind = str(fields.waiting);
        run.wait = kind ? { kind, resumeAt: typeof fields.resume_at === 'number' ? fields.resume_at : undefined } : null;
        break;
      }
      case 'tool_call.started': {
        const id = entry.tool_call_id || entry.id;
        if (!run.steps.some((step) => step.id === id)) run.steps.push({ id, label: stepLabel(fields), done: false });
        break;
      }
      case 'tool_call.completed':
      case 'tool_call.failed': {
        const step = run.steps.find((s) => s.id === entry.tool_call_id);
        if (step) step.done = true;
        break;
      }
      default:
        break;
    }
  }
  return { items, runs, order };
}

const isActive = (run: Run | undefined) => Boolean(run && (run.status === 'queued' || run.status === 'running'));

function clock(ms: number): string {
  const d = new Date(ms);
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

function sharedID(photo: PhotoRecord): string {
  return photo.id.startsWith('shared-') ? photo.id.slice('shared-'.length) : '';
}

export function MateDrawer(props: {
  open: boolean;
  lang: Lang;
  chapters: MergedChapter[];
  onClose: () => void;
  onAddPhotos: (photos: PhotoRecord[]) => void;
  onPhotosChanged: () => Promise<void>;
  onShowChapter: (index: number) => void;
}) {
  const { open, lang, chapters, onClose, onAddPhotos, onPhotosChanged, onShowChapter } = props;
  const t = MATE_TEXT[lang];
  const [phase, setPhase] = useState<Phase>({ kind: 'closed' });
  const [entries, setEntries] = useState<MateLogEntry[]>([]);
  const [draft, setDraft] = useState('');
  const [attached, setAttached] = useState<string[]>([]);
  const [uploading, setUploading] = useState(0);
  const [sending, setSending] = useState(false);
  const [notice, setNotice] = useState('');
  const [now, setNow] = useState(() => Date.now());
  const cursor = useRef(0);
  const fileInput = useRef<HTMLInputElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const settled = useRef<Set<string> | null>(null);

  const { items, runs, order } = useMemo(() => project(entries), [entries]);
  const latest = runs.get(order[order.length - 1] ?? '');
  const active = isActive(latest) ? latest : undefined;

  const blockedBy = useCallback((cause: unknown): Phase => {
    if (!(cause instanceof SymoraError)) return { kind: 'blocked', reason: 'loadFailed' };
    if (cause.code === UNAUTHORIZED || !signedIn()) return { kind: 'signIn' };
    if (cause.code === MEMBERS_ONLY) return { kind: 'blocked', reason: 'membersOnly' };
    if (cause.code === NO_MATE) return { kind: 'blocked', reason: 'noMate' };
    if (cause.code === MATE_NOT_AGREED) return { kind: 'blocked', reason: 'agree' };
    return { kind: 'blocked', reason: 'loadFailed' };
  }, []);

  const pull = useCallback(async () => {
    for (;;) {
      const page = await readMateLog(cursor.current);
      if (page.length === 0) return;
      cursor.current = page[page.length - 1].seq;
      setEntries((prev) => [...prev, ...page]);
      if (page.length < LOG_PAGE) return;
    }
  }, []);

  // Opening the drawer the first time opens the member's conversation.
  useEffect(() => {
    if (!open || phase.kind === 'ready' || phase.kind === 'loading') return;
    if (!signedIn()) {
      setPhase({ kind: 'signIn' });
      return;
    }
    setPhase({ kind: 'loading' });
    openMateSession()
      .then(pull)
      .then(() => setPhase({ kind: 'ready' }))
      .catch((cause) => setPhase(blockedBy(cause)));
    // Only a closed or refused drawer opens again.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  // The log is read while the drawer is open, and while a run is still going
  // so its chapter lands in the album even with the drawer closed.
  useEffect(() => {
    if (phase.kind !== 'ready') return;
    if (!open && !active) return;
    const timer = window.setTimeout(() => {
      pull().catch((cause) => {
        const next = blockedBy(cause);
        if (next.kind === 'signIn' || (next.kind === 'blocked' && next.reason !== 'loadFailed')) setPhase(next);
      });
      setNow(Date.now());
    }, active ? ACTIVE_POLL_MS : IDLE_POLL_MS);
    return () => window.clearTimeout(timer);
  }, [phase.kind, open, active, entries, now, pull, blockedBy]);

  // A run that finishes after the drawer loaded may have made a chapter: read the album again.
  useEffect(() => {
    if (phase.kind !== 'ready') return;
    const done = order.filter((id) => runs.get(id)?.status === 'succeeded');
    if (settled.current === null) {
      settled.current = new Set(done);
      return;
    }
    const fresh = done.filter((id) => !settled.current!.has(id));
    if (fresh.length === 0) return;
    fresh.forEach((id) => settled.current!.add(id));
    void onPhotosChanged();
  }, [phase.kind, order, runs, onPhotosChanged]);

  useEffect(() => {
    const el = scroller.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [items.length, latest?.steps.length, latest?.status, latest?.wait, chapters, open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const choosePhotos = async (list: FileList | null) => {
    const files = Array.from(list ?? []);
    if (files.length === 0) return;
    setUploading(files.length);
    setNotice('');
    try {
      const added = await addSharedPhotos(files);
      onAddPhotos(added);
      setAttached((prev) => [...prev, ...added.map(sharedID).filter(Boolean)]);
    } catch (cause) {
      const next = blockedBy(cause);
      if (next.kind === 'signIn') setPhase(next);
      else setNotice(t.sendFailed);
    } finally {
      setUploading(0);
    }
  };

  const send = async (event: React.FormEvent) => {
    event.preventDefault();
    const text = draft.trim();
    if ((!text && attached.length === 0) || sending || uploading) return;
    const content = attached.length ? `${text || t.makeChapter}\n\n[photos: ${attached.join(', ')}]` : text;
    setSending(true);
    setNotice('');
    try {
      await sendMateMessage(content);
      setDraft('');
      setAttached([]);
      await pull();
    } catch (cause) {
      const next = blockedBy(cause);
      if (next.kind === 'signIn' || (next.kind === 'blocked' && next.reason !== 'loadFailed')) setPhase(next);
      else setNotice(t.sendFailed);
    } finally {
      setSending(false);
    }
  };

  const chapterFor = (photoIds: string[]): number =>
    photoIds.length === 0
      ? -1
      : chapters.findIndex(
          (chapter) => Boolean(chapter.primaryPhoto.chapterTitle) && chapter.photos.some((photo) => photoIds.includes(sharedID(photo))),
        );

  const waiting = active?.wait;
  const ownerOffline = waiting?.kind === 'offline' || waiting?.kind === 'machine';

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="mate-drawer"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          style={{ position: 'fixed', inset: 0, zIndex: 80, background: 'rgba(17,17,17,0.38)', display: 'flex', alignItems: 'flex-end', justifyContent: 'center' }}
        >
          <motion.section
            aria-label={t.name}
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 30, stiffness: 300 }}
            onClick={(event) => event.stopPropagation()}
            style={{
              width: '100%',
              maxWidth: '480px',
              height: phase.kind === 'signIn' || phase.kind === 'blocked' ? 'auto' : 'min(724px, 88dvh)',
              boxSizing: 'border-box',
              background: '#FFFBEB',
              border: `2px solid ${ink}`,
              borderBottom: 'none',
              borderRadius: '24px 24px 0 0',
              display: 'flex',
              flexDirection: 'column',
              fontFamily: sheetFont,
              color: ink,
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'center', paddingTop: '8px' }}>
              <div style={{ width: '40px', height: '5px', borderRadius: '999px', background: ink, opacity: 0.25 }} />
            </div>

            {phase.kind === 'signIn' ? (
              <SignInPanel t={t} onSignIn={() => void signIn()} onBrowse={onClose} />
            ) : (
              <>
                <header style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '10px 16px 12px', borderBottom: '2px dashed rgba(17,17,17,0.18)' }}>
                  <Avatar size={40} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: '17px', fontWeight: 700 }}>{t.name}</div>
                    {phase.kind !== 'blocked' && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '12px', fontWeight: 500, color: '#4B5563' }}>
                      {ownerOffline ? (
                        <span style={{ width: '7px', height: '7px', boxSizing: 'border-box', borderRadius: '999px', border: '1.5px solid #6B7280' }} />
                      ) : active ? (
                        <span style={{ width: '7px', height: '7px', borderRadius: '999px', background: '#22A35A' }} />
                      ) : null}
                      {ownerOffline ? t.ownerOffline : t.onOwnerMachine}
                    </div>
                    )}
                  </div>
                  <button type="button" onClick={onClose} aria-label={t.close} style={iconButton}>
                    <ChevronDown size={20} strokeWidth={2.2} color={ink} />
                  </button>
                </header>

                {phase.kind === 'blocked' ? (
                  <BlockedPanel t={t} reason={phase.reason} />
                ) : (
                  <>
                    <div ref={scroller} style={{ flex: 1, minHeight: 0, overflowY: 'auto' }}>
                     <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
                      <div style={mateBubble}>{t.greeting}</div>
                      {order.map((runId) => {
                        const run = runs.get(runId)!;
                        const own = items.filter((item) => item.runId === runId);
                        const user = own.filter((item): item is Extract<Item, { kind: 'user' }> => item.kind === 'user');
                        const photoIds = user.flatMap((item) => item.photoIds);
                        const chapterIndex = run.status === 'succeeded' ? chapterFor(photoIds) : -1;
                        return (
                          <React.Fragment key={runId}>
                            {own.map((item) =>
                              item.kind === 'user' ? (
                                <UserBubble key={item.key} item={item} queued={run.wait?.kind === 'offline' && isActive(run)} t={t} />
                              ) : (
                                <div key={item.key} style={mateBubble}>
                                  {item.text}
                                </div>
                              ),
                            )}
                            {isActive(run) && run.wait && <WaitCard t={t} wait={run.wait} now={now} onStop={() => void cancelMateRun(run.id).then(pull)} />}
                            {isActive(run) && !run.wait && <StepsCard t={t} run={run} onStop={() => void cancelMateRun(run.id).then(pull)} />}
                            {run.status === 'failed' && <div style={noteBubble}>{failureText(t, run.failureCode)}</div>}
                            {run.status === 'canceled' && <div style={noteBubble}>{t.canceled}</div>}
                            {chapterIndex >= 0 && (
                              <ChapterCard
                                t={t}
                                lang={lang}
                                chapter={chapters[chapterIndex]}
                                index={chapterIndex}
                                onView={() => {
                                  onShowChapter(chapterIndex);
                                  onClose();
                                }}
                                onRetitle={(title) => setDraft(t.retitlePrompt(title))}
                              />
                            )}
                          </React.Fragment>
                        );
                      })}
                      {phase.kind === 'loading' && <div style={{ ...noteBubble, borderStyle: 'dashed' }}>…</div>}
                     </div>
                    </div>

                    {(attached.length > 0 || uploading > 0 || notice) && (
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '8px 12px 0', background: '#ffffff', borderTop: `2px solid ${ink}`, flexWrap: 'wrap' }}>
                        {attached.map((id) => (
                          <img key={id} src={fileURL(id, 'thumb')} alt="" style={{ width: '44px', height: '44px', objectFit: 'cover', border: `2px solid ${ink}`, borderRadius: '8px', boxSizing: 'border-box' }} />
                        ))}
                        {uploading > 0 && <span style={{ fontSize: '12px', fontWeight: 600 }}>{t.uploading(uploading)}</span>}
                        {notice && <span role="alert" style={{ fontSize: '12px', fontWeight: 600, color: '#DF2C1C' }}>{notice}</span>}
                      </div>
                    )}

                    <form
                      onSubmit={send}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        padding: '10px 12px calc(14px + env(safe-area-inset-bottom))',
                        borderTop: attached.length > 0 || uploading > 0 || notice ? 'none' : `2px solid ${ink}`,
                        background: '#ffffff',
                      }}
                    >
                      <input ref={fileInput} type="file" accept="image/jpeg,image/png" multiple hidden onChange={(event) => void choosePhotos(event.target.files).then(() => (event.target.value = ''))} />
                      <button
                        type="button"
                        aria-label={t.addPhotos}
                        disabled={uploading > 0 || phase.kind !== 'ready'}
                        onClick={() => fileInput.current?.click()}
                        style={{ ...roundButton, background: '#F6C324' }}
                      >
                        <ImagePlus size={20} strokeWidth={2.2} color={ink} />
                      </button>
                      <label style={{ flex: 1, minWidth: 0 }}>
                        <span style={visuallyHidden}>{t.messageLabel}</span>
                        <input
                          type="text"
                          value={draft}
                          onChange={(event) => setDraft(event.target.value)}
                          placeholder={waiting?.kind === 'offline' ? t.placeholderQueued : t.placeholder}
                          disabled={phase.kind !== 'ready'}
                          style={{ width: '100%', boxSizing: 'border-box', height: '44px', padding: '0 14px', border: `2px solid ${ink}`, borderRadius: '999px', fontFamily: 'inherit', fontSize: '16px', background: '#FFFBEB', color: ink }}
                        />
                      </label>
                      <button
                        type="submit"
                        aria-label={t.send}
                        disabled={sending || uploading > 0 || phase.kind !== 'ready' || (!draft.trim() && attached.length === 0)}
                        style={{ ...roundButton, background: '#DF2C1C', boxShadow: `2px 2px 0 ${ink}` }}
                      >
                        <ArrowUp size={18} strokeWidth={2.4} color="#ffffff" />
                      </button>
                    </form>
                  </>
                )}
              </>
            )}
          </motion.section>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/** The entry on the album: a red round button beside the passport and the wish jar. */
export function MateButton(props: { lang: Lang; size: number; onOpen: () => void }) {
  const t = MATE_TEXT[props.lang];
  return (
    <button
      type="button"
      onClick={props.onOpen}
      aria-label={t.open}
      title={t.openLabel}
      className="icon-circle-btn"
      style={{ width: `${props.size}px`, height: `${props.size}px`, background: '#DF2C1C', color: '#FFFFFF' }}
    >
      <MessageDots size={Math.round(props.size * 0.45)} />
    </button>
  );
}

function MessageDots(props: { size: number }) {
  return (
    <svg width={props.size} height={props.size} viewBox="0 0 24 24" fill="none" stroke="#ffffff" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3h11A2.5 2.5 0 0 1 20 5.5v8a2.5 2.5 0 0 1-2.5 2.5H10l-4.5 4v-4H6.5A2.5 2.5 0 0 1 4 13.5z" />
      <path d="M9 9.5h.01M12 9.5h.01M15 9.5h.01" />
    </svg>
  );
}

function Avatar(props: { size: number; shadow?: boolean }) {
  return (
    <div
      style={{
        width: `${props.size}px`,
        height: `${props.size}px`,
        boxSizing: 'border-box',
        borderRadius: '999px',
        background: '#F6C324',
        border: `2px solid ${ink}`,
        boxShadow: props.shadow ? `3px 3px 0 ${ink}` : undefined,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
      }}
    >
      <Camera size={Math.round(props.size * 0.52)} strokeWidth={2} color={ink} />
    </div>
  );
}

function UserBubble(props: { item: Extract<Item, { kind: 'user' }>; queued: boolean; t: Text }) {
  const { item, queued, t } = props;
  return (
    <div style={{ alignSelf: 'flex-end', maxWidth: '280px', display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '6px' }}>
      {item.photoIds.length > 0 && (
        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', justifyContent: 'flex-end' }}>
          {item.photoIds.slice(0, 6).map((id) => (
            <img key={id} src={fileURL(id, 'thumb')} alt="" style={{ width: '64px', height: '64px', objectFit: 'cover', boxSizing: 'border-box', border: `2px solid ${ink}`, borderRadius: '10px' }} />
          ))}
        </div>
      )}
      {item.text && (
        <div style={{ padding: '10px 14px', background: '#0D5ED8', color: '#ffffff', border: `2px solid ${ink}`, borderRadius: '18px 4px 18px 18px', fontSize: '14px', lineHeight: 1.55, fontWeight: 500, whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>
          {item.text}
        </div>
      )}
      {queued && <div style={{ fontFamily: mono, fontSize: '11px', color: '#4B5563' }}>{t.queuedAt(clock(item.at))}</div>}
    </div>
  );
}

function StepsCard(props: { t: Text; run: Run; onStop: () => void }) {
  const { t, run, onStop } = props;
  const steps = run.steps.slice(-6);
  return (
    <div role="status" style={{ alignSelf: 'flex-start', width: '100%', maxWidth: '300px', boxSizing: 'border-box', padding: '12px 14px', background: '#ffffff', border: `2px solid ${ink}`, borderRadius: '4px 18px 18px 18px', boxShadow: `3px 3px 0 ${ink}`, display: 'flex', flexDirection: 'column', gap: '8px' }}>
      <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: '8px' }}>
        <span style={{ fontSize: '14px', fontWeight: 700 }}>{t.working}</span>
        <span style={{ fontFamily: mono, fontSize: '11px', color: '#4B5563' }}>{clock(run.startedAt)}</span>
      </div>
      {steps.map((step, i) => {
        const current = !step.done && i === steps.length - 1;
        return (
          <div key={step.id} style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', fontWeight: current ? 700 : 500, minWidth: 0 }}>
            {step.done ? (
              <span style={{ ...dot, background: '#22A35A', color: '#ffffff' }}>
                <Check size={11} strokeWidth={3} />
              </span>
            ) : (
              <span style={{ ...dot, background: current ? '#F6C324' : 'transparent', border: current ? `1.5px solid ${ink}` : '1.5px dashed #6B7280' }} />
            )}
            <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{step.label}</span>
          </div>
        );
      })}
      <button type="button" onClick={onStop} style={textButton}>
        {t.stop}
      </button>
    </div>
  );
}

function WaitCard(props: { t: Text; wait: Wait; now: number; onStop: () => void }) {
  const { t, wait, now, onStop } = props;
  const left = wait.resumeAt ? Math.max(0, wait.resumeAt - now) : 0;
  const title = wait.kind === 'offline' ? t.waitOfflineTitle : wait.kind === 'usage_limit' ? t.waitLimitTitle : t.waitMachineTitle;
  const body =
    wait.kind === 'offline' ? t.waitOfflineBody : wait.kind === 'usage_limit' ? t.waitLimitBody(wait.resumeAt ? clock(wait.resumeAt) : '') : t.waitMachineBody;
  return (
    <>
      <div role="status" style={{ alignSelf: 'stretch', boxSizing: 'border-box', padding: '14px', background: '#F6C324', border: `2px solid ${ink}`, borderRadius: '16px', boxShadow: `3px 3px 0 ${ink}`, display: 'flex', gap: '12px' }}>
        <div style={{ width: '36px', height: '36px', flexShrink: 0, boxSizing: 'border-box', borderRadius: '999px', background: '#ffffff', border: `2px solid ${ink}`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Clock size={20} strokeWidth={2.2} color={ink} />
        </div>
        <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: '6px' }}>
          <div style={{ fontSize: '15px', fontWeight: 700 }}>{title}</div>
          <div style={{ fontSize: '13px', lineHeight: 1.55, fontWeight: 500 }}>{body}</div>
          {wait.kind === 'offline' && wait.resumeAt && (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', paddingTop: '4px', borderTop: '2px dashed rgba(17,17,17,0.25)' }}>
              <span style={{ fontSize: '12px', fontWeight: 600 }}>{t.waitAtMost}</span>
              <span style={{ fontFamily: mono, fontSize: '13px', fontWeight: 700 }}>{t.waitLeft(Math.floor(left / 3600000), Math.floor((left % 3600000) / 60000))}</span>
            </div>
          )}
          <button type="button" onClick={onStop} style={{ ...textButton, alignSelf: 'flex-start' }}>
            {t.stop}
          </button>
        </div>
      </div>
      {wait.kind === 'offline' && <div style={{ ...noteBubble, borderStyle: 'dashed' }}>{t.waitOfflineNote}</div>}
    </>
  );
}

function ChapterCard(props: { t: Text; lang: Lang; chapter: MergedChapter; index: number; onView: () => void; onRetitle: (title: string) => void }) {
  const { t, lang, chapter, index, onView, onRetitle } = props;
  const en = lang === 'en' ? chapter.primaryPhoto.chapterEn : undefined;
  const place = [en?.city ?? chapter.city, en?.landmark ?? chapter.landmark].filter(Boolean).join(' · ');
  const title = en?.speechTitle ?? chapter.primaryPhoto.chapterTitle ?? chapter.speechTitle;
  const date = chapter.localDate.replace(/-/g, '.');
  return (
    <article aria-label={t.chapterReady} style={{ alignSelf: 'stretch', boxSizing: 'border-box', background: '#ffffff', border: `2px solid ${ink}`, borderRadius: '18px', boxShadow: `4px 4px 0 ${ink}`, overflow: 'hidden' }}>
      <div style={{ height: '150px', position: 'relative', background: '#1E2A55', borderBottom: `2px solid ${ink}` }}>
        <img src={chapter.frameA || chapter.primaryPhoto.photoUrl} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
        {place && (
          <div style={{ position: 'absolute', left: '50%', bottom: '14px', transform: 'translateX(-50%)', display: 'flex', alignItems: 'center', gap: '6px', padding: '5px 12px', background: '#ffffff', border: `2px solid ${ink}`, borderRadius: '999px', fontSize: '13px', fontWeight: 700, whiteSpace: 'nowrap', maxWidth: '86%', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            <MapPin size={14} strokeWidth={2} color={ink} fill="#DF2C1C" />
            {place}
          </div>
        )}
      </div>
      <div style={{ padding: '12px 14px 14px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
        <div style={{ fontFamily: mono, fontSize: '11px', color: '#4B5563' }}>
          {[date, t.stop_n(index + 1), t.photoCount(chapter.photos.length)].filter(Boolean).join(' · ')}
        </div>
        {title && <div style={{ fontSize: '15px', fontWeight: 700, lineHeight: 1.45 }}>{title}</div>}
        <div style={{ display: 'flex', gap: '8px', paddingTop: '4px' }}>
          <button type="button" onClick={onView} style={{ ...pillButton, background: '#DF2C1C', color: '#ffffff', boxShadow: `2px 2px 0 ${ink}` }}>
            {t.viewInAlbum}
          </button>
          <button type="button" onClick={() => onRetitle(title ?? '')} style={{ ...pillButton, background: '#ffffff', color: ink }}>
            {t.retitle}
          </button>
        </div>
      </div>
    </article>
  );
}

function SignInPanel(props: { t: Text; onSignIn: () => void; onBrowse: () => void }) {
  const { t, onSignIn, onBrowse } = props;
  return (
    <div style={{ padding: '8px 20px calc(24px + env(safe-area-inset-bottom))', display: 'flex', flexDirection: 'column', gap: '16px' }}>
      <div style={{ display: 'flex', justifyContent: 'center', paddingTop: '4px' }}>
        <Avatar size={64} shadow />
      </div>
      <div style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', gap: '6px' }}>
        <h2 style={{ margin: 0, fontSize: '21px', fontWeight: 700 }}>{t.signInTitle}</h2>
        <p style={{ margin: 0, fontSize: '14px', lineHeight: 1.6, fontWeight: 500, color: '#374151' }}>{t.signInBody}</p>
      </div>
      <ul style={{ margin: 0, padding: '12px 14px', listStyle: 'none', background: '#ffffff', border: `2px solid ${ink}`, borderRadius: '14px', display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '13px', lineHeight: 1.5, fontWeight: 500 }}>
        {t.signInPoints.map((point) => (
          <li key={point} style={{ display: 'flex', gap: '8px' }}>
            <span style={{ color: '#0D5ED8', fontWeight: 700 }}>·</span>
            {point}
          </li>
        ))}
      </ul>
      <button type="button" onClick={onSignIn} style={{ ...pillButton, flex: 'none', height: '48px', background: '#DF2C1C', color: '#ffffff', boxShadow: `3px 3px 0 ${ink}`, fontSize: '16px' }}>
        {t.signIn}
      </button>
      <button type="button" onClick={onBrowse} style={{ ...textButton, alignSelf: 'center', height: '44px', fontSize: '14px', color: '#374151', textDecoration: 'none' }}>
        {t.browse}
      </button>
    </div>
  );
}

function BlockedPanel(props: { t: Text; reason: Blocked }) {
  const { t, reason } = props;
  return (
    <div style={{ padding: '20px 20px calc(28px + env(safe-area-inset-bottom))', display: 'flex', flexDirection: 'column', gap: '14px' }}>
      <div role="status" style={{ ...noteBubble, alignSelf: 'stretch', maxWidth: 'none' }}>
        {t[reason]}
      </div>
      {reason === 'agree' && (
        <button type="button" onClick={() => void signIn()} style={{ ...pillButton, flex: 'none', height: '48px', background: '#DF2C1C', color: '#ffffff', boxShadow: `3px 3px 0 ${ink}`, fontSize: '16px' }}>
          {t.agreeAction}
        </button>
      )}
    </div>
  );
}

function failureText(t: Text, code: number): string {
  if (code === MATE_OFFLINE_EXPIRED) return t.failedExpired;
  if (code === MATE_OFFLINE) return t.failedOffline;
  return t.failed;
}

const mateBubble: React.CSSProperties = {
  alignSelf: 'flex-start',
  maxWidth: '290px',
  padding: '10px 14px',
  background: '#ffffff',
  border: `2px solid ${ink}`,
  borderRadius: '4px 18px 18px 18px',
  fontSize: '14px',
  lineHeight: 1.55,
  fontWeight: 500,
  whiteSpace: 'pre-wrap',
  overflowWrap: 'anywhere',
};

const noteBubble: React.CSSProperties = {
  alignSelf: 'flex-start',
  maxWidth: '300px',
  padding: '10px 14px',
  background: '#ffffff',
  border: '2px solid #6B7280',
  borderRadius: '4px 18px 18px 18px',
  fontSize: '13px',
  lineHeight: 1.55,
  fontWeight: 500,
  color: '#374151',
};

const dot: React.CSSProperties = {
  width: '18px',
  height: '18px',
  flexShrink: 0,
  boxSizing: 'border-box',
  borderRadius: '999px',
  border: `1.5px solid ${ink}`,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
};

const iconButton: React.CSSProperties = {
  width: '44px',
  height: '44px',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  background: 'transparent',
  border: 'none',
  cursor: 'pointer',
};

const roundButton: React.CSSProperties = {
  width: '44px',
  height: '44px',
  flexShrink: 0,
  boxSizing: 'border-box',
  borderRadius: '999px',
  border: `2px solid ${ink}`,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  cursor: 'pointer',
};

const pillButton: React.CSSProperties = {
  flex: 1,
  height: '44px',
  boxSizing: 'border-box',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  border: `2px solid ${ink}`,
  borderRadius: '999px',
  fontFamily: 'inherit',
  fontSize: '14px',
  fontWeight: 700,
  cursor: 'pointer',
};

const textButton: React.CSSProperties = {
  background: 'transparent',
  border: 'none',
  padding: 0,
  fontFamily: 'inherit',
  fontSize: '12px',
  fontWeight: 600,
  color: '#4B5563',
  textDecoration: 'underline',
  cursor: 'pointer',
  alignSelf: 'flex-end',
};

const visuallyHidden: React.CSSProperties = {
  position: 'absolute',
  width: '1px',
  height: '1px',
  overflow: 'hidden',
  clip: 'rect(0 0 0 0)',
};
