/* MasterChefHub shared data layer (Firebase).
 * Loaded by pages with:  const D = await import('/data.js');
 * Needs /firebase-config.js with your real keys.
 */
const FBV = '10.14.1';
const BASE = 'https://www.gstatic.com/firebasejs/' + FBV + '/';

/* The owner. Only this Google account (with a verified email) can add or delete content.
 * The Firestore/Storage rules enforce the same thing on the server. */
export const OWNER = 'chrisw81114@gmail.com';

/* Shared food categories: [id, label] */
export const CATS = [
  ['tips', 'Cooking tips'],
  ['guides', 'Guides'],
  ['menu', 'Menu news'],
  ['stories', 'Stories'],
  ['safety', 'Kitchen safety']
];
export const catLabel = id => { const c = CATS.find(x => x[0] === id); return c ? c[1] : ''; };

export const state = { error: null };
/* nothing in this file may wait forever: every network step gives up after a while and says so */
export function timeout(p, ms, what) {
  return new Promise((res, rej) => {
    const t = setTimeout(() => { const e = new Error('timeout'); e.code = 'mch/timeout'; e.what = what || ''; rej(e); }, ms || 12000);
    Promise.resolve(p).then(v => { clearTimeout(t); res(v); }, e => { clearTimeout(t); rej(e); });
  });
}
let boot = null;

export function init() {
  if (boot) return boot;
  return (boot = start().then(c => { if (!c && state.error === 'load-failed') boot = null; return c; }));
}
function start() {
  return (async () => {
    try {
      let cfg;
      try { cfg = (await import('/firebase-config.js')).firebaseConfig; }
      catch (e) { state.error = 'not-configured'; return null; }
      if (!cfg || !cfg.apiKey || !cfg.projectId || !cfg.appId || /PASTE_|YOUR_/.test(cfg.apiKey + cfg.projectId + cfg.appId)) {
        state.error = 'not-configured'; return null;
      }
      /* our own copy of Firebase (same site, cached): no waiting on Google's CDN. Falls back to the CDN if it is missing. */
      let App, A, F;
      try { const V = await import('/vendor/firebase.js'); App = V.App; A = V.A; F = V.F; }
      catch (e) { [App, A, F] = await Promise.all([import(BASE + 'firebase-app.js'), import(BASE + 'firebase-auth.js'), import(BASE + 'firebase-firestore.js')]); }
      const app = App.initializeApp(cfg);
      const auth = A.getAuth(app);
      /* auto-detect long polling: some browsers/networks block Firestore's default stream, which makes saving take 10+ seconds */
      let db = null;
      try {
        const opts = { experimentalAutoDetectLongPolling: true };
        try { if (F.persistentLocalCache) opts.localCache = F.persistentLocalCache({ tabManager: F.persistentMultipleTabManager() }); } catch (e) {}
        db = cfg.databaseId ? F.initializeFirestore(app, opts, cfg.databaseId) : F.initializeFirestore(app, opts);
      } catch (e) {
        try { db = cfg.databaseId ? F.getFirestore(app, cfg.databaseId) : F.getFirestore(app); } catch (e2) { db = null; }
      }
      return { app, auth, db, A, F };
    } catch (e) {
      state.error = 'load-failed';
      if (window.console) console.warn('[data] could not load Firebase', e);
      return null;
    }
  })();
}

async function need() {
  const c = await timeout(init(), 8000, 'init');
  if (!c) { const e = new Error(state.error || 'not-configured'); e.code = 'mch/' + (state.error || 'not-configured'); throw e; }
  if (!c.db) { const e = new Error('no-db'); e.code = 'mch/no-db'; throw e; }
  return c;
}

/* ---------- who is signed in ---------- */
export async function whenUser() {
  let c = null;
  try { c = await timeout(init(), 8000, 'init'); } catch (e) { return null; }
  if (!c) return null;
  try {
    if (c.auth.authStateReady) { await timeout(c.auth.authStateReady(), 8000, 'auth'); return c.auth.currentUser; }
    return await timeout(new Promise(r => { const un = c.auth.onAuthStateChanged(u => { un(); r(u); }); }), 8000, 'auth');
  } catch (e) { return c.auth.currentUser || null; }
}
export const emailOf = u => ((u && u.email) || '').toLowerCase();
export const isOwner = u => !!u && emailOf(u) === OWNER.toLowerCase() && u.emailVerified === true;
export function hasPassword(u) { return !!u && !!u.providerData && u.providerData.some(p => p.providerId === 'password'); }

/* the small copy of the user kept in the browser (sidebar chip, redirects) */
export function cacheUser(u) {
  try {
    if (!u) { localStorage.removeItem('mch_user'); return; }
    const pid = u.providerData && u.providerData[0] ? u.providerData[0].providerId : 'password';
    localStorage.setItem('mch_user', JSON.stringify({
      uid: u.uid, name: u.displayName || '', email: u.email || '', photo: u.photoURL || '',
      provider: pid, hasPw: hasPassword(u), owner: isOwner(u)
    }));
  } catch (e) { /* storage blocked: fine */ }
}

/* ---------- content (Firestore) ---------- */
export async function list(coll, opts) {
  const max = (opts && opts.max) || 100;
  const c = await need();
  const q = c.F.query(c.F.collection(c.db, coll), c.F.orderBy('createdAt', 'desc'), c.F.limit(max));
  const s = await timeout(c.F.getDocs(q), 10000, 'list');
  return s.docs.map(d => Object.assign({ id: d.id }, d.data()));
}
export async function get(coll, id) {
  const c = await need();
  const s = await timeout(c.F.getDoc(c.F.doc(c.db, coll, id)), 15000, 'get');
  return s.exists() ? Object.assign({ id: s.id }, s.data()) : null;
}
/* rows where one field equals a value (no sorting here, so no index is needed) */
export async function listWhere(coll, field, value, max) {
  const c = await need();
  const q = c.F.query(c.F.collection(c.db, coll), c.F.where(field, '==', value), c.F.limit(max || 100));
  const s = await timeout(c.F.getDocs(q), 10000, 'list');
  return s.docs.map(d => Object.assign({ id: d.id }, d.data()));
}
export async function count(coll) {
  const c = await need();
  if (c.F.getCountFromServer) {
    const s = await c.F.getCountFromServer(c.F.collection(c.db, coll));
    return s.data().count;
  }
  const s = await c.F.getDocs(c.F.collection(c.db, coll));
  return s.size;
}
export async function countWhere(coll, field, value) {
  const c = await need();
  const q = c.F.query(c.F.collection(c.db, coll), c.F.where(field, '==', value));
  if (c.F.getCountFromServer) { const s = await c.F.getCountFromServer(q); return s.data().count; }
  const s = await c.F.getDocs(q); return s.size;
}
export async function add(coll, data) {
  const c = await need();
  const u = c.auth.currentUser;
  const ref = await c.F.addDoc(c.F.collection(c.db, coll), Object.assign({}, data, { createdAt: c.F.serverTimestamp(), by: emailOf(u) }));
  return ref.id;
}
/* safe saving: the id is made first, so trying again can never create a second copy */
export async function newId(coll) {
  const c = await need();
  return c.F.doc(c.F.collection(c.db, coll)).id;
}
export async function put(coll, id, data) {
  const c = await need();
  const u = c.auth.currentUser;
  await c.F.setDoc(c.F.doc(c.db, coll, id), Object.assign({}, data, { createdAt: c.F.serverTimestamp(), by: emailOf(u) }));
  return id;
}
export async function exists(coll, id) {
  const c = await need();
  const d = await c.F.getDoc(c.F.doc(c.db, coll, id));
  return d.exists();
}
export async function remove(coll, id) {
  const c = await need();
  await c.F.deleteDoc(c.F.doc(c.db, coll, id));
}
export async function setDoc(coll, id, data, merge) {
  const c = await need();
  await c.F.setDoc(c.F.doc(c.db, coll, id), data, { merge: merge !== false });
}

/* ---------- file upload (Firebase Storage; needs the Blaze plan) ---------- */
export async function upload(folder, file, onProgress) {
  const c = await init();
  if (!c) { const e = new Error('not-configured'); e.code = 'mch/not-configured'; throw e; }
  const S = await import(BASE + 'firebase-storage.js');
  const st = S.getStorage(c.app);
  const clean = String(file.name || 'file').replace(/[^\w.\-]+/g, '_').slice(-80);
  const r = S.ref(st, folder + '/' + Date.now() + '-' + clean);
  const task = S.uploadBytesResumable(r, file, { contentType: file.type || undefined });
  return new Promise((res, rej) => {
    task.on('state_changed',
      s => { if (onProgress && s.totalBytes) onProgress(s.bytesTransferred / s.totalBytes); },
      rej,
      async () => { try { res(await S.getDownloadURL(task.snapshot.ref)); } catch (e) { rej(e); } });
  });
}

/* ---------- helpers ---------- */
export const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const safeUrl = u => { u = String(u || '').trim(); return /^(https?:\/\/|\/)[^\s"'<>]+$/i.test(u) ? u : ''; };
export function fmtDate(ts) {
  try {
    const d = ts && ts.toDate ? ts.toDate() : (ts ? new Date(ts) : null);
    return d && !isNaN(d) ? d.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' }) : '';
  } catch (e) { return ''; }
}
export function explain(err) {
  const c = (err && err.code) || '';
  if (c === 'mch/timeout') return 'This is taking too long. Check your connection and tap Try again.';
  if (c === 'mch/not-configured') return 'Firebase is not connected yet. Add your keys to firebase-config.js.';
  if (c === 'mch/load-failed' || c === 'mch/no-db') return 'Could not reach the database. Check your connection and that Firestore is turned on.';
  if (c === 'permission-denied' || c === 'storage/unauthorized') return 'The database rules are blocking this. Publish the Firestore rules from the setup guide.';
  if (c === 'unavailable' || c === 'network-request-failed') return 'You seem to be offline. Please try again.';
  if (c === 'not-found' || c === 'failed-precondition') return 'Turn on Firestore Database in your Firebase project, then reload.';
  if (c === 'storage/unknown' || c === 'storage/bucket-not-found' || c === 'storage/project-not-found') return 'File upload needs Firebase Storage. Turn it on (Blaze plan) or paste a link instead.';
  if (c === 'storage/quota-exceeded') return 'Your Firebase Storage quota is full.';
  if (c === 'storage/canceled') return 'The upload was cancelled.';
  return 'Something went wrong. Please try again.';
}
export function say(type, title, message) {
  try { if (window.MCH && MCH.notify) return MCH.notify({ type, title, message }); } catch (e) { /* ignore */ }
}

/* every document in a collection (no ordering, so docs without a createdAt are included) */
export async function listAll(coll, max) {
  const c = await need();
  const s = await timeout(c.F.getDocs(c.F.query(c.F.collection(c.db, coll), c.F.limit(max || 500))), 10000, 'list');
  return s.docs.map(d => Object.assign({ id: d.id }, d.data()));
}
export async function increment(coll, id, field, by) {
  const c = await need();
  await c.F.setDoc(c.F.doc(c.db, coll, id), { [field]: c.F.increment(by) }, { merge: true });
}

/* ---------- chat (chats/{uid} + chats/{uid}/msgs) ---------- */
export async function chatMsgs(uid, max) {
  const c = await need();
  const q = c.F.query(c.F.collection(c.db, 'chats', uid, 'msgs'), c.F.orderBy('at', 'desc'), c.F.limit(max || 80));
  const s = await timeout(c.F.getDocs(q), 10000, 'chat');
  return s.docs.map(d => Object.assign({ id: d.id }, d.data())).reverse();
}
/* live updates; returns a function that stops listening */
export async function chatWatch(uid, cb, max) {
  const c = await need();
  const q = c.F.query(c.F.collection(c.db, 'chats', uid, 'msgs'), c.F.orderBy('at', 'desc'), c.F.limit(max || 80));
  return c.F.onSnapshot(q, s => cb(s.docs.map(d => Object.assign({ id: d.id }, d.data())).reverse()), () => {});
}
/* from: 'user' (a customer writing to us) or 'owner' (a reply) */
export async function chatSend(uid, from, text, who) {
  const c = await need();
  text = String(text || '').trim().slice(0, 1000); if (!text) return;
  const at = Date.now();
  await c.F.addDoc(c.F.collection(c.db, 'chats', uid, 'msgs'), { from, text, at });
  const head = from === 'user'
    ? { uid, email: (who && who.email) || '', name: (who && who.name) || '', last: text.slice(0, 120), lastAt: at, lastFrom: 'user', unreadOwner: true }
    : { last: text.slice(0, 120), lastAt: at, lastFrom: 'owner', unreadUser: true };
  await c.F.setDoc(c.F.doc(c.db, 'chats', uid), head, { merge: true });
}
export async function chatRead(uid, who) {
  const c = await need();
  await c.F.setDoc(c.F.doc(c.db, 'chats', uid), who === 'owner' ? { unreadOwner: false } : { unreadUser: false }, { merge: true });
}
export async function chatHead(uid) { return get('chats', uid); }

/* ---------- IP bans: ipbans/{ip with . and : turned into _} ---------- */
export const ipKey = ip => String(ip || '').replace(/[^0-9a-fA-F.:]/g, '').replace(/[.:]/g, '_');
let ipP = null;
export function myIp() {
  if (ipP) return ipP;
  try { const c = sessionStorage.getItem('mch_ip'); if (c) return (ipP = Promise.resolve(c)); } catch (e) {}
  const t = (u, f) => timeout(fetch(u, { cache: 'no-store' }).then(r => r.ok ? f(r) : ''), 4000, 'ip').catch(() => '');
  ipP = t('https://api.ipify.org?format=json', r => r.json().then(j => j.ip))
    .then(ip => ip || t('https://www.cloudflare.com/cdn-cgi/trace', r => r.text().then(x => (x.match(/ip=(\S+)/) || [])[1])))
    .then(ip => { ip = ip || ''; if (ip) try { sessionStorage.setItem('mch_ip', ip); } catch (e) {} else ipP = null; return ip; });
  return ipP;
}

/* several writes that succeed or fail together: ops = [{t:'set'|'update'|'delete', c, id, d, merge}] */
export async function batch(ops) {
  const c = await need(), b = c.F.writeBatch(c.db);
  ops.forEach(o => { const r = c.F.doc(c.db, o.c, o.id); if (o.t === 'delete') b.delete(r); else if (o.t === 'update') b.update(r, o.d); else b.set(r, o.stamp ? Object.assign({}, o.d, { createdAt: c.F.serverTimestamp(), by: emailOf(c.auth.currentUser) }) : o.d, o.merge ? { merge: true } : {}); });
  await timeout(b.commit(), 12000, 'batch');
}
