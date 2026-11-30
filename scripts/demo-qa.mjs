// Generic QA for every demo route: page errors, console errors, one h1, alt text, and
// screenshots at several scroll depths on desktop and mobile. DEMOS env limits the set.
import { chromium } from 'playwright'
import { mkdirSync, readFileSync } from 'node:fs'

const BASE = process.env.BASE ?? 'http://localhost:3000'
const all = [...readFileSync('lib/demos.ts', 'utf8').matchAll(/path: '([a-z-]+)'/g)].map((m) => m[1])
import { existsSync } from 'node:fs'
const pick = process.env.DEMOS || (existsSync('qa-demos.txt') ? readFileSync('qa-demos.txt', 'utf8').trim() : '')
const demos = pick ? pick.split(/[,\s]+/).filter(Boolean) : all
const activeDemos = demos.filter((demo) => demo !== 'watches')
mkdirSync('screens', { recursive: true })
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] })
const problems = []

for (const demo of activeDemos) {
  for (const [vp, size, stops] of [
    ['desktop', { width: 1440, height: 900 }, [0, 0.12, 0.25, 0.38, 0.5, 0.62, 0.75, 0.88, 1]],
    ['mobile', { width: 390, height: 844 }, [0, 0.3, 0.6, 0.9]],
  ]) {
    const page = await browser.newPage({ viewport: size })
    page.on('pageerror', (e) => problems.push(`${demo}/${vp} pageerror: ${e.message}`))
    page.on('console', (m) => m.type() === 'error' && !/favicon|GPU stall|WebGL/i.test(m.text()) && problems.push(`${demo}/${vp} console: ${m.text()}`))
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
    await page.close()
  }
}
await browser.close()
if (problems.length) {
  console.log(problems.map((p) => 'PROBLEM| ' + p).join('\n'))
  process.exit(1)
}
console.log('DEMO QA OK')
