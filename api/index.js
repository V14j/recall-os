const fs = require('node:fs')
const path = require('node:path')
const {randomUUID} = require('node:crypto')

const HTML = fs.readFileSync(path.join(__dirname, '..', 'app.html'), 'utf8')

function generateNonce() {
  return randomUUID().replace(/-/g, '').slice(0, 32)
}

function injectNonce(html, nonce) {
  return html
    .replace(/<script>/g, `<script nonce="${nonce}">`)
    .replace(/<style>/g, `<style nonce="${nonce}">`)
}

module.exports = async (req, res) => {
  const nonce = generateNonce()
  const csp = `default-src 'self'; script-src 'self' 'nonce-${nonce}' 'unsafe-hashes'; style-src 'self' 'nonce-${nonce}' 'unsafe-hashes'; img-src 'self' data:; connect-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'`

  res.setHeader('Content-Type', 'text/html; charset=utf-8')
  res.setHeader('Cache-Control', 'no-store')
  res.setHeader('X-Content-Type-Options', 'nosniff')
  res.setHeader('X-Frame-Options', 'DENY')
  res.setHeader('Referrer-Policy', 'no-referrer')
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=()')
  res.setHeader('Content-Security-Policy', csp)

  res.status(200).send(injectNonce(HTML, nonce))
}