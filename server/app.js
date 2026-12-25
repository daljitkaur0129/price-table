import { createHash, randomBytes, timingSafeEqual } from 'node:crypto'
import { sql } from './db.js'
import { clean, total } from '../shared.js'
const fail = (status, message) => { throw Object.assign(new Error(message), { status }) }, sha = (t) => createHash('sha256').update(t).digest('hex')
const text = (v, max) => (typeof v === 'string' ? v.trim().slice(0, max) : ''), who = (req) => req.headers['x-real-ip'] || req.socket?.remoteAddress || 'unknown'
const contact = (v) => { const t = text(v, 120); return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(t) || /^\+?\d{10,13}$/.test(t.replace(/[\s()-]/g, '')) ? t : fail(400, 'Enter an email address or a phone number with at least 10 digits.') }
async function limit(name, key, max) { const k = sha(name + ':' + key); await sql(`delete from work_attempts where at < now() - interval '15 minutes'`); await sql('insert into work_attempts (key) values ($1)', [k]); const [{ n }] = await sql('select count(*)::int as n from work_attempts where key = $1', [k]); if (n > max) fail(429, 'Too many tries. Please wait 15 minutes.') }
const secret = () => { const p = process.env.ADMIN_PASSWORD || ''; return p.length >= 12 ? p : fail(503, 'The inbox is off. Add an ADMIN_PASSWORD of at least 12 characters in the server settings.') }
const token = (req) => /(?:^|;\s*)work_admin=([a-f0-9]{64})/.exec(req.headers.cookie || '')?.[1]
async function admin(req) { const t = token(req), [a] = t ? await sql('select 1 from work_admins where token = $1 and pass = $2 and expires > now()', [sha(t), sha(secret())]) : []; if (!a) fail(401, 'Please sign in first.') }
const cookie = (res, v, age) => res.setHeader('Set-Cookie', `work_admin=${v}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${age}${process.env.VERCEL ? '; Secure' : ''}`)
const COLS = 'id, name, contact, note, wants, total, status, created'
const routes = {
  'GET health': async () => { await sql('select 1'); return { ok: true } },
  'POST enquiry': async (req, res, b) => { await limit('enquiry', who(req), 6); const wants = clean(b.wants) || fail(400, 'Choose a plan.'), name = text(b.name, 60) || fail(400, 'Enter your name.'); await sql('insert into work_enquiries (name, contact, note, wants, total) values ($1,$2,$3,$4::text::jsonb,$5)', [name, contact(b.contact), text(b.note, 1500), JSON.stringify(wants), total(wants)]); return { ok: true } },
  'POST inbox/login': async (req, res, b) => { await limit('login', who(req), 8); if (!timingSafeEqual(Buffer.from(sha(typeof b.password === 'string' ? b.password : '')), Buffer.from(sha(secret())))) fail(401, 'That password is not right.'); const t = randomBytes(32).toString('hex'); await sql('delete from work_admins where expires < now()'); await sql(`insert into work_admins values ($1, $2, now() + interval '12 hours')`, [sha(t), sha(secret())]); cookie(res, t, 43200); return { ok: true } },
  'POST inbox/logout': async (req, res) => { const t = token(req); if (t) await sql('delete from work_admins where token = $1', [sha(t)]); cookie(res, '', 0); return { ok: true } },
  'GET inbox': async (req) => { await admin(req); return { list: await sql(`select ${COLS} from work_enquiries order by created desc limit 300`) } },
  'POST inbox/status': async (req, res, b) => { await admin(req); if (!['new', 'replied', 'closed'].includes(b.status) || !/^[0-9a-f-]{36}$/.test(b.id)) fail(400, 'Not found.'); const [r] = await sql(`update work_enquiries set status = $2 where id = $1 returning ${COLS}`, [b.id, b.status]); return r || fail(404, 'Not found.') },
}
export default async function handler(req, res) {
  const send = (s, v) => { res.statusCode = s; res.setHeader('Content-Type', 'application/json'); res.setHeader('Cache-Control', 'no-store'); res.end(JSON.stringify(v)) }
  try {
    const url = new URL(req.url, 'http://x'), path = (url.searchParams.get('path') || url.pathname.replace(/^\/api\/?/, '')).replace(/\/$/, ''), run = routes[`${req.method} ${path}`]
    if (!run) return send(404, { error: 'Not found.' })
    if (req.method === 'POST') { const o = req.headers.origin; if (!/^application\/json/.test(req.headers['content-type'] || '') || (o && new URL(o).host !== (req.headers['x-forwarded-host'] || req.headers.host))) return send(403, { error: 'Not allowed.' }) }
    let b = req.body; if (typeof b === 'string') b = JSON.parse(b || '{}'); send(200, await run(req, res, b && typeof b === 'object' ? b : {}, url.searchParams))
  } catch (e) { if (!e.status) console.error(e); send(e.status || 500, { error: e.status ? e.message : 'Something went wrong. Please try again.' }) }
}
