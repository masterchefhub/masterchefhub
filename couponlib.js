/* MasterChefHub coupons and free food.
 * coupon = { type: 'percent'|'amount'|'dish'|'ship'|'free', value, itemId, email, maxUses, uses, expires, active, note }
 *  percent: value % off the food       amount: value dollars off        ship: free delivery
 *  dish: one dish free (itemId = that dish, or '' = any one dish up to value dollars)
 *  free: the whole order is free (food, delivery and tax) */
import * as D from '/data.js';
export const TYPES = [['percent', 'Percent off'], ['amount', 'Dollars off'], ['dish', 'Free dish'], ['combo', 'One free dish and percent off the rest'], ['ship', 'Free delivery'], ['free', 'Whole order free'], ['feast', 'Free feast (choose 3 meals and a drink)'], ['points', 'MCH Points (adds points to the account)']];
export const clean = c => String(c || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 24);
export function makeCode(prefix) { const a = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; let s = ''; for (let i = 0; i < 6; i++) s += a[Math.floor(Math.random() * a.length)]; return clean((prefix || 'MCH') + s); }
/* One plain web request to the database (no Firebase start-up), so a code checks in well under a second. */
const REST = 'https://firestore.googleapis.com/v1/projects/masterchefhub/databases/(default)/documents/coupons/';
const val = v => v == null ? undefined : ('stringValue' in v ? v.stringValue : 'integerValue' in v ? Number(v.integerValue) : 'doubleValue' in v ? v.doubleValue : 'booleanValue' in v ? v.booleanValue : undefined);
export async function lookup(code, o) {
  const r = await lookup0(code);
  if (r === null && !(o && o.noSeed)) { const sd = SEED_TICKETS.find(t => t.code === clean(code)); if (sd) return Object.assign(feastDoc(sd.name), { id: sd.code, seed: true }); }
  return r;
}
async function lookup0(code) {
  const c = clean(code); if (!c) return null;
  const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), 7000);
  try {
    const r = await fetch(REST + encodeURIComponent(c), { signal: ctl.signal });
    if (r.status === 404) return null;
    if (r.status === 403 || r.status === 401) { const e = new Error('rules'); e.code = 'permission-denied'; throw e; }
    if (!r.ok) throw new Error('bad status ' + r.status);
    const f = (await r.json()).fields || {}, d = { id: c };
    Object.keys(f).forEach(k => { d[k] = val(f[k]); });
    return d;
  } catch (e) {
    if (e && e.name === 'AbortError') { const x = new Error('timeout'); x.code = 'mch/timeout'; throw x; }
    if (e && e.code) throw e;
    return D.get('coupons', c);       /* no connection to the REST address: try the normal way */
  } finally { clearTimeout(t); }
}
/* why a coupon can not be used (or '') */
export function problem(c, email) {
  if (!c || c.active === false) return 'That code is not valid.';
  if (c.expires && Date.now() > c.expires) return 'That code has expired.';
  if (c.maxUses && (c.uses || 0) >= c.maxUses) return 'That code has already been used up.';
  if (c.email && String(c.email).toLowerCase() !== String(email || '').toLowerCase()) return 'That code is for a different account.';
  return '';
}
/* lines: [{id, unitC, q}] ; returns { off: cents off the food, ship: bool, free: bool } */
export function apply(c, lines, foodC) {
  const r = { off: 0, ship: false, free: false, miss: '' };
  if (!c) return r;
  if (c.type === 'points') { r.miss = 'This code gives MCH Points. Redeem it on the Coupons page.'; return r; }
  const v = Number(c.value) || 0;
  if (c.type === 'percent') r.off = Math.round(foodC * Math.min(100, v) / 100);
  else if (c.type === 'amount') r.off = Math.min(foodC, Math.round(v * 100));
  else if (c.type === 'ship') r.ship = true;
  else if (c.type === 'free') { r.off = foodC; r.ship = true; r.free = true; }
  else if (c.type === 'feast') r.miss = 'This is a feast ticket. Redeem it at masterchefhub.com/coupons';
  else if (c.type === 'combo') {
    if (!lines.length) r.miss = 'Add food to your cart first.';
    else { const best = Math.min(foodC, Math.max.apply(null, lines.map(l => l.unitC))); r.off = best + Math.round((foodC - best) * Math.min(100, v) / 100); }
  }
  else if (c.type === 'dish') {
    const pool = lines.filter(l => !c.itemId || l.id === c.itemId);
    if (!pool.length) r.miss = c.itemId ? 'Add the free dish to your cart first.' : 'Add a dish to your cart first.';
    else { let best = Math.max.apply(null, pool.map(l => l.unitC)); if (!c.itemId && v) best = Math.min(best, Math.round(v * 100)); r.off = Math.min(foodC, best); }
  }
  return r;
}
export const describe = c => {
  const v = Number(c.value) || 0;
  return c.type === 'points' ? v + ' MCH Points' : c.type === 'percent' ? v + '% off' : c.type === 'amount' ? '$' + v.toFixed(2) + ' off' : c.type === 'ship' ? 'Free delivery' : c.type === 'free' ? 'Whole order free' : c.type === 'combo' ? 'One free dish and ' + v + '% off the rest' : c.type === 'feast' ? 'Free feast: ' + (c.picks || 3) + ' meals and a drink' : (c.itemId ? 'Free dish' : 'Any one dish free' + (v ? ' up to $' + v.toFixed(2) : ''));
};

/* ---------- feast tickets (printed, redeemed at /coupons) ---------- */
export const TEST_CODE = 'MCHTESTOWNER';               /* only the owner can use this one, as many times as wanted */
export const prettyCode = c => { c = clean(c); return c.length === 15 ? c.slice(0, 3) + '-' + c.slice(3, 7) + '-' + c.slice(7, 11) + '-' + c.slice(11) : c; };
export function strongCode() {
  const a = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', b = new Uint32Array(12); (crypto || window.crypto).getRandomValues(b);
  let s = 'MCH'; for (let i = 0; i < 12; i++) s += a[b[i] % a.length]; return s;
}
/* tickets already printed: the owner page can switch each one on with one tap */
export const SEED_TICKETS = [{ code: 'MCHNQ9X2FE4AGJW', name: 'Addie P.' }];
/* codes made for printed images; the owner panel switches each one on by itself the first time the owner opens it */
const one = (name, type, value, note) => ({ type, name, value, itemId: '', email: '', picks: 0, drinks: 0, maxUses: 1, uses: 0, expires: 0, active: true, note, createdAt: Date.now() });
export const SEED_COUPONS = [
  { code: 'MCHFREE7KQ4', doc: () => one('One free food', 'dish', 0, 'Printed coupon: one free dish') },
  { code: 'MCHHALF9XT2', doc: () => one('50% off', 'percent', 50, 'Printed coupon: 50% off') },
  { code: 'MCHCOMBO7KQ4', doc: () => one('Free dish and 50% off', 'combo', 50, 'Printed coupon: one free dish and 50% off the rest') },
  { code: 'MCHFARDETTE4W7K', doc: () => one('Fardette family', 'dish', 0, 'One-time free food for Miriah and Melanie Fardette') }
];
export const feastDoc = (name, extra) => Object.assign({ type: 'feast', name: name || '', value: 0, itemId: '', email: '', picks: 3, drinks: 1, maxUses: 1, uses: 0, expires: 0, active: true, note: 'Feast ticket for ' + (name || ''), createdAt: Date.now() }, extra || {});
/* head chef extras and the recommended list (the rest of the choices come from the whole menu) */
/* the three exclusives a Head Chef feast ticket can choose (they live in the menu, in the Member exclusives group) */
export const PREMIUM = [{ id: 'tiramisu', premium: true }, { id: 'mch-beef-wellington', premium: true }, { id: 'mch-lobster-mac', premium: true }];
export const RECOMMENDED = [
  'mch-original-steak', 'cookies', 'pancakes', 'cinnamon-roll', 'choc-cake', 'vanilla-cake', 'cheesecake'
];
export const memberOK = m => !!m && /^(head|executive)/.test(String(m.plan || '')) && (!m.until || Date.now() < m.until);
