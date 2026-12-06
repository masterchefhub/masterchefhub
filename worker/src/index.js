/* MasterChefHub Stripe checkout worker (Cloudflare Workers). Works in Stripe TEST mode and live mode: it follows whatever key you give it.
 * POST  {orderId, email, coupon, items:[{id,name,qty,unit}]}  ->  {url}  (clientSecret for the embedded card form on /secure)
 * GET   ?session_id=cs_...                                   ->  {paid:true|false}
 * The worker works out the delivery fee, tax and coupon itself, and checks every price, so the browser can not change them.
 * Secret: STRIPE_SECRET_KEY = a restricted key with  Checkout Sessions: Write  and  Coupons: Write  (read is fine too). */
const SITE = 'https://masterchefhub.com';
const FEE = 300, TAX_RATE = 0.07, COUPONS = { MCHVISITER439BEST: 25 };   /* keep in step with menu.js */
const PRICES = {"grilled-cheese":1799,"turkey-sandwich":2099,"blt":2199,"ham-cheese":2099,"club":2599,"chicken-sandwich":2499,"pbj":1399,"philly-cheesesteak":2299,"tuna-melt":1999,"chicken-wrap":2099,"meatball-sub":2199,"cheeseburger":2599,"hamburger":2299,"hotdog":1699,"tacos":2599,"quesadilla":2199,"pizza-slice":2099,"nuggets":2199,"chicken-tenders":2199,"nachos":2099,"burrito":2199,"spaghetti-meat":2599,"mac-cheese":2299,"butter-noodles":1899,"alfredo":3099,"lasagna":3199,"carbonara":2599,"baked-ziti":2499,"pesto-pasta":2299,"eggs-toast":1899,"pancakes":2099,"breakfast-sandwich":1799,"omelette":2099,"bacon-eggs":2099,"fries":1199,"salad":1399,"onion-rings":1499,"mashed-potatoes":1399,"mozzarella-sticks":1499,"waffle-fries":1399,"choc-cake":1499,"vanilla-cake":1499,"brownies":1399,"cookies":1399,"cupcake":1199,"cheesecake":1499,"donuts":1399,"cinnamon-roll":1399,"lemonade":499,"iced-tea":499,"orange-juice":599,"milkshake":899,"hot-chocolate":699,"coffee":499,"soda":399,"water":299,"tiramisu":1200,"tiramisu-cake":4500,"mch-beef-wellington":6500,"mch-lobster-mac":5000,"mch-surf-turf":7999,"mch-wagyu-burger":3699,"mch-truffle-risotto":3499,"mch-original-steak":5999,"ribeye-dinner":5599,"burger-feast":5699,"sandwich-platter":5299,"taco-night":4999,"family-lasagna":4899,"spaghetti-tray":4399,"wings-24":4399,"pizza-party":4299,"whole-cake":4999,"dessert-box":4299,"fried-chicken-bucket":4799,"soda-2l":899,"soda-6":1299,"beer":799,"beer-6":1899,"smoothie":799,"iced-coffee":599};
/* member prices in cents: [Plan 1, Plan 2, Plan 3]. Checked against the member's own login. */
const TIERS = {"tiramisu":[1000,700,400],"tiramisu-cake":[4000,3000,1799],"mch-beef-wellington":[5000,3800,1999],"mch-lobster-mac":[4000,3000,1999],"mch-surf-turf":[6400,4800,3200],"mch-wagyu-burger":[2900,2200,1500],"mch-truffle-risotto":[2800,2100,1400]};
const PLAN_IDS = ['sous-chef', 'head-chef', 'executive-chef'];
const CORS = { 'Access-Control-Allow-Origin': SITE, 'Access-Control-Allow-Methods': 'GET, POST, OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type' };
const json = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { 'Content-Type': 'application/json', ...CORS } });

async function stripe(env, path, body) {
  const r = await fetch('https://api.stripe.com/v1/' + path, {
    method: body ? 'POST' : 'GET',
    headers: { Authorization: 'Bearer ' + env.STRIPE_SECRET_KEY, 'Content-Type': 'application/x-www-form-urlencoded' },
    body: body ? new URLSearchParams(body).toString() : undefined
  });
  const j = await r.json();
  if (!r.ok) throw new Error((j.error && j.error.message) || 'Stripe error');
  return j;
}

export default {
  async fetch(req, env) {
    if (req.method === 'OPTIONS') return new Response(null, { headers: CORS });
    try {
      if (req.method === 'GET') {
        const id = new URL(req.url).searchParams.get('session_id') || '';
        if (!/^cs_[A-Za-z0-9_]{10,200}$/.test(id)) return json({ error: 'Bad session' }, 400);
        const s = await stripe(env, 'checkout/sessions/' + id);
        return json({ paid: s.payment_status === 'paid', orderId: s.client_reference_id || '' });
      }
      if (req.method !== 'POST') return json({ error: 'POST only' }, 405);
      const b = await req.json();
      const items = Array.isArray(b.items) ? b.items.slice(0, 40) : [];
      if (!items.length || !/^[A-Za-z0-9]{10,40}$/.test(b.orderId || '')) return json({ error: 'Bad order' }, 400);
      /* Is this person a member? Ask the database with THEIR login token: it only answers for the owner of that email. */
      let planIdx = -1;
      if (b.idToken && typeof b.email === 'string' && items.some(i => TIERS[i.id])) {
        try {
          const mr = await fetch('https://firestore.googleapis.com/v1/projects/masterchefhub/databases/(default)/documents/members/' + encodeURIComponent(b.email.toLowerCase()), { headers: { Authorization: 'Bearer ' + b.idToken } });
          if (mr.ok) { const f = (await mr.json()).fields || {}, pl = f.plan && f.plan.stringValue, until = Number((f.until && (f.until.integerValue || f.until.doubleValue)) || 0); if (PLAN_IDS.includes(pl) && (!until || Date.now() < until)) planIdx = PLAN_IDS.indexOf(pl); }
        } catch (e) {}
      }
      const p = {};
      let n = 0, food = 0;
      for (const it of items) {
        const qty = Math.max(1, Math.min(20, Number(it.qty) | 0)), unit = Number(it.unit) | 0, base = (TIERS[it.id] && planIdx >= 0) ? TIERS[it.id][planIdx] : PRICES[it.id];
        /* the price can not be lower than the menu price, and extras (fresh, toppings) are capped */
        if (!base || unit < base || unit > base + 4000) return json({ error: 'Price check failed for ' + String(it.id).slice(0, 40) }, 400);
        p['line_items[' + n + '][quantity]'] = String(qty);
        p['line_items[' + n + '][price_data][currency]'] = 'usd';
        p['line_items[' + n + '][price_data][unit_amount]'] = String(unit);
        p['line_items[' + n + '][price_data][product_data][name]'] = String(it.name || it.id).slice(0, 120);
        p['line_items[' + n + '][price_data][product_data][metadata][dish]'] = String(it.id);
        food += unit * qty; n++;
      }
      const code = String(b.coupon || '').toUpperCase();
      let off = 0, shipFree = false;
      let dyn = null;
      if (!COUPONS[code] && /^[A-Z0-9]{3,24}$/.test(code)) {
        /* owner-made coupons live in Firestore (anyone may read one code) */
        try {
          const fr = await fetch('https://firestore.googleapis.com/v1/projects/masterchefhub/databases/(default)/documents/coupons/' + code);
          if (fr.ok) { const f = (await fr.json()).fields || {}, g = k => f[k] && (f[k].stringValue ?? f[k].integerValue ?? f[k].doubleValue ?? f[k].booleanValue);
            dyn = { type: g('type'), value: Number(g('value')) || 0, itemId: g('itemId') || '', email: String(g('email') || '').toLowerCase(), maxUses: Number(g('maxUses')) || 0, uses: Number(g('uses')) || 0, expires: Number(g('expires')) || 0, active: g('active') !== false };
            if (!dyn.active || (dyn.expires && Date.now() > dyn.expires) || (dyn.maxUses && dyn.uses > dyn.maxUses) || (dyn.email && dyn.email !== String(b.email || '').toLowerCase())) dyn = null; }
        } catch (e) {}
        if (dyn) {
          if (dyn.type === 'percent') off = Math.round(food * Math.min(100, dyn.value) / 100);
          else if (dyn.type === 'amount') off = Math.min(food, Math.round(dyn.value * 100));
          else if (dyn.type === 'ship') shipFree = true;
          else if (dyn.type === 'combo') { const pool = items.map(i => Number(i.unit) | 0); if (pool.length) { const best = Math.min(food, Math.max(...pool)); off = best + Math.round((food - best) * Math.min(100, dyn.value) / 100); } }
          else if (dyn.type === 'dish') { const pool = items.filter(i => !dyn.itemId || i.id === dyn.itemId).map(i => Number(i.unit) | 0); if (pool.length) { let best = Math.max(...pool); if (!dyn.itemId && dyn.value) best = Math.min(best, Math.round(dyn.value * 100)); off = Math.min(food, best); } }
          if (off) { const c = await stripe(env, 'coupons', { amount_off: String(off), currency: 'usd', duration: 'once', name: 'Coupon ' + code, max_redemptions: '1' }); p['discounts[0][coupon]'] = c.id; }
        }
      }
      if (COUPONS[code]) {
        off = Math.round(food * COUPONS[code] / 100);
        const c = await stripe(env, 'coupons', { amount_off: String(off), currency: 'usd', duration: 'once', name: 'Coupon ' + code, max_redemptions: '1' });
        p['discounts[0][coupon]'] = c.id;
      }
      const tax = Math.round((food - off) * TAX_RATE);
      for (const [name, amt] of [['Delivery fee', shipFree ? 0 : FEE], ['Sales tax', tax]]) {
        if (!amt) continue;
        p['line_items[' + n + '][quantity]'] = '1';
        p['line_items[' + n + '][price_data][currency]'] = 'usd';
        p['line_items[' + n + '][price_data][unit_amount]'] = String(amt);
        p['line_items[' + n + '][price_data][product_data][name]'] = name;
        n++;
      }
      p.mode = 'payment';
      p.client_reference_id = b.orderId;
      p['metadata[orderId]'] = b.orderId;
      p['payment_intent_data[metadata][orderId]'] = b.orderId;
      p['payment_intent_data[description]'] = 'MasterChefHub order ' + b.orderId.slice(-6).toUpperCase();
      if (b.email) p.customer_email = String(b.email).slice(0, 200);
      /* embedded: the card form is shown inside masterchefhub.com/secure instead of on a Stripe page */
      p.ui_mode = 'embedded';
      p.return_url = SITE + '/order-success?session_id={CHECKOUT_SESSION_ID}';
      const s = await stripe(env, 'checkout/sessions', p);
      return json({ clientSecret: s.client_secret, id: s.id });
    } catch (e) {
      return json({ error: 'Checkout failed' }, 500);
    }
  }
};
