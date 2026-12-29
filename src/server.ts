import { createServer } from 'node:http'
import { readFileSync, mkdirSync } from 'node:fs'
import { DatabaseSync } from 'node:sqlite'
import { randomUUID } from 'node:crypto'
import { checkout, product, scenarios } from './checkout.ts'

const host = process.env.HOST || '127.0.0.1'
const port = Number(process.env.PORT || 3000)
mkdirSync('data', { recursive: true })
const db = new DatabaseSync('data/store.sqlite')
db.exec('CREATE TABLE IF NOT EXISTS orders (id TEXT PRIMARY KEY, receipt TEXT NOT NULL)')
const save = db.prepare('INSERT INTO orders VALUES (?, ?)')
const find = db.prepare('SELECT receipt FROM orders WHERE id = ?')
const assets = new Map(
  [
    ['/', ['text/html', 'index.html']],
    ['/app.js', ['text/javascript', 'app.js']],
    ['/style.css', ['text/css', 'style.css']],
  ].map(([path, [type, file]]) => [path, { type, body: readFileSync('public/' + file) }] as const),
)

createServer(async (req, res) => {
  const path = (req.url ?? '').split('?')[0]
  res.setHeader('Cache-Control', 'no-store')
  function json(status: number, body: unknown) {
    res.writeHead(status, { 'Content-Type': 'application/json' })
    res.end(JSON.stringify(body))
  }
  try {
    if (req.method === 'GET') {
      const asset = assets.get(path)
      if (asset) {
        res.writeHead(200, { 'Content-Type': asset.type + '; charset=utf-8' })
        return res.end(asset.body)
      }
      if (path === '/health') return json(200, { status: 'ok' })
      if (path === '/api/catalog') return json(200, { product, scenarios })
      if (path.startsWith('/api/orders/')) {
        const row = find.get(path.slice('/api/orders/'.length))
        if (row) return json(200, JSON.parse(String(row.receipt)))
      }
    }
    if (req.method === 'POST' && path === '/api/checkout') {
      if (req.headers['content-type']?.split(';')[0] !== 'application/json')
        return json(415, { error: 'Expected JSON' })
      let body = ''
      req.setEncoding('utf8')
      for await (const chunk of req) {
        body += chunk
        if (body.length > 4096) return json(413, { error: 'Payload too large' })
      }
      const result = checkout(JSON.parse(body))
      if (!result) return json(400, { error: 'Check quantity, coupon, payment and scenario.' })
      if (!result.approved) return json(402, { ...result, orderId: null })
      const orderId = randomUUID()
      const receipt = { ...result, orderId }
      save.run(orderId, JSON.stringify(receipt))
      return json(201, receipt)
    }
    json(404, { error: 'Not found' })
  } catch (error) {
    if (error instanceof SyntaxError) return json(400, { error: 'Malformed JSON' })
    console.error(error)
    json(500, { error: 'Checkout service unavailable' })
  }
}).listen(port, host, () => console.log('Checkout lab running at http://' + host + ':' + port))
