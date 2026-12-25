// Prices and parts. The page and the server both use this file, so the total is always worked out the same way
export const PLANS = [
  { id: 'page', name: 'One page', price: 15000, line: 'A designed page that explains one thing well.', gets: ['Designed for you, not a template', 'Works on phone, tablet and computer', 'Put online for you'], like: 'Morning Ember', has: [] },
  { id: 'site', name: 'Website with a back end', price: 45000, line: 'A full site that saves what people send you.', gets: ['Everything in One page', 'Up to 6 pages', 'A database behind it'], like: 'Sushiman', has: ['booking', 'admin'] },
  { id: 'app', name: 'Full web app', price: 90000, line: 'People sign in, order and come back.', gets: ['Everything in Website', 'As many screens as it needs', 'Safe sign-in and saved orders'], like: 'Menu Rest', has: ['login', 'shop', 'admin'] },
]
export const EXTRAS = [
  { id: 'three', name: '3D scene', price: 15000, line: 'Models people can turn and touch.' },
  { id: 'motion', name: 'Scroll animation', price: 8000, line: 'The page moves as you scroll.' },
  { id: 'booking', name: 'Bookings', price: 10000, line: 'No slot is ever sold twice.' },
  { id: 'shop', name: 'Shop and cart', price: 12000, line: 'Products, basket and coupons.' },
  { id: 'login', name: 'Accounts', price: 8000, line: 'Sign up, sign in, saved details.' },
  { id: 'admin', name: 'Admin panel', price: 10000, line: 'Run it all without a developer.' },
  { id: 'game', name: 'Small game', price: 12000, line: 'Something people send to friends.' },
  { id: 'logo', name: 'Logo and drawings', price: 6000, line: 'Made to match the design.' },
]
export const PAGE = 3000, MAX_PAGES = 10
export const total = ({ plan, extras, pages }) => { const p = PLANS.find((x) => x.id === plan); return p.price + EXTRAS.filter((e) => extras.includes(e.id) && !p.has.includes(e.id)).reduce((a, e) => a + e.price, 0) + pages * PAGE }
export const rupees = (n) => '₹' + n.toLocaleString('en-IN')
export function clean(o) { const plan = PLANS.find((p) => p.id === o?.plan); if (!plan) return null; const extras = EXTRAS.map((e) => e.id).filter((id) => Array.isArray(o.extras) && o.extras.includes(id) && !plan.has.includes(id)), pages = Number.isInteger(o.pages) ? Math.min(MAX_PAGES, Math.max(0, o.pages)) : 0; return { plan: plan.id, extras, pages } }
export const brief = (o) => { const p = PLANS.find((x) => x.id === o.plan); return [`${p.name}: ${rupees(p.price)}`, ...EXTRAS.filter((e) => o.extras.includes(e.id)).map((e) => `${e.name}: ${rupees(e.price)}`), ...(o.pages ? [`${o.pages} extra ${o.pages === 1 ? 'page' : 'pages'}: ${rupees(o.pages * PAGE)}`] : []), `From ${rupees(total(o))}`] }
