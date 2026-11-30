// Generic QA for every demo route: page errors, console errors, one h1, alt text, and
// screenshots at several scroll depths on desktop and mobile. DEMOS env limits the set.
import { chromium } from 'playwright'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'

const BASE = process.env.BASE ?? 'http://localhost:3000'
const all = [...readFileSync('lib/demos.ts', 'utf8').matchAll(/path: '([a-z-]+)'/g)].map((m) => m[1])
import { existsSync } from 'node:fs'
const pick = process.env.DEMOS || (existsSync('qa-demos.txt') ? readFileSync('qa-demos.txt', 'utf8').trim() : '')
const demos = pick ? pick.split(/[,\s]+/).filter(Boolean) : all
const activeDemos = demos.filter((demo) => demo !== 'watches')
mkdirSync('screens', { recursive: true })
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] })
const problems = []
const measurements = []

for (const demo of activeDemos) {
  for (const [vp, size, stops] of [
    ['desktop', { width: 1440, height: 900 }, [0, 0.12, 0.25, 0.38, 0.5, 0.62, 0.75, 0.88, 1]],
    ['mobile', { width: 390, height: 844 }, [0, 0.3, 0.6, 0.9]],
  ]) {
    const page = await browser.newPage({ viewport: size })
    page.on('pageerror', (e) => problems.push(`${demo}/${vp} pageerror: ${e.message}`))
    page.on('console', (m) => m.type() === 'error' && !/favicon|GPU stall|WebGL/i.test(m.text()) && problems.push(`${demo}/${vp} console: ${m.text()}`))
    await page.addInitScript(() => {
      const shifts = []
      window.__northstarLayoutShifts = shifts
      if (!PerformanceObserver.supportedEntryTypes.includes('layout-shift')) return
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          if (!entry.hadRecentInput) shifts.push({
            time: entry.startTime,
            value: entry.value,
            elements: entry.sources.map(({ node }) => node?.nodeName ?? null),
          })
        }
      }).observe({ type: 'layout-shift', buffered: true })
    })
    const res = await page.goto(`${BASE}/${demo}?gl`, { waitUntil: 'networkidle' })
    if (res.status() !== 200) problems.push(`${demo} HTTP ${res.status()}`)
    await page.waitForTimeout(8000)
    const info = await page.evaluate(() => ({ h1: document.querySelectorAll('h1').length, noAlt: [...document.images].filter((i) => !i.hasAttribute('alt')).length, h: document.body.scrollHeight }))
    if (info.h1 !== 1) problems.push(`${demo}/${vp}: ${info.h1} h1`)
    if (info.noAlt) problems.push(`${demo}/${vp}: ${info.noAlt} images without alt`)
    for (const f of stops) {
      await page.evaluate((y) => window.scrollTo({ top: y, behavior: 'instant' }), Math.round((info.h - size.height) * f))
      await page.waitForTimeout(3500)
      await page.screenshot({ path: `screens/${demo}-${vp}-${String(Math.round(f * 100)).padStart(3, '0')}.jpg`, quality: 55, type: 'jpeg' })
    }
    const shifts = await page.evaluate(() => window.__northstarLayoutShifts)
    let cls = 0
    let sessionScore = 0
    let first = -Infinity
    let previous = -Infinity
    for (const shift of shifts) {
      if (shift.time - first >= 5000 || shift.time - previous >= 1000) {
        first = shift.time
        sessionScore = 0
      }
      sessionScore += shift.value
      cls = Math.max(cls, sessionScore)
      previous = shift.time
    }
    measurements.push({ demo, viewport: vp, renderer: 'forced software WebGL', cls, shifts })
    console.log(`CLS|${demo}|${vp}|${cls.toFixed(4)}`)
    await page.close()
  }
}
const interactionPage = await browser.newPage({ viewport: { width: 390, height: 844 } })
if (demos.includes('apex') || demos.includes('ember')) {
  interactionPage.on('request', (request) => {
    if (!['GET', 'HEAD'].includes(request.method())) problems.push(`Unexpected demo request: ${request.method()} ${request.url()}`)
  })
}
if (demos.includes('apex')) {
  await interactionPage.goto(`${BASE}/apex`)
  await interactionPage.getByRole('link', { name: 'Request paint correction' }).click()
  const service = await interactionPage.getByLabel('Service', { exact: true }).inputValue()
  if (service !== 'Paint correction') problems.push('Apex failed to select the requested service')
  await interactionPage.getByLabel('Vehicle make and model').fill('Example car')
  await interactionPage.getByLabel('Preferred date').fill('2030-06-20')
  await interactionPage.getByRole('button', { name: 'Preview booking request' }).click()
  await interactionPage.getByRole('status').filter({ hasText: 'nothing was sent or stored' }).waitFor()
}
if (demos.includes('ember')) {
  await interactionPage.goto(`${BASE}/ember`)
  await interactionPage.getByRole('button', { name: 'Bakery', exact: true }).click()
  await interactionPage.getByRole('link', { name: 'Choose orange cardamom bun' }).click()
  await interactionPage.getByLabel('Pickup café').selectOption('1')
  await interactionPage.getByRole('button', { name: 'Preview order' }).click()
  await interactionPage.getByRole('status').filter({ hasText: 'Orange cardamom bun at Garden Room' }).waitFor()
}
await interactionPage.close()
await browser.close()
writeFileSync('demo-layout-shifts.json', JSON.stringify(measurements, null, 2) + '\n')
if (problems.length) {
  console.log(problems.map((p) => 'PROBLEM| ' + p).join('\n'))
  process.exit(1)
}
console.log('DEMO QA OK')
