require('node:fs').mkdirSync('test-results', { recursive: true })
const { chromium } = require('playwright')
;(async () => {
  const b = await chromium.launch({ channel: 'chrome', args: ['--enable-unsafe-swiftshader'] })
  try {
    const p = await b.newPage()
    p.on('pageerror', console.error)
    await p.goto('http://localhost:5173')
    for (const i of [5, 6, 7]) {
      await p.selectOption('[title="Building style"]', String(i), { timeout: 5000 })
      await p.waitForTimeout(350)
      await p.screenshot({ path: 'test-results/style' + i + '.jpg' })
    }
  } finally {
    await b.close()
  }
})()
