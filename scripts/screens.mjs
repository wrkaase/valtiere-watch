// Loads the site in headless Chromium (software WebGL), fails on page errors,
// and captures screenshots at key scroll positions on desktop and mobile.
import { chromium } from 'playwright'
import { mkdirSync } from 'node:fs'

const URL = process.env.URL ?? 'http://localhost:3000/watches?gl'
mkdirSync('screens', { recursive: true })
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] })
const errors = []

for (const [name, viewport] of [
  ['desktop', { width: 1440, height: 900 }],
  ['mobile', { width: 390, height: 844 }],
]) {
  const page = await browser.newPage({ viewport })
  page.on('pageerror', (e) => errors.push(`${name}: ${e.message}`))
  page.on('console', (m) => m.type() === 'error' && errors.push(`${name} console: ${m.text()}`))
  await page.goto(URL, { waitUntil: 'networkidle' })
  await page.waitForFunction(() => !document.querySelector('[role=status][aria-label=Loading]'), null, { timeout: 90000 }).catch((e) => {
    console.error(errors.join('\n'))
    throw e
  })
  await page.waitForTimeout(1800)
  const ids = ['top', 'craft', 'movement', 'collection', 'heritage', 'specifications', 'reserve']
  for (const id of ids) {
    const fractions = id === 'movement' ? [0, 0.3, 0.55, 0.95] : id === 'craft' ? [0, 0.25, 0.5, 0.75] : [0]
    for (const f of fractions) {
      await page.evaluate(([id, f]) => {
        const el = document.getElementById(id)
        const top = el.getBoundingClientRect().top + scrollY
        scrollTo(0, top + f * Math.max(0, el.offsetHeight - innerHeight))
      }, [id, f])
      await page.waitForTimeout(2500)
      await page.screenshot({ path: `screens/${name}-${id}-${Math.round(f * 100)}.jpg`, quality: 70 })
    }
  }
  // variant switch
  await page.evaluate(() => document.getElementById('collection').scrollIntoView())
  await page.waitForTimeout(1200)
  const vis = await page.evaluate(() => [...document.querySelectorAll('[data-reveal]')].filter((e) => getComputedStyle(e).opacity === '0' && e.getBoundingClientRect().top < innerHeight && e.getBoundingClientRect().bottom > 0).length)
  console.log(name, 'hidden reveals in view at collection:', vis)
  await page.getByRole('radio', { name: 'Orbis Nuit' }).click({ timeout: 10000 })
  await page.getByRole('radio', { name: /bracelet/i }).click({ timeout: 10000 })
  await page.waitForTimeout(25000) // software WebGL runs at ~1 fps, so GSAP's lag smoothing slows the swap
  await page.screenshot({ path: `screens/${name}-collection-nuit.jpg`, quality: 70 })
  await page.close()
}
await browser.close()
const real = errors.filter((e) => !/favicon|GPU stall|WebGL/i.test(e))
if (real.length) {
  console.error(real.join('\n'))
  process.exit(1)
}
console.log('OK — no page errors')
