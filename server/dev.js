// Website and API together: npm run dev. Uses DATABASE_URL if set, otherwise a small Postgres kept in .data
import http from 'node:http'
import { randomBytes } from 'node:crypto'
import { mkdirSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { useDatabase } from './db.js'
import handler from './app.js'

export async function start({ port = 3000, dir = '.data', site = true } = {}) {
  try { process.loadEnvFile('.env') } catch {}
  if (!process.env.DATABASE_URL) {
    const { PGlite } = await import('@electric-sql/pglite')
    if (dir) mkdirSync(dir, { recursive: true })
    const lite = new PGlite(dir || undefined)
    useDatabase((q, v) => lite.query(q, v))
  }
  const vite = site && await (await import('vite')).createServer({ server: { middlewareMode: true }, appType: 'spa' })
  const server = http.createServer(async (req, res) => {
    if (!req.url.startsWith('/api/')) return vite ? vite.middlewares(req, res) : res.end()
    const parts = []; let size = 0
    for await (const c of req) { size += c.length; if (size > 20000) { res.statusCode = 413; return res.end('{"error":"Too large."}') } parts.push(c) }
    try { req.body = JSON.parse(Buffer.concat(parts).toString() || '{}') } catch { req.body = undefined }
    handler(req, res)
  })
  await new Promise((ok) => server.listen(port, '127.0.0.1', ok))
  return server
}
if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  await start()
  console.log('Website: http://localhost:3000\nInbox:   http://localhost:3000/#/inbox')
  if (!process.env.ADMIN_PASSWORD) { process.env.ADMIN_PASSWORD = randomBytes(9).toString('hex'); console.log(`Inbox password for this run: ${process.env.ADMIN_PASSWORD}\nTo choose your own, put ADMIN_PASSWORD in a file named .env`) }
}
