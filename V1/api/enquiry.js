'use strict'

const fs = require('node:fs/promises')
const path = require('node:path')
const { randomUUID } = require('node:crypto')
const maxBytes = 12 * 1024
const attempts = new Map()

function allow(key) {
  const now = Date.now()
  for (const [ip, entry] of attempts) if (entry.expires <= now) attempts.delete(ip)
  if (!attempts.has(key)) {
    if (attempts.size >= 4096) return false
    attempts.set(key, { count: 0, expires: now + 60000 })
  }
  return ++attempts.get(key).count <= 8
}

async function read(req) {
  if (Number(req.headers['content-length']) > maxBytes) return null
  let body = req.body
  if (body === undefined) {
    let size = 0
    const chunks = []
    for await (const chunk of req) {
      size += Buffer.byteLength(chunk)
      if (size > maxBytes) return null
      chunks.push(Buffer.from(chunk))
    }
    body = Buffer.concat(chunks)
  }
  if (Buffer.isBuffer(body)) body = body.toString('utf8')
  if (typeof body === 'string') body = JSON.parse(body)
  return body && typeof body === 'object' && Buffer.byteLength(JSON.stringify(body)) <= maxBytes ? body : null
}

function normalize(body) {
  if (!body || body.consent !== true) return null
  const data = {}
  for (const [key, limit] of Object.entries({
    student: 90, parent: 90, phone: 24, email: 254, currentClass: 10, programme: 8,
    campus: 8, visit: 3, date: 10, message: 1000
  })) {
    const value = body[key] ?? ''
    if (typeof value !== 'string' || value.length > limit || /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/u.test(value)) return null
    data[key] = value.trim()
    if (key !== 'message' && /[\r\n\t]/.test(data[key])) return null
  }
  if (![data.student, data.parent].every(name => /\p{L}/u.test(name))) return null
  if (!/^\+?[\d ()-]+$/.test(data.phone) || !/^\d{10,15}$/.test(data.phone.replace(/\D/g,''))) return null
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) return null
  if (!['9','10','11','12','other'].includes(data.currentClass) ||
      !['mpc','bipc','unsure'].includes(data.programme) ||
      !['boys','girls','unsure'].includes(data.campus) ||
      !['yes','no'].includes(data.visit)) return null
  if (data.visit === 'yes') {
    const today = new Date(Date.now() + 330 * 60000).toISOString().slice(0, 10)
    if (!/^\d{4}-\d\d-\d\d$/.test(data.date) || data.date < today ||
        !Number.isFinite(Date.parse(data.date)) || new Date(data.date).toISOString().slice(0,10) !== data.date) return null
  } else data.date = ''
  return { ...data, consent: true, receivedAt: new Date().toISOString(), id: randomUUID() }
}

module.exports = async function enquiry(req, res) {
  const reply = (code, body = { ok: false }) => {
    res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' })
    res.end(JSON.stringify(body))
  }
  const env = process.env
  if (req.method !== 'POST') { res.setHeader('Allow', 'POST'); return reply(405) }
  if (!/^application\/json(?:;|$)/i.test(req.headers['content-type'] || '')) return reply(415)
  const origin = req.headers.origin
  if (origin) {
    try {
      const parsed = new URL(origin)
      if (!['https:', 'http:'].includes(parsed.protocol) || parsed.host !== req.headers.host) return reply(403)
    } catch { return reply(403) }
  }
  const ip = (env.VERCEL && req.headers['x-vercel-forwarded-for']) || req.socket?.remoteAddress || 'local'
  if (!allow(ip)) return reply(429)
  let record
  try { record = normalize(await read(req)) } catch { return reply(400) }
  if (!record) return reply(422)

  try {
    if (env.VEDANTH_WEBHOOK && env.VEDANTH_WEBHOOK_TOKEN) {
      const url = new URL(env.VEDANTH_WEBHOOK)
      if (url.protocol !== 'https:') return reply(503)
      const response = await fetch(url, {
        method: 'POST', redirect: 'error', signal: AbortSignal.timeout(9000),
        headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + env.VEDANTH_WEBHOOK_TOKEN },
        body: JSON.stringify(record)
      })
      if (!response.ok || (await response.json()).ok !== true) return reply(502)
      return reply(201, { ok: true, local: false, id: record.id })
    }
    const dir = env.VEDANTH_ENQUIRY_DIR
    if (env.VERCEL || !dir || !path.isAbsolute(dir) || !['127.0.0.1', '::1', '::ffff:127.0.0.1'].includes(req.socket?.remoteAddress)) return reply(503)
    const relative = path.relative(path.resolve(__dirname, '..'), dir)
    if (!relative.startsWith('..' + path.sep) && !path.isAbsolute(relative)) return reply(503)
    await fs.mkdir(dir, { recursive: true, mode: 0o700 })
    await fs.writeFile(path.join(dir, record.id + '.json'), JSON.stringify(record), { flag: 'wx', mode: 0o600 })
    return reply(201, { ok: true, local: true, id: record.id })
  } catch { return reply(503) }
}
