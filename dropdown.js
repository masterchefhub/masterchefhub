/* Dropdowns that open with one click and stay open until you pick something (no holding). */
(function () {
  if (window.__mchDD) return; window.__mchDD = 1;
  var st = document.createElement('style');
  st.textContent = '.ddb{display:inline-flex;align-items:center;justify-content:space-between;gap:10px;box-sizing:border-box;max-width:100%;min-width:120px;border:2px solid #0a0a0a;background:#fff;color:#0a0a0a;font-family:inherit;font-weight:600;text-align:left;cursor:pointer;border-radius:0;line-height:1.3;-webkit-appearance:none;appearance:none;vertical-align:middle}.ddb span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;flex:1}.ddb svg{width:14px;height:14px;flex:none;fill:none;stroke:currentColor;stroke-width:2.4;transition:transform .15s}.ddb.open svg{transform:rotate(180deg)}.ddb:focus-visible{outline:3px solid rgba(10,10,10,.25);outline-offset:2px}.ddb[disabled]{opacity:.5;cursor:not-allowed}' +
    '.ddm{position:fixed;z-index:2147483200;background:#fff;color:#0a0a0a;border:2px solid #0a0a0a;box-shadow:6px 6px 0 #0a0a0a;overflow-y:auto;overscroll-behavior:contain;font-family:Inter,system-ui,sans-serif;-webkit-overflow-scrolling:touch}.ddm button{display:flex;align-items:center;justify-content:space-between;gap:12px;width:100%;text-align:left;border:0;border-bottom:1px solid #ececea;background:#fff;color:#0a0a0a;font:600 .95rem Inter,system-ui,sans-serif;padding:12px 14px;cursor:pointer;border-radius:0}.ddm button:last-child{border-bottom:0}.ddm button:hover,.ddm button:focus{background:#f0f0ed;outline:0}.ddm button.on{background:#0a0a0a;color:#fff}.ddm button[disabled]{opacity:.4;cursor:not-allowed}.ddm .gl{padding:8px 14px;font-size:.7rem;font-weight:800;letter-spacing:.1em;text-transform:uppercase;color:#777;background:#fafaf8;border-bottom:1px solid #ececea}';
  document.head.appendChild(st);
  var CARET = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" style="width:14px;height:14px;flex:none"><path d="m6 9 6 6 6-6" fill="none"/></svg>';
  var menu = null, anchor = null, list = [];
  function label(sel, b) { var o = sel.options[sel.selectedIndex]; var t = o ? o.textContent : ''; var s = b.firstChild; if (s.textContent !== t) s.textContent = t; b.disabled = sel.disabled; }
  function close() { if (menu) { menu.remove(); menu = null; } if (anchor) { anchor.classList.remove('open'); anchor = null; } }
  function open(sel, b) {
    if (anchor === b) { close(); return; } close();
    anchor = b; b.classList.add('open');
    menu = document.createElement('div'); menu.className = 'ddm'; menu.setAttribute('role', 'listbox');
    var h = '', g = null, i = 0;
    [].forEach.call(sel.children, function (c) {
      var add = function (o) { var idx = [].indexOf.call(sel.options, o); h += '<button type="button" role="option" data-i="' + idx + '"' + (o.disabled ? ' disabled' : '') + (idx === sel.selectedIndex ? ' class="on" aria-selected="true"' : '') + '><span></span>' + (idx === sel.selectedIndex ? '<svg viewBox="0 0 24 24" style="width:16px;height:16px;fill:none;stroke:currentColor;stroke-width:3"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>' : '') + '</button>'; };
      if (c.tagName === 'OPTGROUP') { h += '<div class="gl"></div>'; [].forEach.call(c.children, add); } else add(c);
    });
    menu.innerHTML = h;
    var labs = [].slice.call(sel.querySelectorAll('option')), gls = [].slice.call(sel.querySelectorAll('optgroup'));
    [].forEach.call(menu.querySelectorAll('button'), function (x) { x.firstChild.textContent = sel.options[+x.dataset.i].textContent; });
    [].forEach.call(menu.querySelectorAll('.gl'), function (x, n) { x.textContent = gls[n] ? gls[n].label : ''; });
    document.body.appendChild(menu);
    var r = b.getBoundingClientRect(), vh = window.innerHeight, below = vh - r.bottom - 12, above = r.top - 12;
    menu.style.minWidth = r.width + 'px'; menu.style.maxWidth = Math.min(420, window.innerWidth - 16) + 'px';
    var left = Math.min(Math.max(8, r.left), window.innerWidth - menu.offsetWidth - 8); menu.style.left = left + 'px';
    var hh = menu.scrollHeight;
    if (hh <= below || below >= above) { menu.style.top = (r.bottom + 4) + 'px'; menu.style.maxHeight = Math.max(140, Math.min(below, 360)) + 'px'; }
    else { menu.style.bottom = (vh - r.top + 4) + 'px'; menu.style.maxHeight = Math.max(140, Math.min(above, 360)) + 'px'; }
    var on = menu.querySelector('.on'); if (on) menu.scrollTop = Math.max(0, on.offsetTop - 60);
    menu.addEventListener('click', function (e) {
      var x = e.target.closest('button[data-i]'); if (!x || x.disabled) return;
      sel.selectedIndex = +x.dataset.i; label(sel, b); close();
      sel.dispatchEvent(new Event('input', { bubbles: true })); sel.dispatchEvent(new Event('change', { bubbles: true })); b.focus();
    });
    menu.addEventListener('keydown', function (e) {
      var bs = [].slice.call(menu.querySelectorAll('button:not([disabled])')), i = bs.indexOf(document.activeElement);
      if (e.key === 'ArrowDown') { e.preventDefault(); (bs[i + 1] || bs[0]).focus(); } else if (e.key === 'ArrowUp') { e.preventDefault(); (bs[i - 1] || bs[bs.length - 1]).focus(); }
    });
    var f = menu.querySelector('.on') || menu.querySelector('button'); if (f && e_kb) f.focus();
  }
  var e_kb = false;
  function enhance(sel) {
    if (sel.__dd || sel.multiple || sel.size > 1) return; sel.__dd = 1;
    var cs = getComputedStyle(sel), b = document.createElement('button');
    b.type = 'button'; b.className = 'ddb'; b.style.cssText = 'display:inline-flex;align-items:center;justify-content:space-between;gap:10px;box-sizing:border-box;border:2px solid #0a0a0a;background:#fff;color:#0a0a0a;font:600 .95rem Inter,system-ui,sans-serif;text-align:left;cursor:pointer;border-radius:12px;line-height:1.3;height:auto;'; b.setAttribute('aria-haspopup', 'listbox');
    if (sel.getAttribute('aria-label')) b.setAttribute('aria-label', sel.getAttribute('aria-label'));
    b.innerHTML = '<span></span>' + CARET;
    b.style.padding = cs.paddingTop !== '0px' ? cs.paddingTop + ' ' + cs.paddingRight : '10px 14px'; b.style.fontSize = cs.fontSize;
    var w = sel.style.width; if (w) b.style.width = w; else if (cs.width && /px/.test(cs.width) && sel.offsetWidth) b.style.width = sel.offsetWidth + 'px';
    if (cs.flexGrow !== '0') { b.style.flex = cs.flex; b.style.width = b.style.width || ''; }
    if (cs.display === 'block' && !w && sel.parentNode && sel.offsetWidth >= sel.parentNode.clientWidth - 40) b.style.width = '100%';
    b.style.minHeight = (sel.offsetHeight || 42) + 'px';
    sel.parentNode.insertBefore(b, sel); sel.style.display = 'none';
    sel.__ddb = b; label(sel, b); list.push(sel);
    b.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); e_kb = e.detail === 0; open(sel, b); });
    new MutationObserver(function () { label(sel, b); }).observe(sel, { childList: true, subtree: true, characterData: true });
  }
  function scan() { [].forEach.call(document.querySelectorAll('select'), enhance); }
  var q = 0, mo = new MutationObserver(function () { if (!q) q = requestAnimationFrame(function () { q = 0; scan(); }); });
  function go() { scan(); mo.observe(document.body, { childList: true, subtree: true }); }
  if (document.body) go(); else document.addEventListener('DOMContentLoaded', go);
  setInterval(function () {
    list = list.filter(function (s) { return s.isConnected; });
    list.forEach(function (s) { label(s, s.__ddb); });
    if (anchor && !anchor.isConnected) close();
  }, 400);
  document.addEventListener('mousedown', function (e) { if (menu && !e.target.closest('.ddm') && !e.target.closest('.ddb')) close(); }, true);
  document.addEventListener('touchstart', function (e) { if (menu && !e.target.closest('.ddm') && !e.target.closest('.ddb')) close(); }, { capture: true, passive: true });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
  window.addEventListener('resize', close);
})();
