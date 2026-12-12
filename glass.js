/* Shared UI layer: night/day theme, MCH Points pill in the top bar, scroll animations, button ripples. */
(function () {
  if (window.__mchGlass) return; window.__mchGlass = 1;
  var root = document.documentElement, LS = window.localStorage;
  function mode() { try { return LS.getItem('mch_theme') || 'auto'; } catch (e) { return 'auto'; } }
  function dark() { var m = mode(); if (m === 'dark') return true; if (m === 'light') return false; try { return window.matchMedia('(prefers-color-scheme: dark)').matches; } catch (e) { return false; } }
  function apply() { root.classList.toggle('dark', dark()); var m = document.querySelector('meta[name=theme-color]'); if (m) m.setAttribute('content', dark() ? '#050505' : '#f4f4f2'); }
  apply();
  try { window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', apply); } catch (e) {}

  var SUN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';
  var MOON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>';
  var AUTO = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 3v18" /><path d="M12 3a9 9 0 0 1 0 18z" fill="currentColor"/></svg>';

  function mount() {
    if (/^\/(login|auth-action|pay|secure)(\/|$)/.test(location.pathname)) return;
    var bar = document.querySelector('.topbar'), own = !bar && document.querySelector('.top'); var cur = (bar || own || document.body).querySelector('.mch-tools'); if (cur || (!bar && !own && document.querySelector('.mch-tools'))) return;
    if (!bar) { var lk = document.createElement('link'); lk.rel = 'stylesheet'; lk.href = '/pointsbar.css?v=1'; document.head.appendChild(lk); }
    var links = bar && bar.querySelector('.top-links');
    var box = document.createElement('div'); box.className = 'mch-tools';
    box.innerHTML = '<a class="mch-pts" href="/points" aria-label="MCH Points"><img src="/img/points.svg" alt="" width="28" height="28"><em>MCH Points</em><b>0</b><i>+</i></a><button type="button" class="mch-theme" aria-label="Theme"></button>';
    if (bar) { if (links) links.parentNode.insertBefore(box, links); else bar.appendChild(box); }
    else if (own) { var ob = own.querySelector('a'); own.insertBefore(box, ob || null); box.style.marginLeft = 'auto'; if (ob) ob.style.marginLeft = '0'; }
    else { box.classList.add('float'); document.body.appendChild(box); }
    var tb = box.querySelector('.mch-theme');
    function paint() { var m = mode(); tb.innerHTML = m === 'dark' ? MOON : m === 'light' ? SUN : AUTO; tb.title = 'Theme: ' + (m === 'auto' ? 'automatic' : m === 'dark' ? 'night' : 'day') + ' (tap to change)'; }
    tb.onclick = function () { var n = { auto: 'dark', dark: 'light', light: 'auto' }[mode()]; try { LS.setItem('mch_theme', n); } catch (e) {} apply(); paint(); tb.classList.remove('spin'); void tb.offsetWidth; tb.classList.add('spin'); };
    paint();
    var pill = box.querySelector('.mch-pts'), num = pill.querySelector('b');
    function show(n) { var old = +num.dataset.v || 0; num.dataset.v = n; pill.hidden = false; var t0 = performance.now(), d = 700; (function f(t) { var k = Math.min(1, (t - t0) / d), e = 1 - Math.pow(1 - k, 3); num.textContent = Math.round(old + (n - old) * e).toLocaleString('en-US'); if (k < 1) requestAnimationFrame(f); })(t0); }
    var u = null; try { u = JSON.parse(LS.getItem('mch_user') || 'null'); } catch (e) {}
    if (!u || !u.email) { pill.href = '/login?next=/points'; num.textContent = 'Get'; num.dataset.v = 0; pill.classList.add('out'); return; }
    var c = 0; try { c = Number(JSON.parse(LS.getItem('mch_points') || '0')) || 0; } catch (e) {}
    show(c);
    import('/data.js').then(function (D) { return D.whenUser().then(function (cu) { if (!cu || !cu.email) return; return D.get('points', cu.email.toLowerCase()).then(function (p) { var b = (p && p.balance) || 0; try { LS.setItem('mch_points', JSON.stringify(b)); } catch (e) {} show(b); }); }); }).catch(function () {});
  }

  /* scroll reveal */
  var SEL = '.ccard,.mi,.cz-card,.fact,.phead,.doc,.co,.card,.tile,.hero,.fgrid>*,.cgrid>*,.mgrid>*,.facts>*,.lnav,.sec>*,.wrap>section';
  var io = null;
  function reveal(el) { el.classList.add('rv-in'); }
  function watch(el) { if (el.__rv || el.closest('.sidebar,.topbar,#mchClosed,.ddm')) return; el.__rv = 1; var r = el.getBoundingClientRect(); if (r.top < innerHeight * .98 && r.bottom > 0) { el.classList.add('rv', 'rv-in'); return; } el.classList.add('rv'); el.style.setProperty('--rd', Math.min(6, (el.__i = (el.__i || 0))) * 55 + 'ms'); io && io.observe(el); }
  function scan(root) { var list = (root || document).querySelectorAll ? (root || document).querySelectorAll(SEL) : []; var n = 0; [].forEach.call(list, function (el) { el.__i = n++ % 6; watch(el); }); }
  function initAnim() {
    if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { reveal(e.target); io.unobserve(e.target); } }); }, { rootMargin: '0px 0px -6% 0px', threshold: .04 });
    scan(document);
    var q = 0; new MutationObserver(function () { if (!q) q = setTimeout(function () { q = 0; scan(document); }, 120); }).observe(document.body, { childList: true, subtree: true });
    setTimeout(function () { [].forEach.call(document.querySelectorAll('.rv:not(.rv-in)'), function (e) { var r = e.getBoundingClientRect(); if (r.top < innerHeight) reveal(e); }); }, 2500);
  }
  /* button ripple */
  document.addEventListener('pointerdown', function (e) {
    var b = e.target.closest && e.target.closest('.sbtn,.btn,.btn-black,.btn-white,.btn-line,.addb,.chips .opt,.tabs button'); if (!b || b.disabled) return;
    var r = b.getBoundingClientRect(), s = Math.max(r.width, r.height) * 2, d = document.createElement('i'); d.className = 'mch-rip';
    d.style.cssText = 'width:' + s + 'px;height:' + s + 'px;left:' + (e.clientX - r.left - s / 2) + 'px;top:' + (e.clientY - r.top - s / 2) + 'px';
    var cs = getComputedStyle(b); if (cs.position === 'static') b.style.position = 'relative'; b.style.overflow = 'hidden'; b.appendChild(d); setTimeout(function () { d.remove(); }, 650);
  }, { passive: true });
  function go() {
    mount(); initAnim();
    /* the site swaps pages without a full reload, so put the points bar back whenever the top bar is replaced */
    var t = 0, fix = function () { t = 0; var tb = document.querySelector('.topbar'), ow = document.querySelector('.top'); if ((tb && !tb.querySelector('.mch-tools')) || (!tb && !ow && !document.querySelector('.mch-tools')) || (ow && !tb && !ow.querySelector('.mch-tools'))) { var f = document.querySelector('.mch-tools.float'); if (f && (tb || ow)) f.remove(); mount(); } };
    new MutationObserver(function () { if (!t) t = setTimeout(fix, 80); }).observe(document.documentElement, { childList: true, subtree: true });
    window.addEventListener('pageshow', fix); window.addEventListener('popstate', function () { setTimeout(fix, 200); });
  }
  if (document.body) go(); else document.addEventListener('DOMContentLoaded', go);
})();
