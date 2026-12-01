/*! MasterChefHub loading screen
    Add inside <head> of every page, as early as possible:  <script src="/loader.js"></script>

    When it shows:
      - when someone visits the site (new tab, typed address, link from another website)
      - when the page is refreshed
      - when moving between pages ONLY if the next page is slow to load (lag / bad connection)
    It never appears for quick page-to-page moves.  Can be turned off in Settings. */
(function () {
'use strict';
if (window.MCHLoader) return;

var S = {};
try { S = JSON.parse(localStorage.getItem('mch_settings') || '{}') || {}; } catch (e) {}
var root = document.documentElement;

/* apply display preferences before the first paint */
if (S.textSize === 'small') root.style.fontSize = '15px';
else if (S.textSize === 'large') root.style.fontSize = '17.5px';

/* how did we get here? */
var navType = 'navigate';
try { var nv = performance.getEntriesByType('navigation')[0]; if (nv && nv.type) navType = nv.type; } catch (e) {}
var internal = false;
try { internal = !!document.referrer && new URL(document.referrer).origin === location.origin; } catch (e) {}
var fresh = navType === 'reload' || (navType === 'navigate' && !internal);

var CSS =
'.mld{position:fixed;inset:0;z-index:2147483000;background:#0a0a0a;color:#fff;font-family:Inter,system-ui,-apple-system,Segoe UI,sans-serif;overflow:hidden;-webkit-font-smoothing:antialiased;will-change:transform;transition:transform .45s cubic-bezier(.76,0,.24,1)}' +
'.mld.out{transform:translate3d(0,-100%,0)}' +
'html.mld-lock,html.mld-lock body{overflow:hidden!important}' +
'.mld *,.mld *::before,.mld *::after{box-sizing:border-box;margin:0;padding:0}' +
'.mld-line{position:absolute;left:0;top:0;height:2px;width:100%;background:#fff;transform-origin:left;transform:scaleX(0);will-change:transform}' +
'.mld-gridbg{position:absolute;inset:0;opacity:.5;background-image:linear-gradient(#161616 1px,transparent 1px),linear-gradient(90deg,#161616 1px,transparent 1px);background-size:64px 64px;-webkit-mask-image:radial-gradient(ellipse at center,#000 10%,transparent 70%);mask-image:radial-gradient(ellipse at center,#000 10%,transparent 70%)}' +
'.mld-center{position:absolute;left:50%;top:50%;transform:translate3d(-50%,-50%,0);display:flex;flex-direction:column;align-items:center;text-align:center;gap:18px;transition:opacity .35s,transform .5s cubic-bezier(.7,0,.3,1)}' +
'.mld.out .mld-center{opacity:0;transform:translate3d(-50%,-60%,0)}' +
'.mld-mark{position:relative;width:76px;height:76px;animation:mldMark .7s cubic-bezier(.2,.9,.3,1) both}' +
'@keyframes mldMark{from{opacity:0;transform:translate3d(0,14px,0) scale(.9)}to{opacity:1;transform:none}}' +
'.mld-mark svg{width:100%;height:100%;display:block}' +
'.mld-box{fill:#fff;fill-opacity:0;stroke:#fff;stroke-width:1.5;stroke-dasharray:1;stroke-dashoffset:1;animation:mldDraw .8s ease .1s forwards,mldFill .35s ease .75s forwards}' +
'@keyframes mldDraw{to{stroke-dashoffset:0}}@keyframes mldFill{to{fill-opacity:1;stroke-width:0}}' +
'.mld-hat{opacity:0;transform-origin:32px 40px;animation:mldHat .5s cubic-bezier(.2,.9,.3,1.4) .85s forwards}' +
'@keyframes mldHat{from{opacity:0;transform:translate3d(0,-10px,0) scale(.7)}to{opacity:1;transform:none}}' +
'.mld-word{font-weight:800;font-size:1.05rem;letter-spacing:.42em;text-indent:.42em;text-transform:uppercase;opacity:0;animation:mldUp .6s cubic-bezier(.2,.9,.3,1) .5s forwards}' +
'.mld-stat{display:flex;align-items:center;gap:10px;font-size:.78rem;color:#8d8d8d;font-weight:500;letter-spacing:.02em;height:18px;opacity:0;animation:mldUp .6s ease .7s forwards}' +
'.mld-stat i{width:7px;height:7px;border-radius:50%;background:#fff;animation:mldBlink 1s ease-in-out infinite}' +
'@keyframes mldBlink{50%{opacity:.25}}' +
'@keyframes mldUp{from{opacity:0;transform:translate3d(0,10px,0)}to{opacity:1;transform:none}}' +
'.mld-tip{transition:opacity .2s}.mld-tip.sw{opacity:0}' +
'.mld-foot{position:absolute;left:0;right:0;bottom:0;display:flex;justify-content:space-between;align-items:flex-end;padding:0 clamp(18px,4vw,44px) clamp(14px,3vw,34px);pointer-events:none}' +
'.mld-pct{font-weight:300;font-size:clamp(3.6rem,11vw,8.5rem);line-height:.9;letter-spacing:-.05em;font-variant-numeric:tabular-nums;color:#fff}' +
'.mld-pct small{font-size:.3em;letter-spacing:0;color:#6d6d6d;margin-left:4px;font-weight:500}' +
'.mld-url{font-size:.72rem;letter-spacing:.2em;text-transform:uppercase;color:#6d6d6d;font-weight:600;padding-bottom:8px}' +
'.mch-reduce .mld *,.mch-reduce .mld *::before,.mch-reduce .mld *::after{animation-duration:.001ms!important;animation-delay:0s!important;transition-duration:.001ms!important}' +
'@media(prefers-reduced-motion:reduce){.mld *,.mld *::before,.mld *::after{animation-duration:.001ms!important;animation-delay:0s!important}}';

var TIPS = ['Starting the kitchen', 'Setting the table', 'Loading the menu', 'Warming the pans', 'Plating your page'];

var styleDone = false;
function addStyle() {
  if (styleDone) return; styleDone = true;
  var s = document.createElement('style'); s.id = 'mld-style'; s.textContent = CSS;
  (document.head || root).appendChild(s);
}

function build() {
  addStyle();
  var el = document.createElement('div');
  el.className = 'mld'; el.id = 'mchld';
  el.setAttribute('role', 'status'); el.setAttribute('aria-live', 'polite'); el.setAttribute('aria-label', 'Loading MasterChefHub');
  el.innerHTML =
    '<div class="mld-gridbg"></div><div class="mld-line"></div>' +
    '<div class="mld-center">' +
      '<div class="mld-mark"><svg viewBox="0 0 64 64">' +
        '<rect class="mld-box" x="1" y="1" width="62" height="62" rx="12" pathLength="1"/>' +
        '<g class="mld-hat" fill="#0a0a0a"><circle cx="20.5" cy="25" r="9.5"/><circle cx="32" cy="20" r="11.5"/><circle cx="43.5" cy="25" r="9.5"/><rect x="17" y="25" width="30" height="19"/><rect x="17" y="47" width="30" height="8" rx="2.5"/>' +
        '<path d="M26 33.5v9M38 33.5v9" stroke="#fff" stroke-width="1.7" stroke-linecap="round"/></g>' +
      '</svg></div>' +
      '<div class="mld-word">Master Chef Hub</div>' +
      '<div class="mld-stat"><i></i><span class="mld-tip">' + TIPS[0] + '</span></div>' +
    '</div>' +
    '<div class="mld-foot"><div class="mld-pct"><span class="mld-n">0</span><small>%</small></div><div class="mld-url">masterchefhub.com</div></div>';
  return el;
}

/* one run of the loading screen */
function Loader(minMs, loadedAlready) {
  var el = build();
  root.appendChild(el);
  root.classList.add('mld-lock');
  var t0 = Date.now(), p = 0, loaded = !!loadedAlready, done = false, tipI = 0, raf = 0;
  var line = el.querySelector('.mld-line'), num = el.querySelector('.mld-n'), tip = el.querySelector('.mld-tip');

  var tipTimer = setInterval(function () {
    if (done) return;
    tip.classList.add('sw');
    setTimeout(function () { tipI = Math.min(tipI + 1, TIPS.length - 2); tip.textContent = TIPS[tipI]; tip.classList.remove('sw'); }, 180);
  }, 700);

  function frame() {
    if (done) return;
    var t = Date.now() - t0;
    var target = loaded ? 100 : Math.min(90, 90 * (1 - Math.exp(-t / 500)));
    if (loaded && t < minMs) target = Math.min(100, Math.max(target, 100 * t / minMs));
    p += (target - p) * 0.3;
    if (loaded && p > 99.3) p = 100;
    line.style.transform = 'scaleX(' + (p / 100).toFixed(4) + ')';
    num.textContent = Math.round(p);
    if (loaded && p >= 100 && t >= minMs) { finish(); return; }
    raf = requestAnimationFrame(frame);
  }
  function finish() {
    if (done) return; done = true;
    clearInterval(tipTimer); cancelAnimationFrame(raf);
    line.style.transform = 'scaleX(1)'; num.textContent = '100'; tip.classList.remove('sw'); tip.textContent = 'Ready';
    setTimeout(function () { el.classList.add('out'); }, 60);
    setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); root.classList.remove('mld-lock'); }, 650);
  }
  raf = requestAnimationFrame(frame);
  return { markLoaded: function () { loaded = true; }, finish: finish, el: el };
}

/* ------------------------------------------------------------------ */
/* Simple loader used when moving between pages: just a progress bar and the word "Loading" */
var MCSS = '.mld2{position:fixed;inset:0;z-index:2147483000;background:#0a0a0a;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;font-family:Inter,system-ui,-apple-system,Segoe UI,sans-serif;clip-path:inset(100% 0 0 0);transition:clip-path .34s cubic-bezier(.7,0,.2,1);-webkit-font-smoothing:antialiased}' +
'.mld2.on{clip-path:inset(0 0 0 0)}' +
'.mld2.off{clip-path:inset(0 0 100% 0)}' +
'.mld2 b,.mld2 s{transition:transform .5s cubic-bezier(.2,.9,.3,1) .12s,opacity .4s ease .12s;transform:translate3d(0,22px,0) scale(.94);opacity:0}' +
'.mld2.on b,.mld2.on s{transform:none;opacity:1}' +
'.mld2.off b,.mld2.off s{transform:translate3d(0,-18px,0);opacity:0;transition-delay:0s;transition-duration:.25s}' +
'.mld2 b{color:#fff;font-weight:600;font-size:.82rem;letter-spacing:.22em;text-transform:uppercase}' +
'.mld2 s{display:block;width:min(220px,60vw);height:3px;border-radius:3px;background:#262626;overflow:hidden}' +
'.mld2 s i{display:block;height:100%;width:0;background:#fff;border-radius:3px;transition:width .3s ease}' +
'html.mld2-lock,html.mld2-lock body{overflow:hidden!important}';
var mini = null;
function showMini() {
  if (mini && !(mini.el && mini.el.isConnected)) mini = null;   /* a stale overlay from a frozen page must never block a new one */
  if (mini) return mini;
  var st = document.createElement('style'); st.id = 'mld2css'; st.textContent = MCSS; (document.head || root).appendChild(st);
  var el = document.createElement('div'); el.className = 'mld2'; el.id = 'mchld2'; el.setAttribute('role', 'status');
  el.innerHTML = '<b>Loading</b><s><i></i></s>';
  root.appendChild(el); root.classList.add('mld2-lock');
  var bar = el.querySelector('i'), p = 8, t0 = Date.now(), timer = 0, fin = false;
  requestAnimationFrame(function () { el.classList.add('on'); bar.style.width = p + '%'; });
  timer = setInterval(function () { if (fin) return; p += (90 - p) * 0.12; bar.style.width = p.toFixed(1) + '%'; }, 120);
  mini = {
    el: el,
    finish: function () {
      if (fin) return; fin = true; clearInterval(timer);
      var wait = Math.max(0, 600 - (Date.now() - t0));
      setTimeout(function () {
        bar.style.width = '100%';
        setTimeout(function () { el.classList.add('off'); setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); root.classList.remove('mld2-lock'); mini = null; }, 380); }, 180);
      }, wait);
    }
  };
  return mini;
}

var pageLoaded = document.readyState === 'complete';
var run = null;
var MAX_WAIT = 3000;   /* never keep the visitor waiting longer than this */

if (S.loader !== false) {
  if (fresh) {
    if (!pageLoaded) run = Loader(S.loaderFast ? 900 : 1600, false);   /* long enough to see the whole loading screen */
  } else if (!pageLoaded) {
    run = null;                  /* moving between tabs: no loading screen at all */
  }
  if (!pageLoaded) {
    /* the page is ready to use once its HTML and scripts are in; do not wait for every image and font (that was the slow part) */
    var ready = function () { if (pageLoaded) return; pageLoaded = true; if (run) run.markLoaded ? run.markLoaded() : run.finish(); };
    if (document.readyState === 'interactive') ready(); else document.addEventListener('DOMContentLoaded', ready);
    window.addEventListener('load', ready);
    setTimeout(function () {
      if (pageLoaded) return;
      window.__mchSlow = true;
      try { window.dispatchEvent(new CustomEvent('mch:slowload')); } catch (e) {}
      pageLoaded = true; if (run) run.markLoaded ? run.markLoaded() : run.finish();   /* never trap the visitor */
    }, MAX_WAIT);
  }
  
}

window.MCHLoader = { mini: function () { return S.loader === false ? null : showMini(); } };   /* tab changes show the loading animation */

/* ---- tab changes: the page you are on fades out (0.3 s), the new page fades in (0.3 s) ---- */
(function () {
  /* tab change = the loading animation: a short loading screen shows while the next page comes in */
  var busy = false;
  document.addEventListener('click', function (e) {
    if (e.defaultPrevented || busy || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
    if (!a || (a.target && a.target !== '_self') || a.hasAttribute('download')) return;
    var u; try { u = new URL(a.href, location.href); } catch (x) { return; }
    if (u.origin !== location.origin || !/^https?:$/.test(u.protocol)) return;
    if (u.pathname === location.pathname && u.search === location.search) return;   /* same page or #anchor */
    /* payment pages show their own loading screen: go straight there */
    if (/^\/(pay|checkout|secure|order-success)(\/|$)/.test(u.pathname)) return;
    e.preventDefault(); busy = true; showMini();
    setTimeout(function () { location.href = u.href; }, 550);
    setTimeout(reset, 4000);   /* never stay stuck if the page did not change */
  }, false);
  function reset() {
    busy = false;
    var o = document.getElementById('mchld2'); if (o && o.parentNode) o.parentNode.removeChild(o);
    var c = document.getElementById('mld2css'); if (c && c.parentNode) c.parentNode.removeChild(c);
    root.classList.remove('mld2-lock'); mini = null;
  }
  window.addEventListener('pageshow', reset);
  window.addEventListener('focus', reset);
  document.addEventListener('visibilitychange', function () { if (!document.hidden) reset(); });
})();

/* ---- speed: open the connections to Google/Firebase early ---- */
try {
  ['https://www.gstatic.com', 'https://firestore.googleapis.com', 'https://identitytoolkit.googleapis.com', 'https://fonts.gstatic.com'].forEach(function (h) {
    var l = document.createElement('link'); l.rel = 'preconnect'; l.href = h; if (/gstatic/.test(h)) l.crossOrigin = ''; (document.head || root).appendChild(l);
  });
} catch (e) {}

/* ---- no internet: a full-screen notice until the connection is back ---- */
(function () {
  var box = null;
  function show() {
    if (box) return;
    if (!document.getElementById('mch-off-css')) {
      var st = document.createElement('style'); st.id = 'mch-off-css';
      st.textContent = '#mchoff{position:fixed;inset:0;z-index:2147483600;background:#0a0a0a;color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;text-align:center;padding:28px;font-family:Inter,system-ui,-apple-system,sans-serif}#mchoff svg{width:64px;height:64px}#mchoff b{font-size:.8rem;letter-spacing:.3em;font-weight:800}#mchoff p{color:#b5b5b5;max-width:320px;line-height:1.6;font-size:.95rem}#mchoff button{margin-top:6px;background:#fff;color:#0a0a0a;border:2px solid #fff;padding:14px 26px;font:800 .8rem Inter,sans-serif;letter-spacing:.14em;cursor:pointer}';
      (document.head || root).appendChild(st);
    }
    box = document.createElement('div'); box.id = 'mchoff'; box.setAttribute('role', 'alert');
    box.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round"><path d="M2 8.8a15 15 0 0 1 20 0M5 12.5a10 10 0 0 1 14 0M8.5 16a5 5 0 0 1 7 0"/><circle cx="12" cy="19.5" r="1" fill="#fff"/><path d="M3 3l18 18"/></svg><b>NO CONNECTION</b><p>Reconnect to WiFi to continue MasterChefHub.</p><button type="button">TRY AGAIN</button>';
    box.querySelector('button').addEventListener('click', function () { if (navigator.onLine !== false) { hide(); location.reload(); } });
    (document.body || root).appendChild(box);
  }
  function hide() { if (box && box.parentNode) box.parentNode.removeChild(box); box = null; }
  function check() { if (navigator.onLine === false) show(); }
  window.addEventListener('offline', show);
  window.addEventListener('online', function () { var was = !!box; hide(); if (was) { try { window.dispatchEvent(new CustomEvent('mch:online')); } catch (e) {} } });
  if (document.body) check(); else document.addEventListener('DOMContentLoaded', check);
  window.addEventListener('pageshow', check);
})();

/* ---- service worker: only so a page can say "no connection" when you open it offline ---- */
try { if ('serviceWorker' in navigator && location.protocol === 'https:') window.addEventListener('load', function () { navigator.serviceWorker.register('/sw.js').catch(function () {}); }); } catch (e) {}
})();