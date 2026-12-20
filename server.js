const http = require('node:http')
const fs = require('node:fs')
const handler = require('./api/memory')
const {randomUUID} = require('node:crypto')
const {createLogger, generateRequestId, redact} = require('./lib/logger')

const logger = createLogger()
const sessions = new Map()
const port = Number(process.env.PORT || 3000)
const hosts = new Set(['127.0.0.1:' + port, 'localhost:' + port])

const HTML = fs.readFileSync(__dirname + '/index.html', 'utf8')

function send(res, status, data) {
  res.writeHead(status, {'Content-Type': 'application/json'})
  res.end(JSON.stringify(data))
}

setInterval(() => {
  for (const [id, s] of sessions) if (s.until < Date.now()) sessions.delete(id)
}, 30000).unref()

http.createServer(async (req, res) => {
  const requestId = generateRequestId()
  const reqLogger = logger.withRequestId(requestId)

  res.setHeader('Cache-Control', 'no-store')
  res.setHeader('X-Frame-Options', 'DENY')
  res.setHeader('Referrer-Policy', 'no-referrer')
  res.setHeader('X-Request-Id', requestId)

  const startTime = Date.now()

  function logAndSend(status, data, logLevel = 'info') {
    const duration = Date.now() - startTime
    reqLogger[logLevel]('request completed', {method: req.method, url: req.url, status, duration})
    send(res, status, data)
  }

  try {
    if (!hosts.has(req.headers.host)) {
      reqLogger.warn('host validation failed', {host: req.headers.host})
      return logAndSend(403, {error: 'Use localhost.'}, 'warn')
    }

    const path = req.url.split('?')[0]

    if (path === '/health') {
      return logAndSend(200, {status: 'ok', service: 'recall-os', timestamp: new Date().toISOString()})
    }

    if (path === '/ready') {
      const ready = HTML.length > 0
      return logAndSend(ready ? 200 : 503, {status: ready ? 'ready' : 'not ready', service: 'recall-os'})
    }

    if (path === '/' || path === '/index.html') {
      res.setHeader('Content-Type', 'text/html; charset=utf-8')
      reqLogger.debug('serving index.html')
      return res.end(HTML)
    }

    if (path !== '/api/memory') return logAndSend(404, {})

    if (req.method !== 'POST' || req.headers.origin !== 'http://' + req.headers.host || req.headers['content-type'] !== 'application/json') {
      reqLogger.warn('invalid request', {method: req.method, origin: req.headers.origin, contentType: req.headers['content-type']})
      return logAndSend(403, {error: 'Use the local RECALL OS website.'}, 'warn')
    }

    let body = ''
    for await (const chunk of req.setEncoding('utf8')) {
      body += chunk
      if (body.length > 12000) return logAndSend(413, {error: 'Request too large.'})
    }

    let parsedBody
    try {
      parsedBody = JSON.parse(body)
    } catch {
      return logAndSend(400, {error: 'Invalid JSON.'})
    }

    req.body = parsedBody
    const {action, bank, apiKey} = req.body

    if (action === 'connect' || action === 'banks') {
      if (typeof apiKey !== 'string' || !/^[!-~]{1,1024}$/.test(apiKey)) {
        return logAndSend(400, {error: 'Enter a Hindsight Cloud API key without spaces or line breaks.'})
      }
      const url = 'https://api.hindsight.ai'
      if (action === 'banks') return logAndSend(200, await handler.listBanks(url, apiKey))
      if (!handler.validBank(bank)) return logAndSend(400, {error: 'Check the bank ID. Spaces are allowed. Avoid slashes and control characters and use up to 192 UTF-8 bytes.'})
      const check = await handler.checkBank(url, bank, apiKey)
      const id = randomUUID()
      sessions.set(id, {url, bank, key: apiKey, until: Date.now() + 3600000})
      reqLogger.info('session created', {sessionActive: !!id, bank})
      return logAndSend(200, {session: id, ...check})
    }

    const id = /^Bearer (\S+)$/.exec(req.headers.authorization || '')?.[1]
    if (action === 'disconnect') {
      sessions.delete(id)
      reqLogger.info('session disconnected', {sessionActive: !!id})
      return logAndSend(200, {closed: true})
    }

    const session = sessions.get(id)
    if (!session || session.until <= Date.now()) {
      reqLogger.warn('session expired or not found', {sessionActive: !!id})
      return logAndSend(403, {error: 'Local Hindsight session locked or expired. Connect again.'}, 'warn')
    }

    req.hindsight = session
    reqLogger.info('api request', {action, sessionActive: !!id})
    await handler(req, res)
  } catch (e) {
    const duration = Date.now() - startTime
    reqLogger.error('request error', {error: e.message, duration})
    send(res, 502, {error: handler.message(e)})
  }
}).listen(port, '127.0.0.1')

logger.info('server started', {port, host: '127.0.0.1'})