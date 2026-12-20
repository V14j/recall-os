const {createHash, randomUUID} = require('node:crypto')

const REDACT_KEYS = new Set([
  'authorization', 'cookie', 'x-api-key', 'api-key',
  'hindsight_key', 'supabase_service_key', 'groq_api_key', 'demo_token',
  'password', 'secret', 'token', 'key'
])

function redact(obj, seen = new WeakSet()) {
  if (!obj || typeof obj !== 'object') return obj
  if (seen.has(obj)) return '[Circular]'
  seen.add(obj)

  if (Array.isArray(obj)) {
    return obj.map(item => redact(item, seen))
  }

  const result = {}
  for (const [key, value] of Object.entries(obj)) {
    const lowerKey = key.toLowerCase()
    if (REDACT_KEYS.has(lowerKey) || lowerKey.includes('secret') || lowerKey.includes('password') || lowerKey.includes('token')) {
      result[key] = '[REDACTED]'
    } else if (value && typeof value === 'object') {
      result[key] = redact(value, seen)
    } else {
      result[key] = value
    }
  }
  return result
}

function generateRequestId() {
  return randomUUID().slice(0, 8)
}

function createLogger(context = {}) {
  const baseContext = {service: 'recall-os', ...context}

  function log(level, message, meta = {}) {
    const entry = {
      timestamp: new Date().toISOString(),
      level,
      message,
      requestId: meta.requestId || baseContext.requestId || 'unknown',
      ...redact(meta),
      ...baseContext
    }
    const stream = level === 'error' || level === 'warn' ? process.stderr : process.stdout
    stream.write(JSON.stringify(entry) + '\n')
  }

  return {
    info: (message, meta) => log('info', message, meta),
    warn: (message, meta) => log('warn', message, meta),
    error: (message, meta) => log('error', message, meta),
    debug: (message, meta) => {
      if (process.env.LOG_LEVEL === 'debug') log('debug', message, meta)
    },
    child: (childContext) => createLogger({...baseContext, ...childContext}),
    withRequestId: (requestId) => createLogger({...baseContext, requestId})
  }
}

module.exports = {createLogger, redact, generateRequestId, REDACT_KEYS}