/*! MasterChefHub shared engine: sound effects, generated music radio, music upload and settings.
    Load on every page with:  <script src="/site.js"></script>  */
(function () {
'use strict';
if (window.MCH) return;

/* =====================================================================
   SETTINGS
   ===================================================================== */
var KEY = 'mch_settings', NPKEY = 'mch_np';
var defaults = {
  sfx: true, hoverSfx: true, sfxVolume: 0.6,
  music: true, autoplay: true, musicVolume: 0.5, station: 'random', shuffleUploads: true, miniPlayer: true,
  loader: true, loaderFast: false,
  notifications: true, notifySound: true, notifyPos: 'bottom-left', notifyDuration: 5,
  cursor: true, textSize: 'normal', posV: 2,
  playerMin: false, sideHidden: false, lowData: false, leaveAtDoor: false, utensils: true, confirmOrder: true, animations: true, density: 'comfortable', sleepMin: 0, orderAlerts: true, saveCart: true
};

/* ---------------- CUSTOMIZE: many small display and behaviour options (Settings > Customize) ----------------
   Each one is a switch, a choice or a slider. Its effect is a bit of CSS built from the saved value. */
var PREFS = [];
function pSw(k, d, g, l, s, css) { PREFS.push({ k: k, t: 'switch', d: d, g: g, l: l, s: s, c: function (v) { return v ? css : ''; } }); }
function pSel(k, d, g, l, s, opts, fn) { PREFS.push({ k: k, t: 'select', d: d, g: g, l: l, s: s, o: opts, c: fn }); }
function pRng(k, d, min, max, step, unit, g, l, s, fn) { PREFS.push({ k: k, t: 'range', d: d, g: g, l: l, s: s, min: min, max: max, step: step, unit: unit, c: fn }); }
function pFil(k, d, min, max, step, unit, g, l, s, fn) { PREFS.push({ k: k, t: 'range', d: d, g: g, l: l, s: s, min: min, max: max, step: step, unit: unit, f: fn }); }
/* Text */
pSel('fontFamily', 'default', 'Text', 'Font style', 'Change the typeface everywhere', [['default', 'Default'], ['serif', 'Serif'], ['mono', 'Typewriter'], ['rounded', 'Soft']], function (v) {
  var f = { serif: 'Georgia,"Times New Roman",serif', mono: 'ui-monospace,Menlo,Consolas,monospace', rounded: '"Trebuchet MS","Segoe UI",system-ui,sans-serif' }[v];
  return f ? 'body,button,input,select,textarea{font-family:' + f + '!important}' : '';
});
pRng('fontScale', 100, 85, 135, 5, '%', 'Text', 'Text size (fine tune)', 'Make all text smaller or bigger', function (v) { return v !== 100 ? 'html{font-size:' + (16 * v / 100).toFixed(2) + 'px!important}' : ''; });
pSel('lineHeight', 'normal', 'Text', 'Line spacing', 'Space between lines of text', [['tight', 'Tight'], ['normal', 'Normal'], ['loose', 'Loose'], ['xloose', 'Extra loose']], function (v) { var h = { tight: 1.3, loose: 1.85, xloose: 2.1 }[v]; return h ? 'body,p,li{line-height:' + h + '!important}' : ''; });
pSel('letterSpacing', 'normal', 'Text', 'Letter spacing', 'Space between letters', [['normal', 'Normal'], ['wide', 'Wide'], ['wider', 'Wider']], function (v) { var h = { wide: '.03em', wider: '.07em' }[v]; return h ? 'body{letter-spacing:' + h + '!important}' : ''; });
pSw('boldText', false, 'Text', 'Bolder text', 'Heavier letters that are easier to read', 'body,p,li,small{font-weight:600!important}');
pSw('underlineLinks', false, 'Text', 'Underline links', 'Always underline links', 'a:not(.btn):not(.sbtn){text-decoration:underline!important}');
pSw('highlightLinks', false, 'Text', 'Highlight links', 'Yellow background on links so they stand out', 'main a:not(.btn):not(.sbtn):not(.addb),.main a:not(.btn):not(.sbtn):not(.addb){background:#fff200!important;color:#000!important}');
pSw('dyslexiaSpacing', false, 'Text', 'Easy-reading spacing', 'Wider letters and words', 'body{letter-spacing:.12em!important;word-spacing:.16em!important}');
pSw('readingWidth', false, 'Text', 'Narrow text columns', 'Keeps long text lines short', 'p{max-width:68ch}');
/* Colors */
pSel('theme', 'light', 'Colors', 'Theme', 'Light or dark pages', [['light', 'Light'], ['dark', 'Dark']], function (v) { return v === 'dark' ? 'img,video,iframe,canvas,.mimg,.cthumb,.dimg,.sidebar{filter:invert(1) hue-rotate(180deg)}' : ''; });
PREFS[PREFS.length - 1].f = function (v) { return v === 'dark' ? 'invert(1) hue-rotate(180deg)' : ''; };
pSel('accent', 'default', 'Colors', 'Accent color', 'The color of highlights', [['default', 'Orange'], ['black', 'Black'], ['green', 'Green'], ['blue', 'Blue'], ['red', 'Red'], ['purple', 'Purple']], function (v) { var c = { black: '#0a0a0a', green: '#12a150', blue: '#1a6bff', red: '#e5252a', purple: '#7a3cff' }[v]; return c ? ':root{--accent:' + c + '!important}' : ''; });
pSw('highContrast', false, 'Colors', 'High contrast', 'Darker text and borders', ':root{--muted:#1a1a1a!important;--line:#6b6b6b!important}');
pSw('grayscale', false, 'Colors', 'Black and white only', 'Remove all color', '');
PREFS[PREFS.length - 1].f = function (v) { return v ? 'grayscale(1)' : ''; };
pFil('saturation', 100, 40, 160, 10, '%', 'Colors', 'Color strength', 'Less or more color', function (v) { return v !== 100 ? 'saturate(' + v / 100 + ')' : ''; });
pFil('brightness', 100, 70, 115, 5, '%', 'Colors', 'Brightness', 'Make pages darker or lighter', function (v) { return v !== 100 ? 'brightness(' + v / 100 + ')' : ''; });
pSw('warmLight', false, 'Colors', 'Warm night light', 'A soft yellow tint that is easier on the eyes', '');
PREFS[PREFS.length - 1].f = function (v) { return v ? 'sepia(.3)' : ''; };
pSw('dimImages', false, 'Colors', 'Dim photos', 'Make photos a little darker', 'img:not([src$=".svg"]){opacity:.82}');
/* Layout */
pSel('sideWidth', 'normal', 'Layout', 'Sidebar width', 'How wide the left menu is', [['narrow', 'Narrow'], ['normal', 'Normal'], ['wide', 'Wide']], function (v) { var w = { narrow: 224, wide: 316 }[v]; return w ? ':root{--side:' + w + 'px!important}' : ''; });
pSel('corners', 'default', 'Layout', 'Corner style', 'Rounded or sharp edges', [['default', 'Default'], ['sharp', 'Sharp'], ['soft', 'Soft']], function (v) { return v === 'sharp' ? '.mi,.card,.pcard,.btn,.sbtn,.tbtn,button:not(.switch):not(#mchSideBtn),input,select,textarea,.opt,.ccard,.blk{border-radius:0!important}' : v === 'soft' ? '.mi,.card,.pcard,.btn,.sbtn,.tbtn,input,select,textarea,.opt,.ccard,.blk{border-radius:10px!important}' : ''; });
pSel('gridSize', 'normal', 'Layout', 'Dish card size', 'How big the food cards are', [['compact', 'Small'], ['normal', 'Normal'], ['roomy', 'Large']], function (v) { var w = { compact: 190, roomy: 340 }[v]; return w ? '#mgrid{grid-template-columns:repeat(auto-fill,minmax(' + w + 'px,1fr))!important}' : ''; });
pSw('stickyTop', true, 'Layout', 'Keep the top bar in view', 'Top bar stays when you scroll', '');
PREFS[PREFS.length - 1].c = function (v) { return v ? '' : '.topbar{position:static!important}'; };
pSw('hideSearch', false, 'Layout', 'Hide the search box', 'Remove the search bar at the top', '.topbar .search{display:none!important}');
pSw('hideCartBadge', false, 'Layout', 'Hide the cart number', 'No number on the Cart tab', '.cbadge{display:none!important}');
pSw('hideCartBar', false, 'Layout', 'Hide the cart bar', 'The bar that appears on the Food page', '#cbar{display:none!important}');
pSw('hideUserChip', false, 'Layout', 'Hide my name in the sidebar', 'Remove the profile chip', '.mchu{display:none!important}');
pSw('hideVisualizer', false, 'Layout', 'Hide the music bars', 'The little moving bars by the music button', '.eq{display:none!important}');
pSw('hideScrollbar', false, 'Layout', 'Hide the scrollbar', 'Scroll without the bar', 'html{scrollbar-width:none}html::-webkit-scrollbar{display:none}');
['videos:Videos', 'community:Community', 'blog:Blog', 'about:About', 'contact:Contact', 'membership:Membership', 'terms:Terms', 'privacy:Privacy'].forEach(function (x) {
  var a = x.split(':'); pSw('hide_' + a[0], false, 'Sidebar tabs', 'Hide ' + a[1], 'Remove the ' + a[1] + ' tab from the sidebar', '.sidebar a[href="/' + a[0] + '"],.sidebar a[href="/' + a[0] + '/"]{display:none!important}');
});
/* Food cards */
pSw('hideDescriptions', false, 'Food', 'Hide dish descriptions', 'Show only name and price', '.mbody p{display:none!important}');
pSw('hideDishTags', false, 'Food', 'Hide the "+ options" tag', 'Cleaner prices', '.tagf{display:none!important}');
pSw('hideInCart', false, 'Food', 'Hide "in cart" labels', 'No label on dishes already in your cart', '.inc{display:none!important}');
pSw('textOnlyFood', false, 'Food', 'Text only menu', 'Hide food pictures completely', '.mimg{display:none!important}');
pSw('bigPrices', false, 'Food', 'Big prices', 'Make prices larger', '.pr{font-size:1.3rem!important}');
pSw('noHoverZoom', false, 'Food', 'No zoom on hover', 'Pictures stay still', '.mi:hover img,.ccard:hover .cthumb{transform:none!important}');
/* Motion and comfort */
pSw('smoothScroll', true, 'Motion', 'Smooth scrolling', 'Glide instead of jump', '');
PREFS[PREFS.length - 1].c = function (v) { return v ? '' : 'html{scroll-behavior:auto!important}'; };
pSw('noBlur', false, 'Motion', 'Turn off blur effects', 'Faster on older phones', '*{backdrop-filter:none!important;-webkit-backdrop-filter:none!important}');
pSw('noShadows', false, 'Motion', 'Turn off shadows', 'Flat look, a little faster', '*{box-shadow:none!important}');
pSw('focusRings', false, 'Access', 'Strong focus outlines', 'Thick outline on what the keyboard selects', '*:focus-visible{outline:3px solid #0a0a0a!important;outline-offset:2px!important}');
pSw('bigTargets', false, 'Access', 'Bigger buttons', 'Easier to tap', 'button,.btn,.sbtn,.tbtn,.addb,.opt,.chip{min-height:46px!important}');
/* Behaviour (needs a little code, see below) */
pSw('warnLeaveCart', false, 'Behavior', 'Warn me before leaving with a full cart', 'Asks before closing the tab if your cart has items', '');
pSw('scrollTopBtn', true, 'Behavior', 'Back to top button', 'Appears after you scroll down', '');
pSw('confirmSignOut', false, 'Behavior', 'Ask before signing out', 'A quick are-you-sure', '');
PREFS.forEach(function (p) { defaults[p.k] = p.d; });
var S = Object.assign({}, defaults);
try {
  var raw = localStorage.getItem(KEY);
  if (raw) Object.assign(S, JSON.parse(raw));
  else if (localStorage.getItem('mch_sound') === 'off') S.sfx = false;
  /* one-time: new default notification place is bottom left */
  if (S.posV !== 2) { S.notifyPos = 'bottom-left'; S.posV = 2; localStorage.setItem(KEY, JSON.stringify(S)); }
  delete S.reduceMotion;
} catch (e) {}

/* how did this page open?  (new visit / refresh  vs  moving around the site) */
var NAVTYPE = 'navigate';
try { var _nv = performance.getEntriesByType('navigation')[0]; if (_nv && _nv.type) NAVTYPE = _nv.type; } catch (e) {}
var SAMEORIGIN = false;
try { SAMEORIGIN = !!document.referrer && new URL(document.referrer).origin === location.origin; } catch (e) {}
var INTERNAL = (NAVTYPE === 'navigate' && SAMEORIGIN) || NAVTYPE === 'back_forward';
/* if autoplay is off, every fresh visit starts with the music paused */
if (!INTERNAL && !S.autoplay && S.music) { S.music = false; try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }

var listeners = {};
function emit(ev, d) { (listeners[ev] || []).forEach(function (f) { try { f(d); } catch (e) {} }); }
function on(ev, f) { (listeners[ev] = listeners[ev] || []).push(f); }
function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }

/* =====================================================================
   AUDIO CONTEXT
   ===================================================================== */
var ctx = null, comp = null, musicGain = null, sfxGain = null, noiseBuf = null, gestured = !!INTERNAL;   /* moving between our own pages: try to resume sound straight away */

function ac() {
  if (!ctx) {
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return null; }
    comp = ctx.createDynamicsCompressor();
    comp.connect(ctx.destination);
    musicGain = ctx.createGain();
    musicGain.gain.value = S.musicVolume * S.musicVolume * 0.9;
    musicGain.connect(comp);
    sfxGain = ctx.createGain();
    sfxGain.gain.value = S.sfxVolume;
    sfxGain.connect(comp);
    var len = ctx.sampleRate * 2;
    noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate);
    var d = noiseBuf.getChannelData(0);
    for (var i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  }
  if (ctx.state === 'suspended') { try { ctx.resume().catch(function () {}); } catch (e) {} }
  return ctx;
}
function whenRunning(fn) {
  var c = ac();
  if (!c) return;
  if (c.state === 'running') return fn(c);
  if (gestured) c.resume().then(function () { if (c.state === 'running') fn(c); }).catch(function () {});
}
function ctxRunning() { return !!ctx && ctx.state === 'running'; }

/* =====================================================================
   SOUND EFFECTS
   ===================================================================== */
function tone(freq, dur, type, vol, slideTo, delay) {
  if (!S.sfx) return;
  dur = dur || 0.08; type = type || 'sine'; vol = vol == null ? 0.05 : vol; delay = delay || 0;
  whenRunning(function (c) {
    var t = c.currentTime + delay, o = c.createOscillator(), g = c.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(sfxGain);
    o.start(t); o.stop(t + dur + 0.02);
  });
}
/* short soft "tick" made from a tiny burst of filtered noise plus a quick pitch drop */
function tick(vol, f0, f1, bright) {
  if (!S.sfx) return;
  whenRunning(function (c) {
    var t = c.currentTime;
    var len = Math.floor(c.sampleRate * 0.03), buf = c.createBuffer(1, len, c.sampleRate), d = buf.getChannelData(0);
    for (var i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3);
    var n = c.createBufferSource(); n.buffer = buf;
    var hp = c.createBiquadFilter(); hp.type = 'bandpass'; hp.frequency.value = bright || 3200; hp.Q.value = 0.9;
    var ng = c.createGain(); ng.gain.setValueAtTime(vol * 0.9, t); ng.gain.exponentialRampToValueAtTime(0.0001, t + 0.03);
    n.connect(hp); hp.connect(ng); ng.connect(sfxGain); n.start(t);
    var o = c.createOscillator(), g = c.createGain();
    o.type = 'sine'; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + 0.06);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.075);
    o.connect(g); g.connect(sfxGain); o.start(t); o.stop(t + 0.09);
  });
}
var lastClick = 0;
var sfx = {
  hover: function () { tick(0.012, 1500, 1100, 5200); },
  click: function () { var n = Date.now(); if (n - lastClick < 70) return; lastClick = n; tick(0.07, 1250, 520, 3000); },
  on: function () { tone(520, 0.09, 'sine', 0.05); tone(780, 0.14, 'sine', 0.05, null, 0.07); },
  off: function () { tone(780, 0.09, 'sine', 0.045); tone(520, 0.14, 'sine', 0.045, null, 0.07); },
  open: function () { tone(360, 0.14, 'sine', 0.045, 640); },
  heart: function () { tone(600, 0.12, 'sine', 0.06, 1200); tone(1200, 0.14, 'sine', 0.045, 1600, 0.08); },
  success: function () { [523, 659, 784].forEach(function (f, i) { tone(f, 0.2, 'sine', 0.05, null, i * 0.08); }); },
  whoops: function () { tone(330, 0.16, 'sine', 0.06, 220); tone(262, 0.2, 'sine', 0.06, 180, 0.12); },
  boing: function () { tone(240, 0.22, 'sine', 0.07, 560); }
};
window.sfx = sfx;

var lastHover = 0;
/* Photo fallback: if a remote dish photo fails, use the bundled illustration. */
document.addEventListener('error', function (e) {
  var t = e.target;
  if (t && t.tagName === 'IMG' && t.dataset && t.dataset.fb && t.getAttribute('src') !== t.dataset.fb) t.src = t.dataset.fb;
}, true);

/* ===== Notice shown when someone opened /order-success without paying ===== */
(function () {
  function check() {
    if (!/[?&]unpaid=1\b/.test(location.search)) return;
    try { history.replaceState(null, '', location.pathname + location.hash); } catch (e) {}
    setTimeout(function () {
      if (window.MCH && window.MCH.notify) window.MCH.notify({ type: 'error', title: 'You did not pay', message: 'No payment was found, so there is no order to show. Choose your food and check out to place an order.' });
    }, 900);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', check); else check();
})();

/* ===== Update available banner (all pages) ===== */
(function () {
  if (window.__mchUpd) return; window.__mchUpd = true;
  var base = null, bar = null, snooze = 0;
  function show() {
    if (bar || Date.now() < snooze) return;
    bar = document.createElement('div'); bar.id = 'mch-upd'; bar.setAttribute('data-keep', ''); bar.setAttribute('role', 'status');
    bar.innerHTML = '<span class="u-dot"></span><span><b>A new version is ready.</b> Refresh the page to resume.</span><button class="go" type="button">Refresh now</button><button type="button">Refresh soon</button>';
    document.body.appendChild(bar);
    requestAnimationFrame(function () { requestAnimationFrame(function () { bar.classList.add('on'); }); });
    bar.querySelector('.go').onclick = function () { location.reload(); };
    bar.querySelectorAll('button')[1].onclick = function () {
      snooze = Date.now() + 10 * 60 * 1000; bar.classList.remove('on');
      setTimeout(function () { if (bar) bar.remove(); bar = null; }, 500);
    };
  }
  function check() {
    fetch('/version.json?t=' + Date.now(), { cache: 'no-store' }).then(function (r) { return r.ok ? r.json() : null; }).then(function (j) {
      if (!j || !j.v) return;
      if (base === null) { base = j.v; return; }
      if (j.v !== base) show();
    }).catch(function () {});
  }
  check(); setInterval(check, 45000);
  document.addEventListener('visibilitychange', function () { if (!document.hidden) check(); });
  window.addEventListener('focus', check);
})();

document.addEventListener('mouseover', function (e) {
  var t = e.target && e.target.closest && e.target.closest('a,.btn,button,.cat,.card,.row,.val,.step,.stat,.tl,.coll,.chip,.switch,.opt,.mchp-chip');
  if (!t || (e.relatedTarget && t.contains(e.relatedTarget))) return;
  var n = Date.now();
  if (S.hoverSfx !== false && n - lastHover > 90) { lastHover = n; sfx.hover(); }
});
document.addEventListener('click', function (e) {
  if (e.target && e.target.closest && e.target.closest('a,.btn,button,.switch')) sfx.click();
});

/* =====================================================================
   GENERATIVE MUSIC ENGINE  (every track is made on the fly, never repeats)
   ===================================================================== */
function mtof(m) { return 440 * Math.pow(2, (m - 69) / 12); }
function rng(seed) {
  var a = seed >>> 0;
  return function () {
    a |= 0; a = a + 0x6D2B79F5 | 0;
    var t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
var QUAL = { maj7: [0, 4, 7, 11], min7: [0, 3, 7, 10], dom7: [0, 4, 7, 10], m9: [0, 3, 7, 10, 14], maj9: [0, 4, 7, 11, 14] };
var PROGS = [
  [[2, 'min7'], [7, 'dom7'], [0, 'maj7'], [9, 'min7']],
  [[0, 'maj9'], [9, 'm9'], [2, 'm9'], [7, 'dom7']],
  [[9, 'min7'], [2, 'min7'], [7, 'dom7'], [0, 'maj7']],
  [[5, 'maj7'], [4, 'min7'], [2, 'min7'], [0, 'maj9']],
  [[0, 'maj7'], [5, 'maj7'], [4, 'min7'], [9, 'min7']],
  [[9, 'min7'], [5, 'maj7'], [0, 'maj7'], [7, 'dom7']],
  [[2, 'm9'], [7, 'dom7'], [0, 'maj9'], [0, 'maj9']],
  [[0, 'maj7'], [9, 'min7'], [5, 'maj7'], [7, 'dom7']],
  [[5, 'maj7'], [7, 'dom7'], [4, 'min7'], [9, 'min7']],
  [[4, 'min7'], [9, 'min7'], [2, 'm9'], [7, 'dom7']],
  [[0, 'maj9'], [4, 'min7'], [5, 'maj7'], [7, 'dom7']]
];
var STATIONS = {
  lofi:    { name: 'Lo-fi Kitchen',   bpm: [70, 84],  swing: 0.18, bars: 32 },
  jazz:    { name: 'Jazz Cafe',       bpm: [92, 112], swing: 0.30, bars: 32 },
  ambient: { name: 'Sunday Ambient',  bpm: [56, 66],  swing: 0,    bars: 24 },
  morning: { name: 'Morning Coffee',  bpm: [78, 90],  swing: 0.10, bars: 32, kind: 'lofi' },
  chill:   { name: 'Chillhop Beats',  bpm: [84, 96],  swing: 0.22, bars: 32, kind: 'lofi' },
  rainy:   { name: 'Rainy Window',    bpm: [64, 74],  swing: 0.15, bars: 32, kind: 'lofi' },
  bossa:   { name: 'Bossa Dinner',    bpm: [100, 118], swing: 0.20, bars: 32, kind: 'jazz' },
  funk:    { name: 'Sunday Funk',     bpm: [104, 118], swing: 0.12, bars: 32, kind: 'jazz' },
  piano:   { name: 'Evening Keys',    bpm: [60, 72],  swing: 0.05, bars: 28, kind: 'lofi' },
  dream:   { name: 'Dream Pads',      bpm: [58, 68],  swing: 0,    bars: 24, kind: 'ambient' },
  stars:   { name: 'Starlight Bells', bpm: [52, 62],  swing: 0,    bars: 24, kind: 'ambient' },
  sunrise: { name: 'Sunrise Toast',   bpm: [80, 92],  swing: 0.12, bars: 32, kind: 'lofi',  keys: [0, 5, 7], progs: [0, 3, 4, 7] },
  brunch:  { name: 'Brunch Club',     bpm: [96, 108], swing: 0.26, bars: 32, kind: 'jazz',  keys: [0, 5, 7], progs: [0, 3, 7, 8] },
  grill:   { name: 'Backyard Grill',  bpm: [100, 116], swing: 0.16, bars: 32, kind: 'jazz', keys: [7, 0, 2], progs: [4, 7, 8] },
  simmer:  { name: 'Slow Simmer',     bpm: [62, 72],  swing: 0.12, bars: 32, kind: 'lofi',  keys: [2, 3, 5], progs: [2, 5, 9] },
  midnight:{ name: 'Midnight Snack',  bpm: [66, 78],  swing: 0.2,  bars: 32, kind: 'lofi',  keys: [3, 8, 10], progs: [1, 2, 5, 9] },
  cafe:    { name: 'Corner Cafe',     bpm: [88, 100], swing: 0.22, bars: 32, kind: 'jazz',  keys: [0, 7, 5], progs: [0, 6, 7] },
  vinyl:   { name: 'Vinyl Dust',      bpm: [72, 82],  swing: 0.24, bars: 32, kind: 'lofi',  keys: [2, 7, 9], progs: [1, 2, 6] },
  smooth:  { name: 'Smooth Dinner',   bpm: [84, 96],  swing: 0.28, bars: 32, kind: 'jazz',  keys: [5, 0, 10], progs: [0, 1, 6] },
  rooftop: { name: 'Rooftop Sunset',  bpm: [90, 102], swing: 0.14, bars: 32, kind: 'lofi',  keys: [7, 0, 2], progs: [3, 4, 8] },
  study:   { name: 'Quiet Study',     bpm: [58, 68],  swing: 0.04, bars: 32, kind: 'lofi',  keys: [0, 2, 5], progs: [2, 5, 7] },
  swing:   { name: 'Late Swing',      bpm: [116, 132], swing: 0.34, bars: 32, kind: 'jazz', keys: [10, 3, 5], progs: [0, 2, 6] },
  tropic:  { name: 'Tropical Plate',  bpm: [98, 112], swing: 0.18, bars: 32, kind: 'jazz',  keys: [5, 7, 0], progs: [3, 4, 8, 10] },
  snow:    { name: 'Snowed In',       bpm: [54, 64],  swing: 0.02, bars: 28, kind: 'lofi',  keys: [3, 8, 10], progs: [1, 5, 9] },
  forest:  { name: 'Forest Pantry',   bpm: [56, 66],  swing: 0,    bars: 24, kind: 'ambient', keys: [2, 7, 9] },
  ocean:   { name: 'Ocean Steam',     bpm: [50, 60],  swing: 0,    bars: 24, kind: 'ambient', keys: [0, 5, 7] },
  nebula:  { name: 'Nebula Pads',     bpm: [48, 58],  swing: 0,    bars: 24, kind: 'ambient', keys: [3, 8, 10] },
  glass:   { name: 'Glass Bells',     bpm: [60, 70],  swing: 0,    bars: 24, kind: 'ambient', keys: [0, 2, 7] },
  hearth:  { name: 'Warm Hearth',     bpm: [60, 70],  swing: 0.06, bars: 28, kind: 'lofi',  keys: [5, 3, 0], progs: [0, 3, 4] },
  neon:    { name: 'Neon Kitchen',    bpm: [92, 104], swing: 0.1,  bars: 32, kind: 'lofi',  keys: [8, 10, 3], progs: [1, 9, 10] },
  garden:  { name: 'Herb Garden',     bpm: [76, 88],  swing: 0.15, bars: 32, kind: 'lofi',  keys: [7, 0, 5], progs: [3, 7, 8] },
  matinee: { name: 'Matinee Jazz',    bpm: [76, 90],  swing: 0.3,  bars: 32, kind: 'jazz',  keys: [3, 5, 10], progs: [0, 2, 6, 9] },
  delivery:{ name: 'On The Way',      bpm: [104, 120], swing: 0.1, bars: 32, kind: 'lofi',  keys: [0, 7, 5], progs: [4, 7, 10] },
  weekend: { name: 'Weekend Prep',    bpm: [94, 106], swing: 0.2,  bars: 32, kind: 'jazz',  keys: [2, 7, 0], progs: [0, 4, 8] },
  dusk:    { name: 'Golden Dusk',     bpm: [68, 80],  swing: 0.12, bars: 32, kind: 'lofi',  keys: [5, 7, 0], progs: [3, 5, 8] },
  clouds:  { name: 'Cloud Drift',     bpm: [52, 62],  swing: 0,    bars: 24, kind: 'ambient', keys: [0, 5, 7] },
  espresso:{ name: 'Espresso Shot',   bpm: [110, 124], swing: 0.22, bars: 32, kind: 'jazz', keys: [0, 7, 2], progs: [6, 7, 8] }
};
var STATION_ORDER = Object.keys(STATIONS);
function makePlan(station, seed) {
  var r = rng(seed), st = STATIONS[station];
  var keys = st.keys || [0, 2, 3, 5, 7, 8, 10];
  var progPool = st.progs ? st.progs.map(function (i) { return PROGS[i]; }) : PROGS;
  return {
    station: station, seed: seed, st: st,
    key: 48 + keys[Math.floor(r() * keys.length)],
    prog: progPool[Math.floor(r() * progPool.length)],
    bpm: st.bpm[0] + Math.floor(r() * (st.bpm[1] - st.bpm[0] + 1)),
    title: st.name + ' · ' + (seed % 9000 + 1000)
  };
}

var gen = { plan: null, bus: null, send: null, sendMel: null, bed: null, timer: null, step: 0, bar: 0, startBar: 0, nextTime: 0, running: false, lastMel: 76 };

function noise(t, dur, type, freq, q, vol, out) {
  var c = ctx, s = c.createBufferSource();
  s.buffer = noiseBuf;
  var f = c.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q;
  var g = c.createGain(); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(f); f.connect(g); g.connect(out);
  s.start(t, Math.random() * 1.5, dur + 0.05);
}
function kick(t, vel, out) {
  var c = ctx, o = c.createOscillator(), g = c.createGain();
  o.type = 'sine';
  o.frequency.setValueAtTime(140, t); o.frequency.exponentialRampToValueAtTime(46, t + 0.11);
  g.gain.setValueAtTime(vel * 0.55, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.3);
  o.connect(g); g.connect(out); o.start(t); o.stop(t + 0.32);
}
function snare(t, vel, out, soft) {
  noise(t, 0.16, 'bandpass', soft ? 1500 : 2200, 0.7, vel * 0.16, out);
  var c = ctx, o = c.createOscillator(), g = c.createGain();
  o.type = 'triangle';
  o.frequency.setValueAtTime(185, t); o.frequency.exponentialRampToValueAtTime(130, t + 0.08);
  g.gain.setValueAtTime(vel * 0.1, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.1);
  o.connect(g); g.connect(out); o.start(t); o.stop(t + 0.12);
}
function hat(t, vel, open, out) { noise(t, open ? 0.2 : 0.045, 'highpass', 7500, 0.7, vel * 0.055, out); }
function epiano(m, t, dur, vel, out) {
  var c = ctx, f = mtof(m);
  var g = c.createGain(), lp = c.createBiquadFilter();
  lp.type = 'lowpass'; lp.frequency.value = 1500 + vel * 1500;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(vel * 0.11, t + 0.008);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  var o1 = c.createOscillator(), o2 = c.createOscillator(), g2 = c.createGain();
  o1.type = 'sine'; o1.frequency.value = f;
  o2.type = 'triangle'; o2.frequency.value = f * 2; o2.detune.value = 4; g2.gain.value = 0.25;
  o1.connect(g); o2.connect(g2); g2.connect(g); g.connect(lp);
  lp.connect(out); lp.connect(gen.send);
  o1.start(t); o2.start(t); o1.stop(t + dur + 0.05); o2.stop(t + dur + 0.05);
}
function bass(m, t, dur, vel, out) {
  while (m >= 48) m -= 12;
  while (m < 36) m += 12;
  var c = ctx, f = mtof(m), g = c.createGain(), lp = c.createBiquadFilter();
  lp.type = 'lowpass'; lp.frequency.value = 520;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(vel * 0.28, t + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  var o1 = c.createOscillator(), o2 = c.createOscillator(), g2 = c.createGain();
  o1.type = 'sine'; o1.frequency.value = f;
  o2.type = 'triangle'; o2.frequency.value = f; g2.gain.value = 0.3;
  o1.connect(g); o2.connect(g2); g2.connect(g); g.connect(lp); lp.connect(out);
  o1.start(t); o2.start(t); o1.stop(t + dur + 0.05); o2.stop(t + dur + 0.05);
}
function pad(m, t, dur, vel, out) {
  var c = ctx, f = mtof(m), g = c.createGain(), lp = c.createBiquadFilter();
  lp.type = 'lowpass'; lp.frequency.value = 1100;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(0.05 * vel, t + 2.2);
  g.gain.setValueAtTime(0.05 * vel, t + Math.max(2.3, dur - 1.5));
  g.gain.linearRampToValueAtTime(0.0001, t + dur);
  [-7, 7].forEach(function (d) {
    var o = c.createOscillator(); o.type = 'triangle'; o.frequency.value = f; o.detune.value = d;
    o.connect(g); o.start(t); o.stop(t + dur + 0.1);
  });
  g.connect(lp); lp.connect(out); lp.connect(gen.send);
}
function bell(m, t, out) {
  var c = ctx, f = mtof(m), g = c.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(0.05, t + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 3.2);
  var o1 = c.createOscillator(), o2 = c.createOscillator(), g2 = c.createGain();
  o1.type = 'sine'; o1.frequency.value = f;
  o2.type = 'sine'; o2.frequency.value = f * 2.76; g2.gain.value = 0.18;
  o1.connect(g); o2.connect(g2); g2.connect(g); g.connect(out); g.connect(gen.sendMel);
  o1.start(t); o2.start(t); o1.stop(t + 3.3); o2.stop(t + 3.3);
}
function pentNote(p) {
  var pent = [0, 2, 4, 7, 9], cands = [];
  for (var m = 66; m <= 88; m++) { if (pent.indexOf(((m - p.key) % 12 + 12) % 12) > -1) cands.push(m); }
  var near = cands.filter(function (m) { return Math.abs(m - gen.lastMel) <= 5; });
  var pool = near.length ? near : cands;
  var n = pool[Math.floor(Math.random() * pool.length)];
  gen.lastMel = n;
  return n;
}
function mel(p, t, sd, out) {
  var c = ctx, m = pentNote(p), f = mtof(m), g = c.createGain(), lp = c.createBiquadFilter();
  var jazz = (p.st.kind || p.station) === 'jazz', dur = jazz ? 1.1 : 0.7;
  lp.type = 'lowpass'; lp.frequency.value = 2400;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(0.055, t + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  var o1 = c.createOscillator(); o1.type = jazz ? 'sine' : 'triangle'; o1.frequency.value = f;
  o1.connect(g);
  if (jazz) { var o2 = c.createOscillator(), g2 = c.createGain(); o2.type = 'sine'; o2.frequency.value = f * 4; g2.gain.value = 0.12; o2.connect(g2); g2.connect(g); o2.start(t); o2.stop(t + dur + 0.05); }
  g.connect(lp); lp.connect(out); lp.connect(gen.sendMel);
  o1.start(t); o1.stop(t + dur + 0.05);
}
function voicing(root, ivs) {
  return ivs.slice(1).map(function (i) {
    var m = root + i;
    while (m < 58) m += 12;
    while (m >= 76) m -= 12;
    return m;
  }).sort(function (a, b) { return a - b; });
}

function playStep(p, step, bar, t, sd) {
  var out = gen.bus, st = p.station;
  var kd = p.st.kind || st, lofi = kd === 'lofi', jazz = kd === 'jazz', amb = kd === 'ambient';
  var chordLen = amb ? 2 : 1, n = p.prog.length;
  var ci = Math.floor(bar / chordLen) % n, ch = p.prog[ci], nx = p.prog[(ci + 1) % n];
  var root = p.key + ch[0], ivs = QUAL[ch[1]], v = voicing(root, ivs);
  var intro = bar < 2, last = bar >= p.st.bars - 1, bi = bar % chordLen;

  if (last && step === 0) {
    out.gain.cancelScheduledValues(t);
    out.gain.setValueAtTime(1, t);
    out.gain.linearRampToValueAtTime(0.0001, t + sd * 16);
  }

  /* chords */
  if (amb) {
    if (step === 0 && bi === 0) v.forEach(function (m, i) { pad(m, t + i * 0.05, sd * 16 * chordLen + 1.5, 0.5 + Math.random() * 0.4, out); });
    if (step % 8 === 0 && bar > 0 && Math.random() < 0.35) bell(pentNote(p) + 12, t, out);
  } else {
    var hit = 0;
    if (lofi) { if (step === 0) hit = 1; else if (step === 10 && Math.random() < 0.55) hit = 0.55; else if (step === 6 && Math.random() < 0.25) hit = 0.45; }
    else { if (step === 0) hit = 0.9; else if (step === 6) hit = 0.55; else if (step === 10 && Math.random() < 0.5) hit = 0.5; else if (step === 14 && Math.random() < 0.3) hit = 0.4; }
    if (hit) v.forEach(function (m, i) { epiano(m, t + i * 0.012 + Math.random() * 0.01, sd * (lofi ? 10 : 5), hit * (0.7 + Math.random() * 0.3), out); });
  }

  /* bass */
  if (!amb) {
    if (lofi) {
      if (step === 0) bass(root, t, sd * 7, 1, out);
      else if (step === 10 && Math.random() < 0.6) bass(root, t, sd * 4, 0.8, out);
      else if (step === 14 && Math.random() < 0.3) bass(root + 7, t, sd * 2, 0.7, out);
    } else if (step % 4 === 0) {
      var tones = [root, root + ivs[1], root + ivs[2], root + ivs[3]], m;
      if (step === 0) m = root;
      else if (step === 12) m = p.key + nx[0] + (Math.random() < 0.5 ? 1 : -1);
      else m = tones[Math.floor(Math.random() * tones.length)];
      bass(m, t, sd * 3.6, 0.9, out);
    }
  }

  /* drums */
  if (!intro && !amb) {
    if (lofi) {
      if (step === 0) kick(t, 1, out); else if (step === 10) kick(t, 0.8, out); else if (step === 7 && Math.random() < 0.35) kick(t, 0.5, out);
      if (step === 4 || step === 12) snare(t, 0.8, out, true);
      if (step % 2 === 0 && Math.random() < 0.9) hat(t, (step % 4 === 0 ? 0.7 : 0.45) * (0.7 + Math.random() * 0.3), false, out);
      else if (Math.random() < 0.12) hat(t, 0.25, false, out);
      if (step === 14 && Math.random() < 0.25) hat(t, 0.5, true, out);
    } else {
      if (step === 0 || step === 4 || step === 6 || step === 8 || step === 12 || step === 14) hat(t, (step === 6 || step === 14) ? 0.5 : 0.7, false, out);
      if (step === 0 && Math.random() < 0.5) kick(t, 0.3, out);
      if (step === 4 || step === 12) hat(t, 0.8, false, out);
      if (Math.random() < 0.06) snare(t, 0.25, out, true);
    }
  }

  /* melody */
  if (!amb && !intro && bar % 4 >= 1) {
    var slots = lofi ? [0, 3, 6, 8, 11, 14] : [0, 2, 4, 6, 8, 10, 12, 14];
    if (slots.indexOf(step) > -1 && Math.random() < (lofi ? 0.2 : 0.3)) mel(p, t, sd, out);
  }
}

function genTick() {
  var c = ctx;
  if (!c || !gen.running) return;
  if (c.state !== 'running') { gen.nextTime = Math.max(gen.nextTime, c.currentTime + 0.1); return; }
  var p = gen.plan, sd = 60 / p.bpm / 4, ahead = document.hidden ? 1.5 : 0.35;
  while (gen.nextTime < c.currentTime + ahead) {
    var sw = (gen.step % 2 === 1) ? p.st.swing * sd : 0;
    playStep(p, gen.step, gen.bar, gen.nextTime + sw, sd);
    gen.nextTime += sd; gen.step++;
    if (gen.step >= 16) {
      gen.step = 0; gen.bar++;
      if (gen.bar >= p.st.bars) {
        gen.running = false; clearInterval(gen.timer); gen.timer = null;
        var tk = token, wait = Math.max(0, (gen.nextTime - c.currentTime) * 1000);
        setTimeout(function () { if (tk === token && S.music) player.next(); }, wait);
        return;
      }
    }
  }
  if (cur && cur.type === 'gen') cur.bar = gen.bar;
}

function genStart(plan, startBar) {
  var c = ac();
  if (!c) return false;
  genStop();
  gen.plan = plan; gen.step = 0; gen.bar = startBar || 0; gen.startBar = gen.bar; gen.lastMel = 76;
  var bus = c.createGain();
  bus.gain.value = 0.0001; bus.gain.setTargetAtTime(1, c.currentTime, 0.4); bus.connect(musicGain);
  var dl = c.createDelay(2); dl.delayTime.value = 60 / plan.bpm * 0.75;
  var fb = c.createGain(); fb.gain.value = 0.34;
  var lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1600;
  var wet = c.createGain(); wet.gain.value = 0.55;
  dl.connect(lp); lp.connect(fb); fb.connect(dl); lp.connect(wet); wet.connect(bus);
  var send = c.createGain(); send.gain.value = 0.18; send.connect(dl);
  var sendMel = c.createGain(); sendMel.gain.value = 0.5; sendMel.connect(dl);
  gen.bus = bus; gen.send = send; gen.sendMel = sendMel;
  if ((plan.st.kind || plan.station) === 'lofi') {
    var s = c.createBufferSource(); s.buffer = noiseBuf; s.loop = true;
    var hp = c.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 2500;
    var lp2 = c.createBiquadFilter(); lp2.type = 'lowpass'; lp2.frequency.value = 9000;
    var bg = c.createGain(); bg.gain.value = 0.01;
    s.connect(hp); hp.connect(lp2); lp2.connect(bg); bg.connect(bus); s.start();
    gen.bed = s;
  }
  gen.nextTime = c.currentTime + 0.1;
  gen.running = true;
  gen.timer = setInterval(genTick, 40);
  return true;
}
function genStop() {
  if (gen.timer) { clearInterval(gen.timer); gen.timer = null; }
  gen.running = false;
  var bus = gen.bus, bed = gen.bed, c = ctx;
  if (bus && c) {
    try { bus.gain.cancelScheduledValues(c.currentTime); bus.gain.setValueAtTime(bus.gain.value, c.currentTime); bus.gain.setTargetAtTime(0, c.currentTime, 0.12); } catch (e) {}
    setTimeout(function () { try { bus.disconnect(); } catch (e) {} try { if (bed) bed.stop(); } catch (e) {} }, 900);
  }
  gen.bus = null; gen.bed = null;
}

/* =====================================================================
   UPLOADED MUSIC  (stored on this device in IndexedDB)
   ===================================================================== */
function idb() {
  return new Promise(function (res, rej) {
    var r = indexedDB.open('mch_music', 1);
    r.onupgradeneeded = function () { r.result.createObjectStore('tracks', { keyPath: 'id' }); };
    r.onsuccess = function () { res(r.result); };
    r.onerror = function () { rej(r.error); };
  });
}
function dbReq(mode, fn) {
  return idb().then(function (d) {
    return new Promise(function (res, rej) {
      var tx = d.transaction('tracks', mode), q = fn(tx.objectStore('tracks'));
      tx.oncomplete = function () { res(q && q.result); };
      tx.onerror = tx.onabort = function () { rej(tx.error); };
    });
  });
}
var lib = [];
var libReady = refreshLib();
function refreshLib() {
  return dbReq('readonly', function (s) { return s.getAll(); }).then(function (all) {
    lib = (all || []).map(function (r) { return { id: r.id, name: r.name, size: r.size }; }).sort(function (a, b) { return a.name.localeCompare(b.name); });
    emit('lib', lib);
  }).catch(function () { lib = []; });
}
var AUDIO_EXT = /\.(mp3|m4a|aac|wav|ogg|oga|flac|opus|webm)$/i;
function addFiles(files) {
  var list = Array.prototype.slice.call(files || []).filter(function (f) { return /^audio\//.test(f.type) || AUDIO_EXT.test(f.name); });
  if (!list.length) { notify({ type: 'error', title: 'Wrong file type', message: 'Please choose audio files (mp3, wav, m4a, ogg or flac).' }); return Promise.resolve([]); }
  var ids = [];
  var chain = Promise.resolve();
  list.forEach(function (f) {
    chain = chain.then(function () {
      var id = 'u' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
      return dbReq('readwrite', function (s) { return s.put({ id: id, name: f.name.replace(/\.[^.]+$/, ''), size: f.size, type: f.type, blob: f }); }).then(function () { ids.push(id); });
    });
  });
  return chain.then(function () { return refreshLib(); }).then(function () {
    notify({ type: 'success', title: list.length === 1 ? 'Song added' : list.length + ' songs added', message: 'Now playing from My music.' });
    if (ids.length) player.playFile(ids[0]);
    return ids;
  }).catch(function () { notify({ type: 'error', title: 'Could not save the song', message: 'Your browser storage may be full or blocked.' }); return []; });
}
function removeFile(id) {
  var wasCur = cur && cur.type === 'file' && cur.id === id;
  return dbReq('readwrite', function (s) { return s.delete(id); }).then(refreshLib).then(function () {
    if (wasCur) { cur = null; if (S.music) player.next(); else { stopEngines(); emit('track'); } }
    notify({ type: 'info', title: 'Song removed' });
  });
}
function clearUploads() {
  return dbReq('readwrite', function (s) { return s.clear(); }).then(refreshLib).then(function () {
    if (cur && cur.type === 'file') { cur = null; if (S.music) player.next(); else { stopEngines(); emit('track'); } }
    notify({ type: 'info', title: 'My music cleared', message: 'All uploaded songs were removed from this device.' });
  }).catch(function () {});
}

var au = new Audio();
au.preload = 'auto';
au.volume = S.musicVolume;
var fileURL = null;
au.addEventListener('ended', function () { if (S.music) player.next(); });
au.addEventListener('error', function () { if (cur && cur.type === 'file' && S.music) setTimeout(function () { player.next(); }, 400); });

function playFileTrack(tr, time, tk) {
  return dbReq('readonly', function (s) { return s.get(tr.id); }).then(function (rec) {
    if (tk !== token) return;
    if (!rec) { player.next(); return; }
    if (fileURL) URL.revokeObjectURL(fileURL);
    fileURL = URL.createObjectURL(rec.blob);
    au.src = fileURL;
    if (time > 1) au.onloadedmetadata = function () { try { au.currentTime = Math.min(time, Math.max(0, au.duration - 1)); } catch (e) {} au.onloadedmetadata = null; };
    return au.play().catch(function () { /* waits for first tap */ });
  }).catch(function () {});
}

/* =====================================================================
   PLAYER
   ===================================================================== */
var cur = null, token = 0, booted = false;
var TAB = Math.random().toString(36).slice(2), OWNKEY = 'mch_owner', yielded = false;
function claim() { yielded = false; try { localStorage.setItem(OWNKEY, TAB + ':' + Date.now()); } catch (e) {} }
function releaseOwner() { try { var o = localStorage.getItem(OWNKEY) || ''; if (o.split(':')[0] === TAB) localStorage.removeItem(OWNKEY); } catch (e) {} }
function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
function genTrack(st, seed) {
  var plan = makePlan(st, seed || Math.floor(Math.random() * 1e9));
  return { type: 'gen', plan: plan, title: plan.title, bar: 0 };
}
function fileTrack(f) { return { type: 'file', id: f.id, title: f.name, time: 0 }; }
function pickTrack() {
  var others = lib.filter(function (f) { return !(cur && cur.type === 'file' && cur.id === f.id); });
  var pool = others.length ? others : lib;
  if (S.station === 'uploads' && lib.length) return fileTrack(pick(pool));
  if (S.station === 'random' && S.shuffleUploads && lib.length && Math.random() < 0.4) return fileTrack(pick(pool));
  var st = STATIONS[S.station] ? S.station : STATION_ORDER[Math.floor(Math.random() * STATION_ORDER.length)];
  return genTrack(st);
}
function stopEngines() { genStop(); try { au.pause(); } catch (e) {} }
function startTrack(tr, pos) {
  claim();
  token++;
  var tk = token;
  stopEngines();
  cur = tr;
  if (tr.type === 'gen') genStart(tr.plan, pos || tr.bar || 0);
  else playFileTrack(tr, pos || tr.time || 0, tk);
  emit('track', cur);
}
function stopAll() {
  if (cur) { if (cur.type === 'gen') cur.bar = gen.bar; else cur.time = au.currentTime || 0; }
  savePos();
  token++;
  stopEngines();
  emit('track', cur);
}
function savePos() {
  if (!cur) return;
  try {
    var rec = cur.type === 'gen'
      ? { type: 'gen', station: cur.plan.station, seed: cur.plan.seed, bar: gen.bar || cur.bar || 0 }
      : { type: 'file', id: cur.id, time: au.currentTime || cur.time || 0 };
    localStorage.setItem(NPKEY, JSON.stringify(rec));
  } catch (e) {}
}
setInterval(function () { if (S.music && cur && (ctxRunning() || !au.paused)) savePos(); }, 1500);
window.addEventListener('pagehide', function () { savePos(); releaseOwner(); });

var spPromise = null;
function startPlayback() {
  if (!S.music) return Promise.resolve();
  if (spPromise) return spPromise;
  spPromise = libReady.then(function () { spPromise = null; return startNow(); });
  return spPromise;
}
function startNow() {
  {
    if (!S.music) return;
    if (cur) { startTrack(cur, cur.type === 'gen' ? cur.bar : cur.time); return; }
    var np = null;
    if (!booted && INTERNAL) { try { np = JSON.parse(localStorage.getItem(NPKEY) || 'null'); } catch (e) {} }
    booted = true;
    if (np && np.type === 'gen' && STATIONS[np.station]) { var t = genTrack(np.station, np.seed); startTrack(t, np.bar || 0); return; }
    if (np && np.type === 'file') {
      var f = lib.filter(function (x) { return x.id === np.id; })[0];
      if (f) { var ft = fileTrack(f); ft.time = np.time || 0; startTrack(ft, ft.time); return; }
    }
    startTrack(pickTrack());
  }
}
function running() { return (cur && cur.type === 'file') ? !au.paused : (cur ? ctxRunning() && gen.running : false); }

var player = {
  next: function () {
    return libReady.then(function () {
      if (!S.music) { S.music = true; save(); emit('settings', { key: 'music', value: true, settings: S }); }
      startTrack(pickTrack());
    });
  },
  toggle: function () {
    if (yielded && S.music) { startTrack(cur || pickTrack(), cur ? (cur.type === 'gen' ? cur.bar : cur.time) : 0); return; }
    set('music', !S.music);
  },
  isYielded: function () { return yielded; },
  playFile: function (id) {
    return libReady.then(function () {
      var f = lib.filter(function (x) { return x.id === id; })[0];
      if (!f) return;
      if (!S.music) { S.music = true; save(); emit('settings', { key: 'music', value: true, settings: S }); }
      startTrack(fileTrack(f));
    });
  },
  playStation: function (st) {
    S.station = st; S.music = true; save();
    emit('settings', { key: 'station', value: st, settings: S });
    return player.next();
  }
};

function set(k, v) {
  S[k] = v; save();
  if (k === 'musicVolume') {
    au.volume = v;
    if (musicGain) musicGain.gain.setTargetAtTime(v * v * 0.9, ctx.currentTime, 0.05);
  }
  if (k === 'sfxVolume' && sfxGain) sfxGain.gain.setTargetAtTime(v, ctx.currentTime, 0.05);
  if (k === 'music') { if (v) { ac(); startPlayback(); } else stopAll(); }
  if (k === 'textSize' || k === 'animations' || k === 'density' || k === 'sideHidden') applyDisplay();
  if (PREFS.some(function (p) { return p.k === k; })) applyPrefs();
  if (k === 'cursor') cursorSet(!!v);
  if (k === 'miniPlayer' && ui) ui.style.display = v ? '' : 'none';
  if (k === 'notifyPos' && nWrap) nWrap.setAttribute('data-pos', v);
  emit('settings', { key: k, value: v, settings: S });
}
function reset() {
  Object.keys(defaults).forEach(function (k) { S[k] = defaults[k]; });
  save();
  au.volume = S.musicVolume;
  if (musicGain) musicGain.gain.value = S.musicVolume * S.musicVolume * 0.9;
  if (sfxGain) sfxGain.gain.value = S.sfxVolume;
  stopAll(); cur = null;
  applyDisplay(); if (ui) ui.style.display = '';
  if (nWrap) nWrap.setAttribute('data-pos', S.notifyPos);
  startPlayback();
  emit('settings', { key: '*', value: null, settings: S });
}

/* keep tabs in sync */
window.addEventListener('storage', function (e) {
  if (e.key === OWNKEY && e.newValue && e.newValue.split(':')[0] !== TAB && S.music && cur && !yielded) {
    yielded = true; stopEngines(); emit('track', cur); return;
  }
  if (e.key === 'mch_user') { paintUser(); return; }
  if (e.key !== KEY || !e.newValue) return;
  try {
    var n = JSON.parse(e.newValue), wasMusic = S.music;
    Object.assign(S, n);
    au.volume = S.musicVolume;
    if (musicGain) musicGain.gain.value = S.musicVolume * S.musicVolume * 0.9;
    if (sfxGain) sfxGain.gain.value = S.sfxVolume;
    if (wasMusic && !S.music) stopAll();
    applyDisplay(); if (ui) ui.style.display = S.miniPlayer === false ? 'none' : '';
    emit('settings', { key: '*', value: null, settings: S });
  } catch (err) {}
});

/* first tap unlocks audio (browsers require it) */
function onGesture() {
  gestured = true;
  ac();
  if (S.music) {
    if (!cur) startPlayback();
    else if (cur.type === 'file' && au.paused && au.src) au.play().catch(function () {});
  }
}
['pointerdown', 'keydown', 'touchstart'].forEach(function (ev) { window.addEventListener(ev, onGesture, { capture: true, passive: true }); });
document.addEventListener('visibilitychange', function () { if (!document.hidden && S.music && ctx && ctx.state === 'suspended' && gestured) ctx.resume().catch(function () {}); });

/* =====================================================================
   MINI PLAYER UI  (bottom right on every page)
   ===================================================================== */
var ICON = {
  play: '<svg viewBox="0 0 24 24" fill="currentColor" stroke="none"><path d="M8 5v14l11-7z"/></svg>',
  pause: '<svg viewBox="0 0 24 24" fill="currentColor" stroke="none"><rect x="6" y="5" width="4" height="14" rx="1.2"/><rect x="14" y="5" width="4" height="14" rx="1.2"/></svg>',
  next: '<svg viewBox="0 0 24 24" fill="currentColor" stroke="none"><path d="M5 5v14l10-7z"/><rect x="16.5" y="5" width="2.5" height="14" rx="1"/></svg>',
  min: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M5 12h14"/></svg>',
  expand: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 14v6h6M20 10V4h-6M4 20l7-7M20 4l-7 7"/></svg>',
  up: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 15 6-6 6 6"/></svg>',
  upload: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 16V4M7 9l5-5 5 5M4 20h16"/></svg>',
  trash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg>',
  gear: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h9M18 6h3M3 12h3M12 12h9M3 18h10M19 18h2"/><circle cx="15" cy="6" r="2.5"/><circle cx="9" cy="12" r="2.5"/><circle cx="16" cy="18" r="2.5"/></svg>',
  note: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/></svg>'
};
var CSS =
'.mchp{position:fixed;right:20px;bottom:20px;z-index:400;font-family:Inter,system-ui,sans-serif;color:#fff;width:340px;max-width:calc(100vw - 28px)}' +
'.mchp *{box-sizing:border-box}' +
'.mchp-bar{display:flex;align-items:center;gap:6px;background:#0a0a0a;border:1px solid #333;border-radius:999px;padding:7px;box-shadow:0 18px 44px rgba(0,0,0,.35)}' +
'.mchp button{font-family:inherit;cursor:pointer;border:0;color:inherit;background:none}' +
'.mchp svg{width:18px;height:18px;display:block}' +
'.mchp-play{width:42px;height:42px;border-radius:50%;background:#fff!important;color:#0a0a0a!important;display:grid;place-items:center;flex-shrink:0;transition:transform .25s}' +
'.mchp-play:hover{transform:scale(1.08)}' +
'.mchp-info{flex:1;min-width:0;display:flex;align-items:center;gap:10px;padding:0 4px}' +
'.mchp-eq{display:flex;align-items:flex-end;gap:2px;height:16px;flex-shrink:0}' +
'.mchp-eq i{width:3px;height:3px;background:#fff;border-radius:2px;display:block}' +
'.mchp.on .mchp-eq i{animation:mchpeq .9s ease-in-out infinite}' +
'.mchp.on .mchp-eq i:nth-child(2){animation-delay:-.3s}.mchp.on .mchp-eq i:nth-child(3){animation-delay:-.6s}.mchp.on .mchp-eq i:nth-child(4){animation-delay:-.15s}' +
'@keyframes mchpeq{0%,100%{height:3px}50%{height:16px}}' +
'.mchp-txt{min-width:0;line-height:1.25}' +
'.mchp-txt b{display:block;font-size:.82rem;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
'.mchp-txt small{display:block;font-size:.7rem;color:#9a9a9a;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
'.mchp-ico{width:36px;height:36px;border-radius:50%;display:grid;place-items:center;color:#d0d0d0;flex-shrink:0;transition:.25s}' +
'.mchp-ico:hover{background:#222;color:#fff}' +
'.mchp-more svg{transition:transform .3s}.mchp[data-open="1"] .mchp-more svg{transform:rotate(180deg)}' +
'.mchp-panel{display:none;background:#0a0a0a;border:1px solid #333;border-radius:24px;padding:18px;margin-bottom:10px;box-shadow:0 18px 44px rgba(0,0,0,.35)}' +
'.mchp[data-open="1"] .mchp-panel{display:block;animation:mchpin .25s ease}' +
'@keyframes mchpin{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}' +
'.mchp-h{font-size:.66rem;letter-spacing:.18em;text-transform:uppercase;color:#7d7d7d;font-weight:700;margin:0 0 9px}' +
'.mchp-chips{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:16px}' +
'.mchp-chip{padding:7px 13px;border-radius:99px;border:1px solid #333!important;font-size:.76rem;font-weight:600;color:#cfcfcf!important;transition:.2s}' +
'.mchp-chip:hover{background:#1c1c1c!important}.mchp-chip.act{background:#fff!important;color:#0a0a0a!important;border-color:#fff!important}' +
'.mchp-vol{display:flex;align-items:center;gap:10px;margin-bottom:16px}' +
'.mchp-vol input{flex:1;accent-color:#fff;height:4px}' +
'.mchp-vol span{font-size:.72rem;color:#9a9a9a;width:34px;text-align:right}' +
'.mchp-list{max-height:140px;overflow:auto;margin-bottom:12px;display:grid;gap:4px}' +
'.mchp-item{display:flex;align-items:center;gap:8px;padding:6px 6px 6px 10px;border-radius:12px;background:#151515;font-size:.78rem}' +
'.mchp-item.act{background:#232323}' +
'.mchp-item .nm{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;text-align:left;font-size:.78rem}' +
'.mchp-item button{width:28px;height:28px;border-radius:50%;display:grid;place-items:center;color:#bbb}.mchp-item button:hover{background:#2c2c2c;color:#fff}' +
'.mchp-item svg{width:14px;height:14px}' +
'.mchp-empty{font-size:.76rem;color:#7d7d7d;padding:2px 2px 4px}' +
'.mchp-row{display:flex;gap:8px}' +
'.mchp-btn{flex:1;display:flex;align-items:center;justify-content:center;gap:8px;padding:10px 12px;border-radius:99px;font-size:.78rem;font-weight:700;border:1px solid #333!important;color:#fff!important;text-decoration:none;transition:.2s}' +
'.mchp-btn:hover{background:#fff!important;color:#0a0a0a!important}' +
'.mchp-btn svg{width:15px;height:15px}' +
'.mchp-toast{position:fixed;left:50%;bottom:96px;z-index:500;transform:translateX(-50%) translateY(10px);background:#fff;color:#0a0a0a;font:600 .82rem Inter,system-ui,sans-serif;padding:11px 20px;border-radius:99px;opacity:0;pointer-events:none;transition:.3s;white-space:nowrap;box-shadow:0 14px 34px rgba(0,0,0,.3);border:1px solid #e4e4e1}' +
'.mchp-toast.show{opacity:1;transform:translateX(-50%)}' +
'.mchn-wrap{position:fixed;z-index:2147482000;display:flex;flex-direction:column;gap:8px;width:min(370px,calc(100vw - 28px));pointer-events:none}' +
'.mchn-wrap[data-pos="top-right"]{top:18px;right:18px}' +
'.mchn-wrap[data-pos="top-center"]{top:18px;left:50%;transform:translateX(-50%)}' +
'.mchn-wrap[data-pos="bottom-right"]{bottom:92px;right:18px;flex-direction:column-reverse}' +
'.mchn-wrap[data-pos="bottom-left"]{bottom:14px;left:14px;flex-direction:column-reverse}' +
'.mchn-wrap[data-pos="bottom-left"] .mchn{animation-name:mchnInL}' +
'.mchn-wrap[data-pos="bottom-left"] .mchn.out{animation-name:mchnOutL}' +
'@keyframes mchnInL{from{opacity:0;transform:translateX(-32px) scale(.96)}to{opacity:1;transform:none}}@keyframes mchnOutL{to{opacity:0;transform:translateX(-32px) scale(.96)}}' +
'.mchn{pointer-events:auto;position:relative;overflow:hidden;display:flex;gap:12px;align-items:flex-start;background:#0a0a0a;color:#fff;border:1px solid #2c2c2c;border-radius:10px;padding:14px 14px 17px;box-shadow:0 20px 50px rgba(0,0,0,.4);font-family:Inter,system-ui,sans-serif;animation:mchnIn .5s cubic-bezier(.2,.9,.3,1.2) both}' +
'.mchn.out{animation:mchnOut .32s ease forwards}' +
'@keyframes mchnIn{from{opacity:0;transform:translateX(40px) scale(.94)}to{opacity:1;transform:none}}' +
'@keyframes mchnOut{to{opacity:0;transform:translateX(40px) scale(.94)}}' +
'.mchn-wrap[data-pos="top-center"] .mchn{animation-name:mchnInT}' +
'@keyframes mchnInT{from{opacity:0;transform:translateY(-24px) scale(.94)}to{opacity:1;transform:none}}' +
'.mchn-ic{width:34px;height:34px;border-radius:11px;display:grid;place-items:center;flex-shrink:0;background:#1e1e1e;color:#fff}' +
'.mchn-ic svg{width:17px;height:17px}' +
'.mchn-success .mchn-ic{background:#16a34a}.mchn-error .mchn-ic{background:#e5484d}.mchn-warning .mchn-ic{background:#f5a524;color:#0a0a0a}.mchn-info .mchn-ic{background:#fff;color:#0a0a0a}' +
'.mchn-tx{flex:1;min-width:0;padding-top:1px;line-height:1.35}' +
'.mchn-tx b{display:block;font-size:.88rem;font-weight:700}' +
'.mchn-tx span{display:block;font-size:.82rem;color:#b5b5b5;margin-top:2px;overflow-wrap:anywhere}' +
'.mchn-x{width:28px;height:28px;border-radius:50%;border:0;background:transparent;color:#8f8f8f;display:grid;place-items:center;cursor:pointer;flex-shrink:0;transition:.2s}' +
'.mchn-x:hover{background:#222;color:#fff}.mchn-x svg{width:14px;height:14px}' +
'.mchn-bar{position:absolute;left:0;bottom:0;height:3px;width:100%;background:#fff;opacity:.85;transform-origin:left;animation:mchnBar linear forwards}' +
'.mchn-success .mchn-bar{background:#16a34a}.mchn-error .mchn-bar{background:#e5484d}.mchn-warning .mchn-bar{background:#f5a524}' +
'.mchn.hold .mchn-bar{animation-play-state:paused}' +
'@keyframes mchnBar{from{transform:scaleX(1)}to{transform:scaleX(0)}}' +
'.mchu{text-decoration:none;display:flex;align-items:center;gap:12px;background:#151515;border:1px solid #262626;border-radius:16px;padding:10px 10px 10px 12px;color:#fff;font-family:Inter,system-ui,sans-serif}' +
'.mchu-av{width:38px;height:38px;border-radius:50%;background:#fff;color:#0a0a0a;display:grid;place-items:center;font-weight:800;flex-shrink:0;overflow:hidden}' +
'.mchu-av img{width:100%;height:100%;object-fit:cover;display:block}' +
'.mchu-tx{flex:1;min-width:0;line-height:1.25}.mchu-tx b{display:block;font-size:.86rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
'.otag{display:inline-block;margin:2px 0 1px;padding:1px 8px;border-radius:99px;background:#fff;color:#111;font-size:.62rem;font-weight:800;letter-spacing:.08em;text-transform:uppercase}' +
'.cbadge{margin-left:auto;min-width:20px;height:20px;padding:0 6px;border-radius:99px;background:#ff6a1a;color:#fff;font-size:.7rem;font-weight:800;display:inline-flex;align-items:center;justify-content:center}.cbadge[hidden]{display:none}' +
'.mchu-tx small{display:block;font-size:.72rem;color:#8f8f8f;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
'.mchu:hover{background:#1d1d1d;border-color:#3a3a3a}.mchu-out{width:34px;height:34px;border-radius:50%;display:grid;place-items:center;color:#bbb;flex-shrink:0;transition:.2s}.mchu-out:hover{background:#2a2a2a;color:#fff}.mchu-out svg{width:17px;height:17px}' +
'@media(max-width:600px){.mchn-wrap[data-pos="top-right"],.mchn-wrap[data-pos="top-center"]{top:12px;left:14px;right:14px;width:auto;transform:none}.mchn-wrap[data-pos="bottom-right"],.mchn-wrap[data-pos="bottom-left"]{right:14px;left:14px;width:auto}.mchn-wrap[data-pos="bottom-left"]{bottom:92px}}' +
'.mchp{transition:width .35s cubic-bezier(.2,.8,.2,1)}' +
'.mchp-bar{border-radius:12px!important;transition:padding .3s,border-radius .3s,transform .3s}' +
'.mchp-panel{border-radius:12px!important;transform-origin:bottom right;animation:mchpUp .28s cubic-bezier(.2,.8,.2,1)}' +
'@keyframes mchpUp{from{opacity:0;transform:translateY(10px) scale(.97)}to{opacity:1;transform:none}}' +
'.mchp-chips{max-height:170px;overflow:auto;padding-right:2px}' +
'.mchp-chip,.mchp-btn,.mchp-item{border-radius:8px!important}' +
'.mchp-expb{display:none}' +
'.mchp.min{width:auto;margin-left:auto}' +
'.mchp.min .mchp-panel{display:none!important}' +
'.mchp.min .mchp-txt,.mchp.min .mchp-next,.mchp.min [data-act="next"],.mchp.min .mchp-more,.mchp.min .mchp-minb{display:none}' +
'.mchp.min .mchp-expb{display:grid}' +
'.mchp.min .mchp-bar{width:max-content;margin-left:auto;padding:5px;border-radius:99px!important;animation:mchpPop .35s cubic-bezier(.2,.8,.2,1)}' +
'@keyframes mchpPop{from{transform:scale(.85);opacity:.4}to{transform:none;opacity:1}}' +
'@media(max-width:960px){.mchp{right:14px;left:14px;bottom:14px;width:auto;max-width:none}}' +
'@media(prefers-reduced-motion:reduce){.mchp *{animation:none!important;transition:none!important}}';

var ui = null, nWrap = null, styleDone = false, pendingN = [];
function injectStyle() {
  if (styleDone) return; styleDone = true;
  var st = document.createElement('style'); st.setAttribute('data-sk', '1'); st.textContent = CSS; document.head.appendChild(st);
}

var prefStyle = null;
function applyPrefs() {
  var css = [], fl = [];
  PREFS.forEach(function (p) {
    var v = S[p.k]; if (v === undefined) v = p.d;
    try { if (p.f) { var f = p.f(v); if (f) fl.push(f); } if (p.c) { var c = p.c(v); if (c) css.push(c); } } catch (e) {}
  });
  if (fl.length) css.push('html{filter:' + fl.join(' ') + '}');
  if (!prefStyle) { prefStyle = document.createElement('style'); prefStyle.id = 'mch-prefs'; prefStyle.setAttribute('data-sk', '1'); (document.head || document.documentElement).appendChild(prefStyle); }
  prefStyle.textContent = css.join('\n');
}
function applyDisplay() {
  var r = document.documentElement;
  r.style.fontSize = S.textSize === 'small' ? '15px' : S.textSize === 'large' ? '17.5px' : '';
  r.setAttribute('data-anim', S.animations === false ? 'off' : 'on');
  r.setAttribute('data-density', S.density === 'compact' ? 'compact' : 'comfortable');
  r.setAttribute('data-side', S.sideHidden ? 'off' : 'on');
  applyPrefs();
  var sbt = document.getElementById('mchSideBtn');
  if (sbt) { sbt.setAttribute('aria-pressed', S.sideHidden ? 'true' : 'false'); sbt.title = S.sideHidden ? 'Show sidebar' : 'Hide sidebar'; sbt.setAttribute('aria-label', sbt.title); }
}

/* ---------------- SIDEBAR TOGGLE ---------------- */
function buildSideBtn() {
  var old = document.getElementById('mchSideBtn');
  /* pages without a sidebar (login, checkout, pay) must not show the arrow, even after a soft page change */
  var hasSide = !!document.querySelector('.sidebar') && !document.body.hasAttribute('data-no-side');
  if (!hasSide) { if (old && old.parentNode) old.parentNode.removeChild(old); return; }
  if (old) return;
  if (!document.getElementById('mchSprite')) {
    var sp = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    sp.id = 'mchSprite'; sp.setAttribute('width', '0'); sp.setAttribute('height', '0'); sp.setAttribute('style', 'position:absolute'); sp.setAttribute('data-keep', '1');
    sp.innerHTML = '<symbol id="i-mch-doc" viewBox="0 0 24 24"><path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4M9 12h6M9 16h6"/></symbol><symbol id="i-mch-lock" viewBox="0 0 24 24"><rect x="5" y="10.5" width="14" height="10" rx="2"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/></symbol>';
    document.body.appendChild(sp);
  }
  var b = document.createElement('button');
  b.id = 'mchSideBtn'; b.type = 'button'; b.setAttribute('data-keep', '1');
  b.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path class="sb-ar" d="m14.5 6-6 6 6 6"/></svg>';
  b.addEventListener('click', function () { set('sideHidden', !S.sideHidden); try { sfx.click(); } catch (e) {} });
  document.body.appendChild(b);
  applyDisplay();
}
document.addEventListener('keydown', function (e) {
  if (e.key !== '[' || e.ctrlKey || e.metaKey || e.altKey) return;
  var t = e.target; if (t && /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName || '') || (t && t.isContentEditable)) return;
  set('sideHidden', !S.sideHidden);
});

/* ---------------- NOTIFICATIONS ---------------- */
var NI = {
  success: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>',
  error: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M6 6l12 12M18 6 6 18"/></svg>',
  warning: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 8v5M12 17h.01"/></svg>',
  info: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 11v6M12 7h.01"/></svg>'
};
var NX = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>';
function notifySound(type) {
  if (!S.notifySound) return;
  if (type === 'success') { tone(660, 0.09, 'sine', 0.06); tone(990, 0.16, 'sine', 0.06, null, 0.08); }
  else if (type === 'error') { tone(260, 0.16, 'triangle', 0.07, 180); tone(200, 0.2, 'triangle', 0.07, 140, 0.13); }
  else if (type === 'warning') { tone(520, 0.1, 'triangle', 0.06); tone(520, 0.12, 'triangle', 0.06, null, 0.14); }
  else tone(720, 0.1, 'sine', 0.05, 940);
}
var NCOOL = 1000, lastN = 0, nQueue = [], nTimer = null;
function notify(o) {                       /* one notification per second, extras wait in line */
  if (typeof o === 'string') o = { message: o };
  o = o || {};
  if (!S.notifications) return null;
  if (!document.body) { pendingN.push(o); return null; }
  var wait = lastN + NCOOL - Date.now();
  if (!nQueue.length && wait <= 0) { lastN = Date.now(); return showNotify(o); }
  var key = (o.type || '') + '|' + (o.title || '') + '|' + (o.message || '');
  for (var i = 0; i < nQueue.length; i++) if (nQueue[i].key === key) return null;   /* already waiting */
  var item = { o: o, key: key };
  nQueue.push(item);
  if (!nTimer) nTimer = setTimeout(drainN, Math.max(0, wait));
  return { close: function () { var j = nQueue.indexOf(item); if (j >= 0) nQueue.splice(j, 1); } };
}
function drainN() {
  nTimer = null;
  var it = nQueue.shift();
  if (!it) return;
  lastN = Date.now();
  showNotify(it.o);
  if (nQueue.length) nTimer = setTimeout(drainN, NCOOL);
}
function showNotify(o) {
  injectStyle();
  var type = NI[o.type] ? o.type : 'info';
  if (!nWrap) {
    nWrap = document.createElement('div'); nWrap.className = 'mchn-wrap';
    nWrap.setAttribute('data-keep', '1'); nWrap.setAttribute('aria-live', 'polite'); nWrap.setAttribute('data-pos', S.notifyPos || 'bottom-left');
    document.body.appendChild(nWrap);
  }
  while (nWrap.children.length >= 4) nWrap.removeChild(nWrap.firstChild);
  var dur = o.duration != null ? o.duration : (S.notifyDuration || 5) * 1000;
  if (type === 'error' && o.duration == null) dur = Math.max(dur, 6500);
  var el = document.createElement('div');
  el.className = 'mchn mchn-' + type;
  el.setAttribute('role', type === 'error' ? 'alert' : 'status');
  el.innerHTML = '<div class="mchn-ic">' + NI[type] + '</div>' +
    '<div class="mchn-tx">' + (o.title ? '<b>' + esc(o.title) + '</b>' : '') + (o.message ? '<span>' + esc(o.message) + '</span>' : '') + '</div>' +
    '<button class="mchn-x" aria-label="Dismiss">' + NX + '</button>' +
    '<i class="mchn-bar" style="animation-duration:' + dur + 'ms"></i>';
  nWrap.appendChild(el);
  var timer = null, left = dur, started = 0;
  function close() {
    if (el.classList.contains('out')) return;
    clearTimeout(timer); el.classList.add('out');
    setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 320);
  }
  function arm() { started = Date.now(); timer = setTimeout(close, left); }
  el.querySelector('.mchn-x').addEventListener('click', close);
  el.addEventListener('mouseenter', function () { clearTimeout(timer); left -= Date.now() - started; el.classList.add('hold'); });
  el.addEventListener('mouseleave', function () { left = Math.max(left, 1500); el.classList.remove('hold'); arm(); });
  arm();
  notifySound(type);
  return { close: close };
}
['success', 'error', 'warning', 'info'].forEach(function (t) {
  notify[t] = function (title, message, extra) { return notify(Object.assign({ type: t, title: title, message: message }, extra || {})); };
});
function toast(msg, type) { return notify({ type: type || 'info', message: msg }); }

window.addEventListener('offline', function () { notify({ type: 'warning', title: 'You are offline', message: 'Some parts of the site may not load until you reconnect.' }); });
window.addEventListener('online', function () { notify({ type: 'success', title: 'Back online', message: 'Your connection has been restored.' }); });
window.addEventListener('mch:slowload', function () { notify({ type: 'warning', title: 'Slow connection', message: 'Some parts of the page are still loading.' }); });

/* ---------------- ACCOUNT CHIP (shows who is signed in) ---------------- */
function getUser() { try { return JSON.parse(localStorage.getItem('mch_user') || 'null'); } catch (e) { return null; } }
function paintUser() {
  var sb = document.querySelector('.side-bottom');
  if (!sb) return;
  var u = getUser(), old = sb.querySelector('.mchu');
  if (!u) {
    if (old && !sb.querySelector('a[href="/login"]')) {
      old.outerHTML = '<a href="/login" class="btn btn-white"><svg class="ico"><use href="#i-user"/></svg>Log in</a><a href="/login" class="btn btn-line">Create account</a>';
    }
    return;
  }
  var name = u.name || (u.email ? u.email.split('@')[0] : 'Account');
  var av = u.photo ? '<img src="' + esc(u.photo) + '" alt="" referrerpolicy="no-referrer">' : esc(name.charAt(0).toUpperCase());
  var sub = u.email || 'Signed in';
  var html = '<a class="mchu" href="/profile" title="Your profile"><div class="mchu-av">' + av + '</div><div class="mchu-tx"><b>' + esc(name) + '</b>' + (u.owner ? '<span class="otag">Owner</span>' : '') + '<small>' + esc(u.owner ? (u.email || 'Signed in') : sub) + '</small></div>' +
             '<span class="mchu-out" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 6 6 6-6 6"/></svg></span></a>';
  if (old) { old.outerHTML = html; return; }
  var links = sb.querySelectorAll('a[href="/login"]');
  if (!links.length) return;
  links[0].insertAdjacentHTML('beforebegin', html);
  Array.prototype.forEach.call(links, function (a) { a.parentNode.removeChild(a); });
}
function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

function buildUI() {
  injectStyle();
  if (document.body.getAttribute('data-mch-player') === 'off') return;
  ui = document.createElement('div'); ui.setAttribute('data-keep', '1'); ui.className = 'mchp'; ui.setAttribute('data-open', '0');
  ui.innerHTML =
    '<div class="mchp-panel">' +
      '<div class="mchp-h">Station</div>' +
      '<div class="mchp-chips">' +
        '<button class="mchp-chip" data-st="random">Random mix</button>' +
        STATION_ORDER.map(function (k) { return '<button class="mchp-chip" data-st="' + k + '">' + STATIONS[k].name.replace(/ (Kitchen|Cafe)$/, '') + '</button>'; }).join('') +
        '<button class="mchp-chip" data-st="uploads">My music</button>' +
      '</div>' +
      '<div class="mchp-h">Volume</div>' +
      '<div class="mchp-vol"><input type="range" min="0" max="100" step="1" aria-label="Music volume"><span></span></div>' +
      '<div class="mchp-h">My music</div>' +
      '<div class="mchp-list"></div>' +
      '<div class="mchp-row">' +
        '<button class="mchp-btn" data-act="upload">' + ICON.upload + 'Upload music</button>' +
        '<a class="mchp-btn" href="/settings">' + ICON.gear + 'Settings</a>' +
      '</div>' +
    '</div>' +
    '<div class="mchp-bar">' +
      '<button class="mchp-play" data-act="toggle" aria-label="Play or pause music"></button>' +
      '<div class="mchp-info"><div class="mchp-eq"><i></i><i></i><i></i><i></i></div><div class="mchp-txt"><b></b><small></small></div></div>' +
      '<button class="mchp-ico" data-act="next" aria-label="Next song">' + ICON.next + '</button>' +
      '<button class="mchp-ico mchp-more" data-act="more" aria-label="Music menu">' + ICON.up + '</button>' +
      '<button class="mchp-ico mchp-minb" data-act="min" aria-label="Minimize player" title="Minimize">' + ICON.min + '</button>' +
      '<button class="mchp-ico mchp-expb" data-act="min" aria-label="Expand player" title="Expand">' + ICON.expand + '</button>' +
    '</div>';
  document.body.appendChild(ui);

  ui.addEventListener('click', function (e) {
    var b = e.target.closest('[data-act],[data-st],[data-play],[data-del]');
    if (!b) return;
    if (b.dataset.act === 'toggle') { var willOn = player.isYielded() ? true : !S.music; player.toggle(); willOn ? sfx.on() : sfx.off(); }
    else if (b.dataset.act === 'next') player.next();
    else if (b.dataset.act === 'min') { ui.setAttribute('data-open', '0'); set('playerMin', !S.playerMin); }
    else if (b.dataset.act === 'more') ui.setAttribute('data-open', ui.getAttribute('data-open') === '1' ? '0' : '1');
    else if (b.dataset.act === 'upload') fileInput.click();
    else if (b.dataset.st) player.playStation(b.dataset.st);
    else if (b.dataset.play) player.playFile(b.dataset.play);
    else if (b.dataset.del) removeFile(b.dataset.del);
  });
  var vol = ui.querySelector('.mchp-vol input');
  vol.addEventListener('input', function () { set('musicVolume', vol.value / 100); });
  document.addEventListener('click', function (e) { if (ui.getAttribute('data-open') === '1' && !ui.contains(e.target)) ui.setAttribute('data-open', '0'); });
  if (S.miniPlayer === false) ui.style.display = 'none';
  ui.classList.toggle('min', !!S.playerMin);
  paint();
}

function nowInfo() {
  var waiting = S.music && !running() && (!ctx || ctx.state !== 'running' || (cur && cur.type === 'file'));
  return {
    title: cur ? cur.title : (S.music ? 'Starting music...' : 'Music is off'),
    sub: yielded && S.music ? 'Playing in another tab. Press play to move it here' : !S.music ? 'Press play to listen' : waiting ? 'Tap anywhere to start the music' : cur ? (cur.type === 'gen' ? 'MasterChefHub Radio · ' + cur.plan.bpm + ' BPM' : 'From your music') : 'MasterChefHub Radio',
    kind: cur ? cur.type : null,
    playing: S.music && !yielded, waiting: waiting && !yielded, running: running(), yielded: yielded,
    id: cur && cur.type === 'file' ? cur.id : null
  };
}
function paint() {
  if (!ui) return;
  var n = nowInfo();
  ui.classList.toggle('on', n.playing && n.running);
  ui.classList.toggle('min', !!S.playerMin);
  ui.querySelector('.mchp-play').innerHTML = (S.music && !yielded) ? ICON.pause : ICON.play;
  ui.querySelector('.mchp-txt b').textContent = n.title;
  ui.querySelector('.mchp-txt small').textContent = n.sub;
  Array.prototype.forEach.call(ui.querySelectorAll('.mchp-chip'), function (c) { c.classList.toggle('act', c.dataset.st === S.station); });
  var vol = ui.querySelector('.mchp-vol input');
  if (document.activeElement !== vol) vol.value = Math.round(S.musicVolume * 100);
  ui.querySelector('.mchp-vol span').textContent = Math.round(S.musicVolume * 100) + '%';
  paintLib();
}
function paintLib() {
  if (!ui) return;
  var box = ui.querySelector('.mchp-list');
  var id = cur && cur.type === 'file' ? cur.id : null;
  if (!lib.length) { box.innerHTML = '<div class="mchp-empty">Upload your own songs and they will play here.</div>'; return; }
  box.innerHTML = lib.map(function (f) {
    return '<div class="mchp-item' + (f.id === id ? ' act' : '') + '"><button class="nm" data-play="' + f.id + '" title="Play">' + esc(f.name) + '</button>' +
      '<button data-del="' + f.id + '" aria-label="Remove" title="Remove">' + ICON.trash + '</button></div>';
  }).join('');
}
on('track', paint); on('settings', paint); on('lib', paint);
setInterval(paint, 1200);

/* hidden file picker shared by every page */
var fileInput = document.createElement('input');
fileInput.type = 'file'; fileInput.accept = 'audio/*,.mp3,.m4a,.wav,.ogg,.flac,.aac,.opus'; fileInput.multiple = true; fileInput.style.display = 'none';
fileInput.addEventListener('change', function () { if (fileInput.files.length) addFiles(fileInput.files); fileInput.value = ''; });

/* =====================================================================
   CURSOR (desktop mouse only; can be switched off in Settings)
   ===================================================================== */
var curEl = null, curOn = false;
function cursorSet(on) {
  var fine = false;
  try { fine = window.matchMedia('(hover:hover) and (pointer:fine)').matches; } catch (e) {}
  if (!on || !fine) {
    curOn = false; document.documentElement.classList.remove('mch-cursor');
    if (curEl) curEl.style.display = 'none';
    return;
  }
  curOn = true; document.documentElement.classList.add('mch-cursor');
  if (!curEl) {
    var st = document.createElement('style'); st.setAttribute('data-sk', '1');
    st.textContent = 'html.mch-cursor,html.mch-cursor *{cursor:none!important}html.mch-cursor input:not([type=checkbox]):not([type=radio]):not([type=range]):not([type=file]),html.mch-cursor textarea{cursor:text!important}' +
      '.mchc-dot,.mchc-ring{position:fixed;left:0;top:0;z-index:2147483640;pointer-events:none;border-radius:50%;opacity:0;transition:opacity .25s}' +
      '.mchc-dot{width:7px;height:7px;margin:-3.5px;background:#fff;mix-blend-mode:difference}' +
      '.mchc-ring{width:34px;height:34px;margin:-17px;border:1.5px solid #fff;mix-blend-mode:difference;transition:opacity .25s,width .22s cubic-bezier(.2,.8,.2,1),height .22s cubic-bezier(.2,.8,.2,1),margin .22s cubic-bezier(.2,.8,.2,1),background .2s}' +
      '.mchc-ring.hot{width:54px;height:54px;margin:-27px;background:rgba(255,255,255,.14)}' +
      '.mchc-ring.down{width:24px;height:24px;margin:-12px}' +
      '.mchc-in .mchc-dot,.mchc-in .mchc-ring{opacity:1}.mchc-txt .mchc-ring{opacity:0}.mchc-txt .mchc-dot{opacity:0}';
    document.head.appendChild(st);
    curEl = document.createElement('div'); curEl.setAttribute('data-keep', '1');
    curEl.innerHTML = '<i class="mchc-dot"></i><i class="mchc-ring"></i>';
    document.body.appendChild(curEl);
    var dot = curEl.firstChild, ring = curEl.lastChild, x = -100, y = -100, rx = -100, ry = -100, raf = 0;
    var HOT = 'a,button,[role=button],label,select,summary,.opt,.chip,.mi,.switch,.btn,.addb,.sbtn,.ccard,.tile,[data-add],[data-q],[data-t],[data-c]';
    function loop() {
      rx += (x - rx) * 0.2; ry += (y - ry) * 0.2;
      dot.style.transform = 'translate(' + x + 'px,' + y + 'px)';
      ring.style.transform = 'translate(' + rx.toFixed(1) + 'px,' + ry.toFixed(1) + 'px)';
      raf = (Math.abs(x - rx) + Math.abs(y - ry) > 0.2) ? requestAnimationFrame(loop) : 0;
    }
    document.addEventListener('mousemove', function (e) {
      if (!curOn) return;
      x = e.clientX; y = e.clientY;
      document.documentElement.classList.add('mchc-in');
      var t = e.target;
      var txt = t && t.closest && t.closest('input:not([type=checkbox]):not([type=radio]):not([type=range]):not([type=file]),textarea');
      document.documentElement.classList.toggle('mchc-txt', !!txt);
      ring.classList.toggle('hot', !!(t && t.closest && t.closest(HOT)));
      if (!raf) raf = requestAnimationFrame(loop);
    }, { passive: true });
    document.addEventListener('mousedown', function () { ring.classList.add('down'); });
    document.addEventListener('mouseup', function () { ring.classList.remove('down'); });
    document.documentElement.addEventListener('mouseleave', function () { document.documentElement.classList.remove('mchc-in'); });
  }
  curEl.style.display = '';
}

/* keep the signed-in copy fresh (owner tag, password status) and show the cart count */
/* ban / warning notices set by the owner */
function guard(D, u) {
  var em = (u.email || '').toLowerCase(); if (!em) return;
  D.get('flags', em).then(function (f) {
    try { localStorage.setItem('mch_flags', JSON.stringify({ e: em, b: !!(f && f.banned) })); } catch (x) {}
    if (!f) return;
    var box = function (h, p, btn, fn, soft) {
      if (document.getElementById('mchGuard')) return;
      var d = document.createElement('div'); d.id = 'mchGuard'; d.setAttribute('role', 'alertdialog');
      d.style.cssText = 'position:fixed;inset:0;z-index:2147483000;background:#000;color:#fff;display:grid;place-items:center;padding:24px;font-family:Inter,system-ui,sans-serif;text-align:center';
      d.innerHTML = '<div style="max-width:420px"><h1 style="font-size:1.5rem;margin-bottom:12px;letter-spacing:.04em"></h1><p style="color:#bbb;line-height:1.6;margin-bottom:22px"></p><button type="button" style="background:#fff;color:#000;border:0;padding:13px 26px;font-weight:700;font-size:.95rem;cursor:pointer"></button></div>';
      d.querySelector('h1').textContent = h; if (soft === true || soft === false) { var ic = document.createElement('div'); ic.style.cssText = 'width:84px;height:84px;margin:0 auto 22px;border-radius:50%;display:grid;place-items:center;font-size:2.4rem;font-weight:800;border:2px solid ' + (soft ? '#f5a623' : '#ff4d4f') + ';color:' + (soft ? '#f5a623' : '#ff4d4f') + ';box-shadow:0 0 60px ' + (soft ? 'rgba(245,166,35,.35)' : 'rgba(255,77,79,.4)') + ';animation:mchPulse 2.4s ease-in-out infinite'; ic.textContent = soft ? '||' : '!'; d.firstChild.insertBefore(ic, d.firstChild.firstChild); var sy = document.createElement('style'); sy.textContent = '@keyframes mchPulse{50%{transform:scale(1.07)}}'; d.appendChild(sy); } d.querySelector('p').textContent = p; var b = d.querySelector('button'); b.textContent = btn; b.onclick = fn;
      document.documentElement.appendChild(d); document.documentElement.style.overflow = 'hidden';
    };
    var susp = f.kind === 'suspend', until = Number(f.until) || 0, live = f.banned && (!until || until > Date.now());
    if (live) {
      var left = until ? Math.max(1, Math.ceil((until - Date.now()) / 86400000)) : 0;
      box(susp ? 'Account suspended' : 'Account banned', (susp ? 'This account is suspended' + (left ? ' for ' + left + ' more day' + (left > 1 ? 's' : '') : ' for now') : 'This account has been banned') + (f.reason ? '. Reason: ' + String(f.reason).replace(/[.\s]+$/, '') + '.' : '.') + ' You are still signed in, but you cannot use the site. If you think this is a mistake, contact support@masterchefhub.com.', 'Sign out', function () { D.init().then(function (c) { return c.A.signOut(c.auth); }).catch(function () {}).then(function () { try { localStorage.removeItem('mch_user'); } catch (x) {} location.href = '/'; }); }, susp);
      return;
    }
    var w = Array.isArray(f.warnings) ? f.warnings : [], k = 'mch_warn_' + em, seen = 0;
    try { seen = +localStorage.getItem(k) || 0; } catch (x) {}
    if (w.length > seen) {
      box('Warning from MasterChefHub', (w[w.length - 1] && w[w.length - 1].msg) || 'Please follow the community rules.', 'I understand', function () { try { localStorage.setItem(k, String(w.length)); } catch (x) {} var g = document.getElementById('mchGuard'); if (g) g.remove(); document.documentElement.style.overflow = ''; });
    }
  }).catch(function () {});
}
function refreshAuth() {
  if (!getUser()) return;
  var go = function () {
    import('/data.js').then(function (D) {
      return D.whenUser().then(function (u) {
        if (u) {
          D.cacheUser(u); paintUser();
          guard(D, u);
          import('/notify.js').then(function (N) { N.start(D, u); }).catch(function () {});
          try { if (!sessionStorage.getItem('mch_ipsaved')) D.myIp().then(function (ip) { if (ip) { sessionStorage.setItem('mch_ipsaved', '1'); D.setDoc('users', u.uid, { ip: ip, ipAt: Date.now() }, true).catch(function () {}); } }); } catch (x) {}
          D.get('members', (u.email || '').toLowerCase()).then(function (m) { try { localStorage.setItem('mch_member', JSON.stringify(m && m.plan ? { plan: m.plan, until: m.until || 0 } : null)); } catch (x) {} }).catch(function () {});
          /* keep a small account record so the owner page can list everyone (once a day per browser) */
          try {
            var k = 'mch_acct_' + u.uid, last = +localStorage.getItem(k) || 0;
            if (Date.now() - last > 864e5) {
              var m = u.metadata || {};
              D.setDoc('users', u.uid, {
                email: u.email || '', name: u.displayName || '', photo: u.photoURL || '',
                provider: u.providerData && u.providerData[0] ? u.providerData[0].providerId : 'password',
                verified: u.emailVerified === true,
                joined: m.creationTime ? new Date(m.creationTime).getTime() : Date.now(),
                lastSeen: Date.now()
              }, true).then(function () { localStorage.setItem(k, String(Date.now())); }).catch(function () {});
            }
          } catch (e) {}
        }
        else { try { localStorage.removeItem('mch_user'); } catch (e) {} paintUser(); }
      });
    }).catch(function () {});
  };
  if (window.requestIdleCallback) requestIdleCallback(go, { timeout: 2500 }); else setTimeout(go, 800);
}
function cartCount() {
  var n = 0;
  try { var c = JSON.parse(localStorage.getItem('mch_cart2') || '[]'); if (Array.isArray(c)) c.forEach(function (l) { n += (l && l.q | 0); }); } catch (e) {}
  return n;
}
function paintCart() {
  var n = cartCount();
  Array.prototype.forEach.call(document.querySelectorAll('a[href="/cart"]'), function (a) {
    var b = a.querySelector('.cbadge');
    if (!b) { b = document.createElement('span'); b.className = 'cbadge'; a.appendChild(b); }
    b.textContent = n > 99 ? '99+' : n; b.hidden = !n;
  });
}
window.addEventListener('storage', function (e) { if (e.key === 'mch_cart2') paintCart(); });
window.addEventListener('mch:cart', paintCart);

/* signed in with Google/Microsoft but no password yet: finish setup */
function gateCheck() {
  var u = getUser(), path = location.pathname.replace(/\.html$/, '').replace(/\/$/, '');
  if (u && u.hasPw === false && path !== '/login' && !/^\/(404|privacy|terms)$/.test(path)) {
    location.replace('/login?setpw=1&next=' + encodeURIComponent(location.pathname + location.search));
    return true;
  }
  return false;
}

/* =====================================================================
   SOFT NAVIGATION: moving between our pages swaps the page in place, so the
   music engine (and everything else in this script) keeps running with no gap
   and nothing to click. Any problem falls back to a normal page load.
   ===================================================================== */
var pageListeners = [], pageTimers = [], navBusy = false, curPath = location.pathname + location.search;
(function () {
  var add = EventTarget.prototype.addEventListener;
  function wrap(target) {
    var orig = target.addEventListener;
    target.addEventListener = function (type, fn, opts) {
      try {
        var fr = ((new Error()).stack || '').split('\n').filter(function (l) { return /^\s*at |@/.test(l); });
        var i = 0; while (i < fr.length && !/\/site\.js/.test(fr[i])) i++;
        var caller = fr[i + 1] || '';
        if (!/\/(site|loader|data|cms|cartlib|menu)\.js/.test(caller)) pageListeners.push([target, type, fn, opts]);
      } catch (e) {}
      return orig.call(this, type, fn, opts);
    };
  }
  wrap(window); wrap(document);
  /* intervals started by a page are stopped when the page is left */
  var si = window.setInterval;
  window.setInterval = function (fn, ms) {
    var id = si.apply(window, arguments);
    try {
      var fr = ((new Error()).stack || '').split('\n').filter(function (l) { return /^\s*at |@/.test(l); });
      var i = 0; while (i < fr.length && !/\/site\.js/.test(fr[i])) i++;
      if (!/\/(site|loader|data|cms|cartlib|menu)\.js/.test(fr[i + 1] || '')) pageTimers.push(id);
    } catch (e) {}
    return id;
  };
})();
/* phones and tablets: plain page loads. The in-page swap can leave iPhone scrolling stuck. */
var TOUCHY = (function () { try { return /iPhone|iPad|iPod|Android/i.test(navigator.userAgent) || (navigator.maxTouchPoints > 1 && /Mac/i.test(navigator.platform)) || window.matchMedia('(pointer:coarse)').matches; } catch (e) { return false; } })();
function unlockScroll() { try { var r = document.documentElement; r.classList.remove('cm-lock'); r.style.overflow = ''; document.body.style.overflow = ''; document.body.style.position = ''; } catch (e) {} }
window.addEventListener('pageshow', unlockScroll);
function softOK(a, e) {
  if (TOUCHY) return null;
  if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return null;
  if (!a || (a.target && a.target !== '_self') || a.hasAttribute('download') || a.hasAttribute('data-hard')) return null;
  var raw = a.getAttribute('href') || '';
  if (!raw || /^(mailto|tel|javascript):/i.test(raw)) return null;
  var u; try { u = new URL(a.href, location.href); } catch (x) { return null; }
  if (u.origin !== location.origin) return null;
  if (/^\/(pay|checkout|secure|order-success)(\/|$)/.test(u.pathname)) return null;       /* payment pages load normally */
  if (u.pathname === location.pathname && u.search === location.search) return null;      /* same page or #hash */
  if (/\.[a-z0-9]{2,5}$/i.test(u.pathname) && !/\.html$/i.test(u.pathname)) return null;  /* files */
  return u;
}
function runScripts(list, done) {
  var i = 0;
  (function next() {
    if (i >= list.length) { done(); return; }
    var old = list[i++], sc = document.createElement('script');
    if (old.src) {
      var abs = new URL(old.getAttribute('src'), location.href).href;
      if (Array.prototype.some.call(document.scripts, function (x) { return x.src === abs; })) { next(); return; }
      sc.src = abs; if (old.type) sc.type = old.type;
      sc.onload = sc.onerror = next; document.body.appendChild(sc); return;
    }
    var code = old.textContent;
    if (old.type === 'module') { sc.type = 'module'; sc.textContent = code; document.body.appendChild(sc); next(); return; }
    sc.textContent = '(function(){\n' + code + '\n})();'; document.body.appendChild(sc); next();
  })();
}
function softGo(url, push) {
  if (navBusy) return false;
  navBusy = true;
  var mini = null; try { mini = window.MCHLoader && MCHLoader.mini ? MCHLoader.mini() : null; } catch (e) {}
  var hard = function () { navBusy = false; document.documentElement.classList.remove('mch-out'); location.href = url.href || url; };
  var u = typeof url === 'string' ? new URL(url, location.href) : url;
  /* the page you are on fades out (0.3 s) while the next one loads; the new page then fades in (0.3 s) */
  Promise.all([fetch(u.pathname + u.search, { credentials: 'same-origin', headers: { Accept: 'text/html' } }).then(function (r) {
    var ct = r.headers.get('content-type') || '';
    if (!r.ok || ct.indexOf('text/html') < 0) throw new Error('not a page');
    return r.text();
  }), new Promise(function (ok) { setTimeout(ok, 0); })]).then(function (res) {
    var html = res[0];
    var doc = new DOMParser().parseFromString(html, 'text/html');
    if (!doc.body || !doc.body.children.length) throw new Error('empty');
    /* leave the old page */
    pageTimers.splice(0).forEach(function (id) { try { clearInterval(id); } catch (e) {} });
    pageListeners.splice(0).forEach(function (l) { try { l[0].removeEventListener(l[1], l[2], l[3]); } catch (e) {} });
    if (push) history.pushState({ soft: 1 }, '', u.pathname + u.search + u.hash);
    curPath = u.pathname + u.search;
    document.title = doc.title || document.title;
    var md = doc.querySelector('meta[name="description"]'), cd = document.querySelector('meta[name="description"]');
    if (md && cd) cd.setAttribute('content', md.getAttribute('content') || '');
    /* page styles: drop the old page's, add the new page's (before site.css so it still wins) */
    Array.prototype.forEach.call(document.head.querySelectorAll('style:not([data-sk]):not([id])'), function (x) { x.parentNode.removeChild(x); });
    var anchor = document.head.querySelector('link[href*="site.css"]');
    Array.prototype.forEach.call(doc.head.querySelectorAll('style'), function (x) {
      var n = document.createElement('style'); n.textContent = x.textContent; document.head.insertBefore(n, anchor);
    });
    Array.prototype.forEach.call(doc.head.querySelectorAll('link[rel="stylesheet"]'), function (x) {
      var h = new URL(x.getAttribute('href'), location.href).href;
      if (!Array.prototype.some.call(document.querySelectorAll('link[rel="stylesheet"]'), function (y) { return y.href === h; })) document.head.insertBefore(x.cloneNode(true), anchor);
    });
    /* swap the body, keeping what this script owns (player, notifications, cursor) */
    var keep = Array.prototype.filter.call(document.body.children, function (n) { return n.hasAttribute && (n.hasAttribute('data-keep') || n.id === 'mchld2' || n.id === 'mchld'); });
    Array.prototype.slice.call(document.body.children).forEach(function (n) { if (keep.indexOf(n) < 0) document.body.removeChild(n); });
    Array.prototype.slice.call(document.body.attributes).forEach(function (a) { if (a.name !== 'style') document.body.removeAttribute(a.name); });
    Array.prototype.forEach.call(doc.body.attributes, function (a) { document.body.setAttribute(a.name, a.value); });
    var scripts = [], first = keep[0] || null;
    Array.prototype.slice.call(doc.body.childNodes).forEach(function (n) {
      if (n.nodeName === 'SCRIPT') { scripts.push(n); return; }
      var imp = document.importNode(n, true);
      Array.prototype.forEach.call(imp.querySelectorAll ? imp.querySelectorAll('script') : [], function (x) { scripts.push(x); x.parentNode.removeChild(x); });
      document.body.insertBefore(imp, first);
    });
    unlockScroll(); window.scrollTo(0, 0);
    document.documentElement.classList.remove('mch-out');
    applyDisplay(); buildSideBtn(); paintUser(); paintCart(); refreshAuth();
    if (document.body.getAttribute('data-mch-player') === 'off') { if (ui) ui.style.display = 'none'; }
    else { if (!ui) buildUI(); if (ui) ui.style.display = S.miniPlayer === false ? 'none' : ''; }
    if (gateCheck()) return;
    runScripts(scripts, function () {
      navBusy = false;
      if (u.hash) { try { var t = document.querySelector(u.hash); if (t) t.scrollIntoView(); } catch (e) {} }
      try { window.dispatchEvent(new CustomEvent('mch:page', { detail: { path: u.pathname } })); } catch (e) {}
      if (mini) mini.finish();
    });
  }).catch(function (err) {
    if (window.console) console.warn('[nav] normal load instead:', err && err.message);
    hard();
  });
  return true;
}
document.addEventListener('click', function (e) {
  var a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
  if (!a) return;
  /* clicking the tab you are already on does nothing: no reload, no loading screen, no notice */
  if (!e.defaultPrevented && !e.button && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && !(a.target && a.target !== '_self') && !a.hasAttribute('download')) {
    try {
      var same = new URL(a.href, location.href);
      if (same.origin === location.origin && same.pathname.replace(/\/+$/, '') === location.pathname.replace(/\/+$/, '') && same.search === location.search && !same.hash) { e.preventDefault(); return; }
    } catch (x) { /* not a normal link */ }
  }
  var u = softOK(a, e);
  if (!u) return;
  e.preventDefault();
  if (!softGo(u, true)) location.href = u.href;
}, true);
window.addEventListener('popstate', function () {
  var p = location.pathname + location.search;
  if (p === curPath) return;                 /* only the #hash changed */
  if (!softGo(new URL(location.href), false)) location.reload();
});
try { history.scrollRestoration = 'manual'; } catch (e) {}

function ready(fn) { if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fn); else fn(); }
ready(function () {
  injectStyle();
  applyDisplay();
  fileInput.setAttribute('data-keep', '1'); document.body.appendChild(fileInput);
  buildUI();
  buildSideBtn();
  paintUser();
  cursorSet(S.cursor !== false);
  paintCart();
  refreshAuth();
  gateCheck();
  pendingN.splice(0).forEach(notify);
  if (window.__mchSlow) window.dispatchEvent(new CustomEvent('mch:slowload'));
  if (S.music) startPlayback();
  if (INTERNAL && S.music) [250, 900, 2000].forEach(function (ms) { setTimeout(function () { if (ctx && ctx.state === 'suspended') ctx.resume().catch(function () {}); if (cur && cur.type === 'file' && au.paused && au.src) au.play().catch(function () {}); }, ms); });
  /* browsers block sound until the first tap: say so once, politely */
  if (!INTERNAL) setTimeout(function () {
    if (S.music && !gestured && !yielded && !running()) notify({ type: 'info', title: 'Tap to start the music', message: 'Your browser needs one tap on the page before it can play sound.' });
  }, 3200);
});

/* =====================================================================
   PUBLIC API  (used by settings.html)
   ===================================================================== */

/* ---------------- behaviour options from Settings > Customize ---------------- */
window.addEventListener('beforeunload', function (e) {
  if (!S.warnLeaveCart || !cartCount()) return;
  if (/^\/(checkout|pay|cart|order-success)/.test(location.pathname)) return;
  e.preventDefault(); e.returnValue = '';
});
document.addEventListener('click', function (e) {
  var a = e.target && e.target.closest ? e.target.closest('a[href*="signout=1"]') : null;
  if (a && S.confirmSignOut && !window.confirm('Sign out of MasterChefHub?')) { e.preventDefault(); e.stopImmediatePropagation(); }
}, true);
(function () {
  var b = null;
  function upd() {
    if (!S.scrollTopBtn) { if (b) b.style.display = 'none'; return; }
    if (!b) {
      b = document.createElement('button'); b.id = 'mchTop'; b.type = 'button'; b.setAttribute('data-keep', '1'); b.setAttribute('aria-label', 'Back to top'); b.title = 'Back to top';
      b.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m6 14 6-6 6 6"/></svg>';
      b.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: 'smooth' }); });
      if (document.body) document.body.appendChild(b); else return;
    }
    b.style.display = (window.scrollY > 700) ? 'grid' : 'none';
  }
  window.addEventListener('scroll', upd, { passive: true });
  on('settings', upd);
})();
window.MCH = {
  settings: S, defaults: defaults, stations: STATIONS, prefs: PREFS,
  set: set, on: on, reset: reset, toast: toast,
  now: nowInfo, lib: function () { return lib.slice(); },
  toggle: player.toggle, next: player.next, playFile: player.playFile, playStation: player.playStation,
  upload: function () { fileInput.click(); }, addFiles: addFiles, remove: removeFile, clearUploads: clearUploads,
  notify: notify, go: function (href) { var u = new URL(href, location.href); if (!softGo(u, true)) location.href = u.href; }, user: getUser, paintCart: paintCart, cartCount: cartCount, internalNav: INTERNAL, navType: NAVTYPE
};
})();

/* IP ban: the owner can block an address; everyone is checked once per visit (the owner is never blocked) */
setTimeout(function () {
  try {
    var me; try { me = JSON.parse(localStorage.getItem('mch_user') || 'null'); } catch (x) {}
    if (me && String(me.email || '').toLowerCase() === 'chrisw81114@gmail.com') return;
    if (sessionStorage.getItem('mch_ipok')) return;
    import('/data.js').then(function (D) {
      return D.myIp().then(function (ip) {
        if (!ip) return;
        return D.get('ipbans', D.ipKey(ip)).then(function (b) {
          if (!b) { try { sessionStorage.setItem('mch_ipok', '1'); } catch (x) {} return; }
          if (document.getElementById('mchGuard')) return;
          var d = document.createElement('div'); d.id = 'mchGuard'; d.setAttribute('role', 'alertdialog');
          d.style.cssText = 'position:fixed;inset:0;z-index:2147483000;background:#000;color:#fff;display:grid;place-items:center;padding:24px;font-family:Inter,system-ui,sans-serif;text-align:center';
          d.innerHTML = '<div style="max-width:420px"><h1 style="font-size:1.5rem;margin-bottom:12px;letter-spacing:.04em">Access blocked</h1><p style="color:#bbb;line-height:1.6"></p></div>';
          d.querySelector('p').textContent = 'This network address has been blocked' + (b.reason ? ': ' + b.reason : '.') + ' If you think this is a mistake, contact support@masterchefhub.com.';
          document.documentElement.appendChild(d); document.documentElement.style.overflow = 'hidden';
        });
      });
    }).catch(function () {});
  } catch (x) {}
}, 900);

/* one-click dropdowns everywhere */
try { var _gl = document.createElement('script'); _gl.src = '/glass.js?v=2'; _gl.defer = true; document.head.appendChild(_gl); } catch (x) {}
try { var _dd = document.createElement('script'); _dd.src = '/dropdown.js?v=3'; _dd.defer = true; document.head.appendChild(_dd); } catch (x) {}

/* Construction screen: when the owner closes the website, EVERYONE (logged in, members, customers) sees it,
   except the owner and the staff accounts the owner picked in Owner > Website. */
(function () {
  var p = location.pathname.replace(/\/+$/, '') || '/';
  if (/^\/(login|owner)(\/|$)/.test(p)) return;
  var OWN = 'chrisw81114@gmail.com', URL_ = 'https://firestore.googleapis.com/v1/projects/masterchefhub/databases/(default)/documents/site/status';
  var ov = null, bar = null, cfg = {}, checked = false;
  var staffOk = function () { try { return sessionStorage.getItem('mch_staff_ok') === '1'; } catch (x) { return false; } };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  function build(c) {
    var white = c.theme === 'white', fg = white ? '#000' : '#fff', bg = white ? '#fff' : '#000', mu = white ? '#555' : '#bbb';
    var hat = c.logo === false ? '' : '<svg viewBox="0 0 64 64" width="120" height="120" aria-hidden="true"><g fill="' + fg + '"><circle cx="20.5" cy="25" r="9.5"/><circle cx="32" cy="20" r="11.5"/><circle cx="43.5" cy="25" r="9.5"/><rect x="17" y="25" width="30" height="19"/><rect x="17" y="47" width="30" height="8" rx="2.5"/></g><path d="M26 33.5v9M38 33.5v9" stroke="' + bg + '" stroke-width="1.7" stroke-linecap="round"/></svg>';
    return { bg: bg, fg: fg, html: '<div style="max-width:560px;width:100%">' + hat +
      '<h1 style="font-size:clamp(1.6rem,6vw,2.6rem);letter-spacing:.32em;margin:26px -.32em 0 0;font-weight:800">' + esc(c.title || 'MASTERCHEFHUB') + '</h1>' +
      '<p style="font-size:clamp(1.3rem,4.5vw,1.9rem);font-weight:800;margin:34px 0 10px">' + esc(c.headline || 'Under construction!') + '</p>' +
      '<p style="color:' + mu + ';font-size:1.1rem;line-height:1.6">' + esc(c.msg || 'Come back soon or tomorrow.') + '</p>' +
      (c.eta ? '<p style="color:' + mu + ';font-size:.95rem;margin-top:8px;font-weight:700">' + esc(c.eta) + '</p>' : '') +
      (c.showBtn === false ? '' : '<a id="mchcl" href="/login?next=' + encodeURIComponent(p) + '" style="display:inline-block;margin-top:34px;background:' + fg + ';color:' + bg + ';font-weight:800;padding:16px 30px;text-decoration:none;border:2px solid ' + fg + ';font-size:1rem">' + esc(c.btn || 'Log in to an authorized staff account') + '</a>') +
      '<p id="mchcs" style="color:' + mu + ';font-size:.9rem;margin-top:16px;min-height:1.2em"></p></div>' };
  }
  function show(c) {
    if (staffOk()) return; cfg = c || cfg;
    var b = build(cfg);
    if (!ov) { ov = document.createElement('div'); ov.id = 'mchClosed'; ov.setAttribute('role', 'alertdialog'); document.documentElement.appendChild(ov); document.documentElement.style.overflow = 'hidden'; }
    ov.style.cssText = 'position:fixed;inset:0;z-index:2147483600;background:' + b.bg + ';color:' + b.fg + ';display:flex;align-items:center;justify-content:center;text-align:center;padding:28px;font-family:Inter,system-ui,sans-serif;overflow:auto';
    /* normal mouse pointer, white on black / black on white, only on this screen */
    var cs = document.getElementById('mchClosedCur');
    if (!cs) { cs = document.createElement('style'); cs.id = 'mchClosedCur'; document.head.appendChild(cs); }
    var pf = b.bg === '#000' ? '%23fff' : '%23000', pb = b.bg === '#000' ? '%23000' : '%23fff';
    var arrow = 'url("data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 width=%2732%27 height=%2732%27 viewBox=%270 0 28 28%27%3E%3Cpath d=%27M4 2l18 12-8 2 5 9-4 2-5-9-6 5z%27 fill=%27' + pf + '%27 stroke=%27' + pb + '%27 stroke-width=%271.5%27 stroke-linejoin=%27round%27/%3E%3C/svg%3E") 4 2, default';
    cs.textContent = 'html.mch-closed,html.mch-closed.mch-cursor,html.mch-closed.mch-cursor *,html.mch-closed body,html.mch-closed #mchClosed,html.mch-closed.mch-cursor #mchClosed *{cursor:' + arrow + '!important}html.mch-closed.mch-cursor #mchClosed a,html.mch-closed.mch-cursor #mchClosed button,html.mch-closed #mchClosed a,html.mch-closed #mchClosed button{cursor:pointer!important}html.mch-closed .mchc-dot,html.mch-closed .mchc-ring{display:none!important}';
    document.documentElement.classList.add('mch-closed');
    ov.innerHTML = b.html + '<a id="mchtab" href="/login?next=' + encodeURIComponent(p) + '" style="position:fixed;top:0;right:0;z-index:2;background:' + b.fg + ';color:' + b.bg + ';font-weight:800;font-size:.82rem;letter-spacing:.1em;text-transform:uppercase;padding:15px 24px;text-decoration:none">Log in</a>';
    checked = false; check();
  }
  function hide(staff) {
    if (ov) { ov.remove(); ov = null; document.documentElement.style.overflow = ''; }
    document.documentElement.classList.remove('mch-closed');
    if (staff && !bar) {
      bar = document.createElement('div');
      bar.style.cssText = 'position:fixed;left:0;right:0;bottom:0;z-index:2147483000;background:#000;color:#fff;text-align:center;padding:8px 12px;font:700 .8rem Inter,system-ui,sans-serif;letter-spacing:.06em';
      bar.textContent = 'STAFF VIEW. The website is closed to customers.'; document.body && document.body.appendChild(bar);
    } else if (!staff && bar) { bar.remove(); bar = null; }
  }
  /* is the signed-in account the owner, or one of the accounts the owner let through? */
  function check() {
    if (checked) return; checked = true;
    import('/data.js').then(function (D) {
      return D.whenUser().then(function (u) {
        if (!u) { checked = false; return; }
        var em = String(u.email || '').toLowerCase();
        var done = function (ok) {
          if (ok) { try { sessionStorage.setItem('mch_staff_ok', '1'); } catch (x) {} hide(true); }
          else if (ov) { var s = ov.querySelector('#mchcs'), l = ov.querySelector('#mchcl'); if (s) s.textContent = 'Signed in as ' + em + '. This account does not have access right now.'; if (l) { l.textContent = 'Log in with a different account'; l.href = '/login?signout=1&next=' + encodeURIComponent(p); } }
        };
        if (em === OWN) return done(true);
        return D.get('siteaccess', em).then(function (s) { done(!!s); }, function () { done(false); });
      });
    }).catch(function () { checked = false; });
  }
  function fromDoc(f) { var o = {}; Object.keys(f || {}).forEach(function (k) { var v = f[k]; o[k] = 'booleanValue' in v ? v.booleanValue : 'stringValue' in v ? v.stringValue : undefined; }); return o; }
  function run() {
    var cached = null; try { cached = JSON.parse(localStorage.getItem('mch_closed') || 'null'); } catch (x) {}
    if (cached && cached.closed && !ov) show(cached);
    var ctl = typeof AbortController === 'function' ? new AbortController() : null, to = setTimeout(function () { if (ctl) ctl.abort(); }, 5000);
    fetch(URL_ + '?t=' + Date.now(), { cache: 'no-store', signal: ctl ? ctl.signal : undefined }).then(function (r) { return r.status === 404 ? {} : r.ok ? r.json() : Promise.reject(); }).then(function (j) {
      clearTimeout(to);
      var c = fromDoc(j && j.fields);
      try { localStorage.setItem('mch_closed', JSON.stringify(c)); } catch (x) {}
      if (c.closed) { var same = JSON.stringify(c) === JSON.stringify(cfg); if (!ov || !same) show(c); }
      else { hide(false); try { sessionStorage.removeItem('mch_staff_ok'); } catch (x) {} }
    }).catch(function () { clearTimeout(to); });
  }
  if (document.body) run(); else document.addEventListener('DOMContentLoaded', run);
  setInterval(function () { if (!document.hidden) run(); }, 60000);
})();

/* announcement bar set in Owner > Announcements */
(function () {
  if (/^\/(owner|login)(\/|$)/.test(location.pathname)) return;
  var U = 'https://firestore.googleapis.com/v1/projects/masterchefhub/databases/(default)/documents/site/announce';
  var COL = { black: ['#0a0a0a', '#fff'], white: ['#fff', '#0a0a0a'], orange: ['#ff5a1f', '#fff'], green: ['#0a7a3d', '#fff'], red: ['#c0262d', '#fff'], blue: ['#2457ff', '#fff'] };
  function go() {
    fetch(U).then(function (r) { return r.ok ? r.json() : null; }).then(function (j) {
      if (!j || !j.fields) return; var f = {}; Object.keys(j.fields).forEach(function (k) { var v = j.fields[k]; f[k] = 'booleanValue' in v ? v.booleanValue : 'stringValue' in v ? v.stringValue : 'integerValue' in v ? Number(v.integerValue) : undefined; });
      if (!f.on || !f.text) return;
      if (f.who === 'members') { var m = null; try { m = JSON.parse(localStorage.getItem('mch_member') || 'null'); } catch (e) {} if (!m || !m.plan || (m.until && m.until < Date.now())) return; }
      var key = 'mch_an_' + (f.v || 0); try { if (localStorage.getItem(key)) return; } catch (e) {}
      var c = COL[f.color] || COL.black, b = document.createElement('div'); b.id = 'mchAnn';
      b.style.cssText = 'position:relative;z-index:150;background:' + c[0] + ';color:' + c[1] + ';text-align:center;padding:10px 46px;font:600 .86rem Inter,system-ui,sans-serif;animation:annIn .5s cubic-bezier(.2,.8,.2,1);border-bottom:1px solid rgba(0,0,0,.1)';
      var t = document.createElement('span'); t.textContent = f.text; b.appendChild(t);
      if (f.link && /^(\/|https:\/\/)/.test(f.link)) { var a = document.createElement('a'); a.href = f.link; a.textContent = (f.linkText || 'Learn more') + ' >'; a.style.cssText = 'margin-left:12px;color:inherit;font-weight:800;text-decoration:underline'; b.appendChild(a); }
      var x = document.createElement('button'); x.type = 'button'; x.setAttribute('aria-label', 'Close'); x.textContent = '\u00d7'; x.style.cssText = 'position:absolute;right:12px;top:50%;transform:translateY(-50%);background:none;border:0;color:inherit;font-size:1.4rem;line-height:1;cursor:pointer;opacity:.7'; x.onclick = function () { try { localStorage.setItem(key, '1'); } catch (e) {} b.remove(); }; b.appendChild(x);
      var st = document.createElement('style'); st.textContent = '@keyframes annIn{from{opacity:0;transform:translateY(-100%)}to{opacity:1;transform:none}}'; document.head.appendChild(st);
      var main = document.querySelector('.main'); if (main) main.insertBefore(b, main.firstChild); else document.body.insertBefore(b, document.body.firstChild);
    }).catch(function () {});
  }
  if (document.body) go(); else document.addEventListener('DOMContentLoaded', go);
})();
