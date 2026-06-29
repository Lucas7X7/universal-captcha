const { acquire, release } = require('../browser')

const html = (siteKey) => `<!DOCTYPE html><html><head><script src="https://www.google.com/recaptcha/api.js" async defer></script></head><body><div id="rc-container"></div></body></html>`

function makeHtml(siteKey) {
  const { writeFileSync } = require('fs')
  const { join } = require('path')
  const { tmpdir } = require('os')
  const p = join(tmpdir(), 'rc_' + Date.now().toString(36) + '.html')
  writeFileSync(p, html(siteKey))
  return p
}

async function solve(options) {
  const { sitekey, pageurl } = options || {}
  if (!sitekey) throw new Error('sitekey é obrigatório')

  const b = await acquire()
  let page = null
  let htmlPath = null

  try {
    page = await b.newPage()
    await page.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36')
    await page.setViewport({ width: 1280, height: 720 })
    page.setDefaultTimeout(60000)
    page.on('pageerror', err => console.log('[PAGE_ERR]', err.message))

    if (pageurl) {
      const origin = new URL(pageurl).origin
      try {
        await page.goto(origin, { waitUntil: 'domcontentloaded', timeout: 15000 })
        await page.setContent(html(sitekey))
      } catch { pageurl = null }
    }

    if (!pageurl) {
      htmlPath = makeHtml(sitekey)
      await page.goto('file://' + htmlPath, { waitUntil: 'networkidle0', timeout: 30000 })
    }

    const token = await page.evaluate((sk) => {
      return new Promise((resolve) => {
        let tries = 0
        const poll = () => {
          if (typeof grecaptcha !== 'undefined') {
            grecaptcha.ready(async () => {
              try {
                const c = document.getElementById('rc-container') || (() => { const d = document.createElement('div'); d.id = 'rc-container'; document.body.appendChild(d); return d })()
                const wid = grecaptcha.render(c, { sitekey: sk, size: 'invisible' })
                const tok = await grecaptcha.execute(wid)
                resolve(tok || null)
              } catch { resolve(null) }
            })
          } else if (tries++ < 60) {
            setTimeout(poll, 1000)
          } else {
            resolve(null)
          }
        }
        poll()
      })
    }, sitekey)

    if (!token) throw new Error('Falha ao obter token do reCAPTCHA')
    return token
  } finally {
    if (page) await page.close().catch(() => {})
    try { if (htmlPath) require('fs').unlinkSync(htmlPath) } catch {}
    release()
  }
}

module.exports = { solve }
