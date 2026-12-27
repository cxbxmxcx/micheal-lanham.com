import { readFileSync } from 'node:fs'
import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'

const course = '/courses/learn-ai-filmmaking/'
const read = (file: string) => JSON.parse(readFileSync('src/data/' + file + '.json', 'utf8'))
const pages: Record<string, { slug: string; title: string; description: string; length: string }> = read('lesson-pages')
const links = read('course-downloads')
const path = (code: string) => course + pages[code].slug + '/'
const videoId = (code: string) => new URL(links[code].youtube).searchParams.get('v')!

test.beforeEach(({ page }) => page.route('https://www.youtube-nocookie.com/**', route => route.fulfill({ contentType: 'text/html', body: 'Player test' })))

test('every lesson page carries its video, its transcript and its video data before any script runs', async ({ request }) => {
  const sitemap = await (await request.get('/sitemap.xml')).text()
  // A page waits for its lesson’s release, like the links on the course page.
  const live = Object.keys(pages).filter(code => sitemap.includes('https://micheal-lanham.com' + path(code) + '<'))
  expect(live).toContain('3.5')
  const list = await (await request.get(course)).text()
  for (const code of Object.keys(pages)) {
    expect(list.includes('Notes and transcript for lesson ' + code + '"'), code).toBe(live.includes(code))
    expect(pages[code].description.length, code).toBeLessThanOrEqual(160)
  }
  for (const code of live) {
    const html = await (await request.get(path(code))).text()
    // Google only lists a video it can load without a click.
    expect(html, code).toContain('https://www.youtube-nocookie.com/embed/' + videoId(code) + '?')
    const shown = html.replaceAll('&#x27;', "'").replaceAll('&quot;', '"').replaceAll('&amp;', '&')
    for (const chapter of read('lesson-text/' + code).chapters) for (const paragraph of chapter.text) expect(shown, code).toContain(paragraph)
    const graph = JSON.parse(html.match(/<script id="page-schema"[^>]*>(.*?)<\/script>/)![1])['@graph']
    const data = graph.find((node: { '@type': string }) => node['@type'] === 'VideoObject')
    expect(data, code).toMatchObject({ name: pages[code].title, embedUrl: 'https://www.youtube.com/embed/' + videoId(code) })
    expect(data.duration, code).toMatch(/^PT\d+M\d{2}S$/)
    expect(data.uploadDate, code).toMatch(/^20\d\d-\d\d-\d\dT16:00:00\.000Z$/)
  }
})

test('the course page leads to a lesson page, a time moves its player, and the next lesson opens', async ({ page }) => {
  await page.goto(course + '#shot-design')
  await page.getByRole('link', { name: 'Notes and transcript for lesson 3.4' }).click()
  await expect(page).toHaveURL(new RegExp(path('3.4') + '$'))
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(pages['3.4'].title)
  await expect(page.getByRole('heading', { name: 'The three rules' })).toBeVisible()
  await page.getByRole('navigation', { name: 'More lessons' }).getByRole('link', { name: /^3\.5 / }).click()
  await expect(page).toHaveURL(new RegExp(path('3.5') + '$'))
  await expect(page.getByRole('heading', { name: 'The character sheet prompt' })).toBeVisible()
  const screen = page.locator('.lesson-screen iframe')
  await expect(screen).not.toHaveAttribute('src', /autoplay/)
  await page.getByRole('link', { name: /^Play from 1:43/ }).click()
  await expect(screen).toHaveAttribute('src', new RegExp(videoId('3.5') + '\\?.*autoplay=1&start=103$'))
  await expect(page).toHaveURL(new RegExp(path('3.5') + '$'))
  await page.getByRole('link', { name: 'Learn AI Filmmaking' }).first().click()
  await expect(page).toHaveURL(new RegExp(course + '$'))
})

test('a lesson page still reads and plays when its text file can’t load', async ({ page }) => {
  await page.route('**/assets/3.5-*.js', route => route.abort())
  await page.goto(path('3.5'))
  await expect(page.locator('.lesson-screen iframe')).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Transcript' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'The character sheet prompt' })).toBeVisible()
})

test('lesson pages are accessible and fit a phone', async ({ page }) => {
  // A module’s introduction, a page of script, two prompts, and a list of keys.
  for (const code of ['1.0', '2.4', '3.2', '4.1']) for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 844 })
    await page.goto(path(code))
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(pages[code].title)
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), code).toBeLessThanOrEqual(0)
    expect((await new AxeBuilder({ page }).exclude('iframe').analyze()).violations, code).toEqual([])
  }
})
