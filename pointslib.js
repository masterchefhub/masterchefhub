/* MCH Points. $1 = 215 points when you pay with them.
 * You earn points by redeeming a points coupon (or a points pack when card payments are on).
 * You spend them on free delivery, discounts, membership time, or to pay for an order. */
import * as D from '/data.js';
const bad = m => Object.assign(new Error(m), { mch: 1 });
export const RATE = 215;
export const REWARDS = [
  { id: 'ship', name: 'Free delivery', note: 'One order', cost: 900, doc: { type: 'ship', value: 0, name: 'Free delivery (points)' } },
  { id: 'off5', name: '$5 off', note: 'Any order', cost: 1100, doc: { type: 'amount', value: 5, name: '$5 off (points)' } },
  { id: 'off10', name: '$10 off', note: 'Any order', cost: 2000, doc: { type: 'amount', value: 10, name: '$10 off (points)' } },
  { id: 'pct15', name: '15% off', note: 'Your food', cost: 2700, doc: { type: 'percent', value: 15, name: '15% off (points)' } },
  { id: 'pct25', name: '25% off', note: 'Your food', cost: 4500, doc: { type: 'percent', value: 25, name: '25% off (points)' } }
];
export const MEMBER_COST = { 'sous-chef': 4380, 'head-chef': 10450, 'executive-chef': 21300 };
export const MEMBER_NAME = { 'sous-chef': 'Sous Chef', 'head-chef': 'Head Chef', 'executive-chef': 'Executive Chef' };
export const PACKS = [
  { usd: 2, pts: 430, name: 'Pocket change', art: 'coins' },
  { usd: 5, pts: 1090, name: 'Coin stack', art: 'stack' },
  { usd: 10, pts: 2210, name: 'Two stacks', art: 'stacks' },
  { usd: 20, pts: 4380, name: 'Coin bag', art: 'bag' },
  { usd: 25, pts: 4740, name: 'Two bags', art: 'sacks' },
  { usd: 50, pts: 10450, name: 'Treasure chest', art: 'chest' },
  { usd: 100, pts: 21300, name: 'The vault', art: 'safe' }
];
export const fmt = n => Number(n || 0).toLocaleString('en-US');
export const usd = pts => '$' + (Number(pts || 0) / RATE).toFixed(2);
const key = 'mch_points';
export function cached() { try { return Number(JSON.parse(localStorage.getItem(key) || '0')) || 0; } catch (e) { return 0; } }
const keep = n => { try { localStorage.setItem(key, JSON.stringify(n)); } catch (e) {} };
const blank = () => ({ balance: 0, earned: 0, spent: 0, codes: [], log: [] });
export async function load(email) { const d = (await D.get('points', email)) || blank(); keep(d.balance || 0); return Object.assign(blank(), d); }
const addLog = (log, d, w) => [{ d, w, t: Date.now() }].concat(log || []).slice(0, 20);
const rnd = () => { const a = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; let s = ''; for (let i = 0; i < 10; i++) s += a[Math.floor(Math.random() * 32)]; return 'PTS' + s; };

/* a points coupon: the coupon use and the new balance are saved together */
export async function redeem(email, c) {
  const p = await load(email), val = Number(c.value) || 0;
  if (!(val > 0)) throw bad('This code has no points on it.');
  if ((p.codes || []).includes(c.id)) throw bad('You already used this code.');
  const nb = (p.balance || 0) + val;
  await D.batch([
    { t: 'update', c: 'coupons', id: c.id, d: { uses: (c.uses || 0) + 1 } },
    { t: 'set', c: 'points', id: email, merge: true, d: { balance: nb, earned: (p.earned || 0) + val, spent: p.spent || 0, codes: (p.codes || []).concat([c.id]), log: addLog(p.log, val, 'Code ' + c.id), updatedAt: Date.now() } }
  ]);
  keep(nb); return nb;
}
/* spend points on a reward: you get a single use coupon code in your account's name */
export async function buyReward(email, rw) {
  const p = await load(email);
  if ((p.balance || 0) < rw.cost) throw bad('Not enough points.');
  const code = rnd(), nb = p.balance - rw.cost;
  const doc = Object.assign({ itemId: '', email: email, picks: 0, drinks: 0, maxUses: 1, uses: 0, expires: 0, active: true, note: 'Bought with MCH Points', createdAt: Date.now() }, rw.doc);
  await D.batch([
    { t: 'set', c: 'points', id: email, merge: true, d: { balance: nb, spent: (p.spent || 0) + rw.cost, log: addLog(p.log, -rw.cost, rw.name), updatedAt: Date.now() } },
    { t: 'set', c: 'coupons', id: code, d: doc }
  ]);
  keep(nb); return code;
}
export async function buyMembership(email, plan) {
  const cost = MEMBER_COST[plan], p = await load(email);
  if (!cost) throw bad('Unknown plan.'); if ((p.balance || 0) < cost) throw bad('Not enough points.');
  const nb = p.balance - cost, until = Date.now() + 31 * 864e5;
  await D.batch([
    { t: 'set', c: 'points', id: email, merge: true, d: { balance: nb, spent: (p.spent || 0) + cost, log: addLog(p.log, -cost, MEMBER_NAME[plan] + ' for 31 days'), updatedAt: Date.now() } },
    { t: 'set', c: 'members', id: email, d: { email, plan, until, by: 'points' } }
  ]);
  keep(nb); try { localStorage.setItem('mch_member', JSON.stringify({ plan, until })); } catch (e) {} return until;
}
/* pay an order with points: used by checkout (the order and the points go in together) */
export async function payOrder(email, orderId, order, pts) {
  const p = await load(email);
  if ((p.balance || 0) < pts) throw bad('Not enough points.');
  const nb = p.balance - pts;
  await D.batch([
    { t: 'set', c: 'points', id: email, merge: true, d: { balance: nb, spent: (p.spent || 0) + pts, log: addLog(p.log, -pts, 'Order ' + String(orderId).slice(-6).toUpperCase()), updatedAt: Date.now() } },
    { t: 'set', c: 'orders', id: orderId, d: order, stamp: true }
  ]);
  keep(nb); return nb;
}
