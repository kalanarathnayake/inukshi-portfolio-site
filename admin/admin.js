/* =====================================================================
   Inukshi admin — app
   Vanilla JS, no dependencies, no inline styles/scripts (strict CSP).
   Talks only to https://api.github.com. Everything about content.json's
   shape comes from schema.js.
   ===================================================================== */
(() => {
'use strict';

const C = window.ADMIN_CONFIG;
const S = window.ADMIN_SCHEMA;
const API = 'https://api.github.com';
const LS = { auth: 'inukshi.admin.auth.v2', draft: 'inukshi.admin.draft.v2', ui: 'inukshi.admin.ui' };
const PREVIEW_KEY = 'inukshi.preview';
const NS = 'http://www.w3.org/2000/svg';
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
const coarse = matchMedia('(pointer: coarse)').matches;

/* ------------------------------------------------------------------ icons */
const ICONS = {
  home: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  spark: '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M6 18l2.5-2.5M15.5 8.5 18 6"/>',
  film: '<rect x="3" y="3" width="18" height="18" rx="3"/><path d="m10 8 6 4-6 4z"/>',
  book: '<path d="M4 4h7a3 3 0 0 1 3 3v13a2 2 0 0 0-2-2H4z"/><path d="M20 4h-4a2 2 0 0 0-2 2"/><path d="M20 4v14h-6"/>',
  star: '<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>',
  image: '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.1-3.1a2 2 0 0 0-2.8 0L6 21"/>',
  tag: '<path d="M12.6 2.6A2 2 0 0 0 11.2 2H4a2 2 0 0 0-2 2v7.2a2 2 0 0 0 .6 1.4l8.7 8.7a2.4 2.4 0 0 0 3.4 0l6.6-6.6a2.4 2.4 0 0 0 0-3.4z"/><circle cx="7.5" cy="7.5" r="1"/>',
  phone: '<rect x="6" y="2" width="12" height="20" rx="3"/><path d="M11 18h2"/>',
  news: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 8h10M7 12h10M7 16h6"/>',
  heart: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
  lock: '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
  eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  out: '<path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  alert: '<path d="M12 9v4M12 17h.01"/><path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/>',
  grip: '<circle cx="9" cy="6" r="1.2"/><circle cx="15" cy="6" r="1.2"/><circle cx="9" cy="12" r="1.2"/><circle cx="15" cy="12" r="1.2"/><circle cx="9" cy="18" r="1.2"/><circle cx="15" cy="18" r="1.2"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  x: '<path d="M18 6 6 18M6 6l12 12"/>',
  undo: '<path d="M9 14 4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/>',
  back: '<path d="M21 12H7"/><path d="m12 5-7 7 7 7"/>',
  upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m17 8-5-5-5 5"/><path d="M12 3v12"/>',
  desktop: '<rect x="2" y="4" width="20" height="13" rx="2"/><path d="M8 21h8M12 17v4"/>',
  chev: '<path d="m9 18 6-6-6-6"/>',
  left: '<path d="m15 18-6-6 6-6"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  cloud: '<path d="M17.5 19H7a5 5 0 1 1 1.4-9.8A6 6 0 0 1 20 11a4 4 0 0 1-2.5 8z"/>',
  off: '<path d="m2 2 20 20"/><path d="M5.8 5.8A10 10 0 0 0 2 12s3.5 7 10 7a9.7 9.7 0 0 0 5.2-1.5M9.9 4.2A9.8 9.8 0 0 1 12 4c6.5 0 10 7 10 7a17 17 0 0 1-2.4 3.2"/>',
  del: '<path d="M3 6h18"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>',
  file: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/>',
  key: '<circle cx="7.5" cy="15.5" r="4.5"/><path d="m10.7 12.3 9.3-9.3M17 6l3 3M14 9l2 2"/>',
  github: '<path d="M9 19c-4.3 1.4-4.3-2.5-6-3m12 5v-3.5c0-1 .1-1.4-.5-2 2.8-.3 5.5-1.4 5.5-6a4.6 4.6 0 0 0-1.3-3.2 4.2 4.2 0 0 0-.1-3.2s-1.1-.3-3.5 1.3a12.3 12.3 0 0 0-6.2 0C6.5 2.8 5.4 3.1 5.4 3.1a4.2 4.2 0 0 0-.1 3.2A4.6 4.6 0 0 0 4 9.5c0 4.6 2.7 5.7 5.5 6-.6.6-.6 1.2-.5 2V21"/>',
  copy: '<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
};
function ic(name, cls = '') {
  const s = document.createElementNS(NS, 'svg');
  s.setAttribute('viewBox', '0 0 24 24');
  s.setAttribute('class', ('i ' + cls).trim());
  s.setAttribute('aria-hidden', 'true');
  s.setAttribute('focusable', 'false');
  s.innerHTML = ICONS[name] || '';
  return s;
}

/* ------------------------------------------------------------------ DOM helper */
function h(tag, props, ...kids) {
  const el = document.createElement(tag);
  if (props) for (const [k, v] of Object.entries(props)) {
    if (v == null || v === false) continue;
    if (k === 'class') el.className = v;
    else if (k === 'text') el.textContent = v;
    else if (k === 'value') el.value = v;
    else if (k === 'checked') el.checked = !!v;
    else if (k === 'dataset') Object.assign(el.dataset, v);
    else if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2).toLowerCase(), v);
    else el.setAttribute(k, v === true ? '' : v);
  }
  append(el, kids);
  return el;
}
function append(el, kids) {
  for (const k of kids.flat(Infinity)) {
    if (k == null || k === false || k === '') continue;
    el.append(k instanceof Node ? k : document.createTextNode(String(k)));
  }
  return el;
}
let uidN = 0;
const uid = (p = 'f') => p + (++uidN);

/* ------------------------------------------------------------------ data helpers */
const clone = o => JSON.parse(JSON.stringify(o));
const segs = p => String(p).split('.');
function get(o, p) { return segs(p).reduce((a, k) => (a == null ? undefined : a[k]), o); }
function set(o, p, v) {
  const ks = segs(p); let a = o;
  for (let i = 0; i < ks.length - 1; i++) {
    if (a[ks[i]] == null || typeof a[ks[i]] !== 'object') a[ks[i]] = /^\d+$/.test(ks[i + 1]) ? [] : {};
    a = a[ks[i]];
  }
  a[ks[ks.length - 1]] = v;
}
function del(o, p) { const ks = segs(p); const parent = ks.length > 1 ? get(o, ks.slice(0, -1).join('.')) : o; if (parent && typeof parent === 'object') delete parent[ks[ks.length - 1]]; }
const norm = v => (v === undefined || v === null || v === '' ? '' : v);
const same = (a, b) => JSON.stringify(norm(a)) === JSON.stringify(norm(b));
const today = () => new Date().toISOString().slice(0, 10);
const plural = (n, w) => n + ' ' + w + (n === 1 ? '' : 's');
function fmtWhen(d) {
  const t = new Date(d), now = new Date();
  const time = t.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }).toLowerCase();
  const day = new Date(t.getFullYear(), t.getMonth(), t.getDate());
  const diff = Math.round((new Date(now.getFullYear(), now.getMonth(), now.getDate()) - day) / 864e5);
  if (diff === 0) return 'Today, ' + time;
  if (diff === 1) return 'Yesterday, ' + time;
  return t.toLocaleDateString([], { day: 'numeric', month: 'short' });
}
const fmtBytes = b => (b > 1e6 ? (b / 1e6).toFixed(1) + ' MB' : Math.max(1, Math.round(b / 1e3)) + ' KB');
const slug = s => String(s).toLowerCase().replace(/\.[a-z0-9]+$/, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'image';
const b64ToText = b64 => new TextDecoder().decode(Uint8Array.from(atob(b64.replace(/\s/g, '')), c => c.charCodeAt(0)));
const bufToB64 = buf => { let s = ''; const a = new Uint8Array(buf); for (let i = 0; i < a.length; i += 0x8000) s += String.fromCharCode.apply(null, a.subarray(i, i + 0x8000)); return btoa(s); };
const b64ToBuf = b64 => Uint8Array.from(atob(b64), c => c.charCodeAt(0));
const blobToB64 = blob => blob.arrayBuffer().then(bufToB64);
function debounce(fn, ms) { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; }
const lsGet = k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
const lsSet = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } };
const lsDel = k => { try { localStorage.removeItem(k); } catch {} };

/* ------------------------------------------------------------------ IndexedDB (pending uploads survive reloads / offline) */
const idb = {
  _db: null,
  open() {
    if (!('indexedDB' in window)) return Promise.reject(new Error('no idb'));
    return this._db || (this._db = new Promise((res, rej) => {
      const r = indexedDB.open('inukshi-admin', 1);
      r.onupgradeneeded = () => r.result.createObjectStore('pending');
      r.onsuccess = () => res(r.result);
      r.onerror = () => rej(r.error);
    }));
  },
  async tx(mode, fn) {
    const db = await this.open();
    return new Promise((res, rej) => {
      const t = db.transaction('pending', mode), st = t.objectStore('pending');
      const out = fn(st);
      t.oncomplete = () => res(out && out.result);
      t.onerror = () => rej(t.error);
    });
  },
  put(k, v) { return this.tx('readwrite', s => s.put(v, k)).catch(() => {}); },
  del(k) { return this.tx('readwrite', s => s.delete(k)).catch(() => {}); },
  clear() { return this.tx('readwrite', s => s.clear()).catch(() => {}); },
  async all() {
    try {
      const db = await this.open();
      return await new Promise((res, rej) => {
        const out = {}; const t = db.transaction('pending', 'readonly');
        const req = t.objectStore('pending').openCursor();
        req.onsuccess = () => { const c = req.result; if (c) { out[c.key] = c.value; c.continue(); } else res(out); };
        req.onerror = () => rej(req.error);
      });
    } catch { return {}; }
  },
};

/* ------------------------------------------------------------------ crypto: GitHub key sealed with the PIN */
const enc = new TextEncoder();
async function deriveKey(pin, salt) {
  const km = await crypto.subtle.importKey('raw', enc.encode(pin), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey({ name: 'PBKDF2', salt, iterations: 310000, hash: 'SHA-256' }, km, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
}
async function seal(token, pin) {
  const salt = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await deriveKey(pin, salt), enc.encode(token));
  return { salt: bufToB64(salt), iv: bufToB64(iv), ct: bufToB64(ct) };
}
async function unseal(rec, pin) {
  const key = await deriveKey(pin, b64ToBuf(rec.salt));
  const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b64ToBuf(rec.iv) }, key, b64ToBuf(rec.ct));
  return new TextDecoder().decode(pt);
}

/* ------------------------------------------------------------------ state */
const st = {
  phase: 'boot',
  auth: lsGet(LS.auth),
  token: null,
  repo: null,                 // { owner, repo, branch }
  base: null,                 // content.json as last loaded/saved from GitHub
  baseSha: null,              // blob sha of that content.json
  data: null,                 // the working copy (what you see)
  pending: new Map(),         // path -> { blob, small, smallPath, mime, url, name, size, w, h }
  recent: new Map(),          // path -> blob url of photos uploaded this session (GitHub Pages needs 1–2 min to serve them)
  undo: [], lastKey: null, lastAt: 0,
  commits: null,
  route: { view: 'dash' },
  open: {},                   // list path -> open index
  showErrors: false,
  saving: false,
  publish: null,              // { sha, started, state: 'building'|'built'|'unknown'|'error' }
  online: navigator.onLine,
  els: {},
  idleTimer: null, hiddenAt: 0,
};

/* ------------------------------------------------------------------ schema helpers */
const SECTIONS = S.sections;
const secById = id => SECTIONS.find(s => s.id === id);
function allFields(sec) { return sec.groups.flatMap(g => g.fields); }
const showPathOf = sec => sec.showPath || (sec.toggle ? 'visibility.' + sec.id : null);
function isShown(sec, d = st.data) { const p = showPathOf(sec); return p ? get(d, p) !== false : true; }
const tracked = SECTIONS.flatMap(sec => [
  ...allFields(sec).map(f => ({ path: f.path, sec })),
  ...(showPathOf(sec) ? [{ path: showPathOf(sec), sec, show: true }] : []),
]);
function changes() {
  if (!st.base || !st.data) return [];
  const out = tracked.filter(t => t.show ? (get(st.base, t.path) !== false) !== (get(st.data, t.path) !== false) : !same(get(st.base, t.path), get(st.data, t.path)));
  const fa = st.base.focus || {}, fb = st.data.focus || {};
  const keys = new Set([...Object.keys(fa), ...Object.keys(fb)]);
  for (const k of keys) if (fa[k] !== fb[k]) out.push({ path: 'focus.' + k, fkey: k, sec: sectionOfImage(k) || secById('settings'), focus: true });
  return out;
}
function sectionOfImage(path) {
  return SECTIONS.find(sec => allFields(sec).some(f => JSON.stringify(get(st.data, f.path) || '').includes(path)));
}
function changedSecs() { const m = new Map(); for (const c of changes()) m.set(c.sec.id, (m.get(c.sec.id) || 0) + 1); return m; }
const isChanged = path => st.base && !same(get(st.base, path), get(st.data, path));

/* first list / images / tags field = what a section "contains" */
function sectionCount(sec, d = st.data) {
  const fs = allFields(sec);
  for (const f of [...fs.filter(x => x.type === 'list' || x.type === 'images'), ...fs.filter(x => x.type === 'tags')]) {
    const v = get(d, f.path);
    if (f.type === 'list' || f.type === 'tags') return { n: (v || []).length, f };
    if (f.type === 'images') return { n: (v || []).filter(Boolean).length, f };
  }
  return null;
}
function sectionThumb(sec, d = st.data) {
  for (const f of allFields(sec)) {
    const v = get(d, f.path);
    if (f.type === 'image' && v && f.kind !== 'logo') return v;
    if (f.type === 'images' && v) { const x = v.find(Boolean); if (x) return x; }
    if (f.type === 'list' && f.itemImage && Array.isArray(v) && !f.logo) { const it = v.find(i => i && i[f.itemImage]); if (it) return it[f.itemImage]; }
  }
  return null;
}
function sectionStatus(sec) {
  if (!isShown(sec)) return 'hidden';
  const c = sectionCount(sec);
  return c && c.n === 0 ? 'empty' : 'live';
}

/* ------------------------------------------------------------------ images: where to load them from */
function srcFor(path) {
  if (!path) return '';
  const p = st.pending.get(path);
  if (p) return p.url;
  if (st.recent.has(path)) return st.recent.get(path);
  if (/^(https?:|data:|blob:)/.test(path)) return path;
  return '../' + path.replace(/^\/+/, '');
}
const focusOf = path => (st.data && st.data.focus && st.data.focus[path]) || '50% 50%';
function applyFocus(img, path) { img.style.objectPosition = focusOf(path); }   // CSSOM — allowed under CSP

/* ------------------------------------------------------------------ toasts */
function toast(msg, { type = '', action, ms = 4200 } = {}) {
  const box = h('div', { class: 'toast ' + type }, type === 'err' ? ic('alert', 's16') : type === 'ok' ? ic('check', 's16') : null, h('span', { text: msg }));
  if (action) box.append(h('button', { type: 'button', onclick: () => { action.fn(); box.remove(); } }, action.label));
  $('#toasts').append(box);
  setTimeout(() => box.remove(), ms);
}
function announce(msg) { const r = $('#sr-live'); if (r) { r.textContent = ''; setTimeout(() => { r.textContent = msg; }, 30); } }

/* ------------------------------------------------------------------ modals */
const modalStack = [];
function openModal({ title, body, foot, cls = '', label, onClose, sheet = true, center = false }) {
  const prev = document.activeElement;
  const head = title ? h('div', { class: 'modal-head' }, h('h2', { id: uid('mh'), text: title }), h('button', { type: 'button', class: 'btn icon', 'aria-label': 'Close', onclick: () => close() }, ic('x'))) : null;
  const modal = h('div', { class: 'modal ' + cls, role: 'dialog', 'aria-modal': 'true', 'aria-label': label || title || 'Dialog' },
    head, h('div', { class: 'modal-body' + (center ? ' center' : '') }, body), foot ? h('div', { class: 'modal-foot' }, foot) : null);
  const scrim = h('div', { class: 'scrim' + (sheet ? ' sheet' : '') }, modal);
  scrim.addEventListener('mousedown', e => { if (e.target === scrim) close(); });
  modal.addEventListener('keydown', e => {
    if (e.key === 'Escape') { e.stopPropagation(); close(); }
    if (e.key === 'Tab') {
      const f = $$('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])', modal).filter(x => !x.disabled && x.offsetParent !== null);
      if (!f.length) return;
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    }
  });
  document.body.append(scrim);
  let closed = false;
  function close(v) {
    if (closed) return; closed = true;
    scrim.remove(); modalStack.splice(modalStack.indexOf(api), 1);
    if (prev && prev.focus && document.contains(prev)) prev.focus();
    onClose && onClose(v);
  }
  const api = { close, modal, scrim };
  modalStack.push(api);
  requestAnimationFrame(() => { const f = $('[autofocus]', modal) || $('input, textarea, select', modal) || $('.modal-foot .btn.primary', modal) || $('button', modal); f && f.focus(); });
  return api;
}
function confirmBox(title, text, ok = 'OK', danger = false) {
  return new Promise(res => {
    let v = false;
    const m = openModal({ title, cls: 'sm', body: h('p', { class: 'muted', text }), onClose: () => res(v),
      foot: [h('button', { type: 'button', class: 'btn', onclick: () => m.close() }, 'Cancel'),
             h('button', { type: 'button', class: 'btn ' + (danger ? 'dark' : 'primary'), autofocus: true, onclick: () => { v = true; m.close(); } }, ok)] });
  });
}

/* ------------------------------------------------------------------ GitHub API */
class GhError extends Error { constructor(msg, status) { super(msg); this.status = status; } }
async function gh(path, { method = 'GET', body, token = st.token } = {}) {
  if (!navigator.onLine) throw new GhError('You are offline', 0);
  let r;
  try {
    r = await fetch(API + path, {
      method, cache: 'no-store',
      headers: { Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28', Authorization: 'Bearer ' + token, ...(body ? { 'Content-Type': 'application/json' } : {}) },
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch (e) { throw new GhError('Could not reach GitHub — check your connection', 0); }
  if (r.status === 204) return null;
  const j = await r.json().catch(() => ({}));
  if (!r.ok) {
    const nice = r.status === 401 ? 'Your GitHub key is no longer valid' : r.status === 403 ? 'Your GitHub key doesn’t have permission for this' : r.status === 404 ? 'Not found on GitHub' : r.status === 409 || r.status === 422 ? 'GitHub rejected the change' : 'GitHub error ' + r.status;
    throw new GhError(nice + (j.message ? ' (' + j.message + ')' : ''), r.status);
  }
  return j;
}
const R = () => `/repos/${encodeURIComponent(st.repo.owner)}/${encodeURIComponent(st.repo.repo)}`;
async function fetchContent(ref = st.repo.branch) {
  const j = await gh(`${R()}/contents/${C.contentPath}?ref=${encodeURIComponent(ref)}`);
  let text;
  if (j.content) text = b64ToText(j.content);
  else text = b64ToText((await gh(`${R()}/git/blobs/${j.sha}`)).content);   // > 1 MB files
  return { sha: j.sha, data: JSON.parse(text) };
}
async function fetchCommits() {
  try { st.commits = await gh(`${R()}/commits?path=${encodeURIComponent(C.contentPath)}&sha=${encodeURIComponent(st.repo.branch)}&per_page=30`); }
  catch { st.commits = st.commits || []; }
}

/* ------------------------------------------------------------------ draft (offline-first) */
const draftKey = () => st.repo ? `${st.repo.owner}/${st.repo.repo}@${st.repo.branch}` : '';
const saveDraft = debounce(() => {
  if (!st.data) return;
  if (!changes().length && !st.pending.size) { lsDel(LS.draft); return; }
  lsSet(LS.draft, { key: draftKey(), baseSha: st.baseSha, base: st.base, data: st.data, at: Date.now() });
}, 400);
function clearDraft() { lsDel(LS.draft); idb.clear(); }

/* ------------------------------------------------------------------ mutations + undo */
function snapshot(key) {
  const now = Date.now();
  if (key && key === st.lastKey && now - st.lastAt < 1200) { st.lastAt = now; return; }
  st.undo.push(JSON.stringify(st.data));
  if (st.undo.length > 80) st.undo.shift();
  st.lastKey = key || null; st.lastAt = now;
}
function setVal(path, value, { key, rerender = false } = {}) {
  snapshot(key || path);
  set(st.data, path, value);
  const stamp = S.stampOnChange;
  if (stamp && stamp.paths.includes(path)) set(st.data, stamp.target, today().slice(0, stamp.length || 10));
  changed(rerender);
}
function mutate(fn, { key, rerender = true } = {}) { snapshot(key); fn(st.data); changed(rerender); }
function changed(rerender) {
  saveDraft();
  if (rerender) renderMain(); else markChanged();
  renderNav(); updateSavebar(); schedulePreview();
}
function undo() {
  if (!st.undo.length) return;
  st.data = JSON.parse(st.undo.pop()); st.lastKey = null;
  renderMain(); renderNav(); updateSavebar(); schedulePreview(); saveDraft();
  announce('Undone');
}
function markChanged() {
  $$('[data-path]', st.els.main).forEach(el => el.classList.toggle('changed', isChanged(el.dataset.path)));
}

/* ------------------------------------------------------------------ validation */
const RX = { email: /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/, url: /^https?:\/\/[^\s.]+\.[^\s]{2,}/i, color: /^#([0-9a-f]{3}|[0-9a-f]{6})$/i };
function validateField(f, v) {
  const s = typeof v === 'string' ? v.trim() : v;
  if (f.required && (s == null || s === '' || (Array.isArray(s) && !s.length))) return 'This one is needed';
  if (s && f.max && typeof s === 'string' && s.length > f.max) return `Keep it under ${f.max} characters (now ${s.length})`;
  if (s && f.type === 'email' && !RX.email.test(s)) return 'Add the full email, like name@gmail.com';
  if (s && f.type === 'url' && !RX.url.test(s)) return 'Paste the full link, starting with https://';
  if (s && f.type === 'color' && !RX.color.test(s)) return 'Use a colour code like #e31e24';
  if (s && f.type === 'handle' && /[^a-z0-9._]/i.test(s)) return 'Only letters, numbers, dots and underscores';
  return '';
}
function allErrors() {
  const out = [];
  for (const sec of SECTIONS) {
    sec.groups.forEach((g, gi) => g.fields.forEach(f => {
      const v = get(st.data, f.path);
      const e = validateField(f, v);
      if (e) out.push({ sec, gi, path: f.path, label: f.label, msg: e });
      if (f.type === 'list' && Array.isArray(v)) v.forEach((it, i) => f.fields.forEach(sf => {
        const se = validateField(sf, it && it[sf.path]);
        if (se) out.push({ sec, gi, path: `${f.path}.${i}.${sf.path}`, list: f.path, index: i, label: `${f.label} ${i + 1} · ${sf.label}`, msg: se });
      }));
    }));
  }
  return out;
}

/* ================================================================== BOOT */
function boot() {
  if (!C || !S) { $('#app').textContent = 'schema.js is missing.'; return; }
  window.addEventListener('online', () => { st.online = true; updateConn(); updateSavebar(); toast('Back online', { type: 'ok' }); });
  window.addEventListener('offline', () => { st.online = false; updateConn(); updateSavebar(); toast('You are offline — changes are kept on this device'); });
  window.addEventListener('hashchange', onRoute);
  window.addEventListener('beforeunload', e => { if (st.phase === 'ready' && changes().length && !st.online) { e.preventDefault(); e.returnValue = ''; } });
  window.addEventListener('message', onFrameMessage);
  document.addEventListener('keydown', onKey);
  ['pointerdown', 'keydown', 'wheel', 'touchstart'].forEach(ev => document.addEventListener(ev, bumpIdle, { passive: true }));
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) st.hiddenAt = Date.now();
    else if (st.token && st.hiddenAt && Date.now() - st.hiddenAt > C.idleLockMinutes * 60e3) lock('Locked after 20 minutes away');
  });
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js', { scope: './' }).catch(() => {});
  document.body.append(h('div', { id: 'sr-live', class: 'sr', 'aria-live': 'polite' }));
  if (st.auth && st.auth.ct) showUnlock(); else showSetup();
}
function bumpIdle() {
  if (!st.token) return;
  clearTimeout(st.idleTimer);
  st.idleTimer = setTimeout(() => lock('Locked after ' + C.idleLockMinutes + ' minutes without activity'), C.idleLockMinutes * 60e3);
}
function lock(msg) {
  st.token = null; clearTimeout(st.idleTimer);
  modalStack.slice().forEach(m => m.close());
  saveDraft();
  showUnlock(msg);
}

/* ================================================================== AUTH SCREENS */
function authArt(title, line) {
  const photos = h('div', { class: 'auth-photos', 'aria-hidden': 'true' },
    (C.authPhotos || []).slice(0, 2).map(src => { const i = h('img', { src, alt: '' }); i.addEventListener('error', () => i.remove()); return i; }));
  return h('div', { class: 'auth-art' }, photos, h('h1', null, title), h('p', { text: line }));
}
function welcomeTitle() { const n = (st.auth && st.auth.name) || C.ownerName || ''; return [document.createTextNode('Welcome back, '), h('em', { text: n + '.' })]; }

function showSetup(step = (C.owner && C.repo) ? 2 : 1, ctx = {}) {
  st.phase = 'setup';
  ctx.owner = ctx.owner || C.owner || ''; ctx.repo = ctx.repo || C.repo || ''; ctx.branch = ctx.branch || C.branch || 'main';
  const total = 3;
  const steps = h('div', { class: 'steps', 'aria-hidden': 'true' }, [1, 2, 3].map(n => h('span', { class: n <= step ? 'on' : '' })));
  const msg = h('p', { class: 'auth-msg err', role: 'alert' });
  let box;
  if (step === 1) {
    const o = h('input', { class: 'input', id: 'su-o', value: ctx.owner, autocomplete: 'off', spellcheck: 'false', required: true });
    const r = h('input', { class: 'input', id: 'su-r', value: ctx.repo, autocomplete: 'off', spellcheck: 'false', required: true });
    const b = h('input', { class: 'input', id: 'su-b', value: ctx.branch, autocomplete: 'off', spellcheck: 'false' });
    const go = () => { if (!o.value.trim() || !r.value.trim()) { msg.textContent = 'Fill in the GitHub username and repository name'; return; } showSetup(2, { owner: o.value.trim(), repo: r.value.trim(), branch: b.value.trim() || 'main' }); };
    box = h('form', { class: 'auth-box wide', novalidate: true, onsubmit: e => { e.preventDefault(); go(); } },
      steps, h('span', { class: 'mono muted', text: `Step 1 of ${total}` }),
      h('div', null, h('h1', { text: 'Connect your site' }), h('p', { class: 'sub', text: 'Which GitHub repository holds inukshi.online?' })),
      h('label', { class: 'field', for: 'su-o' }, h('span', { class: 'field-label', text: 'GitHub username or organisation' }), o),
      h('label', { class: 'field', for: 'su-r' }, h('span', { class: 'field-label', text: 'Repository name' }), r),
      h('label', { class: 'field', for: 'su-b' }, h('span', { class: 'field-label', text: 'Branch' }), h('span', { class: 'hint', text: 'Usually main' }), b),
      msg, h('button', { type: 'submit', class: 'btn primary block' }, 'Continue', ic('chev', 's16')));
  } else if (step === 2) {
    const t = h('input', { class: 'input', id: 'su-t', type: 'password', autocomplete: 'off', spellcheck: 'false', placeholder: 'github_pat_…', autofocus: true });
    const btn = h('button', { type: 'submit', class: 'btn primary block' }, 'Check key', ic('chev', 's16'));
    const go = async () => {
      const token = t.value.trim();
      if (token.length < 20) { msg.textContent = 'That doesn’t look like a GitHub key'; return; }
      btn.disabled = true; btn.textContent = 'Checking…'; msg.textContent = '';
      try {
        st.repo = { owner: ctx.owner, repo: ctx.repo, branch: ctx.branch };
        const repo = await gh(R(), { token });
        if (repo.permissions && repo.permissions.push === false) throw new GhError('This key can read the repository but can’t save to it. Give it “Contents: Read and write”.', 403);
        await gh(`${R()}/contents/${C.contentPath}?ref=${encodeURIComponent(ctx.branch)}`, { token });
        showSetup(3, { ...ctx, token });
      } catch (e) {
        msg.textContent = e.status === 404 ? `Can’t find ${ctx.owner}/${ctx.repo} (or ${C.contentPath} in it). Check the names, and that the key has access to this repository.` : e.message;
        btn.disabled = false; btn.textContent = 'Check key';
      }
    };
    box = h('form', { class: 'auth-box wide', novalidate: true, onsubmit: e => { e.preventDefault(); go(); } },
      steps, h('span', { class: 'mono muted', text: `Step 2 of ${total}` }),
      h('div', null, h('h1', { text: 'Add your GitHub key' }), h('p', { class: 'sub', text: `It lets this editor save to ${ctx.owner || '?'}/${ctx.repo || '?'}. It is locked with your PIN and never leaves this device unencrypted.` })),
      h('label', { class: 'field', for: 'su-t' }, h('span', { class: 'field-label', text: 'GitHub key (fine-grained token)' }), t),
      h('div', { class: 'help' }, h('b', { text: 'How to make one' }),
        h('ol', null, h('li', { text: 'GitHub → Settings → Developer settings → Fine-grained tokens → Generate new token.' }),
          h('li', { text: `Repository access: only ${ctx.repo || 'your site repository'}.` }),
          h('li', { text: 'Permissions: Contents → Read and write. Pages → Read (optional, shows when the site is live).' }),
          h('li', { text: 'Copy the key and paste it here.' }))),
      msg, btn, (C.owner && C.repo) ? null : h('button', { type: 'button', class: 'btn text', onclick: () => showSetup(1, ctx) }, ic('left', 's16'), 'Back'));
  } else {
    const p1 = h('input', { class: 'pin-field', id: 'su-p1', type: 'password', inputmode: 'numeric', autocomplete: 'new-password', autofocus: true });
    const p2 = h('input', { class: 'pin-field', id: 'su-p2', type: 'password', inputmode: 'numeric', autocomplete: 'new-password' });
    const btn = h('button', { type: 'submit', class: 'btn primary block' }, 'Save & open the editor');
    const go = async () => {
      if (p1.value.length < C.minPinLength) { msg.textContent = `Use at least ${C.minPinLength} characters`; return; }
      if (p1.value !== p2.value) { msg.textContent = 'The two PINs don’t match'; return; }
      btn.disabled = true; btn.textContent = 'Locking your key…';
      const rec = await seal(ctx.token, p1.value);
      st.auth = { v: 2, ...rec, tries: 0, owner: ctx.owner, repo: ctx.repo, branch: ctx.branch, name: C.ownerName };
      lsSet(LS.auth, st.auth);
      st.token = ctx.token; st.repo = { owner: ctx.owner, repo: ctx.repo, branch: ctx.branch };
      bumpIdle(); loadAndStart();
    };
    box = h('form', { class: 'auth-box wide', novalidate: true, onsubmit: e => { e.preventDefault(); go(); } },
      steps, h('span', { class: 'mono muted', text: `Step 3 of ${total}` }),
      h('div', null, h('h1', { text: 'Choose a PIN' }), h('p', { class: 'sub', text: `At least ${C.minPinLength} characters. You’ll type it each time you open the editor on this device. ${C.maxPinTries} wrong tries erase the saved key.` })),
      h('label', { class: 'field', for: 'su-p1' }, h('span', { class: 'field-label', text: 'New PIN' }), p1),
      h('label', { class: 'field', for: 'su-p2' }, h('span', { class: 'field-label', text: 'Type it again' }), p2),
      msg, btn);
  }
  render(h('main', { class: 'auth', id: 'main' }, authArt(step === 1 ? 'Hello! Let’s set up your editor.' : welcomeTitle(), 'Edit your portfolio — changes go live on inukshi.online in about 1–2 minutes.'), h('div', { class: 'auth-form' }, box)));
  const f = $('[autofocus]') || $('.auth-box input'); f && f.focus();
}

function showUnlock(note) {
  st.phase = 'unlock';
  const rec = st.auth;
  const min = C.minPinLength;
  const input = h('input', { class: 'pin-input', id: 'pin', type: 'password', autocomplete: 'current-password', inputmode: coarse ? 'none' : 'numeric', 'aria-describedby': 'pin-msg' });
  const label = h('label', { for: 'pin', class: 'sr', text: 'PIN' });
  const dots = h('div', { class: 'pin-dots', role: 'img', 'aria-label': '0 characters entered' });
  const msg = h('p', { class: 'auth-msg', id: 'pin-msg', role: 'status' });
  const triesLeft = () => C.maxPinTries - (rec.tries || 0);
  if (note) msg.textContent = note;
  else if (rec.tries) { msg.append(ic('alert', 's14'), `Wrong PIN — ${plural(triesLeft(), 'try')} left`.replace('trys', 'tries')); }
  let busy = false;
  const paint = () => {
    const n = input.value.length;
    dots.replaceChildren(...Array.from({ length: Math.max(min, n) }, (_, i) => h('span', { class: i < n ? 'on' : '' })));
    dots.setAttribute('aria-label', `${n} characters entered`);
  };
  const submit = async () => {
    if (busy) return;
    if (input.value.length < min) { msg.replaceChildren(`Your PIN has at least ${min} characters`); dots.classList.remove('shake'); void dots.offsetWidth; dots.classList.add('shake'); return; }
    busy = true; msg.replaceChildren(h('span', { class: 'spinner' }), 'Unlocking…'); msg.className = 'auth-msg';
    try {
      const token = await unseal(rec, input.value);
      rec.tries = 0; lsSet(LS.auth, rec);
      st.token = token; st.repo = { owner: rec.owner, repo: rec.repo, branch: rec.branch };
      bumpIdle();
      if (st.data) startShell(); else loadAndStart();
    } catch {
      rec.tries = (rec.tries || 0) + 1; lsSet(LS.auth, rec);
      input.value = ''; paint();
      dots.classList.remove('shake'); void dots.offsetWidth; dots.classList.add('shake');
      if (rec.tries >= C.maxPinTries) {
        lsDel(LS.auth); st.auth = null;
        toast('Too many wrong PINs — the saved GitHub key was erased. Set it up again.', { type: 'err', ms: 8000 });
        setTimeout(() => showSetup(), 400); return;
      }
      await new Promise(r => setTimeout(r, 300 * rec.tries));
      msg.className = 'auth-msg'; msg.replaceChildren(ic('alert', 's14'), `Wrong PIN — ${triesLeft()} ${triesLeft() === 1 ? 'try' : 'tries'} left`);
      busy = false; input.focus();
    }
  };
  input.addEventListener('input', paint);
  input.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); submit(); } });
  const press = k => { if (busy) return; if (k === 'del') input.value = input.value.slice(0, -1); else input.value += k; paint(); if (!coarse) input.focus(); };
  const keys = h('div', { class: 'keypad', role: 'group', 'aria-label': 'Keypad' },
    ['1', '2', '3', '4', '5', '6', '7', '8', '9'].map(k => h('button', { type: 'button', onclick: () => press(k) }, k)),
    h('button', { type: 'button', class: 'ghost', 'aria-label': 'Delete last digit', onclick: () => press('del') }, ic('undo', 's22')),
    h('button', { type: 'button', onclick: () => press('0') }, '0'),
    h('button', { type: 'button', class: 'ghost', 'aria-label': 'Unlock', onclick: submit }, ic('check', 's22')));
  const forgot = h('button', { type: 'button', class: 'link', onclick: async () => {
    if (await confirmBox('Use a different key?', 'This removes the saved GitHub key from this device. Your site and any unsaved edits on this device are not affected.', 'Remove key')) { lsDel(LS.auth); st.auth = null; showSetup(); }
  } }, 'Forgot PIN? Use a different GitHub key');
  const box = h('div', { class: 'auth-box' },
    h('span', { class: 'auth-ico' }, ic('lock', 's26')),
    h('div', null, h('h1', { text: 'Enter your PIN' }), h('p', { class: 'sub', text: 'Unlocks the editor on this device.' })),
    label, input, dots, msg, keys,
    h('button', { type: 'button', class: 'btn primary block', onclick: submit }, 'Unlock'),
    h('div', { class: 'auth-foot' }, forgot, h('span', { text: `Locks automatically after ${C.idleLockMinutes} minutes of no activity.` })));
  box.addEventListener('click', e => { if (!coarse && !e.target.closest('button')) input.focus(); });
  render(h('main', { class: 'auth', id: 'main' }, authArt(welcomeTitle(), 'Edit your portfolio — changes go live on inukshi.online in about 1–2 minutes.'), h('div', { class: 'auth-form' }, box)));
  paint();
  if (!coarse) input.focus();
}

function render(node) { st.els = {}; $('#app').replaceChildren(node); }

/* ================================================================== LOAD */
async function loadAndStart() {
  st.phase = 'loading';
  render(h('div', { class: 'boot', role: 'status' }, h('span', { class: 'spinner' }), 'Opening your site…'));
  const draft = lsGet(LS.draft);
  const ours = draft && draft.key === draftKey() ? draft : null;
  const stored = await idb.all();
  try {
    const remote = await fetchContent();
    st.base = remote.data; st.baseSha = remote.sha;
    if (ours && ours.baseSha === remote.sha) st.data = ours.data;
    else if (ours) {
      st.data = clone(remote.data);
      setTimeout(() => offerOldDraft(ours), 600);
    } else st.data = clone(remote.data);
  } catch (e) {
    if (ours && ours.base) {
      st.base = ours.base; st.baseSha = ours.baseSha; st.data = ours.data;
      toast('Working offline from the copy saved on this device', { ms: 6000 });
    } else {
      render(h('main', { class: 'auth', id: 'main' }, authArt(welcomeTitle(), ''), h('div', { class: 'auth-form' }, h('div', { class: 'auth-box' },
        h('span', { class: 'auth-ico' }, ic('alert', 's26')), h('h1', { text: 'Couldn’t open your site' }), h('p', { class: 'sub', text: e.message }),
        h('button', { type: 'button', class: 'btn primary block', onclick: loadAndStart }, 'Try again'),
        e.status === 401 ? h('button', { type: 'button', class: 'link', onclick: () => { lsDel(LS.auth); st.auth = null; showSetup(); } }, 'Add a new GitHub key') : null))));
      return;
    }
  }
  for (const [path, v] of Object.entries(stored)) {
    if (!JSON.stringify(st.data).includes(path)) { idb.del(path); continue; }
    st.pending.set(path, { ...v, url: URL.createObjectURL(v.blob) });
  }
  if (st.auth && st.data.profile && st.data.profile.firstName && st.auth.name !== st.data.profile.firstName) { st.auth.name = st.data.profile.firstName; lsSet(LS.auth, st.auth); }
  startShell();
  fetchCommits().then(() => { if (st.route.view === 'dash') renderMain(); });
}
async function offerOldDraft(d) {
  const ok = await confirmBox('Unsaved changes found', `You have changes from ${fmtWhen(d.at)} that were never published, and the site has changed since. Bring your changes back on top of the latest version?`, 'Bring them back');
  if (!ok) { clearDraft(); return; }
  snapshot();
  for (const t of tracked) if (!same(get(d.base, t.path), get(d.data, t.path))) set(st.data, t.path, clone(get(d.data, t.path) ?? ''));
  st.data.focus = { ...(st.data.focus || {}), ...(d.data.focus || {}) };
  changed(true);
  toast('Your earlier changes are back — check them, then Save & publish', { type: 'ok' });
}

/* ================================================================== SHELL */
function startShell() {
  st.phase = 'ready';
  const ui = lsGet(LS.ui) || {};
  const side = h('aside', { class: 'side', 'aria-label': 'Editor menu' });
  const main = h('main', { class: 'main', id: 'main', tabindex: '-1' });
  const savebar = h('div', { class: 'savebar hide', role: 'region', 'aria-label': 'Unsaved changes' });
  const tabbar = h('nav', { class: 'tabbar', 'aria-label': 'Sections' });
  const preview = buildPreview(ui.previewMode || 'desktop');
  const shell = h('div', { class: 'shell has-preview' }, side, h('div', { class: 'mainwrap' }, main), preview.el, savebar, tabbar);
  render(shell);
  st.els = { shell, side, main, savebar, tabbar, preview };
  st.route = { view: '' }; buildSide(); onRoute(); updateSavebar(); renderTabbar();
  window.addEventListener('resize', debounce(() => fitFrames(), 100));
}

function buildSide() {
  const { side } = st.els;
  const av = get(st.data, 'instagram.avatar') || get(st.data, 'profile.heroPhoto');
  const img = h('img', { src: srcFor(av), alt: '' }); applyFocus(img, av);
  side.replaceChildren(
    h('div', { class: 'brand' }, img, h('div', null, h('b', { text: get(st.data, 'profile.firstName') || C.ownerName }), h('span', { class: 'mono muted', text: 'Site editor' }))),
    h('button', { type: 'button', class: 'find', onclick: openPalette, 'aria-keyshortcuts': 'Control+K Meta+K' }, ic('search', 's16'), h('span', { text: 'Find a field…' }), h('span', { class: 'kbd', text: /Mac|iPhone|iPad/.test(navigator.platform) ? '⌘K' : 'Ctrl K' })),
    h('nav', { class: 'nav', 'aria-label': 'Sections', id: 'nav' }),
    h('div', { class: 'side-foot' },
      h('span', { class: 'conn', id: 'conn' }),
      h('div', { class: 'row' },
        h('a', { class: 'btn sm', href: C.siteUrl, target: '_blank', rel: 'noopener' }, ic('out', 's16'), 'View site'),
        h('button', { type: 'button', class: 'btn sm', onclick: () => lock() }, ic('lock', 's16'), 'Lock'))));
  renderNav(); updateConn();
}
function updateConn() {
  const c = $('#conn'); if (!c) return;
  c.className = 'conn' + (st.online ? '' : ' off');
  c.replaceChildren(ic(st.online ? 'cloud' : 'off', 's16'), st.online ? `Connected to ${st.repo.owner}/${st.repo.repo}` : 'Offline — changes kept here');
}
function renderNav() {
  const nav = $('#nav'); if (!nav) return;
  const ch = changedSecs();
  const cur = st.route.view === 'dash' ? 'dash' : st.route.id;
  nav.replaceChildren(
    h('a', { href: '#/', 'aria-current': cur === 'dash' ? 'page' : null }, ic('home'), h('span', { class: 't', text: 'Dashboard' })),
    ...SECTIONS.map(sec => h('a', { href: '#/s/' + sec.id, 'aria-current': cur === sec.id ? 'page' : null },
      ic(sec.icon), h('span', { class: 't', text: sec.label }),
      ch.get(sec.id) ? h('span', { class: 'dot changed', title: 'Unsaved changes' }, h('span', { class: 'sr', text: 'unsaved changes' })) : null,
      showPathOf(sec) ? h('span', { class: 'dot' + (isShown(sec) ? ' live' : ''), title: isShown(sec) ? 'Live' : 'Hidden' }, h('span', { class: 'sr', text: isShown(sec) ? 'live' : 'hidden' })) : null)));
}
function renderTabbar() {
  const { tabbar } = st.els; if (!tabbar) return;
  const cur = st.route.view === 'dash' ? 'home' : st.route.id === 'profile' ? 'profile' : st.route.id === 'photos' ? 'photos' : 'content';
  const contentIds = ['services', 'work', 'cases', 'campaign', 'brands', 'instagram', 'news', 'reviews'];
  tabbar.replaceChildren(
    h('a', { href: '#/', 'aria-current': cur === 'home' ? 'page' : null }, ic('home', 's22'), 'Home'),
    h('a', { href: '#/s/profile', 'aria-current': cur === 'profile' ? 'page' : null }, ic('user', 's22'), 'Profile'),
    h('button', { type: 'button', 'aria-current': cur === 'content' && st.route.id !== 'settings' ? 'page' : null, onclick: () => sectionSheet('Content', contentIds) }, ic('spark', 's22'), 'Content'),
    h('a', { href: '#/s/photos', 'aria-current': cur === 'photos' ? 'page' : null }, ic('image', 's22'), 'Photos'),
    h('button', { type: 'button', onclick: moreSheet }, ic('menu', 's22'), 'More'));
}
function sectionSheet(title, ids) {
  const ch = changedSecs();
  const m = openModal({ title, cls: 'more-sheet', body: h('nav', { class: 'nav' }, ids.map(id => { const sec = secById(id); return h('a', { href: '#/s/' + id, onclick: () => m.close() }, ic(sec.icon), h('span', { class: 't', text: sec.label }), ch.get(id) ? h('span', { class: 'dot changed' }) : null, showPathOf(sec) ? h('span', { class: 'dot' + (isShown(sec) ? ' live' : '') }) : null); })) });
}
function moreSheet() {
  const m = openModal({ title: 'More', cls: 'more-sheet', body: h('nav', { class: 'nav' },
    h('a', { href: '#/s/settings', onclick: () => m.close() }, ic('gear'), h('span', { class: 't', text: 'Look & settings' })),
    h('a', { href: '#', onclick: e => { e.preventDefault(); m.close(); openHistory(); } }, ic('clock'), h('span', { class: 't', text: 'History' })),
    h('a', { href: '#', onclick: e => { e.preventDefault(); m.close(); openPalette(); } }, ic('search'), h('span', { class: 't', text: 'Find a field' })),
    h('a', { href: C.siteUrl, target: '_blank', rel: 'noopener' }, ic('out'), h('span', { class: 't', text: 'View live site' })),
    h('a', { href: '#', onclick: e => { e.preventDefault(); m.close(); lock(); } }, ic('lock'), h('span', { class: 't', text: 'Lock editor' })),
    h('p', { class: 'conn', id: 'conn-m' }, ic('cloud', 's16'), `${st.repo.owner}/${st.repo.repo} · ${st.repo.branch}`)) });
}

/* ------------------------------------------------------------------ routing */
function onRoute() {
  if (st.phase !== 'ready') return;
  const m = location.hash.match(/^#\/s\/([\w-]+)(?:\/(\d+))?/);
  const prevKey = st.route.view + (st.route.id || '') + (st.route.tab || '');
  st.route = m && secById(m[1]) ? { view: 'section', id: m[1], tab: +(m[2] || 0) } : { view: 'dash' };
  const key = st.route.view + (st.route.id || '') + (st.route.tab || '');
  st.els.shell.classList.toggle('has-preview', st.route.view === 'section');
  renderMain(); renderNav(); renderTabbar(); updateSavebar();
  if (prevKey !== key) setTimeout(fitFrames, 30);
  if (prevKey !== key) { window.scrollTo(0, 0); previewGoTo(); }
  modalStack.filter(x => x.modal.classList.contains('more-sheet')).forEach(x => x.close());
}

function renderMain() {
  const { main } = st.els; if (!main) return;
  const y = window.scrollY;
  const active = document.activeElement && document.activeElement.dataset && document.activeElement.dataset.fk;
  main.replaceChildren(st.route.view === 'dash' ? dashboardView() : sectionView(secById(st.route.id)));
  window.scrollTo(0, y);
  if (active) { const el = $(`[data-fk="${CSS.escape(active)}"]`, main); el && el.focus({ preventScroll: true }); }
  requestAnimationFrame(() => $$('.progress i[data-w]', main).forEach(i => { i.style.width = i.dataset.w; }));
}

/* ================================================================== DASHBOARD */
function dashboardView() {
  const d = st.data, hr = new Date().getHours();
  const hello = hr < 12 ? 'Good morning' : hr < 18 ? 'Good afternoon' : 'Good evening';
  const name = get(d, 'profile.firstName') || C.ownerName;
  const toggled = SECTIONS.filter(showPathOf);
  const live = toggled.filter(s => sectionStatus(s) === 'live').length;
  const hidden = toggled.filter(s => !isShown(s)).length;
  const empty = toggled.filter(s => sectionStatus(s) === 'empty').length;
  const todos = S.todos.map(t => ({ ...t, done: !!t.test(d), n: t.count ? t.count(d) : 0 }));
  const left = todos.filter(t => !t.done).length;
  const pct = Math.round((todos.length - left) / todos.length * 100);
  const n = changes().length;

  const pub = st.publish;
  const liveCard = !st.online
    ? h('div', { class: 'livecard offline' }, h('span', { class: 'row' }, ic('off'), 'You are offline'), h('span', { class: 'url', text: hostName() }), h('small', { text: 'Keep editing — save when you’re back online' }))
    : pub && pub.state === 'building'
      ? h('div', { class: 'livecard pending' }, h('span', { class: 'row' }, h('span', { class: 'spinner' }), 'Publishing your changes…'), h('span', { class: 'url', text: hostName() }), h('small', { text: 'Usually takes 1–2 minutes' }))
      : h('a', { class: 'livecard', href: C.siteUrl, target: '_blank', rel: 'noopener' }, h('span', { class: 'row' }, ic('check'), 'Your site is live'), h('span', { class: 'url', text: hostName() }),
          h('small', { text: (st.commits && st.commits[0] ? 'Last published ' + fmtWhen(st.commits[0].commit.author.date).replace(/^(\w)/, c => c.toLowerCase()) : 'Published') + (n ? ` · ${plural(n, 'change')} not saved yet` : ' · all changes saved') }));

  const stats = h('div', { class: 'grid-stats' }, liveCard,
    S.stats.map(s => h('div', { class: 'card stat' }, h('span', { class: 'mono muted', text: s.label }), h('b', { text: s.value(d) }), h('span', { text: s.sub(d) }))),
    h('a', { class: 'card stat', href: '#/', onclick: e => { e.preventDefault(); $('#tiles') && $('#tiles').scrollIntoView({ behavior: 'smooth' }); } }, h('span', { class: 'mono muted', text: 'Sections live' }), h('b', null, String(live), h('small', { text: ' of ' + toggled.length })), h('span', { text: [hidden && hidden + ' hidden', empty && empty + ' empty'].filter(Boolean).join(' · ') || 'everything is on' })),
    h('div', { class: 'card stat' }, h('span', { class: 'mono muted', text: 'To do' }), h('b', { text: String(left) }), h('span', { text: left ? 'small things to finish' : 'all done — lovely!' })));

  const tiles = h('div', { class: 'tiles', id: 'tiles' }, toggled.map(sec => {
    const status = sectionStatus(sec), cnt = sectionCount(sec), th = sectionThumb(sec);
    const sum = cnt ? (cnt.n ? plural(cnt.n, cnt.f.label.toLowerCase().replace(/s$/, '')) : 'None yet') : sec.blurb;
    const img = th ? h('img', { src: srcFor(th), alt: '' }) : ic(sec.icon, 's26'); if (th) applyFocus(img, th);
    return h('div', { class: 'tile' + (status === 'hidden' ? ' off' : '') },
      h('a', { class: 'tile-img', href: '#/s/' + sec.id, tabindex: '-1', 'aria-hidden': 'true' }, img),
      h('div', { class: 'tile-body' },
        h('div', { class: 'row' }, h('a', { href: '#/s/' + sec.id }, ic(sec.icon, 's16'), sec.label), switchBtn(isShown(sec), 'Show ' + sec.label + ' on the site', v => toggleSection(sec, v))),
        h('div', { class: 'row' }, h('span', { class: 'muted', text: status === 'hidden' ? 'Hidden · ' + sum : sum }), pill(status))));
  }));

  const todoCard = h('section', { class: 'card', 'aria-labelledby': 'todo-h' },
    h('div', { class: 'card-head' }, h('h2', { id: 'todo-h', text: 'Finish your site' }), h('span', { class: 'muted', text: left ? left + ' left' : 'Done' })),
    h('div', { class: 'progress', role: 'progressbar', 'aria-valuenow': pct, 'aria-valuemin': 0, 'aria-valuemax': 100, 'aria-label': 'Site completeness' }, h('i', { dataset: { w: pct + '%' } })),
    h('ul', { class: 'todo' }, todos.sort((a, b) => a.done - b.done).map(t => h('li', { class: t.done ? 'done' : '' },
      h('a', { href: '#/s/' + t.section }, h('span', { class: 'box' }, t.done ? ic('check', 's14') : null), h('span', { class: 't', text: t.label + (t.n > 1 ? ` (${t.n})` : '') }), h('span', { class: 's', text: secById(t.section).label }), ic('chev', 's16'))))));

  const hist = h('section', { class: 'card', 'aria-labelledby': 'hist-h' },
    h('div', { class: 'card-head' }, h('h2', { id: 'hist-h', text: 'Recent changes' }), h('button', { type: 'button', class: 'addlink', onclick: () => openHistory() }, ic('clock', 's14'), 'Full history')),
    st.commits == null ? h('p', { class: 'empty-note' }, h('span', { class: 'spinner' })) :
      st.commits.length ? h('ul', { class: 'hist' }, st.commits.slice(0, 5).map(c => h('li', null, h('span', { text: fmtWhen(c.commit.author.date) }), h('span', { text: tidyMsg(c.commit.message) })))) :
        h('p', { class: 'empty-note', text: 'No changes yet.' }));

  return h('div', { class: 'main-inner', dataset: { view: 'dash' } },
    mobileHead(),
    h('div', { class: 'topbar' },
      h('div', null, h('span', { class: 'mono muted', text: new Date().toLocaleDateString([], { weekday: 'long', day: 'numeric', month: 'long' }) }), h('h1', null, hello + ', ', h('em', { text: name }))),
      h('div', { class: 'acts' },
        h('button', { type: 'button', class: 'btn hide-sm', onclick: () => openFullPreview() }, ic('eye', 's16'), 'Preview site'),
        h('a', { class: 'btn dark hide-sm', href: C.siteUrl, target: '_blank', rel: 'noopener' }, ic('out', 's16'), 'View live site'))),
    stats,
    h('div', { class: 'dash' },
      h('section', { class: 'group', 'aria-labelledby': 'tiles-h' }, h('div', { class: 'card-head' }, h('h2', { class: 'sec', id: 'tiles-h', text: 'Sections on your site' }), h('span', { class: 'muted hide-sm', text: 'Switch a section off to hide it from visitors' })), tiles),
      h('div', { class: 'group' }, todoCard, hist)));
}
function mobileHead() {
  const av = get(st.data, 'instagram.avatar');
  const img = av ? h('img', { src: srcFor(av), alt: '' }) : null;
  return h('div', { class: 'mobile-head' }, h('span', { class: 'mono muted', text: 'Site editor' }), h('div', { class: 'acts' }, h('button', { type: 'button', class: 'btn icon sm', 'aria-label': 'Find a field', onclick: openPalette }, ic('search', 's16')), img));
}
const hostName = () => { try { return new URL(C.siteUrl).host; } catch { return C.siteUrl; } };
const tidyMsg = m => String(m).split('\n')[0].replace(/^Admin:\s*/, '');
function pill(status) { return h('span', { class: 'pill ' + status, text: { live: 'Live', hidden: 'Hidden', empty: 'Empty', changed: 'Edited' }[status] }); }
function switchBtn(on, label, fn) {
  const b = h('button', { type: 'button', role: 'switch', class: 'switch', 'aria-checked': String(!!on), 'aria-label': label });
  b.addEventListener('click', () => { const v = b.getAttribute('aria-checked') !== 'true'; b.setAttribute('aria-checked', String(v)); fn(v); });
  return b;
}
function toggleSection(sec, v) {
  setVal(showPathOf(sec), v, { key: 'show-' + sec.id, rerender: true });
  toast(`${sec.label} will be ${v ? 'shown' : 'hidden'} after you save`, { action: { label: 'Undo', fn: undo } });
}

/* ================================================================== SECTION EDITOR */
function sectionView(sec) {
  const groups = sec.groups;
  const tab = Math.min(st.route.tab || 0, groups.length - 1);
  const shown = isShown(sec);
  const head = h('div', { class: 'ed-head' },
    h('div', null, h('span', { class: 'mono muted', text: sec.number ? 'Section ' + sec.number : sec.blurb ? 'Edit' : '' }), h('h1', { text: sec.title || sec.label })),
    h('div', { class: 'acts' },
      showPathOf(sec) ? h('div', { class: 'switch-row' }, h('span', { text: 'Show on site' }), switchBtn(shown, 'Show ' + sec.label + ' on the site', v => toggleSection(sec, v))) : null,
      h('button', { type: 'button', class: 'btn only-narrow', onclick: () => openFullPreview(sec) }, ic('eye', 's16'), 'Preview'),
      h('button', { type: 'button', class: 'btn', onclick: () => openHistory(sec) }, ic('clock', 's16'), 'History')));
  const banner = !shown ? h('div', { class: 'section-off' }, ic('off'), h('span', { text: 'This section is hidden from visitors.' }), h('button', { type: 'button', class: 'link', onclick: () => toggleSection(sec, true) }, 'Show it')) : null;
  const tabs = groups.length > 1 ? h('div', { class: 'tabs', role: 'tablist', 'aria-label': sec.label },
    groups.map((g, i) => h('button', { type: 'button', role: 'tab', id: 'tab-' + i, 'aria-selected': String(i === tab), 'aria-controls': 'panel', tabindex: i === tab ? '0' : '-1',
      onclick: () => { location.hash = `#/s/${sec.id}/${i}`; },
      onkeydown: e => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { const j = (i + (e.key === 'ArrowRight' ? 1 : -1) + groups.length) % groups.length; location.hash = `#/s/${sec.id}/${j}`; setTimeout(() => $('#tab-' + j) && $('#tab-' + j).focus(), 30); } } },
      g.label + (groupChanged(g) ? ' •' : '')))) : null;
  const g = groups[tab];
  const simple = g.fields.filter(f => ['text', 'email', 'url', 'handle', 'color', 'select', 'date', 'month'].includes(f.type));
  const panel = h('div', { class: 'group', id: 'panel', role: groups.length > 1 ? 'tabpanel' : null, 'aria-labelledby': groups.length > 1 ? 'tab-' + tab : null },
    groups.length === 1 && g.label ? h('div', { class: 'group-title', text: g.label }) : null,
    fieldBlocks(g.fields, simple));
  return h('div', { class: 'main-inner', dataset: { view: sec.id } }, mobileHead(), head, banner, tabs, panel);
}
const groupChanged = g => g.fields.some(f => isChanged(f.path));
function fieldBlocks(fields) {
  // simple inputs share a 2-column card; big fields get their own card
  const out = []; let run = [];
  const flush = () => { if (run.length) { out.push(h('div', { class: 'card' }, h('div', { class: 'fgrid' }, run))); run = []; } };
  for (const f of fields) {
    if (['text', 'email', 'url', 'handle', 'color', 'select', 'date', 'month'].includes(f.type)) run.push(fieldEl(f));
    else if (['textarea', 'toggle'].includes(f.type)) { run.push(h('div', { class: 'full' }, fieldEl(f))); }
    else { flush(); out.push(f.type === 'list' ? fieldEl(f) : h('div', { class: 'card' }, fieldEl(f))); }
  }
  flush();
  return out;
}

/* ------------------------------------------------------------------ fields */
function fieldEl(f, base = '') {
  const path = base ? `${base}.${f.path}` : f.path;
  const id = 'fk-' + path.replace(/\./g, '-');
  switch (f.type) {
    case 'toggle': {
      const wrap = h('div', { class: 'field', dataset: { path } }, h('div', { class: 'switch-row' }, h('span', { id: id + '-l', text: f.label }),
        switchBtn(!!get(st.data, path), f.label, v => setVal(path, v))));
      return wrap;
    }
    case 'select': {
      const sel = h('select', { class: 'select', id, dataset: { fk: id } }, f.options.map(([v, l]) => h('option', { value: v, text: l })));
      sel.value = get(st.data, path) || f.options[0][0];
      sel.addEventListener('change', () => setVal(path, sel.value));
      return fieldShell(f, path, id, sel);
    }
    case 'color': {
      const v = get(st.data, path) || '';
      const txt = h('input', { class: 'input', id, value: v, placeholder: '#e31e24', spellcheck: 'false', dataset: { fk: id } });
      const pick = h('input', { type: 'color', 'aria-label': f.label + ' picker', value: RX.color.test(v) && v.length === 7 ? v : '#000000' });
      pick.addEventListener('input', () => { txt.value = pick.value; setVal(path, pick.value); });
      txt.addEventListener('input', () => { setVal(path, txt.value.trim()); if (RX.color.test(txt.value.trim()) && txt.value.trim().length === 7) pick.value = txt.value.trim(); });
      return fieldShell(f, path, id, h('div', { class: 'color-row' }, pick, txt), txt);
    }
    case 'tags': return tagsEl(f, path, id);
    case 'image': return imageEl(f, path, id);
    case 'images': return imagesEl(f, path, id);
    case 'file': return fileEl(f, path, id);
    case 'videoview': return videoViewEl(f, path, id);
    case 'list': return listEl(f, path, id);
    default: return textEl(f, path, id);
  }
}
function fieldShell(f, path, id, control, input) {
  const err = h('span', { class: 'err-msg', id: id + '-e', role: 'alert' });
  const cnt = f.max && ['text', 'textarea'].includes(f.type) ? h('span', { class: 'count', id: id + '-c', 'aria-hidden': 'true' }) : null;
  const wrap = h('div', { class: 'field' + (isChanged(path) ? ' changed' : ''), dataset: { path } },
    h('div', { class: 'field-top' }, h('label', { class: 'field-label', for: id, text: f.label + (f.required ? '' : '') }), cnt),
    f.hint ? h('span', { class: 'hint', id: id + '-h', text: f.hint }) : null,
    control, err);
  const inp = input || control;
  if (inp && inp.setAttribute) inp.setAttribute('aria-describedby', [f.hint ? id + '-h' : '', id + '-e'].filter(Boolean).join(' '));
  wrap._check = (show = true) => {
    const msg = validateField(f, get(st.data, path));
    if (cnt) { const n = String(get(st.data, path) || '').length; cnt.textContent = `${n} / ${f.max}`; cnt.classList.toggle('over', n > f.max); }
    const vis = show && msg;
    wrap.classList.toggle('err', !!vis);
    err.replaceChildren(...(vis ? [ic('alert', 's14'), msg] : []));
    if (inp && inp.setAttribute) inp.setAttribute('aria-invalid', vis ? 'true' : 'false');
  };
  wrap._check(st.showErrors);
  return wrap;
}
function textEl(f, path, id) {
  const v = get(st.data, path) ?? '';
  const multi = f.type === 'textarea';
  const type = f.type === 'email' ? 'email' : f.type === 'url' ? 'url' : (f.type === 'date' || f.type === 'month') ? f.type : 'text';
  const inp = multi ? h('textarea', { class: 'textarea', id, rows: f.rows || 3, dataset: { fk: id } }) : h('input', { class: 'input', id, type, readonly: f.readonly, inputmode: f.type === 'email' ? 'email' : f.type === 'url' ? 'url' : null, autocomplete: 'off', spellcheck: ['email', 'url', 'handle'].includes(f.type) ? 'false' : null, placeholder: f.placeholder || (f.type === 'url' ? 'https://' : ''), dataset: { fk: id } });
  inp.value = v;
  const control = f.type === 'handle' ? h('div', { class: 'prefix' }, h('span', { text: '@' }), inp) : inp;
  const wrap = fieldShell(f, path, id, control, inp);
  let touched = false;
  inp.addEventListener('input', () => {
    let val = inp.value;
    if (f.type === 'handle') { val = val.replace(/^@+/, '').replace(/\s/g, ''); if (val !== inp.value) inp.value = val; }
    setVal(path, val);
    wrap._check(touched || st.showErrors);
    if (path.includes('.') && /\.\d+\./.test(path)) refreshItemHead(path);
  });
  inp.addEventListener('blur', () => {
    touched = true;
    let val = inp.value.trim();
    if (f.type === 'url' && val && !/^https?:\/\//i.test(val)) val = 'https://' + val.replace(/^\/+/, '');
    if (val !== inp.value) { inp.value = val; setVal(path, val); }
    wrap._check(true);
  });
  return wrap;
}
function refreshItemHead(path) {
  const m = path.match(/^(.*)\.(\d+)\.[^.]+$/); if (!m) return;
  const head = $(`[data-item="${CSS.escape(m[1] + '.' + m[2])}"]`, st.els.main); if (head && head._paint) head._paint();
}
function tagsEl(f, path, id) {
  const list = () => (get(st.data, path) || []).slice();
  const inp = h('input', { class: 'chip-input', id, placeholder: 'Add a word…', autocomplete: 'off', dataset: { fk: id }, enterkeyhint: 'done' });
  const box = h('div', { class: 'chips' });
  const paint = () => {
    box.replaceChildren(...list().map((w, i) => h('span', { class: 'chip' }, w, h('button', { type: 'button', 'aria-label': 'Remove ' + w, onclick: () => { const a = list(); a.splice(i, 1); setVal(path, a, { key: 'tags-rm' }); paint(); inp.focus(); announce(w + ' removed'); } }, ic('x', 's14')))), inp);
  };
  const addWord = () => {
    const words = inp.value.split(',').map(s => s.trim()).filter(Boolean);
    if (!words.length) return;
    const a = list();
    for (const w of words) { if (f.max && a.length >= f.max) { toast(`Up to ${f.max} here`); break; } if (!a.includes(w)) a.push(w); }
    inp.value = ''; setVal(path, a, { key: 'tags-add-' + Date.now() }); paint(); inp.focus();
  };
  inp.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ',') { e.preventDefault(); addWord(); }
    else if (e.key === 'Backspace' && !inp.value && list().length) { const a = list(); const w = a.pop(); setVal(path, a); paint(); inp.focus(); announce(w + ' removed'); }
  });
  inp.addEventListener('blur', addWord);
  box.addEventListener('click', e => { if (e.target === box) inp.focus(); });
  paint();
  const wrap = fieldShell(f, path, id, box, inp);
  return wrap;
}

/* ------------------------------------------------------------------ image fields */
function pickFiles({ accept = 'image/*', multiple = false } = {}) {
  return new Promise(res => {
    const i = h('input', { type: 'file', accept, multiple, class: 'sr' });
    i.addEventListener('change', () => { res(Array.from(i.files || [])); i.remove(); });
    document.body.append(i); i.click();
    setTimeout(() => window.addEventListener('focus', () => setTimeout(() => { if (document.contains(i) && !i.files.length) { i.remove(); res([]); } }, 800), { once: true }), 50);
  });
}
function dropTarget(el, onFiles) {
  el.addEventListener('dragover', e => { if (e.dataTransfer && Array.from(e.dataTransfer.types).includes('Files')) { e.preventDefault(); el.classList.add('over'); } });
  el.addEventListener('dragleave', () => el.classList.remove('over'));
  el.addEventListener('drop', e => { e.preventDefault(); el.classList.remove('over'); const fs = Array.from(e.dataTransfer.files || []); if (fs.length) onFiles(fs); });
}
async function loadBitmap(file) {
  if ('createImageBitmap' in window) { try { return await createImageBitmap(file, { imageOrientation: 'from-image' }); } catch {} }
  return new Promise((res, rej) => { const u = URL.createObjectURL(file); const im = new Image(); im.onload = () => { res(im); }; im.onerror = () => rej(new Error('bad')); im.src = u; });
}
async function processImage(file, f) {
  if (!/^image\//.test(file.type) && !/\.(jpe?g|png|webp|gif|heic|heif)$/i.test(file.name)) throw new Error('That file isn’t a photo');
  if (file.size > 25e6) throw new Error('That photo is over 25 MB — please pick a smaller one');
  let bmp;
  try { bmp = await loadBitmap(file); } catch { throw new Error('This photo format can’t be opened here — use JPG or PNG (on iPhone: Settings → Camera → Formats → Most Compatible)'); }
  const keepPng = f.kind === 'logo' || file.type === 'image/png' && f.kind === 'logo';
  const mime = keepPng || (file.type === 'image/png' && f.kind === 'logo') ? 'image/png' : 'image/jpeg';
  const ext = mime === 'image/png' ? 'png' : 'jpg';
  const draw = max => new Promise(res => {
    const sc = Math.min(1, max / Math.max(bmp.width, bmp.height));
    const w = Math.round(bmp.width * sc), hh = Math.round(bmp.height * sc);
    const cv = document.createElement('canvas'); cv.width = w; cv.height = hh;
    const cx = cv.getContext('2d');
    if (mime === 'image/jpeg') { cx.fillStyle = '#fff'; cx.fillRect(0, 0, w, hh); }
    cx.imageSmoothingQuality = 'high'; cx.drawImage(bmp, 0, 0, w, hh);
    cv.toBlob(b => res({ blob: b, w, h: hh }), mime, 0.85);
  });
  const big = await draw(C.imageMax);
  const small = f.kind === 'logo' ? null : await draw(C.imageSmall);
  return { ...big, small: small && small.blob, mime, ext, name: file.name, origSize: file.size };
}
async function addUpload(file, f) {
  const r = await processImage(file, f);
  const path = `${C.uploadDir}/${slug(file.name)}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}.${r.ext}`;
  const smallPath = r.small ? path.replace(/\.(\w+)$/, '-sm.$1') : null;
  const rec = { blob: r.blob, small: r.small, smallPath, mime: r.mime, name: r.name, size: r.blob.size, w: r.w, h: r.h };
  st.pending.set(path, { ...rec, url: URL.createObjectURL(r.blob) });
  idb.put(path, rec);
  return path;
}
/* upload size limit for a file field: an editable setting in the content (f.maxMBPath), else the schema default */
function maxMBOf(f) { const v = f.maxMBPath ? parseFloat(get(st.data, f.maxMBPath)) : NaN; return v > 0 ? v : (f.maxMB || 10); }
async function addFileUpload(file, f) {
  /* phones (WhatsApp, Telegram…) often hand over videos with an empty or odd MIME type, so also trust the file extension */
  const nameExt = (file.name.match(/\.(\w+)$/) || [, ''])[1].toLowerCase();
  const isVideo = f.accept && f.accept.includes('video'), isPdf = f.accept && f.accept.includes('pdf');
  let mime = file.type;
  if (isVideo && (!mime || mime === 'application/octet-stream' || /^video\/(mp4|x-m4v|quicktime)$/.test(mime) || ['mp4', 'm4v', 'mov'].includes(nameExt))) {
    if (!/^video\//.test(mime) || mime === 'video/quicktime' || mime === 'video/x-m4v') mime = 'video/mp4';
  } else if (isPdf && (!mime || mime === 'application/octet-stream') && nameExt === 'pdf') mime = 'application/pdf';
  else if (f.accept && !mime.match(f.accept.replace('*', '.*'))) throw new Error('Please choose a ' + (isPdf ? 'PDF' : isVideo ? 'MP4 video' : 'file of the right type'));
  const maxMB = maxMBOf(f);
  if (file.size > maxMB * 1e6) throw new Error('Keep files under ' + maxMB + ' MB');
  const ext = isVideo ? 'mp4' : (file.name.match(/\.(\w+)$/) || [, 'bin'])[1].toLowerCase();
  const path = `${C.uploadDir}/${slug(file.name)}-${Date.now().toString(36)}.${ext}`;
  const rec = { blob: file, mime, name: file.name, size: file.size };
  st.pending.set(path, { ...rec, url: URL.createObjectURL(file) });
  idb.put(path, rec);
  return path;
}
async function withBusy(el, fn) {
  const ov = h('div', { class: 'uploading', role: 'status' }, h('span', { class: 'spinner' }), h('span', { class: 'sr', text: 'Preparing photo' }));
  el && el.append(ov);
  try { return await fn(); } catch (e) { toast(e.message, { type: 'err', ms: 7000 }); return null; } finally { ov.remove(); }
}
function imgThumb(path, cls = '') {
  const img = h('img', { src: srcFor(path), alt: '', class: cls, loading: 'lazy', decoding: 'async' });
  applyFocus(img, path);
  img.addEventListener('error', () => img.classList.add('broken'));
  return img;
}
function imageEl(f, path, id) {
  const v = get(st.data, path);
  const logo = f.kind === 'logo';
  const replace = async () => { const [file] = await pickFiles(); if (!file) return; const p = await withBusy(box, () => addUpload(file, f)); if (p) { setVal(path, p, { rerender: true }); announce('Photo added — not published until you save'); } };
  let box;
  if (v) {
    const dot = h('span', { class: 'focus-dot' }); const [fx, fy] = focusOf(v).split(' '); dot.style.left = fx; dot.style.top = fy;
    box = h('button', { type: 'button', class: 'imgbox' + (logo ? ' logo' : ''), id, 'aria-label': logo ? f.label : `${f.label}: choose what always stays visible`, dataset: { fk: id }, onclick: () => logo ? replace() : openFocus(path, f) },
      imgThumb(v), logo ? null : dot, st.pending.has(v) ? h('span', { class: 'pending-badge', text: 'Not saved' }) : null);
    if (f.aspect && f.aspect[0] && !logo) box.style.aspectRatio = f.aspect[0].replace('/', ' / ');
  } else {
    box = h('button', { type: 'button', class: 'drop', id, dataset: { fk: id }, onclick: replace }, ic('upload', 's22'), 'Add ' + (logo ? 'logo' : 'photo'), h('small', { text: coarse ? 'Tap to choose' : 'Drop here or click' }));
    if (f.aspect && f.aspect[0]) box.style.aspectRatio = f.aspect[0].replace('/', ' / ');
  }
  dropTarget(box, async ([file]) => { const p = await withBusy(box, () => addUpload(file, f)); if (p) setVal(path, p, { rerender: true }); });
  const tools = v ? h('div', { class: 'row' },
    h('button', { type: 'button', class: 'btn sm', onclick: replace }, 'Replace'),
    h('button', { type: 'button', class: 'btn sm icon', 'aria-label': 'Remove ' + f.label, onclick: () => { setVal(path, '', { rerender: true }); toast('Photo removed', { action: { label: 'Undo', fn: undo } }); } }, ic('del', 's16'))) : null;
  const wrap = h('div', { class: 'field imgf' + (isChanged(path) ? ' changed' : ''), dataset: { path } },
    h('div', { class: 'field-top' }, h('label', { class: 'field-label', for: id, text: f.label })),
    box, v && !logo ? h('span', { class: 'hint', text: 'Tap the photo to choose what always stays visible' }) : f.hint ? h('span', { class: 'hint', text: f.hint }) : null, tools);
  return wrap;
}
function imagesEl(f, path, id) {
  const list = () => (get(st.data, path) || []).filter(Boolean);
  const grid = h('div', { class: 'imgs', role: 'list', 'aria-label': f.label });
  if (f.aspect && f.aspect[0]) grid.dataset.aspect = f.aspect[0];
  const ratio = (f.aspect && f.aspect[0] || '3/4').replace('/', ' / ');
  list().forEach((p, i) => {
    const cell = h('div', { class: 'cell', role: 'listitem', dataset: { idx: i } },
      h('button', { type: 'button', class: 'open', 'aria-label': `Photo ${i + 1}: set focus point`, onclick: () => openFocus(`${path}.${i}`, f, p) }, imgThumb(p)),
      gripBtn(`Move photo ${i + 1}`, i, list().length, (from, to) => moveIn(path, from, to, true)),
      h('button', { type: 'button', class: 'rm', 'aria-label': `Remove photo ${i + 1}`, onclick: () => { mutate(d => { const a = list(); a.splice(i, 1); set(d, path, a); }); toast('Photo removed', { action: { label: 'Undo', fn: undo } }); } }, ic('x', 's14')),
      st.pending.has(p) ? h('span', { class: 'pending-badge', text: 'New' }) : null);
    cell.style.aspectRatio = ratio;
    grid.append(cell);
  });
  const full = f.max && list().length >= f.max;
  if (!full) {
    const add = async files => {
      const room = f.max ? f.max - list().length : files.length;
      const picked = files.slice(0, room);
      if (files.length > room) toast(`Only ${room} more fit here`);
      const added = [];
      for (const file of picked) { const p = await withBusy(dz, () => addUpload(file, f)); if (p) added.push(p); }
      if (added.length) mutate(d => set(d, path, [...list(), ...added]));
    };
    const dz = h('button', { type: 'button', class: 'drop', id, dataset: { fk: id }, onclick: async () => add(await pickFiles({ multiple: true })) }, ic('plus', 's22'), 'Add', h('small', { text: coarse ? 'Tap to choose' : 'or drop photos' }));
    dz.style.aspectRatio = ratio;
    dropTarget(dz, add);
    grid.append(dz);
  }
  sortable(grid, '.cell', (from, to) => moveIn(path, from, to, true));
  return h('div', { class: 'field' + (isChanged(path) ? ' changed' : ''), dataset: { path } },
    h('div', { class: 'field-top' }, h('span', { class: 'field-label', text: f.label }), h('span', { class: 'count', text: f.max ? `${list().length} / ${f.max}` : String(list().length) })),
    f.hint ? h('span', { class: 'hint', text: f.hint }) : h('span', { class: 'hint', text: 'Drag to reorder · tap a photo to set its focus point' }), grid);
}
function fileEl(f, path, id) {
  const v = get(st.data, path);
  const pick = async () => { const [file] = await pickFiles({ accept: f.accept }); if (!file) return; try { const p = await addFileUpload(file, f); setVal(path, p, { rerender: true }); } catch (e) { toast(e.message, { type: 'err' }); } };
  const pend = v && st.pending.get(v);
  const body = v ? h('div', { class: 'filef' }, ic('file', 's22'), h('span', { class: 'name', text: pend ? pend.name : v.split('/').pop() }), pend ? h('span', { class: 'pill changed', text: 'Not saved' }) : h('a', { class: 'btn sm', href: srcFor(v), target: '_blank', rel: 'noopener' }, 'Open'),
    h('button', { type: 'button', class: 'btn sm', onclick: pick }, 'Replace'), h('button', { type: 'button', class: 'btn sm icon', 'aria-label': 'Remove file', onclick: () => setVal(path, '', { rerender: true }) }, ic('del', 's16')))
    : h('button', { type: 'button', class: 'drop', id, dataset: { fk: id }, onclick: pick }, ic('upload', 's22'), 'Upload ' + (f.accept && f.accept.includes('pdf') ? 'PDF' : f.accept && f.accept.includes('video') ? 'video' : 'file'), h('small', { text: 'Up to ' + maxMBOf(f) + ' MB' }));
  if (!v) dropTarget(body, async ([file]) => { try { const p = await addFileUpload(file, f); setVal(path, p, { rerender: true }); } catch (e) { toast(e.message, { type: 'err' }); } });
  return h('div', { class: 'field' + (isChanged(path) ? ' changed' : ''), dataset: { path } }, h('div', { class: 'field-top' }, h('span', { class: 'field-label', text: f.label })), f.hint ? h('span', { class: 'hint', text: f.hint }) : null, body);
}

/* ------------------------------------------------------------------ video view (which part of the video stays visible) */
function videoViewEl(f, path, id) {
  const vp = get(st.data, f.videoPath);
  const wrap = h('div', { class: 'field' + (isChanged(path) ? ' changed' : ''), dataset: { path } }, h('div', { class: 'field-top' }, h('span', { class: 'field-label', text: f.label })));
  if (f.hint) wrap.append(h('span', { class: 'hint', text: f.hint }));
  if (!vp) { wrap.append(h('span', { class: 'hint', text: 'Upload a background video above, then choose its view here.' })); return wrap; }
  let pos = (get(st.data, path) || '50% 50%').split(' ').map(parseFloat); if (pos.length < 2 || pos.some(isNaN)) pos = [50, 50];
  const src = srcFor(vp);
  const vid = h('video', { src, muted: true, playsinline: true, preload: 'auto', 'aria-hidden': 'true', tabindex: '-1' }); vid.muted = true;
  const dot = h('div', { class: 'focus-dot' });
  const pick = h('div', { class: 'vfocus-pick', role: 'slider', tabindex: '0', id, dataset: { fk: id }, 'aria-label': f.label + '. Use arrow keys to move.' }, vid, dot);
  const cv = h('video', { src, muted: true, loop: true, autoplay: true, playsinline: true, 'aria-hidden': 'true', tabindex: '-1' }); cv.muted = true;
  const crop = h('div', { class: 'vfocus-crop' }, cv); crop.style.aspectRatio = f.shape === 'mobile' ? '9 / 16' : '16 / 9';
  if (f.shape === 'mobile') crop.classList.add('tall');
  const css = () => `${Math.round(pos[0])}% ${Math.round(pos[1])}%`;
  const paint = () => { dot.style.left = pos[0] + '%'; dot.style.top = pos[1] + '%'; cv.style.objectPosition = css(); pick.setAttribute('aria-valuetext', `${Math.round(pos[0])}% across, ${Math.round(pos[1])}% down`); };
  const commit = () => setVal(path, css() === '50% 50%' ? '' : css(), { key: 'vf-' + path });
  const fromEvent = e => { const r = vid.getBoundingClientRect(); pos = [Math.min(100, Math.max(0, (e.clientX - r.left) / r.width * 100)), Math.min(100, Math.max(0, (e.clientY - r.top) / r.height * 100))]; paint(); };
  let drag = false;
  pick.addEventListener('pointerdown', e => { drag = true; pick.setPointerCapture(e.pointerId); fromEvent(e); });
  pick.addEventListener('pointermove', e => { if (drag) fromEvent(e); });
  pick.addEventListener('pointerup', () => { if (drag) { drag = false; commit(); } });
  pick.addEventListener('keydown', e => {
    const step = e.shiftKey ? 10 : 2, k = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }[e.key];
    if (k) { e.preventDefault(); pos = [Math.min(100, Math.max(0, pos[0] + k[0])), Math.min(100, Math.max(0, pos[1] + k[1]))]; paint(); commit(); }
  });
  vid.addEventListener('loadedmetadata', () => { if (vid.videoWidth && vid.videoHeight) { pick.style.aspectRatio = vid.videoWidth + ' / ' + vid.videoHeight; if (vid.videoHeight > vid.videoWidth) pick.style.width = 'min(220px, 100%)'; } });
  vid.addEventListener('loadeddata', () => { try { vid.currentTime = 0.1; } catch {} });
  const reset = h('button', { type: 'button', class: 'btn sm', onclick: () => { pos = [50, 50]; paint(); commit(); } }, 'Centre it');
  wrap.append(h('div', { class: 'vfocus' }, h('div', { class: 'vfocus-col' }, h('small', { text: 'Tap the part that must stay visible' }), pick), h('div', { class: 'vfocus-col' }, h('small', { text: f.shape === 'mobile' ? 'How it looks on a phone' : 'How it looks on a computer' }), crop, reset)));
  paint();
  return wrap;
}

/* ------------------------------------------------------------------ focus-point modal */
function openFocus(path, f, value) {
  const imgPath = value || get(st.data, path);
  if (!imgPath) return;
  let pos = focusOf(imgPath).split(' ').map(parseFloat);
  const big = h('img', { src: srcFor(imgPath), alt: '', draggable: 'false' });
  const dot = h('span', { class: 'focus-dot' });
  const tag = h('span', { class: 'sr' });
  const pick = h('div', { class: 'focus-pick', role: 'slider', tabindex: '0', 'aria-label': 'Focus point. Use arrow keys to move.', 'aria-valuetext': '' }, big, dot, tag);
  const shapes = (f.aspect && f.aspect.length ? f.aspect : ['3/4']).map(a => {
    const im = h('img', { src: srcFor(imgPath), alt: '' });
    const box = h('div', null, im); box.style.aspectRatio = a.replace('/', ' / ');
    const [w, hh] = a.split('/').map(Number);
    return { im, el: h('div', { class: 'shape' + (w / hh > 1.2 ? ' wide' : '') }, box, h('span', { text: shapeName(a) })) };
  });
  const paint = () => {
    const r = big.getBoundingClientRect(), pr = pick.getBoundingClientRect();
    dot.style.left = (r.left - pr.left + r.width * pos[0] / 100) + 'px';
    dot.style.top = (r.top - pr.top + r.height * pos[1] / 100) + 'px';
    const css = `${Math.round(pos[0])}% ${Math.round(pos[1])}%`;
    shapes.forEach(s => { s.im.style.objectPosition = css; });
    pick.setAttribute('aria-valuetext', `${Math.round(pos[0])}% across, ${Math.round(pos[1])}% down`);
  };
  const fromEvent = e => {
    const r = big.getBoundingClientRect();
    pos = [Math.min(100, Math.max(0, (e.clientX - r.left) / r.width * 100)), Math.min(100, Math.max(0, (e.clientY - r.top) / r.height * 100))];
    paint();
  };
  let dragging = false;
  pick.addEventListener('pointerdown', e => { dragging = true; pick.setPointerCapture(e.pointerId); fromEvent(e); });
  pick.addEventListener('pointermove', e => { if (dragging) fromEvent(e); });
  pick.addEventListener('pointerup', () => { dragging = false; });
  pick.addEventListener('keydown', e => {
    const step = e.shiftKey ? 10 : 2;
    const k = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }[e.key];
    if (k) { e.preventDefault(); pos = [Math.min(100, Math.max(0, pos[0] + k[0])), Math.min(100, Math.max(0, pos[1] + k[1]))]; paint(); }
  });
  big.addEventListener('load', paint);
  const p = st.pending.get(imgPath);
  const info = h('div', { class: 'info' });
  const setInfo = (w, hh, size) => info.replaceChildren(`${w ? w + ' × ' + hh + 'px' : ''}${size ? ' · ' + fmtBytes(size) : ''}${p ? ' · not saved yet' : ''}${p && p.small ? ` · a smaller copy is made for phones` : ''}`);
  if (p) setInfo(p.w, p.h, p.size); else big.addEventListener('load', () => setInfo(big.naturalWidth, big.naturalHeight));
  const replaceBtn = h('button', { type: 'button', class: 'btn', onclick: async () => {
    const [file] = await pickFiles(); if (!file) return;
    const np = await withBusy(pick, () => addUpload(file, f)); if (!np) return;
    setVal(path, np, { rerender: true }); m.close(); openFocus(path, f);
  } }, ic('upload', 's16'), 'Replace photo');
  const removeBtn = h('button', { type: 'button', class: 'btn text danger', onclick: () => {
    if (/\.\d+$/.test(path) && Array.isArray(get(st.data, path.replace(/\.\d+$/, '')))) { const lp = path.replace(/\.\d+$/, ''), i = +path.split('.').pop(); mutate(d => { const a = get(d, lp).slice(); a.splice(i, 1); set(d, lp, a); }); }
    else setVal(path, '', { rerender: true });
    m.close(); toast('Photo removed', { action: { label: 'Undo', fn: undo } });
  } }, ic('del', 's16'), 'Remove');
  const done = h('button', { type: 'button', class: 'btn primary', onclick: () => {
    const css = `${Math.round(pos[0])}% ${Math.round(pos[1])}%`;
    if (css !== focusOf(imgPath)) mutate(d => { d.focus = { ...(d.focus || {}) }; if (css === '50% 50%') delete d.focus[imgPath]; else d.focus[imgPath] = css; }, { key: 'focus-' + imgPath });
    m.close();
  } }, ic('check', 's16'), 'Done');
  const title = (findItemTitle(path) || f.label) + ' — photo';
  const m = openModal({ title, sheet: true, body: h('div', { class: 'focus-grid' },
    h('div', null, pick, h('p', { class: 'hint', text: 'Tap or drag to the part that must always stay visible (a face, the product).' })),
    h('div', { class: 'group' }, h('b', { text: 'How it will look on your site' }), h('div', { class: 'shapes' }, shapes.map(s => s.el)), info)),
    foot: [replaceBtn, removeBtn, h('span', { class: 'grow' }), done] });
  requestAnimationFrame(paint);
  setTimeout(paint, 200);
}
function shapeName(a) { return { '9/16': 'Reel card', '1/1': 'Square', '16/9': 'Wide banner', '3/4': 'Portrait', '4/5': 'Portrait', '29/40': 'Service card', '3/2': 'Logo' }[a] || a.replace('/', ':'); }
function findItemTitle(path) {
  const m = path.match(/^(.*)\.(\d+)\.[^.]+$/); if (!m) return '';
  const f = findField(m[1]); const it = get(st.data, m[1] + '.' + m[2]);
  return f && it ? it[f.itemTitle] : '';
}
function findField(path) { for (const sec of SECTIONS) for (const f of allFields(sec)) if (f.path === path) return f; return null; }

/* ------------------------------------------------------------------ lists */
function moveIn(path, from, to, rerender = true) {
  if (from === to) return;
  mutate(d => { const a = (get(d, path) || []).slice(); const [x] = a.splice(from, 1); a.splice(to, 0, x); set(d, path, a); }, { rerender });
  const o = st.open[path]; if (o === from) st.open[path] = to;
  announce(`Moved to position ${to + 1}`);
}
function gripBtn(label, i, n, onMove) {
  const b = h('button', { type: 'button', class: 'grip', 'aria-label': label + ` (position ${i + 1} of ${n}). Use arrow keys to move.`, dataset: { grip: '1', fk: 'grip-' + label } }, ic('grip', 's16'));
  b.addEventListener('keydown', e => {
    const d = { ArrowUp: -1, ArrowLeft: -1, ArrowDown: 1, ArrowRight: 1 }[e.key];
    if (d == null) return;
    e.preventDefault();
    const to = i + d; if (to < 0 || to >= n) return;
    onMove(i, to);
    requestAnimationFrame(() => { const g = $$('[data-grip]', st.els.main).find(x => x.getAttribute('aria-label').startsWith(label.replace(/\d+$/, String(to + 1)))); (g || b).focus(); });
  });
  return b;
}
/* pointer-based drag (mouse + touch) that moves items live */
function sortable(container, itemSel, onDrop) {
  container.addEventListener('pointerdown', e => {
    const grip = e.target.closest('[data-grip]'); if (!grip || !container.contains(grip)) return;
    const item = grip.closest(itemSel); if (!item || item.parentElement !== container) return;
    e.preventDefault();
    const items = () => $$(':scope > ' + itemSel, container);
    const from = items().indexOf(item);
    const start = { x: e.clientX, y: e.clientY };
    let origin = item.getBoundingClientRect();
    let moved = false;
    item.setPointerCapture && grip.setPointerCapture(e.pointerId);
    const move = ev => {
      const dx = ev.clientX - start.x, dy = ev.clientY - start.y;
      if (!moved && Math.hypot(dx, dy) < 6) return;
      if (!moved) { moved = true; item.classList.add('dragging'); document.body.classList.add('is-dragging'); }
      const others = items().filter(x => x !== item);
      let idx = others.findIndex(o => { const r = o.getBoundingClientRect(); const horizontal = r.top < ev.clientY && r.bottom > ev.clientY; return horizontal ? ev.clientX < r.left + r.width / 2 && ev.clientY < r.bottom : ev.clientY < r.top + r.height / 2; });
      if (idx === -1) idx = others.length;
      const cur = items().indexOf(item);
      if (idx !== cur) {
        const ref = others[idx] || null;
        if (ref) container.insertBefore(item, ref);
        else { const last = others[others.length - 1]; last ? last.after(item) : null; }
        item.style.transform = 'none';
        const now = item.getBoundingClientRect();
        start.x += now.left - origin.left; start.y += now.top - origin.top; origin = now;
      }
      item.style.transform = `translate(${ev.clientX - start.x}px, ${ev.clientY - start.y}px)`;
      if (ev.clientY < 70) window.scrollBy(0, -12); else if (ev.clientY > innerHeight - 140) window.scrollBy(0, 12);
    };
    const up = () => {
      grip.removeEventListener('pointermove', move); grip.removeEventListener('pointerup', up); grip.removeEventListener('pointercancel', up);
      document.body.classList.remove('is-dragging');
      item.classList.remove('dragging'); item.style.transform = '';
      if (!moved) return;
      const to = items().indexOf(item);
      if (to !== from) onDrop(from, to); else renderMain();
    };
    grip.addEventListener('pointermove', move);
    grip.addEventListener('pointerup', up);
    grip.addEventListener('pointercancel', up);
  });
}
function blankItem(f) { const o = {}; f.fields.forEach(sf => { o[sf.path] = sf.type === 'toggle' ? false : sf.type === 'tags' || sf.type === 'images' ? [] : ''; }); return o; }
function listEl(f, path, id) {
  const arr = get(st.data, path) || [];
  const full = f.max && arr.length >= f.max;
  const add = async () => {
    if (full) return;
    mutate(d => set(d, path, [...(get(d, path) || []), blankItem(f)]), { rerender: !f.cards });
    const i = (get(st.data, path) || []).length - 1;
    if (f.cards) { renderMain(); openItemModal(f, path, i, true); }
    else { st.open[path] = i; renderMain(); setTimeout(() => { const el = $(`#fk-${path.replace(/\./g, '-')}-${i}-${f.fields[0].path}`); el && el.focus(); }, 30); }
  };
  const removeItem = i => {
    const t = (arr[i] && arr[i][f.itemTitle]) || 'Item';
    mutate(d => { const a = (get(d, path) || []).slice(); a.splice(i, 1); set(d, path, a); });
    st.open[path] = null;
    toast(`${t} removed`, { action: { label: 'Undo', fn: undo } });
  };
  const head = h('div', { class: 'group-title' }, h('span', null, f.label, h('span', { class: 'muted', text: arr.length > 1 ? ' · drag to reorder' : '' })),
    !full && !f.cards ? h('button', { type: 'button', class: 'addlink', onclick: add }, ic('plus', 's14'), 'Add ' + singular(f.label)) : h('span', { class: 'count', text: f.max ? `${arr.length} / ${f.max}` : '' }));

  if (f.cards) {
    const cover = f.fields.find(x => x.path === f.itemImage);   // the card shape follows the cover image, not other images (e.g. a logo)
    const grid = h('div', { class: 'cards' + (f.logo ? ' logos' : '') + (cover && cover.aspect && cover.aspect[0] === '1/1' && !f.logo ? ' square' : ''), role: 'list', 'aria-label': f.label });
    arr.forEach((it, i) => {
      const img = f.itemImage && it[f.itemImage];
      const missingLink = f.fields.some(x => x.path === 'link') && !it.link;
      const card = h('div', { class: 'rcard', role: 'listitem' },
        h('button', { type: 'button', class: 'cover', 'aria-label': 'Edit ' + (it[f.itemTitle] || singular(f.label) + ' ' + (i + 1)), onclick: () => openItemModal(f, path, i) },
          img ? imgThumb(img) : h('span', { class: 'missing' }, ic('upload', 's22'), f.logo ? 'Add a logo' : 'Add a cover')),
        gripBtn(`Move ${it[f.itemTitle] || 'item'} ${i + 1}`, i, arr.length, (a, b) => moveIn(path, a, b)),
        h('button', { type: 'button', class: 'meta', tabindex: '-1', onclick: () => openItemModal(f, path, i) },
          h('b', { text: it[f.itemTitle] || 'Untitled' }),
          f.itemSub ? h('span', { text: it[f.itemSub] || '—' }) : null,
          missingLink ? h('span', { class: 'warn', text: 'No link yet' }) : null));
      grid.append(card);
    });
    if (!full) { const t = h('button', { type: 'button', class: 'addtile', onclick: add }, ic('plus', 's26'), 'Add ' + singular(f.label), h('span', { text: f.itemImage ? (coarse ? 'Tap to add' : 'Click, or drop a photo here') : '' }));
      if (f.itemImage) dropTarget(t, async ([file]) => {
        const imgF = f.fields.find(x => x.path === f.itemImage);
        const p = await withBusy(t, () => addUpload(file, imgF)); if (!p) return;
        mutate(d => set(d, path, [...(get(d, path) || []), { ...blankItem(f), [f.itemImage]: p }]));
        openItemModal(f, path, (get(st.data, path) || []).length - 1, true);
      });
      grid.append(t); }
    sortable(grid, '.rcard', (a, b) => moveIn(path, a, b));
    return h('div', { class: 'card', dataset: { path } }, head, f.hint ? h('span', { class: 'hint', text: f.hint }) : null, grid);
  }

  const list = h('div', { class: 'list', role: 'list', 'aria-label': f.label });
  arr.forEach((it, i) => {
    const open = st.open[path] === i;
    const ip = `${path}.${i}`;
    const imgF = f.itemImage && f.fields.find(x => x.path === f.itemImage);
    const th = h('span', { class: 'thumb' });
    const tx = h('span', { class: 'tx' });
    const pillSlot = h('span');
    const opener = h('button', { type: 'button', class: 'item-open', 'aria-expanded': String(open), 'aria-controls': 'body-' + id + '-' + i, onclick: () => { st.open[path] = open ? null : i; renderMain(); } }, th, tx, pillSlot, ic('chev', 's16 chev'));
    opener._paint = () => {
      const cur = get(st.data, ip) || {};
      const im = f.itemImage && cur[f.itemImage];
      th.replaceChildren(im ? imgThumb(im, 'thumb') : ic(secById(st.route.id) ? secById(st.route.id).icon : 'spark', 's16'));
      if (im) th.className = 'thumb-wrap';
      tx.replaceChildren(...[h('b', { text: cur[f.itemTitle] || 'Untitled' }), f.itemSub && !open ? h('span', { text: cur[f.itemSub] || '' }) : null].filter(Boolean));
      pillSlot.replaceChildren(isChanged(ip) ? pill('changed') : '');
    };
    opener.dataset.item = ip; opener._paint();
    const item = h('div', { class: 'item' + (open ? ' open' : ''), role: 'listitem' },
      h('div', { class: 'item-head' }, gripBtn(`Move ${it[f.itemTitle] || 'item'} ${i + 1}`, i, arr.length, (a, b) => moveIn(path, a, b)), opener));
    if (open) {
      const fields = f.fields.filter(x => x !== imgF).map(sf => fieldEl(sf, ip));
      item.append(h('div', { class: 'item-body' + (imgF ? '' : ' noimg'), id: 'body-' + id + '-' + i },
        imgF ? fieldEl(imgF, ip) : null, h('div', { class: 'fields' }, fields),
        h('div', { class: 'item-tools' },
          h('button', { type: 'button', class: 'btn sm text danger', onclick: () => removeItem(i) }, ic('del', 's16'), 'Remove'),
          h('button', { type: 'button', class: 'btn sm', onclick: () => { st.open[path] = null; renderMain(); } }, 'Done'))));
    }
    list.append(item);
  });
  if (!arr.length) list.append(h('p', { class: 'empty-note', text: 'Nothing here yet.' }));
  sortable(list, '.item', (a, b) => moveIn(path, a, b));
  return h('div', { class: 'group', dataset: { path } }, head, f.hint ? h('span', { class: 'hint', text: f.hint }) : null, list);
}
const singular = l => l.toLowerCase().replace(/ies$/, 'y').replace(/s$/, '');
function openItemModal(f, path, i, isNew) {
  const ip = `${path}.${i}`;
  const body = h('div', { class: 'fgrid' }, f.fields.map(sf => h('div', { class: ['textarea', 'image', 'images', 'tags'].includes(sf.type) ? 'full' : '' }, fieldEl(sf, ip))));
  const m = openModal({
    title: (get(st.data, ip + '.' + f.itemTitle) || (isNew ? 'New ' + singular(f.label) : singular(f.label))),
    body, cls: '', onClose: () => renderMain(),
    foot: [h('button', { type: 'button', class: 'btn text danger', onclick: () => { m.close(); const t = get(st.data, ip + '.' + f.itemTitle) || 'Item'; mutate(d => { const a = (get(d, path) || []).slice(); a.splice(i, 1); set(d, path, a); }); toast(`${t} removed`, { action: { label: 'Undo', fn: undo } }); } }, ic('del', 's16'), 'Remove'),
      h('span', { class: 'grow' }),
      h('button', { type: 'button', class: 'btn primary', onclick: () => m.close() }, ic('check', 's16'), 'Done')],
  });
  // image fields inside the modal re-render the main view; refresh modal body in place
  const refresh = () => { if (!document.contains(m.modal)) return; const nb = h('div', { class: 'fgrid' }, f.fields.map(sf => h('div', { class: ['textarea', 'image', 'images', 'tags'].includes(sf.type) ? 'full' : '' }, fieldEl(sf, ip)))); body.replaceWith(nb); };
  m.modal.addEventListener('click', e => { if (e.target.closest('.imgf .btn, .imgf .drop')) setTimeout(refresh, 600); });
  const obs = new MutationObserver(() => {});
  obs.disconnect();
  st._modalRefresh = refresh;
}

/* ------------------------------------------------------------------ save bar */
function updateSavebar() {
  const bar = st.els.savebar; if (!bar) return;
  const ch = changes();
  const n = ch.length;
  const secs = [...new Set(ch.map(c => c.sec.label))];
  if (!n && !st.saving) { bar.classList.add('hide'); bar.replaceChildren(); return; }
  bar.classList.remove('hide');
  const errs = st.showErrors ? allErrors() : [];
  bar.classList.toggle('errs', !!errs.length);
  const go = h('button', { type: 'button', class: 'sbtn go', disabled: st.saving || !st.online, onclick: save, 'aria-keyshortcuts': 'Control+S Meta+S' },
    st.saving ? h('span', { class: 'spinner' }) : ic(st.online ? 'cloud' : 'off', 's16'), h('span', { class: 'lbl-go', text: st.saving ? 'Publishing…' : st.online ? 'Save & publish' : 'Offline' }), h('span', { class: 'lbl-short', text: st.saving ? 'Saving…' : st.online ? 'Save' : 'Offline' }));
  bar.replaceChildren(
    h('span', { class: 'pdot' }),
    h('b', { text: errs.length ? plural(errs.length, 'thing') + ' to fix' : plural(n, 'unsaved change') }),
    h('span', { class: 'where', text: errs.length ? errs.slice(0, 2).map(e => e.label).join(', ') : 'in ' + secs.slice(0, 3).join(', ') + (secs.length > 3 ? ` +${secs.length - 3}` : '') }),
    h('span', { class: 'grow' }),
    h('button', { type: 'button', class: 'sbtn', disabled: !st.undo.length || st.saving, onclick: undo, 'aria-label': 'Undo last change', 'aria-keyshortcuts': 'Control+Z Meta+Z' }, ic('undo', 's16'), h('span', { class: 'lbl', text: 'Undo' })),
    h('button', { type: 'button', class: 'sbtn discard', disabled: st.saving, onclick: discard }, 'Discard'),
    go);
}
async function discard() {
  if (!await confirmBox('Discard your changes?', `This throws away ${plural(changes().length, 'unsaved change')}. The live site is not affected.`, 'Discard', true)) return;
  snapshot('discard');
  st.data = clone(st.base); st.showErrors = false;
  for (const [, p] of st.pending) URL.revokeObjectURL(p.url);
  st.pending.clear(); clearDraft();
  renderMain(); renderNav(); updateSavebar(); schedulePreview();
  toast('Changes discarded', { action: { label: 'Undo', fn: undo } });
}

/* ------------------------------------------------------------------ save & publish (one commit, via the Git Data API) */
function usedPaths(d) {
  const s = JSON.stringify(d);
  return [...st.pending.keys()].filter(p => s.includes(JSON.stringify(p)));
}
function commitMessage(ch) {
  const secs = [...new Set(ch.map(c => c.sec.label))];
  return `Admin: ${secs.join(', ')} (${plural(ch.length, 'change')})`;
}
async function save() {
  if (st.saving) return;
  if (!st.online) { toast('You are offline — your changes are kept on this device'); return; }
  const errs = allErrors();
  if (errs.length) { st.showErrors = true; renderMain(); updateSavebar(); showErrors(errs); return; }
  const ch = changes();
  if (!ch.length) return;
  st.saving = true; updateSavebar();
  try {
    let attempt = 0, result;
    while (attempt < 2) {
      try { result = await commitOnce(ch); break; }
      catch (e) { if (e.status === 422 && attempt === 0) { attempt++; continue; } throw e; }
    }
    // success
    st.base = clone(st.data); st.baseSha = result.contentSha; st.showErrors = false;
    for (const p of result.uploaded) { const x = st.pending.get(p); if (x) st.recent.set(p, x.url); st.pending.delete(p); }   // keep showing local copies until the site has rebuilt
    clearDraft();
    st.publish = { sha: result.commitSha, started: Date.now(), state: 'building' };
    st.saving = false;
    renderMain(); renderNav(); updateSavebar(); schedulePreview(true);
    showPublishSheet();
    watchPublish();
    fetchCommits().then(() => { if (st.route.view === 'dash') renderMain(); });
  } catch (e) {
    st.saving = false; updateSavebar();
    if (e.status === 401) { toast('Your GitHub key has expired. Your changes are kept — add a new key to save.', { type: 'err', ms: 9000 }); }
    else toast('Couldn’t save: ' + e.message + ' — your changes are kept on this device.', { type: 'err', ms: 9000, action: { label: 'Try again', fn: save } });
  }
}
async function commitOnce(ch) {
  const ref = await gh(`${R()}/git/ref/heads/${encodeURIComponent(st.repo.branch)}`);
  const headSha = ref.object.sha;
  const head = await gh(`${R()}/git/commits/${headSha}`);
  // Has content.json changed on GitHub since we loaded it? Then put our changes on top of the latest version.
  const latest = await gh(`${R()}/contents/${C.contentPath}?ref=${headSha}`);
  let out = st.data;
  if (latest.sha !== st.baseSha) {
    const remote = JSON.parse(latest.content ? b64ToText(latest.content) : b64ToText((await gh(`${R()}/git/blobs/${latest.sha}`)).content));
    out = clone(remote);
    for (const c of ch) {
      if (c.focus) { out.focus = { ...(out.focus || {}) }; const fv = (st.data.focus || {})[c.fkey]; if (fv === undefined) delete out.focus[c.fkey]; else out.focus[c.fkey] = fv; continue; }
      const v = get(st.data, c.path); if (v === undefined) del(out, c.path); else set(out, c.path, clone(v));
    }
    st.data = out; st.base = remote; st.baseSha = latest.sha;
    toast('The site was changed somewhere else — your edits were added on top of it', { ms: 6000 });
  }
  const uploaded = usedPaths(out);
  const tree = [];
  for (const p of uploaded) {
    const x = st.pending.get(p);
    const b = await gh(`${R()}/git/blobs`, { method: 'POST', body: { content: await blobToB64(x.blob), encoding: 'base64' } });
    tree.push({ path: p, mode: '100644', type: 'blob', sha: b.sha });
    if (x.small && x.smallPath) {
      const bs = await gh(`${R()}/git/blobs`, { method: 'POST', body: { content: await blobToB64(x.small), encoding: 'base64' } });
      tree.push({ path: x.smallPath, mode: '100644', type: 'blob', sha: bs.sha });
    }
  }
  const json = JSON.stringify(out, null, 2) + '\n';
  const jb = await gh(`${R()}/git/blobs`, { method: 'POST', body: { content: json, encoding: 'utf-8' } });
  tree.push({ path: C.contentPath, mode: '100644', type: 'blob', sha: jb.sha });
  const t = await gh(`${R()}/git/trees`, { method: 'POST', body: { base_tree: head.tree.sha, tree } });
  const c = await gh(`${R()}/git/commits`, { method: 'POST', body: { message: commitMessage(ch), tree: t.sha, parents: [headSha] } });
  await gh(`${R()}/git/refs/heads/${encodeURIComponent(st.repo.branch)}`, { method: 'PATCH', body: { sha: c.sha, force: false } });
  return { commitSha: c.sha, contentSha: jb.sha, uploaded };
}
function showErrors(errs) {
  const m = openModal({ title: 'A few things to fix first', cls: 'sm', body: h('ul', { class: 'errlist' }, errs.map(e => h('li', null,
    h('button', { type: 'button', class: 'link', onclick: () => { m.close(); goToField(e); } }, e.sec.label + ' — ' + e.label), h('div', { class: 'hint', text: e.msg })))),
    foot: [h('button', { type: 'button', class: 'btn primary', onclick: () => { m.close(); goToField(errs[0]); } }, 'Fix the first one')] });
}
function goToField(e) {
  if (e.list) st.open[e.list] = e.index;
  location.hash = `#/s/${e.sec.id}/${e.gi || 0}`;
  setTimeout(() => {
    if (e.list) { const f = findField(e.list); if (f && f.cards) { openItemModal(f, e.list, e.index); } }
    setTimeout(() => {
      const el = document.getElementById('fk-' + e.path.replace(/\./g, '-'));
      if (el) { el.scrollIntoView({ block: 'center', behavior: 'smooth' }); el.focus({ preventScroll: true }); }
    }, 60);
  }, 60);
}

/* ------------------------------------------------------------------ publishing status */
let pubSheet = null;
function showPublishSheet() {
  const bar = h('div', { class: 'progress green', role: 'progressbar', 'aria-valuemin': 0, 'aria-valuemax': 100, 'aria-label': 'Publishing' }, h('i'));
  const note = h('span', { class: 'muted', text: 'Publishing…' });
  const icon = h('span', { class: 'sheet-ok' }, ic('check', 's32'));
  const titleEl = h('h2', { text: 'Saved!' });
  const line = h('p', { class: 'muted' }, 'Your site updates in about ', h('b', { text: '1–2 minutes' }), '.');
  pubSheet = openModal({ label: 'Saved', cls: 'sm', center: true, sheet: true,
    body: [icon, titleEl, line, bar, note],
    foot: [h('button', { type: 'button', class: 'btn', onclick: () => pubSheet && pubSheet.close() }, 'Keep editing'), h('a', { class: 'btn dark', href: C.siteUrl, target: '_blank', rel: 'noopener' }, ic('out', 's16'), 'View site')],
    onClose: () => { pubSheet = null; } });
  pubSheet.paint = () => {
    const p = st.publish; if (!p) return;
    const secs = Math.round((Date.now() - p.started) / 1000);
    const pct = p.state === 'built' ? 100 : Math.min(95, secs / 90 * 100);
    $('i', bar).style.width = pct + '%'; bar.setAttribute('aria-valuenow', Math.round(pct));
    if (p.state === 'built') { note.textContent = 'Live now ✓'; line.replaceChildren('Your changes are on ', h('b', { text: hostName() }), '.'); }
    else if (p.state === 'error') { note.textContent = 'GitHub reported a problem building the site — check the Actions tab on GitHub.'; icon.className = 'sheet-ok err'; icon.replaceChildren(ic('alert', 's32')); }
    else note.textContent = `Publishing… ${secs} s`;
  };
  pubSheet.paint();
}
async function watchPublish() {
  const p = st.publish; if (!p) return;
  let usePages = true;
  const tick = async () => {
    if (st.publish !== p) return;
    const secs = (Date.now() - p.started) / 1000;
    if (usePages && secs > 8 && Math.round(secs) % 10 < 2) {
      try {
        const b = await gh(`${R()}/pages/builds/latest`);
        if (b && b.commit === p.sha) { if (b.status === 'built') p.state = 'built'; else if (b.status === 'errored') p.state = 'error'; }
      } catch { usePages = false; }
    }
    if (!usePages && secs > 100) p.state = 'built';
    if (secs > 300 && p.state === 'building') p.state = 'built';
    pubSheet && pubSheet.paint && pubSheet.paint();
    if (p.state === 'building') setTimeout(tick, 1000);
    else { if (st.route.view === 'dash') renderMain(); if (p.state === 'built' && !pubSheet) toast('Your site is updated', { type: 'ok' }); }
  };
  if (st.route.view === 'dash') renderMain();
  tick();
}

/* ------------------------------------------------------------------ history */
async function openHistory(sec) {
  const list = h('ul', { class: 'versions' }, h('li', null, h('span', { class: 'spinner' }), 'Loading history…'));
  const m = openModal({ title: sec ? sec.label + ' — history' : 'History', body: [h('p', { class: 'muted', text: 'Every save is kept. Restoring a version puts it back as unsaved changes, so you can check it before publishing.' }), list] });
  if (!st.commits || !st.commits.length) await fetchCommits();
  if (!document.contains(m.modal)) return;
  if (!st.commits.length) { list.replaceChildren(h('li', { class: 'muted', text: st.online ? 'No history yet.' : 'History needs an internet connection.' })); return; }
  list.replaceChildren(...st.commits.map((c, idx) => {
    const diffs = h('div', { class: 'diffs' });
    const show = h('button', { type: 'button', class: 'btn sm' }, 'What changed?');
    const restore = h('button', { type: 'button', class: 'btn sm primary' }, idx === 0 ? 'Current' : 'Restore');
    if (idx === 0) restore.disabled = true;
    let cache = null;
    const load = async () => cache || (cache = (await fetchContent(c.sha)).data);
    show.addEventListener('click', async () => {
      show.disabled = true; show.textContent = 'Checking…';
      try {
        const v = await load();
        const parent = c.parents && c.parents[0] ? await fetchContent(c.parents[0].sha).then(x => x.data).catch(() => null) : null;
        const secs = SECTIONS.filter(s => (sec ? s === sec : true) && allFields(s).concat(showPathOf(s) ? [{ path: showPathOf(s) }] : []).some(f => !same(get(v, f.path), get(parent || {}, f.path))));
        diffs.replaceChildren(...(secs.length ? secs.map(s => h('span', { class: 'pill changed', text: s.label })) : [h('span', { class: 'hint', text: sec ? 'No changes to ' + sec.label : 'No visible changes' })]));
        show.remove();
      } catch (e) { show.textContent = 'Couldn’t load'; }
    });
    restore.addEventListener('click', async () => {
      if (!await confirmBox('Restore this version?', `Puts ${sec ? sec.label : 'the whole site'} back to how it was on ${new Date(c.commit.author.date).toLocaleString()}. Nothing goes live until you Save & publish.`, 'Restore')) return;
      try {
        const v = await load();
        snapshot('restore');
        if (sec) { for (const f of allFields(sec)) set(st.data, f.path, clone(get(v, f.path) ?? '')); if (showPathOf(sec)) set(st.data, showPathOf(sec), get(v, showPathOf(sec)) !== false); }
        else st.data = clone(v);
        m.close(); changed(true);
        toast('Version restored — check it, then Save & publish', { type: 'ok', action: { label: 'Undo', fn: undo } });
      } catch (e) { toast(e.message, { type: 'err' }); }
    });
    return h('li', null, h('div', { class: 'tx' }, h('b', { text: tidyMsg(c.commit.message) }), h('span', { text: `${fmtWhen(c.commit.author.date)} · ${c.commit.author.name || ''}` }), diffs), show, restore);
  }));
}

/* ------------------------------------------------------------------ search palette (⌘K) */
function searchIndex() {
  const out = [{ label: 'Dashboard', sub: 'Home', icon: 'home', go: () => { location.hash = '#/'; } }];
  for (const sec of SECTIONS) {
    out.push({ label: sec.label, sub: sec.blurb, icon: sec.icon, go: () => { location.hash = '#/s/' + sec.id; } });
    sec.groups.forEach((g, gi) => g.fields.forEach(f => {
      out.push({ label: f.label, sub: sec.label + (g.label ? ' › ' + g.label : ''), icon: sec.icon, go: () => goToField({ sec, gi, path: f.path }) });
      if (f.type === 'list') (get(st.data, f.path) || []).forEach((it, i) => { if (it && it[f.itemTitle]) out.push({ label: it[f.itemTitle], sub: sec.label + ' › ' + f.label, icon: sec.icon, go: () => { if (f.cards) { location.hash = `#/s/${sec.id}/${gi}`; setTimeout(() => openItemModal(f, f.path, i), 80); } else goToField({ sec, gi, path: `${f.path}.${i}.${f.fields[0].path}`, list: f.path, index: i }); } }); });
    }));
  }
  out.push({ label: 'History', sub: 'See and restore earlier versions', icon: 'clock', go: () => openHistory() });
  out.push({ label: 'Lock editor', sub: 'Ask for the PIN again', icon: 'lock', go: () => lock() });
  return out;
}
function openPalette() {
  if (modalStack.some(m => m.modal.classList.contains('palette'))) return;
  const idx = searchIndex();
  const input = h('input', { type: 'search', placeholder: 'Find a field, a brand, a section…', 'aria-label': 'Search', autocomplete: 'off', autofocus: true, role: 'combobox', 'aria-expanded': 'true', 'aria-controls': 'pal-res' });
  const res = h('div', { class: 'results', id: 'pal-res', role: 'listbox' });
  let sel = 0, shown = [];
  const paint = () => {
    const q = input.value.trim().toLowerCase();
    shown = (q ? idx.filter(x => (x.label + ' ' + x.sub).toLowerCase().includes(q)) : idx.filter(x => !x.sub.includes('›'))).slice(0, 40);
    sel = Math.min(sel, Math.max(0, shown.length - 1));
    res.replaceChildren(...shown.map((x, i) => h('button', { type: 'button', role: 'option', id: 'pal-' + i, 'aria-selected': String(i === sel), onclick: () => { m.close(); x.go(); } },
      ic(x.icon), h('span', { class: 'tx' }, h('b', { text: x.label }), h('span', { text: x.sub || '' })), ic('chev', 's16'))));
    if (!shown.length) res.append(h('p', { class: 'empty-note', text: 'Nothing found.' }));
    input.setAttribute('aria-activedescendant', shown.length ? 'pal-' + sel : '');
    const cur = $('#pal-' + sel, res); cur && cur.scrollIntoView({ block: 'nearest' });
  };
  input.addEventListener('input', () => { sel = 0; paint(); });
  input.addEventListener('keydown', e => {
    if (e.key === 'ArrowDown') { e.preventDefault(); sel = Math.min(shown.length - 1, sel + 1); paint(); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); sel = Math.max(0, sel - 1); paint(); }
    else if (e.key === 'Enter' && shown[sel]) { e.preventDefault(); m.close(); shown[sel].go(); }
  });
  const m = openModal({ label: 'Find', cls: 'palette', sheet: false, body: [h('div', { class: 'search' }, ic('search'), input, h('span', { class: 'kbd', text: 'Esc' })), res] });
  m.modal.querySelector('.modal-body').classList.add('pal-body');
  paint();
}

/* ------------------------------------------------------------------ keyboard */
function onKey(e) {
  const mod = e.metaKey || e.ctrlKey;
  if (st.phase !== 'ready') return;
  if (e.key === 'Escape' && modalStack.length && !modalStack[modalStack.length - 1].modal.contains(document.activeElement)) { modalStack[modalStack.length - 1].close(); return; }
  if (mod && e.key.toLowerCase() === 'k') { e.preventDefault(); openPalette(); }
  else if (mod && e.key.toLowerCase() === 's') { e.preventDefault(); save(); }
  else if (mod && !e.shiftKey && e.key.toLowerCase() === 'z' && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) { e.preventDefault(); undo(); }
}

/* ================================================================== LIVE PREVIEW
   Two iframes of the real site in ?preview=1 mode: the hidden one loads the
   new draft, then they swap — no flicker. Draft content + not-yet-uploaded
   photo URLs are handed over through sessionStorage (same origin). */
function buildPreview(mode) {
  const stage = h('div', { class: 'frame-stage' });
  const editing = h('span', { class: 'preview-editing', hidden: true });
  const fallback = h('div', { class: 'preview-fallback', hidden: true }, ic('eye', 's26'), h('b', { text: 'Preview can’t load here' }), h('span', { text: 'Open the editor from your live site (https://…/admin/) to see the preview.' }));
  const url = h('span', { text: hostName() });
  const seg = h('div', { class: 'seg', role: 'group', 'aria-label': 'Preview size' });
  const closeBtn = h('button', { type: 'button', class: 'btn sm icon only-narrow', 'aria-label': 'Close preview', onclick: () => closeFullPreview() }, ic('x', 's16'));
  const el = h('section', { class: 'preview', 'aria-label': 'Live preview' },
    h('div', { class: 'preview-head' }, h('b', null, ic('eye'), 'Live preview'), seg, closeBtn),
    h('div', { class: 'frame-wrap' }, h('div', { class: 'frame-bar' }, h('i'), h('i'), url), stage, editing, fallback),
    h('p', { class: 'preview-note', id: 'pv-note', text: 'Updates as you type · not published until you save' }));
  const pv = { el, stage, editing, url, mode, frames: [], front: 0, ready: false, hooked: null, scroll: 0, anchor: 'top', fallback };
  const paintSeg = () => seg.replaceChildren(
    h('button', { type: 'button', 'aria-pressed': String(pv.mode === 'desktop'), onclick: () => setMode('desktop') }, ic('desktop', 's14'), 'Desktop'),
    h('button', { type: 'button', 'aria-pressed': String(pv.mode === 'phone'), onclick: () => setMode('phone') }, ic('phone', 's14'), 'Phone'));
  const setMode = m => { pv.mode = m; lsSet(LS.ui, { ...(lsGet(LS.ui) || {}), previewMode: m }); paintSeg(); fitFrames(); };
  paintSeg();
  for (let i = 0; i < 2; i++) {
    const f = h('iframe', { title: 'Preview of your site', tabindex: '-1', 'aria-hidden': i ? 'true' : null, loading: 'eager' });
    f.hidden = !!i; pv.frames.push(f); stage.append(f);
  }
  setTimeout(() => { writePreviewData(); pv.frames[0].src = previewSrc(); setTimeout(fitFrames, 50); }, 300);
  setTimeout(() => { if (pv.hooked == null) { pv.hooked = false; $('#pv-note').textContent = 'Showing the published site. Add the preview hook (see the setup notes) to see changes as you type.'; } }, 7000);
  return pv;
}
function previewSrc() { const pv = st.els.preview; return C.previewUrl + '&t=' + Date.now() + '#' + (pv ? pv.anchor : 'top'); }
function writePreviewData() {
  const pv = st.els.preview;
  const images = {}; for (const [p, u] of st.recent) images[p] = u; for (const [p, x] of st.pending) images[p] = x.url;
  try { sessionStorage.setItem(PREVIEW_KEY, JSON.stringify({ content: st.data, images, scroll: pv ? pv.scroll : 0, anchor: pv ? pv.jump : null, at: Date.now() })); } catch {}
  if (pv) pv.jump = null;
}
function fitFrames() {
  const pv = st.els.preview; if (!pv) return;
  const W = pv.stage.clientWidth, H = pv.stage.clientHeight; if (!W) return;
  pv.stage.classList.toggle('phone', pv.mode === 'phone');
  for (const f of pv.frames) {
    if (pv.mode === 'desktop') {
      const w = 1440, sc = W / w;
      f.style.width = w + 'px'; f.style.height = (H / sc) + 'px'; f.style.transform = `scale(${sc})`; f.style.left = '0px';
    } else {
      const w = 390, sc = Math.min(1, W / (w + 24));
      f.style.width = w + 'px'; f.style.height = (H / sc) + 'px'; f.style.transform = `scale(${sc})`; f.style.left = ((W - w * sc) / 2) + 'px';
    }
  }
}
const schedulePreview = debounce((now) => reloadPreview(), 650);
function reloadPreview() {
  const pv = st.els.preview; if (!pv || !pv.frames.length) return;
  if (pv.hooked === false) return;   // no hook in the site — it would only show the published version anyway
  writePreviewData();
  const back = pv.frames[1 - pv.front];
  back.src = previewSrc();
}
function previewGoTo() {
  const pv = st.els.preview; if (!pv) return;
  const sec = st.route.view === 'section' ? secById(st.route.id) : null;
  pv.anchor = sec ? sec.anchor || 'top' : 'top';
  pv.jump = pv.anchor; pv.scroll = 0;
  pv.editing.hidden = !sec; pv.editing.textContent = sec ? 'Editing: ' + sec.label : '';
  pv.url.textContent = hostName() + '/#' + pv.anchor;
  if (pv.hooked) {
    const front = pv.frames[pv.front];
    try { front.contentWindow.postMessage({ type: 'inukshi-preview-goto', anchor: pv.anchor }, location.origin); } catch {}
  } else if (pv.hooked === false) { pv.frames[pv.front].src = previewSrc(); }
}
function onFrameMessage(e) {
  if (e.origin !== location.origin || !e.data || typeof e.data !== 'object') return;
  const pv = st.els.preview; if (!pv) return;
  const idx = pv.frames.findIndex(f => f.contentWindow === e.source);
  if (idx < 0) return;
  if (e.data.type === 'inukshi-preview-ready') {
    pv.hooked = true; $('#pv-note') && ($('#pv-note').textContent = 'Updates as you type · not published until you save');
    if (idx !== pv.front) {
      pv.frames[idx].hidden = false; pv.frames[idx].removeAttribute('aria-hidden');
      const old = pv.frames[pv.front]; old.hidden = true; old.setAttribute('aria-hidden', 'true');
      pv.front = idx;
    }
  } else if (e.data.type === 'inukshi-preview-scroll' && idx === pv.front) pv.scroll = +e.data.y || 0;
}
function openFullPreview(sec) {
  const pv = st.els.preview; if (!pv) return;
  pv.el.classList.add('full'); fitFrames(); reloadPreview();
  const esc = e => { if (e.key === 'Escape') closeFullPreview(); };
  pv._esc = esc; document.addEventListener('keydown', esc);
  setTimeout(fitFrames, 60);
}
function closeFullPreview() { const pv = st.els.preview; if (!pv) return; pv.el.classList.remove('full'); document.removeEventListener('keydown', pv._esc); fitFrames(); }

/* ------------------------------------------------------------------ go */
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
