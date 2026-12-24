const TTL_MS = 3600000

function jsonReply(v, status = 200) {
  return new Response(JSON.stringify(v), {
    status,
    headers: {
      'content-type': 'application/json;charset=utf-8',
      'cache-control': 'no-store',
    },
  })
}

const memRooms = globalThis.__gardenRooms || (globalThis.__gardenRooms = new Map())

const memKV = {
  async get(k) {
    return memRooms.get(k) ?? null
  },
  async put(k, v) {
    memRooms.set(k, v)
    if (memRooms.size > 500) {
      const oldest = memRooms.keys().next().value
      if (oldest) memRooms.delete(oldest)
    }
  },
}

function getKV(context) {
  const env = context?.env || {}
  const bound =
    env.GARDEN_KV ||
    globalThis.GARDEN_KV ||
    env.KV ||
    globalThis.KV ||
    env.BUCKET ||
    globalThis.BUCKET ||
    null
  return { kv: bound || memKV, persistent: !!bound }
}

async function kvRead(kv, key) {
  const raw = await kv.get(key)
  if (!raw) return null
  let obj
  if (typeof raw === 'string') {
    obj = JSON.parse(raw)
  } else if (typeof raw.json === 'function') {
    if (raw.uploaded && Date.now() - raw.uploaded.getTime() >= TTL_MS) return null
    obj = await raw.json()
  } else {
    obj = raw
  }
  if (obj?.ts && Date.now() - obj.ts >= TTL_MS) return null
  return obj
}

async function kvPut(kv, key, val) {
  const payload = JSON.stringify({ ...val, ts: Date.now() })
  try {
    await kv.put(key, payload, { expirationTtl: 3600 })
  } catch {
    await kv.put(key, payload)
  }
}

export async function onRequest(context) {
  const { request } = context
  if (request.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: { allow: 'POST, OPTIONS' } })
  }
  if (request.method !== 'POST') {
    return jsonReply({ error: 'Method Not Allowed' }, 405)
  }
  const ct = (request.headers.get('content-type') || '').split(';')[0].trim().toLowerCase()
  const cl = Number(request.headers.get('content-length') || 0)
  if (ct !== 'application/json' || cl > 90000) return jsonReply({}, 400)

  const { kv, persistent } = getKV(context)
  const reply = (v, status = 200) =>
    new Response(JSON.stringify(v), {
      status,
      headers: {
        'content-type': 'application/json;charset=utf-8',
        'cache-control': 'no-store',
        'x-garden-store': persistent ? 'kv' : 'memory',
      },
    })

  let body
  try {
    body = await request.json()
  } catch {
    return jsonReply({}, 400)
  }

  const { id, key, act, data } = body || {}
  if (![id, key].every(x => typeof x === 'string' && /^[a-f0-9]{32}$/.test(x))) {
    return jsonReply({}, 400)
  }

  const hKey = 'room:' + id + ':h'
  const gKey = 'room:' + id + ':g'

  if (act === 'create') {
    const existing = await kvRead(kv, hKey)
    if (existing) return reply({ ok: false })
    await kvPut(kv, hKey, { key, data })
    return reply({ ok: true })
  }

  if (act === 'host') {
    const [owner, g] = await Promise.all([kvRead(kv, hKey), kvRead(kv, gKey)])
    if (owner?.key !== key) return reply({ error: '房间已过期' })
    await kvPut(kv, hKey, { key, data })
    return reply({ data: g?.data })
  }

  if (act === 'guest') {
    const [h, g] = await Promise.all([kvRead(kv, hKey), kvRead(kv, gKey)])
    if (!h) return reply({ error: '房间已过期或链接无效' })
    if (g && g.key !== key) return reply({ error: '这个房间已满' })
    await kvPut(kv, gKey, { key, data })
    return reply({ data: h.data })
  }

  return reply({}, 400)
}
