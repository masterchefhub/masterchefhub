/* Notifications: bell + panel, pop-ups, and device (browser) notifications.
   Works while the site is open in a tab or installed app. Checks every 40 s. */
const KEY = 'mch_notifs', OWNER = 'chrisw81114@gmail.com';
const ld = (k, d) => { try { return JSON.parse(localStorage.getItem(k) || 'null') || d; } catch (e) { return d; } };
const sv = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
let list = ld(KEY, []), D = null, me = null, bell = null, panel = null, started = false;

const css = '#mchBell{position:relative;width:42px;height:42px;border:2px solid #0a0a0a;background:#fff;color:#0a0a0a;display:inline-grid;place-items:center;cursor:pointer;padding:0;flex:none}#mchBell svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}#mchBell b{position:absolute;top:-8px;right:-8px;min-width:20px;height:20px;padding:0 5px;background:#0a0a0a;color:#fff;font:800 .7rem/20px Inter,system-ui,sans-serif;text-align:center;border:2px solid #fff}#mchBell.fixed{position:fixed;top:12px;right:12px;z-index:2147482000}' +
  '#mchPanel{position:fixed;z-index:2147482500;width:min(380px,calc(100vw - 20px));max-height:min(70vh,520px);overflow:auto;background:#fff;color:#0a0a0a;border:2px solid #0a0a0a;box-shadow:8px 8px 0 #0a0a0a;font-family:Inter,system-ui,sans-serif}#mchPanel header{display:flex;justify-content:space-between;align-items:center;padding:14px 16px;border-bottom:2px solid #0a0a0a;font-weight:800}#mchPanel header button,#mchPanel .allow button{border:0;background:#0a0a0a;color:#fff;font:700 .78rem Inter,system-ui,sans-serif;padding:8px 12px;cursor:pointer}#mchPanel .allow{padding:12px 16px;border-bottom:1px solid #e4e4e1;display:flex;justify-content:space-between;gap:10px;align-items:center;font-size:.84rem}#mchPanel a.it{display:block;padding:12px 16px;border-bottom:1px solid #e4e4e1;color:inherit;text-decoration:none}#mchPanel a.it.un{background:#f2f2ef}#mchPanel a.it b{display:block;font-size:.9rem}#mchPanel a.it span{display:block;font-size:.84rem;color:#555;margin-top:2px}#mchPanel a.it small{color:#8a8a8a;font-size:.72rem}#mchPanel .none{padding:28px 16px;text-align:center;color:#777;font-size:.9rem}' +
  '#mchToast{position:fixed;top:16px;right:16px;z-index:2147482800;display:grid;gap:10px;width:min(340px,calc(100vw - 32px))}#mchToast a{display:block;background:#0a0a0a;color:#fff;padding:14px 16px;text-decoration:none;border:2px solid #fff;box-shadow:0 10px 30px rgba(0,0,0,.35);font-family:Inter,system-ui,sans-serif;animation:mchIn .3s ease}#mchToast a b{display:block;font-size:.92rem}#mchToast a span{display:block;font-size:.84rem;opacity:.8;margin-top:2px}@keyframes mchIn{from{transform:translateY(-10px);opacity:0}}' +
  '.chatdot{display:inline-block;width:9px;height:9px;border-radius:50%;background:#fff;border:2px solid #0a0a0a;margin-left:8px;vertical-align:middle}.chatdot[hidden]{display:none}.sidebar .chatdot{background:#fff;border-color:#fff}';

const unread = () => list.filter(n => !n.read).length;
function paint() {
  if (bell) { const n = unread(); bell.querySelector('b') && bell.querySelector('b').remove(); if (n) { const b = document.createElement('b'); b.textContent = n > 9 ? '9+' : n; bell.appendChild(b); } }
  const c = list.some(n => !n.read && /^\/chat/.test(n.url || ''));
  document.querySelectorAll('.chatdot').forEach(e => { e.hidden = !c; });
  try { document.title = document.title.replace(/^\(\d+\)\s*/, ''); if (unread()) document.title = '(' + unread() + ') ' + document.title; } catch (e) {}
}
const ago = t => { const s = (Date.now() - t) / 1000; return s < 60 ? 'now' : s < 3600 ? Math.floor(s / 60) + ' min ago' : s < 86400 ? Math.floor(s / 3600) + ' h ago' : new Date(t).toLocaleDateString(); };
function perm() { return 'Notification' in window ? Notification.permission : 'unsupported'; }
async function askPerm() { try { await Notification.requestPermission(); } catch (e) {} if (panel) openPanel(true); }
function openPanel(keep) {
  if (panel) { panel.remove(); panel = null; if (!keep) return; }
  panel = document.createElement('div'); panel.id = 'mchPanel';
  const p = perm();
  panel.innerHTML = '<header><span>Notifications</span><button type="button" data-all>Mark all read</button></header>' +
    (p === 'default' ? '<div class="allow"><span>Get alerts on this device when something happens.</span><button type="button" data-allow>Allow notifications</button></div>' : p === 'denied' ? '<div class="allow"><span>Notifications are blocked. Turn them on in your browser site settings.</span></div>' : '') +
    (list.length ? list.slice(0, 25).map(n => '<a class="it' + (n.read ? '' : ' un') + '" href="' + esc(n.url || '/') + '"><b>' + esc(n.title) + '</b><span>' + esc(n.body || '') + '</span><small>' + ago(n.at) + '</small></a>').join('') : '<div class="none">Nothing yet. Order updates and chat replies show up here.</div>');
  document.body.appendChild(panel);
  const r = bell.getBoundingClientRect();
  if (r.top > innerHeight / 2) { panel.style.bottom = (innerHeight - r.top + 10) + 'px'; panel.style.maxHeight = Math.max(200, r.top - 24) + 'px'; } else panel.style.top = (r.bottom + 10) + 'px';
  panel.style.right = Math.max(10, innerWidth - r.right) + 'px';
  panel.onclick = e => {
    if (e.target.closest('[data-allow]')) { askPerm(); return; }
    if (e.target.closest('[data-all]')) { list.forEach(n => n.read = true); sv(KEY, list); paint(); openPanel(true); return; }
    const a = e.target.closest('a.it'); if (a) { const i = [].indexOf.call(panel.querySelectorAll('a.it'), a); if (list[i]) { list[i].read = true; sv(KEY, list); paint(); } }
  };
}
document.addEventListener('click', e => { if (panel && !e.target.closest('#mchPanel') && !e.target.closest('#mchBell')) { panel.remove(); panel = null; } });

function toast(n) {
  let box = document.getElementById('mchToast'); if (!box) { box = document.createElement('div'); box.id = 'mchToast'; document.body.appendChild(box); }
  const a = document.createElement('a'); a.href = n.url || '#'; a.innerHTML = '<b>' + esc(n.title) + '</b><span>' + esc(n.body || '') + '</span>';
  box.appendChild(a); setTimeout(() => a.remove(), 7000);
}
async function device(n) {
  if (perm() !== 'granted') return;
  const o = { body: n.body || '', icon: '/icon-192.png', badge: '/icon-192.png', tag: n.id, data: { url: n.url || '/' } };
  try { const r = await navigator.serviceWorker.ready; await r.showNotification(n.title, o); return; } catch (e) {}
  try { const x = new Notification(n.title, o); x.onclick = () => { focus(); location.href = n.url || '/'; }; } catch (e) {}
}
export function push(n) {
  n.id = n.id || ('n' + Date.now()); if (list.some(x => x.id === n.id)) return;
  n.at = Date.now(); n.read = false;
  list.unshift(n); list = list.slice(0, 30); sv(KEY, list); paint();
  if (document.hidden) device(n); else { toast(n); if (perm() === 'granted' && document.hasFocus && !document.hasFocus()) device(n); }
  try { if (window.sfx && sfx.success) sfx.success(); } catch (e) {}
}
const STAT = { paid: 'was paid', cooking: 'is being cooked', out: 'is on the way', delivered: 'was delivered', cancelled: 'was cancelled' };

async function tick() {
  if (!me || document.hidden && perm() !== 'granted') return;
  const onChat = /^\/chat/.test(location.pathname);
  try {
    const h = await D.chatHead(me.uid).catch(() => null);
    if (h && h.unreadUser && h.lastFrom === 'owner' && !onChat) push({ id: 'chat-' + h.lastAt, title: 'New reply from MasterChefHub', body: h.last, url: '/chat' });
    if (h && !h.unreadUser) { let ch = false; list.forEach(n => { if (/^chat-/.test(n.id) && !n.read) { n.read = true; ch = true; } }); if (ch) { sv(KEY, list); paint(); } }
  } catch (e) {}
  try {
    const rows = await D.listWhere('orders', 'uid', me.uid, 20), seen = ld('mch_ostat', null), now = {};
    rows.forEach(o => { now[o.id] = o.status || 'new'; if (seen && seen[o.id] && seen[o.id] !== now[o.id] && STAT[now[o.id]]) push({ id: 'o-' + o.id + '-' + now[o.id], title: 'Order update', body: 'Your order ' + String(o.id).slice(-6).toUpperCase() + ' ' + STAT[now[o.id]] + '.', url: '/orders' }); });
    sv('mch_ostat', Object.assign({}, seen || {}, now));
  } catch (e) {}
  if ((me.email || '').toLowerCase() === OWNER) {
    try {
      const cs = await D.listWhere('chats', 'unreadOwner', true, 20);
      cs.forEach(c => push({ id: 'oc-' + c.id + '-' + c.lastAt, title: 'Message from ' + (c.name || c.email || 'a customer'), body: c.last, url: '/owner#chats' }));
      const os = await D.list('orders', { max: 10 }), seen = ld('mch_oseen', null);
      if (seen) os.forEach(o => { if (!seen.includes(o.id)) push({ id: 'no-' + o.id, title: 'New order', body: (o.name || 'Customer') + ' · $' + (Number(o.total) || 0).toFixed(2), url: '/owner#orders' }); });
      sv('mch_oseen', os.map(o => o.id).concat(seen || []).slice(0, 60));
    } catch (e) {}
  }
}

export function start(mod, u) {
  if (started) return; started = true; D = mod; me = u;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  bell = document.createElement('button'); bell.id = 'mchBell'; bell.type = 'button'; bell.setAttribute('aria-label', 'Notifications');
  bell.innerHTML = '<svg viewBox="0 0 24 24"><path d="M6 17V11a6 6 0 0 1 12 0v6l1.5 2h-15zM10 21h4"/></svg>';
  const host = document.querySelector('.top-links');
  if (host && getComputedStyle(host).display !== 'none') host.insertBefore(bell, host.firstChild); else { bell.className = 'fixed'; bell.style.top = 'auto'; bell.style.bottom = '150px'; bell.style.right = '14px'; document.body.appendChild(bell); }
  bell.onclick = () => openPanel();
  paint();
  setTimeout(tick, 1200); setInterval(tick, 40000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) tick(); });
  /* ask once, politely, on this device */
  if (perm() === 'default' && !localStorage.getItem('mch_asked_notif')) setTimeout(() => {
    try { localStorage.setItem('mch_asked_notif', '1'); } catch (e) {}
    const box = document.getElementById('mchToast') || Object.assign(document.body.appendChild(document.createElement('div')), { id: 'mchToast' });
    const a = document.createElement('a'); a.href = '#'; a.innerHTML = '<b>Turn on notifications?</b><span>Get told when your order moves or we reply. Tap here.</span>';
    a.onclick = e => { e.preventDefault(); a.remove(); askPerm(); }; box.appendChild(a); setTimeout(() => a.remove(), 12000);
  }, 6000);
}
export { askPerm, perm };
