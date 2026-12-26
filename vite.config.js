import vue from '@vitejs/plugin-vue'
import { defineConfig, loadEnv } from 'vite'
import crypto from 'node:crypto'
import https from 'node:https'

// OSS 配置只在 Vite 的 Node 进程中读取（.env 中的 OSS_*，不加 VITE_ 前缀），
// 因此 AccessKeySecret 不会进入浏览器 bundle。前端只调用 /api/materials*。
function materialLibraryPlugin(env) {
  const cfg = {
    endpoint: (env.OSS_ENDPOINT || '').trim(),
    region: (env.OSS_REGION || '').trim(),
    bucket: (env.OSS_BUCKET || '').trim(),
    id: (env.OSS_ACCESS_KEY_ID || env.OSS_ACCESS_KEY || '').trim(),
    secret: (env.OSS_ACCESS_KEY_SECRET || env.OSS_SECRET_KEY || '').trim(),
    cdn: (env.OSS_CDN_BASE || env.OSS_CDN_BASE_URL || env.CDN_BASE_URL || env.OSS_PUBLIC_BASE_URL || '').trim().replace(/\/+$/, ''),
    prefix: ((env.OSS_PREFIX || env.OSS_UPLOAD_PREFIX || 'cus-ui/refs/').trim()).replace(/^\/+/, '').replace(/\/?$/, '/')
  }
  const missing = []
  if (!cfg.endpoint) missing.push('OSS_ENDPOINT')
  if (!cfg.bucket) missing.push('OSS_BUCKET')
  if (!cfg.id) missing.push('OSS_ACCESS_KEY_ID')
  if (!cfg.secret) missing.push('OSS_ACCESS_KEY_SECRET')
  if (!cfg.cdn) missing.push('OSS_CDN_BASE')

  function sendJson(res, code, obj) {
    res.statusCode = code
    res.setHeader('Content-Type', 'application/json; charset=utf-8')
    res.setHeader('Cache-Control', 'no-store')
    res.end(JSON.stringify(obj))
  }
  function host() {
    let h = cfg.endpoint.replace(/^https?:\/\//, '').replace(/\/.*$/, '')
    if (!h.startsWith(cfg.bucket + '.')) h = cfg.bucket + '.' + h
    return h
  }
  function publicUrl(key) {
    return cfg.cdn + '/' + key.split('/').map(encodeURIComponent).join('/')
  }
  function ossRequest(method, key, query, body, type) {
    return new Promise((resolve, reject) => {
      const date = new Date().toUTCString()
      const resource = '/' + cfg.bucket + '/' + key
      const sts = method + '\n\n' + (type || '') + '\n' + date + '\n' + resource
      const sig = crypto.createHmac('sha1', cfg.secret).update(sts).digest('base64')
      const path = '/' + key.split('/').filter(Boolean).map(encodeURIComponent).join('/') + (query ? '?' + query : '')
      const headers = { Date: date, Authorization: 'OSS ' + cfg.id + ':' + sig }
      if (type) headers['Content-Type'] = type
      if (body) headers['Content-Length'] = body.length
      const req = https.request({ hostname: host(), path: path === '' ? '/' : path, method, headers }, r => {
        const chunks = []
        r.on('data', c => chunks.push(c))
        r.on('end', () => {
          const text = Buffer.concat(chunks).toString('utf8')
          if (r.statusCode >= 200 && r.statusCode < 300) resolve(text)
          else reject(new Error('OSS HTTP ' + r.statusCode + ': ' + text.slice(0, 500)))
        })
      })
      req.on('error', reject)
      req.end(body || undefined)
    })
  }
  function xmlUnescape(s) {
    return String(s || '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, '&')
  }
  function tag(block, name) {
    const m = block.match(new RegExp('<' + name + '>([\\s\\S]*?)</' + name + '>'))
    return m ? xmlUnescape(m[1]) : ''
  }
  function typeOf(key) {
    const ext = key.split('.').pop().toLowerCase()
    return { png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', webp: 'image/webp', gif: 'image/gif', mp4: 'video/mp4', mov: 'video/quicktime', webm: 'video/webm', mp3: 'audio/mpeg', wav: 'audio/wav', m4a: 'audio/mp4' }[ext] || 'application/octet-stream'
  }
  async function listMaterials() {
    const items = []
    let marker = ''
    for (let page = 0; page < 20; page++) {
      const q = new URLSearchParams({ prefix: cfg.prefix, 'max-keys': '1000' })
      if (marker) q.set('marker', marker)
      const xml = await ossRequest('GET', '', q.toString(), null, '')
      const blocks = xml.match(/<Contents>[\s\S]*?<\/Contents>/g) || []
      for (const b of blocks) {
        const key = tag(b, 'Key')
        if (!key || key.endsWith('/')) continue
        items.push({
          id: key,
          key,
          name: key.split('/').pop(),
          type: typeOf(key),
          size: Number(tag(b, 'Size') || 0),
          lastModified: tag(b, 'LastModified'),
          etag: tag(b, 'ETag').replace(/"/g, ''),
          url: publicUrl(key)
        })
      }
      const truncated = tag(xml, 'IsTruncated') === 'true'
      marker = tag(xml, 'NextMarker') || (items.length ? items[items.length - 1].key : '')
      if (!truncated || !marker) break
    }
    items.sort((a, b) => String(b.lastModified).localeCompare(String(a.lastModified)))
    return items
  }
  function readBody(req) {
    return new Promise((resolve, reject) => {
      const chunks = []
      let size = 0
      req.on('data', c => {
        size += c.length
        if (size > 500 * 1024 * 1024) { req.destroy(new Error('file too large (>500MB)')); return }
        chunks.push(c)
      })
      req.on('error', reject)
      req.on('end', () => resolve(Buffer.concat(chunks)))
    })
  }
  async function handle(req, res, next) {
    const u = new URL(req.url, 'http://127.0.0.1')
    if (!u.pathname.startsWith('/api/materials')) return next()
    try {
      if (req.method === 'GET' && u.pathname === '/api/materials/config') {
        return sendJson(res, 200, { configured: missing.length === 0, missing, bucket: cfg.bucket, prefix: cfg.prefix, cdn: cfg.cdn, region: cfg.region })
      }
      if (missing.length) return sendJson(res, 400, { error: { message: 'OSS 未配置，缺少 ' + missing.join(', ') + '；请填写 cus-ui/.env 后重启 Vite' } })
      if (req.method === 'GET' && u.pathname === '/api/materials') {
        const data = await listMaterials()
        return sendJson(res, 200, { data, configured: true, missing: [], bucket: cfg.bucket, prefix: cfg.prefix, cdn: cfg.cdn })
      }
      if (req.method === 'POST' && u.pathname === '/api/materials/upload') {
        const name = (u.searchParams.get('name') || 'file').replace(/[^\w.\-\u4e00-\u9fff]+/g, '_')
        const type = u.searchParams.get('type') || typeOf(name)
        const body = await readBody(req)
        if (!body.length) return sendJson(res, 400, { error: { message: 'empty file' } })
        const hash = crypto.createHash('sha256').update(body).digest('hex')
        const key = cfg.prefix + new Date().toISOString().slice(0, 10) + '/' + hash.slice(0, 16) + '-' + name
        await ossRequest('PUT', key, '', body, type)
        const rec = { id: key, key, name, type, size: body.length, hash, url: publicUrl(key), lastModified: new Date().toISOString() }
        return sendJson(res, 200, { data: rec })
      }
      if (req.method === 'DELETE' && u.pathname === '/api/materials') {
        const key = u.searchParams.get('key') || ''
        if (!key || !key.startsWith(cfg.prefix)) return sendJson(res, 400, { error: { message: '只能删除素材库前缀下的对象：' + cfg.prefix } })
        await ossRequest('DELETE', key, '', null, '')
        return sendJson(res, 200, { ok: true, key })
      }
      return sendJson(res, 404, { error: { message: 'no materials route' } })
    } catch (e) {
      return sendJson(res, 502, { error: { message: String((e && e.message) || e) } })
    }
  }
  return {
    name: 'material-library',
    configureServer(server) { server.middlewares.use(handle) },
    configurePreviewServer(server) { server.middlewares.use(handle) }
  }
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const proxy = {
    '/health': 'http://127.0.0.1:8765',
    '/free': 'http://127.0.0.1:8765',
    '/v1': 'http://127.0.0.1:8765'
  }
  return {
    plugins: [vue(), materialLibraryPlugin(env)],
    server: { host: '127.0.0.1', port: 5173, proxy, watch: { usePolling: true, interval: 200 } },
    preview: { host: '127.0.0.1', port: 4173, proxy }
  }
})
