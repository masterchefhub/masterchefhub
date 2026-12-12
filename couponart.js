/* Coupon design editor (Owner > Coupons): live preview, colors, layout, fonts, download as PNG, save the design on the coupon. */
import * as CP from '/couponlib.js';
const SIZES = { wide: [1400, 700, 'Wide ticket'], square: [1000, 1000, 'Square'], tall: [900, 1400, 'Tall card'] };
const FONTS = { sans: 'Inter, Arial, sans-serif', serif: "'Instrument Serif', Georgia, 'DejaVu Serif', serif", mono: "'DejaVu Sans Mono', Menlo, monospace" };
const THEMES = { Black: ['#000000', '#ffffff'], White: ['#ffffff', '#000000'], Cream: ['#f4ecd8', '#1b1b1b'], Gray: ['#d9d9d6', '#0a0a0a'] };
const DEF = { head: 'MCH COUPON', big: 'ONE FREE FOOD', sub: 'Pick any one dish and get it free. One use only.', code: '', to: '', foot: 'Redeem at checkout on masterchefhub.com', size: 'wide', bg: '#000000', fg: '#ffffff', font: 'sans', border: 'solid', round: false, logo: true, coin: false, scale: 100 };
let coinImg = null; const coinP = new Promise(r => { const i = new Image(); i.onload = () => { coinImg = i; r(); }; i.onerror = () => r(); i.src = '/img/points.svg'; });

function hat(c, x, y, h, col, cut) {
  const k = h / 46.5; c.save(); c.translate(x, y); c.scale(k, k); c.translate(-9, -8.5);
  c.fillStyle = col; const circ = (cx, cy, r) => { c.beginPath(); c.arc(cx, cy, r, 0, 6.2832); c.fill(); };
  circ(20.5, 25, 9.5); circ(32, 20, 11.5); circ(43.5, 25, 9.5); c.fillRect(17, 25, 30, 19);
  c.beginPath(); c.roundRect ? c.roundRect(17, 47, 30, 8, 2.5) : c.rect(17, 47, 30, 8); c.fill();
  c.strokeStyle = cut; c.lineWidth = 1.7; c.lineCap = 'round'; c.beginPath(); c.moveTo(26, 33.5); c.lineTo(26, 42.5); c.moveTo(38, 33.5); c.lineTo(38, 42.5); c.stroke(); c.restore();
}
function wrap(c, text, maxW) {
  const out = []; String(text || '').split('\n').forEach(par => { let line = ''; par.split(/\s+/).filter(Boolean).forEach(w => { const t = line ? line + ' ' + w : w; if (c.measureText(t).width > maxW && line) { out.push(line); line = w; } else line = t; }); out.push(line); });
  return out;
}
export function draw(cv, S) {
  const [W, H] = SIZES[S.size] || SIZES.wide; cv.width = W; cv.height = H; const c = cv.getContext('2d');
  const F = FONTS[S.font] || FONTS.sans, u = Math.min(W, H) / 700, pad = 46 * u;
  c.fillStyle = S.bg; c.fillRect(0, 0, W, H);
  // border
  if (S.border !== 'none') {
    c.strokeStyle = S.fg; c.lineWidth = 8 * u; if (S.border === 'dashed') c.setLineDash([26 * u, 16 * u]); const b = 22 * u;
    c.beginPath(); if (S.round && c.roundRect) c.roundRect(b, b, W - 2 * b, H - 2 * b, 34 * u); else c.rect(b, b, W - 2 * b, H - 2 * b); c.stroke(); c.setLineDash([]);
  }
  // top bar
  const barH = 104 * u, bx = 22 * u + 4 * u; c.fillStyle = S.fg; c.fillRect(bx + 4 * u, bx + 4 * u, W - 2 * (bx + 4 * u), barH);
  let lx = bx + 40 * u;
  if (S.logo) { hat(c, lx, bx + 4 * u + 16 * u, 72 * u, S.bg, S.fg); lx += 70 * u + 22 * u; }
  c.fillStyle = S.bg; c.textBaseline = 'middle'; c.font = '800 ' + 30 * u + 'px ' + FONTS.sans; c.letterSpacing = 8 * u + 'px'; c.textAlign = 'left';
  c.fillText('MASTERCHEFHUB', lx, bx + 4 * u + barH / 2 + 2 * u);
  c.textAlign = 'right'; c.font = '700 ' + 20 * u + 'px ' + FONTS.sans; c.letterSpacing = 5 * u + 'px'; c.fillText(String(S.head || '').toUpperCase(), W - bx - 44 * u, bx + 4 * u + barH / 2 + 2 * u);
  c.letterSpacing = '0px';
  // body
  const top = bx + 4 * u + barH + 30 * u, bot = H - bx - 4 * u - 70 * u, cx = W / 2, mw = W - 2 * pad - 80 * u;
  const codeH = S.code ? 120 * u : 0, bodyBot = bot - codeH - (S.code ? 24 * u : 0);
  c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.fillStyle = S.fg;
  let fs = (S.size === 'wide' ? 120 : 130) * u * (S.scale / 100), lines;
  const serif = S.font === 'serif';
  for (;;) { c.font = (serif ? 'italic 400 ' : '800 ') + fs + 'px ' + F; lines = wrap(c, S.big, mw); const h = lines.length * fs * 1.0; const subH = S.sub ? 90 * u : 0, toH = S.to ? 50 * u : 0; if (h + subH + toH <= bodyBot - top || fs < 28 * u) break; fs -= 4 * u; }
  const bigH = lines.length * fs * 1.0, subLines = S.sub ? (() => { c.font = '500 ' + 27 * u + 'px ' + FONTS.sans; return wrap(c, S.sub, mw); })() : [], subLH = 38 * u;
  const total = bigH + (S.to ? 58 * u : 0) + (subLines.length ? 26 * u + subLines.length * subLH : 0);
  let y = top + Math.max(0, (bodyBot - top - total) / 2) + fs * 0.86;
  c.font = (serif ? 'italic 400 ' : '800 ') + fs + 'px ' + F; lines.forEach(l => { c.fillText(l, cx, y); y += fs * 1.0; }); y -= fs * 0.86 - fs * 0.14;
  if (S.to) { c.font = '700 ' + 30 * u + 'px ' + FONTS.sans; c.globalAlpha = .85; c.letterSpacing = 4 * u + 'px'; c.fillText('FOR ' + String(S.to).toUpperCase(), cx, y + 34 * u); c.letterSpacing = '0px'; c.globalAlpha = 1; y += 58 * u; }
  if (subLines.length) { c.font = '500 ' + 27 * u + 'px ' + FONTS.sans; c.globalAlpha = .8; y += 26 * u; subLines.forEach(l => { c.fillText(l, cx, y + 26 * u); y += subLH; }); c.globalAlpha = 1; }
  // code
  if (S.code) {
    const bw = Math.min(W - 2 * pad - 40 * u, 900 * u), bh = codeH - 10 * u, bx2 = cx - bw / 2, by = bot - codeH;
    c.strokeStyle = S.fg; c.lineWidth = 5 * u; c.setLineDash([18 * u, 11 * u]); c.strokeRect(bx2, by, bw, bh); c.setLineDash([]);
    c.font = '800 ' + 16 * u + 'px ' + FONTS.sans; c.letterSpacing = 7 * u + 'px'; c.globalAlpha = .75; c.fillText('YOUR CODE', cx, by + 32 * u); c.globalAlpha = 1; c.letterSpacing = '0px';
    let cs = 56 * u; c.font = '700 ' + cs + 'px ' + FONTS.mono; while (c.measureText(S.code).width > bw - 40 * u && cs > 20) { cs -= 2; c.font = '700 ' + cs + 'px ' + FONTS.mono; } c.fillText(S.code, cx, by + bh - 28 * u);
  }
  // footer
  const fy = H - bx - 4 * u - 54 * u; c.fillStyle = S.fg; c.fillRect(bx + 4 * u, fy, W - 2 * (bx + 4 * u), 54 * u);
  c.fillStyle = S.bg; c.textBaseline = 'middle'; c.textAlign = 'center'; c.font = '800 ' + 18 * u + 'px ' + FONTS.sans; c.letterSpacing = 3 * u + 'px'; c.fillText(String(S.foot || '').toUpperCase(), cx, fy + 29 * u); c.letterSpacing = '0px';
  if (S.coin && coinImg) { const r = 92 * u; c.drawImage(coinImg, W - bx - r - 40 * u, top - 4 * u, r, r); }
}
export function mount(el, rows, ctx) {
  const { D, esc, toast } = ctx; let S = Object.assign({}, DEF), cur = '';
  const opt = (v, t, sel) => '<option value="' + esc(v) + '"' + (sel ? ' selected' : '') + '>' + esc(t) + '</option>';
  const lab = 'display:block;font-weight:700;margin:12px 0 6px';
  const inp = (k, l, max) => '<div><label style="' + lab + '">' + l + '</label><input type="text" data-k="' + k + '" maxlength="' + (max || 80) + '" value="' + esc(S[k]) + '"></div>';
  const build = () => {
    el.innerHTML = '<div class="card"><h2>Coupon designer</h2><p class="sub" style="margin:6px 0 4px">Design a coupon picture to print or send. Pick a coupon to fill it in, change anything, then download the PNG.</p>' +
      '<div class="grid2"><div><label style="' + lab + '">Start from a coupon</label><select id="dz-pick">' + opt('', 'Blank design', !cur) + rows.map(r => opt(r.id, CP.prettyCode(r.id) + ' - ' + (r.name || CP.describe(r)), cur === r.id)).join('') + '</select></div>' +
      '<div><label style="' + lab + '">Shape</label><select data-k="size">' + Object.keys(SIZES).map(k => opt(k, SIZES[k][2], S.size === k)).join('') + '</select></div>' +
      inp('head', 'Top right label', 30) + inp('big', 'Big words', 60) + inp('sub', 'Small words', 160) + inp('code', 'Code shown on it', 30) + inp('to', 'For (a name, optional)', 40) + inp('foot', 'Bottom line', 70) +
      '<div><label style="' + lab + '">Letters</label><select data-k="font">' + opt('sans', 'Bold sans', S.font === 'sans') + opt('serif', 'Elegant serif', S.font === 'serif') + '</select></div>' +
      '<div><label style="' + lab + '">Border</label><select data-k="border">' + opt('solid', 'Solid', S.border === 'solid') + opt('dashed', 'Dashed', S.border === 'dashed') + opt('none', 'None', S.border === 'none') + '</select></div></div>' +
      '<label style="' + lab + '">Colors</label><div class="row" style="gap:8px;flex-wrap:wrap;align-items:center">' + Object.keys(THEMES).map(k => '<button class="btn sm" data-th="' + k + '" type="button" style="background:' + THEMES[k][0] + ';color:' + THEMES[k][1] + '">' + k + '</button>').join('') +
      '<span style="font-weight:700;margin-left:8px">Background</span><input type="color" data-k="bg" value="' + S.bg + '" style="width:44px;height:36px;padding:2px"><span style="font-weight:700">Text</span><input type="color" data-k="fg" value="' + S.fg + '" style="width:44px;height:36px;padding:2px"></div>' +
      '<label style="' + lab + '">Big words size</label><input type="range" data-k="scale" min="50" max="130" value="' + S.scale + '" style="width:100%">' +
      '<div class="row" style="gap:18px;flex-wrap:wrap;margin-top:8px"><label style="display:flex;gap:8px;align-items:center"><input type="checkbox" data-k="logo"' + (S.logo ? ' checked' : '') + '> Chef hat logo</label><label style="display:flex;gap:8px;align-items:center"><input type="checkbox" data-k="coin"' + (S.coin ? ' checked' : '') + '> MCH Points coin</label><label style="display:flex;gap:8px;align-items:center"><input type="checkbox" data-k="round"' + (S.round ? ' checked' : '') + '> Round corners</label></div>' +
      '<h3 style="margin:20px 0 8px">Preview</h3><div style="background:#e8e8e5;padding:14px;border:2px solid #0a0a0a;text-align:center"><canvas id="dz-cv" style="max-width:100%;height:auto;box-shadow:0 8px 30px rgba(0,0,0,.25)"></canvas></div>' +
      '<div class="row" style="margin-top:14px;gap:10px;flex-wrap:wrap"><button class="btn fill" id="dz-dl" type="button">Download PNG</button>' + (cur ? '<button class="btn" id="dz-save" type="button">Save design on this coupon</button>' : '') + '<button class="btn" id="dz-reset" type="button">Reset</button></div></div>';
    paint();
  };
  const paint = async () => { await coinP; const cv = el.querySelector('#dz-cv'); if (cv) draw(cv, S); };
  const fill = id => {
    cur = id; const r = rows.find(x => x.id === id);
    if (!r) { S = Object.assign({}, DEF); return; }
    const d = r.design;
    S = Object.assign({}, DEF, { big: (CP.describe(r) || r.name || '').toUpperCase().slice(0, 60), sub: r.type === 'points' ? 'Add these points to your MCH account.' : (r.note || r.name || ''), code: CP.prettyCode(r.id), to: r.type === 'feast' ? '' : '', coin: r.type === 'points' }, d && typeof d === 'object' ? d : {});
  };
  el.onchange = e => {
    if (e.target.id === 'dz-pick') { fill(e.target.value); build(); return; }
    const k = e.target.dataset && e.target.dataset.k; if (!k) return;
    S[k] = e.target.type === 'checkbox' ? e.target.checked : e.target.type === 'range' ? Number(e.target.value) : e.target.value; if (k === 'size' || k === 'font' || k === 'border') paint();
  };
  el.oninput = e => { const k = e.target.dataset && e.target.dataset.k; if (!k) return; S[k] = e.target.type === 'range' ? Number(e.target.value) : e.target.value; paint(); };
  el.onclick = async e => {
    const th = e.target.closest('[data-th]'); if (th) { S.bg = THEMES[th.dataset.th][0]; S.fg = THEMES[th.dataset.th][1]; build(); return; }
    if (e.target.id === 'dz-reset') { S = Object.assign({}, DEF); cur = ''; build(); return; }
    if (e.target.id === 'dz-dl') { await coinP; const cv = el.querySelector('#dz-cv'); draw(cv, S); cv.toBlob(b => { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'MCH-coupon-' + (S.code || 'design').replace(/[^A-Za-z0-9]+/g, '') + '.png'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); }, 'image/png'); return; }
    if (e.target.id === 'dz-save' && cur) { try { await D.setDoc('coupons', cur, { design: S }, true); const r = rows.find(x => x.id === cur); if (r) r.design = Object.assign({}, S); toast('Design saved on ' + cur); } catch (er) { toast(D.explain(er)); } }
  };
  build();
}
