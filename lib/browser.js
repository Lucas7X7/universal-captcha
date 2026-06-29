let browser = null
let refs = 0
let browserPromise = null
let queue = Promise.resolve()
let queuedCount = 0
const MAX_QUEUED = 1

function findChrome() {
  if (process.env.CHROME_PATH) return process.env.CHROME_PATH
  const { existsSync } = require('fs')
  const paths = [
    '/usr/bin/google-chrome-stable',
    '/usr/bin/google-chrome',
    '/usr/bin/chromium-browser',
    '/usr/bin/chromium',
    '/snap/bin/chromium',
    process.env.CHROME_BIN,
  ].filter(Boolean)
  for (const p of paths) if (existsSync(p)) return p
  return null
}

async function launchBrowser() {
  const puppeteer = require('puppeteer')
  const executablePath = findChrome()
  const opts = {
    headless: true,
    protocolTimeout: 30000,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage', '--disable-gpu'],
  }
  if (executablePath) opts.executablePath = executablePath
  return puppeteer.launch(opts)
}

async function acquire() {
  if (queuedCount >= MAX_QUEUED) {
    throw new Error('Muitas requisições simultâneas (limite: 2 por vez)')
  }
  const prev = queue
  let next
  queue = new Promise(resolve => { next = resolve })
  queuedCount++
  await prev
  queuedCount--
  if (browser) {
    try {
      if (browser.isConnected()) { refs++; return browser }
    } catch {}
  }
  if (browserPromise) return browserPromise
  browserPromise = (async () => {
    try {
      browser = await launchBrowser()
      browser.on('disconnected', () => { browser = null; browserPromise = null; refs = 0 })
      refs = 1
      return browser
    } catch (e) {
      browser = null
      browserPromise = null
      throw e
    }
  })()
  return browserPromise
}

function release() {
  refs--
  if (refs <= 0 && browser) {
    try { browser.close() } catch {}
    browser = null
    browserPromise = null
    refs = 0
  }
}

function releaseNext() {
  const prev = queue
  let next
  queue = new Promise(resolve => { next = resolve })
  next()
}

module.exports = { acquire, release, releaseNext }
