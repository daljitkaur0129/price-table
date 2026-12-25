import { brief, clean, total } from '../shared.js'
export const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
let gl; export const has3D = () => { if (gl === undefined) try { const c = document.createElement('canvas').getContext('webgl2'); gl = !!c; c?.getExtension('WEBGL_lose_context')?.loseContext() } catch { gl = false } return gl }
const send = async (p, b) => { const r = await fetch('api/' + p, b ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b) } : undefined), j = await r.json(); if (!r.ok) throw new Error(j.error); return j }
export const live = fetch('api/health').then(async (r) => r.ok && (await r.json()).ok === true).catch(() => false)
const KEY = 'price-table'; let own = []; try { own = JSON.parse(localStorage.getItem(KEY)) || [] } catch {} const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(own)) } catch {} }
const sample = [{ id: 's1', name: 'Sample enquiry', contact: 'sample@example.com', note: 'We run a small bakery and want people to order cakes online.', wants: { plan: 'app', extras: ['logo'], pages: 0 }, status: 'new', created: new Date(Date.now() - 36e5).toISOString() }]
// With no server or database, an enquiry can't reach anyone. It stays in this browser and the page says so
export const api = {
  async enquire(b) { if (await live) return { sent: true, ...(await send('enquiry', b)) }; if (!b.name.trim()) throw new Error('Enter your name.'); own.unshift({ ...b, id: String(Date.now()), status: 'new', created: new Date().toISOString() }); keep(); return { sent: false } },
  async inbox() { if (await live) return (await send('inbox')).list; return [...own, ...sample].map((x) => ({ ...x, wants: clean(x.wants), total: total(clean(x.wants)) })) },
  async status(id, status) { if (await live) return send('inbox/status', { id, status }); const f = [...own, ...sample].find((x) => x.id === id); f.status = status; keep() },
  login: (password) => send('inbox/login', { password }), logout: () => send('inbox/logout', {}),
}
export const letter = (o, f) => `Hello Daljit,\n\nI'm ${f.name || '...'} and I'd like this:\n${brief(o).map((l) => '- ' + l).join('\n')}\n${f.note ? '\n' + f.note + '\n' : ''}\nYou can reach me at ${f.contact || '...'}`
