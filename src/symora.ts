/**
 * The atlas's link to Symora, which hosts it.
 *
 * Everything goes to this site's own origin under /_symora/. Visitors read
 * without signing in; a member signs in through Symora (OAuth 2.1 authorization
 * code with PKCE) and gets an access token that works on this App only. The
 * token is kept in sessionStorage for its hour; signing in again passes
 * straight through once the member has agreed.
 */

const API = '/_symora';
const TOKEN_KEY = 'symora-app-token';
const PENDING_KEY = 'symora-app-sign-in';

type StoredToken = { token: string; expiresAt: number };
type PendingSignIn = { state: string; verifier: string; returnTo: string };

export type Viewer = { signed_in: boolean; name?: string; avatar_url?: string; member: boolean };

export type StoredDocument<T> = { key: string; data: T; revision: number; created_at: number; updated_at: number };

export type SharedFile = {
  id: string;
  name: string;
  width: number;
  height: number;
  created_at: number;
};

/** A failure Symora answered with its registered code. */
export class SymoraError extends Error {
  constructor(
    readonly status: number,
    readonly code: number,
    message: string,
  ) {
    super(message);
  }
}

// ARTIFACT_APP_TOKEN_INVALID: the token ended (an hour passed, or access was withdrawn).
const TOKEN_INVALID = 125000118;
// ARTIFACT_APP_MEMBERS_ONLY.
export const MEMBERS_ONLY = 125000119;

function storedToken(): string {
  try {
    const raw = sessionStorage.getItem(TOKEN_KEY);
    if (!raw) return '';
    const parsed = JSON.parse(raw) as StoredToken;
    if (parsed.expiresAt > Date.now()) return parsed.token;
  } catch {
    // An unreadable entry is the same as none.
  }
  sessionStorage.removeItem(TOKEN_KEY);
  return '';
}

export function signedIn(): boolean {
  return storedToken() !== '';
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token = storedToken();
  const headers = new Headers(init.headers);
  if (token) headers.set('Authorization', `Bearer ${token}`);
  const response = await fetch(`${API}${path}`, { ...init, headers });
  if (response.ok) return (await response.json()) as T;
  let code = 0;
  let message = response.statusText;
  try {
    const body = (await response.json()) as { code?: number; error?: string };
    code = body.code ?? 0;
    message = body.error ?? message;
  } catch {
    // Not Symora's envelope: keep the status.
  }
  if (code === TOKEN_INVALID) sessionStorage.removeItem(TOKEN_KEY);
  throw new SymoraError(response.status, code, message);
}

function randomURLSafe(bytes: number): string {
  const values = crypto.getRandomValues(new Uint8Array(bytes));
  return base64url(values);
}

function base64url(bytes: Uint8Array): string {
  let text = '';
  bytes.forEach((b) => (text += String.fromCharCode(b)));
  return btoa(text).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

const redirectURI = () => `${window.location.origin}/`;

/** Sends the member to Symora to sign in; they come back to this page. */
export async function signIn(): Promise<void> {
  const verifier = randomURLSafe(48);
  const state = randomURLSafe(16);
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier));
  const challenge = base64url(new Uint8Array(digest));
  const pending: PendingSignIn = {
    state,
    verifier,
    returnTo: window.location.pathname + window.location.search + window.location.hash,
  };
  sessionStorage.setItem(PENDING_KEY, JSON.stringify(pending));
  const query = new URLSearchParams({
    redirect_uri: redirectURI(),
    code_challenge: challenge,
    code_challenge_method: 'S256',
    state,
  });
  window.location.assign(`${API}/sign-in?${query}`);
}

/**
 * Finishes a sign-in when Symora sent the member back with a code. Runs once
 * at startup, before the atlas renders; a page without a code is left alone.
 */
export async function completeSignIn(): Promise<void> {
  const params = new URLSearchParams(window.location.search);
  const code = params.get('code');
  const state = params.get('state');
  const refused = params.get('error');
  if (!code && !refused) return;
  const raw = sessionStorage.getItem(PENDING_KEY);
  sessionStorage.removeItem(PENDING_KEY);
  const pending = raw ? (JSON.parse(raw) as PendingSignIn) : null;
  const returnTo = pending?.returnTo || '/';
  window.history.replaceState(null, '', returnTo);
  if (!code || !pending || pending.state !== state) return;
  const response = await fetch(`${API}/token`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'authorization_code',
      code,
      code_verifier: pending.verifier,
      redirect_uri: redirectURI(),
    }),
  });
  if (!response.ok) return;
  const body = (await response.json()) as { access_token: string; expires_in: number };
  const stored: StoredToken = { token: body.access_token, expiresAt: Date.now() + (body.expires_in - 30) * 1000 };
  sessionStorage.setItem(TOKEN_KEY, JSON.stringify(stored));
}

export async function signOut(): Promise<void> {
  try {
    await request('/sign-out', { method: 'POST' });
  } finally {
    sessionStorage.removeItem(TOKEN_KEY);
  }
}

export async function viewer(): Promise<Viewer> {
  const body = await request<{ viewer: Viewer }>('/session');
  return body.viewer;
}

export async function listDocuments<T>(collection: string): Promise<StoredDocument<T>[]> {
  const body = await request<{ documents: StoredDocument<T>[] }>(`/collections/${collection}/documents`);
  return body.documents;
}

export async function putDocuments<T>(collection: string, documents: { key: string; data: T }[]): Promise<StoredDocument<T>[]> {
  const body = await request<{ documents: StoredDocument<T>[] }>(`/collections/${collection}/documents`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ documents }),
  });
  return body.documents;
}

export async function deleteDocuments(collection: string, keys: string[]): Promise<void> {
  await request(`/collections/${collection}/documents`, {
    method: 'DELETE',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ keys }),
  });
}

export async function listFiles(): Promise<SharedFile[]> {
  const body = await request<{ files: SharedFile[] }>('/files');
  return body.files;
}

// Symora takes at most 20 images and 64 MiB in one request.
const BATCH_FILES = 20;
const BATCH_BYTES = 60 * 1024 * 1024;

/** Uploads images in as many requests as Symora's batch limits need. */
export async function uploadFiles(files: File[]): Promise<SharedFile[]> {
  const batches: File[][] = [];
  let current: File[] = [];
  let size = 0;
  for (const file of files) {
    if (current.length && (current.length === BATCH_FILES || size + file.size > BATCH_BYTES)) {
      batches.push(current);
      current = [];
      size = 0;
    }
    current.push(file);
    size += file.size;
  }
  if (current.length) batches.push(current);
  const uploaded: SharedFile[] = [];
  for (const batch of batches) {
    const form = new FormData();
    batch.forEach((file) => form.append('file', file, file.name));
    const body = await request<{ files: SharedFile[] }>('/files', { method: 'POST', body: form });
    uploaded.push(...body.files);
  }
  return uploaded;
}

export async function deleteFiles(ids: string[]): Promise<void> {
  await request('/files', {
    method: 'DELETE',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ids }),
  });
}

export const fileURL = (id: string, size: 'thumb' | 'large') => `${API}/files/${id}/${size}`;

// The App's Mate, on this site's origin: one conversation per member.

// ARTIFACT_UNAUTHORIZED: signed out, or the hour's token ended.
export const UNAUTHORIZED = 125000002;
// ARTIFACT_APP_NO_MATE: the owner has not bound a Mate to the atlas.
export const NO_MATE = 125000124;
// ARTIFACT_APP_MATE_NOT_AGREED: the member has not agreed to the Mate bound now.
export const MATE_NOT_AGREED = 125000125;
// MATEBRIDGE_MATE_OFFLINE: the owner's machine cannot take work now.
export const MATE_OFFLINE = 115000109;
// MATEBRIDGE_TASK_OFFLINE_EXPIRED: the owner's machine did not come online within a day.
export const MATE_OFFLINE_EXPIRED = 115000137;

/** One entry of the conversation's session log; `payload` is JSON text. */
export type MateLogEntry = {
  id: string;
  run_id: string;
  root_run_id: string;
  seq: number;
  tool_call_id: string;
  type: string;
  payload: string;
  created_at: number;
};

export async function openMateSession(): Promise<{ id: string }> {
  return request<{ id: string }>('/mate/session', { method: 'POST' });
}

/** The conversation's log after `after`, one page at a time. */
export async function readMateLog(after: number): Promise<MateLogEntry[]> {
  const query = new URLSearchParams({ after: String(after), stream: 'false' });
  const body = await request<{ entries: MateLogEntry[] | null }>(`/mate/session/log?${query}`);
  return body.entries ?? [];
}

export async function sendMateMessage(content: string): Promise<{ run: { id: string } }> {
  return request<{ run: { id: string } }>('/mate/session/messages', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ content }),
  });
}

export async function cancelMateRun(runID: string): Promise<void> {
  await request(`/mate/runs/${encodeURIComponent(runID)}/cancel`, { method: 'POST' });
}
