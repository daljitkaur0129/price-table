import test from 'node:test'; import assert from 'node:assert/strict'
import { total } from '../shared.js'
process.env.ADMIN_PASSWORD = 'test-only-password'
const { start } = await import('./dev.js'), s = await start({ port: 3307, dir: '', site: false }); test.after(() => { s.close(); setTimeout(() => process.exit(), 200) })
let jar = ''; const call = async (p, b, c = '') => { const r = await fetch('http://127.0.0.1:3307/api/' + p, b ? { method: 'POST', body: JSON.stringify(b), headers: { 'Content-Type': 'application/json', cookie: c } } : { headers: { cookie: c } }); if (r.headers.get('set-cookie')) jar = r.headers.get('set-cookie').split(';')[0]; return [r.status, await r.json()] }
const ok = { name: 'Asha', contact: 'asha@example.com', note: 'Hello', wants: { plan: 'site', extras: ['three', 'booking', 'nope'], pages: 2 }, total: 1 }
test('adds up a quote, and included parts are free', () => { assert.equal(total({ plan: 'site', extras: ['three', 'booking'], pages: 2 }), 45000 + 15000 + 6000); assert.equal(total({ plan: 'page', extras: [], pages: 0 }), 15000) })
test('takes an enquiry', async () => assert.equal((await call('enquiry', ok))[0], 200))
test('refuses bad input', async () => { for (const p of [{ name: '' }, { contact: 'x' }, { wants: { plan: 'free' } }]) assert.equal((await call('enquiry', { ...ok, ...p }))[0], 400) })
test('the inbox is private, and the total is worked out by the server', async () => { assert.equal((await call('inbox'))[0], 401); assert.equal((await call('inbox/login', { password: 'no' }))[0], 401); await call('inbox/login', { password: 'test-only-password' }); const [c, r] = await call('inbox', null, jar); assert.equal(c, 200); assert.equal(r.list.length, 1); assert.equal(r.list[0].total, 66000); assert.deepEqual(r.list[0].wants.extras, ['three']); assert.equal((await call('inbox/status', { id: r.list[0].id, status: 'replied' }, jar))[1].status, 'replied') })
