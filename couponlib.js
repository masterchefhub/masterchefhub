/* MasterChefHub coupons and free food.
 * coupon = { type: 'percent'|'amount'|'dish'|'ship'|'free', value, itemId, email, maxUses, uses, expires, active, note }
 *  percent: value % off the food       amount: value dollars off        ship: free delivery
 *  dish: one dish free (itemId = that dish, or '' = any one dish up to value dollars)
 *  free: the whole order is free (food, delivery and tax) */
import * as D from '/data.js';
export const TYPES = [['percent', 'Percent off'], ['amount', 'Dollars off'], ['dish', 'Free dish'], ['ship', 'Free delivery'], ['free', 'Whole order free']];
export const clean = c => String(c || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 24);
export function makeCode(prefix) { const a = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; let s = ''; for (let i = 0; i < 6; i++) s += a[Math.floor(Math.random() * a.length)]; return clean((prefix || 'MCH') + s); }
export async function lookup(code) { const c = clean(code); if (!c) return null; const d = await D.get('coupons', c); return d; }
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
  const v = Number(c.value) || 0;
  if (c.type === 'percent') r.off = Math.round(foodC * Math.min(100, v) / 100);
  else if (c.type === 'amount') r.off = Math.min(foodC, Math.round(v * 100));
  else if (c.type === 'ship') r.ship = true;
  else if (c.type === 'free') { r.off = foodC; r.ship = true; r.free = true; }
  else if (c.type === 'dish') {
    const pool = lines.filter(l => !c.itemId || l.id === c.itemId);
    if (!pool.length) r.miss = c.itemId ? 'Add the free dish to your cart first.' : 'Add a dish to your cart first.';
    else { let best = Math.max.apply(null, pool.map(l => l.unitC)); if (!c.itemId && v) best = Math.min(best, Math.round(v * 100)); r.off = Math.min(foodC, best); }
  }
  return r;
}
export const describe = c => {
  const v = Number(c.value) || 0;
  return c.type === 'percent' ? v + '% off' : c.type === 'amount' ? '$' + v.toFixed(2) + ' off' : c.type === 'ship' ? 'Free delivery' : c.type === 'free' ? 'Whole order free' : (c.itemId ? 'Free dish' : 'Any one dish free' + (v ? ' up to $' + v.toFixed(2) : ''));
};
