const { chromium } = require('playwright')
const assert = require('node:assert/strict')
;(async () => {
  const browser = await chromium.launch({ channel: 'chrome', args: ['--enable-unsafe-swiftshader'] })
  try {
    const ctx = await browser.newContext()
    const a = await ctx.newPage(),
      b = await ctx.newPage()
    const key = 'clay-cottage-v1'
    const read = (p, k) => p.evaluate((k) => localStorage.getItem(k), k)
    for (const p of [a, b]) {
      await p.goto('http://localhost:5173')
      await p.waitForSelector('#categories button', { timeout: 5000 })
    }
    await a.hover('#categories [title=Seating]')
    await a.click('#items button[data-type="chair"]')
    const saved = await read(a, key)
    await b.hover('#categories [title=Seating]')
    await b.click('#items button[data-type="sofa"]')
    console.log('First tab save preserved:', saved === (await read(b, key)))
    assert.equal(await read(b, key), saved)
    await b.waitForSelector('#saveWarning', { timeout: 2000 })
    for (const p of [a, b]) {
      await p.click('#roof')
      await p
        .locator('#ceiling input')
        .first()
        .fill(p === a ? '3.5' : '4')
    }
    assert.equal(JSON.parse(await read(a, key + '-ceiling')).height, 3.5)
    await a.evaluate((k) => {
      localStorage.setItem(k, 'broken')
      localStorage.setItem(k + '-ceiling', 'broken')
    }, key)
    await a.reload()
    await a.waitForSelector('#categories button', { timeout: 5000 })
    for (const k of [key, key + '-ceiling']) assert.equal(await read(a, k), 'broken')
    console.log('Ceiling conflict and malformed save checks passed')
  } finally {
    await browser.close()
  }
})()
