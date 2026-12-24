import http from 'node:http'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const PUBLIC_DIR = path.join(__dirname, 'public')
const PORT = Number(process.env.PORT || 3000)
const TTL_MS = 3600000

const MIME = {
  '.html': 'text/html;charset=utf-8',
  '.js': 'text/javascript;charset=utf-8',
  '.css': 'text/css;charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.wav': 'audio/wav',
  '.json': 'application/json;charset=utf-8',
}

const rooms = new Map()
function readStore(k) {
  const item = rooms.get(k)
  if (!item) return null
  if (Date.now() - item.ts >= TTL_MS) {
    rooms.delete(k)
    return null
  }
  return item
}
function putStore(k, val) {
  rooms.set(k, { ...val, ts: Date.now() })
}

// Periodic cleanup
setInterval(() => {
  const now = Date.now()
  for (const [k, v] of rooms.entries()) {
    if (now - v.ts >= TTL_MS) rooms.delete(k)
  }
}, 300000).unref()

function sendJson(res, data, status = 200) {
  const body = JSON.stringify(data)
  res.writeHead(status, {
    'content-type': 'application/json;charset=utf-8',
    'cache-control': 'no-store',
  })
  res.end(body)
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`)

  if (url.pathname === '/play') {
    if (req.method !== 'POST') return sendJson(res, {}, 405)
    const ct = (req.headers['content-type'] || '').split(';')[0].trim().toLowerCase()
    if (ct !== 'application/json') return sendJson(res, {}, 400)
    let raw = ''
    for await (const chunk of req) {
      raw += chunk
      if (raw.length > 90000) return sendJson(res, {}, 413)
    }
    let body
    try { body = JSON.parse(raw) } catch { return sendJson(res, {}, 400) }
    const { id, key, act, data } = body || {}
    if (![id, key].every(x => typeof x === 'string' && /^[a-f0-9]{32}$/.test(x))) {
      return sendJson(res, {}, 400)
    }
    const hKey = id + ':h', gKey = id + ':g'
    if (act === 'create') {
      if (readStore(hKey)) return sendJson(res, { ok: false })
      putStore(hKey, { key, data })
      return sendJson(res, { ok: true })
    }
    if (act === 'host') {
      const owner = readStore(hKey), g = readStore(gKey)
      if (owner?.key !== key) return sendJson(res, { error: '房间已过期' })
      putStore(hKey, { key, data })
      return sendJson(res, { data: g?.data })
    }
    if (act === 'guest') {
      const h = readStore(hKey), g = readStore(gKey)
      if (!h) return sendJson(res, { error: '房间已过期或链接无效' })
      if (g && g.key !== key) return sendJson(res, { error: '这个房间已满' })
      putStore(gKey, { key, data })
      return sendJson(res, { data: h.data })
    }
    return sendJson(res, {}, 400)
  }

  let filePath = path.join(PUBLIC_DIR, url.pathname === '/' ? 'index.html' : url.pathname)
  filePath = path.normalize(filePath)
  if (!filePath.startsWith(PUBLIC_DIR)) {
    res.writeHead(403)
    return res.end('Forbidden')
  }
  if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    filePath = path.join(PUBLIC_DIR, 'index.html')
  }
  const ext = path.extname(filePath).toLowerCase()
  res.writeHead(200, {
    'content-type': MIME[ext] || 'application/octet-stream',
    'cache-control': ext === '.html' ? 'no-store' : 'public, max-age=3600',
  })
  fs.createReadStream(filePath).pipe(res)
})

server.listen(PORT, '0.0.0.0', () => {
  console.log(`Garden-V8 server running at http://127.0.0.1:${PORT}`)
})
