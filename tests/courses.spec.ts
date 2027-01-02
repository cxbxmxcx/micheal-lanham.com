import { readFileSync } from 'node:fs'
import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'

const path = '/courses/learn-ai-filmmaking/'
const player = '.course-player'
const repo = 'https://github.com/cxbxmxcx/learn-ai-filmmaking-course/tree/main/lessons/'

test('every lesson has its files on GitHub, its video on YouTube and a folder to download it from', async ({page}) => {
  // Checked in the data too: a link that waits for its release day isn’t on the page yet.
  const links = Object.entries(JSON.parse(readFileSync('src/data/course-downloads.json', 'utf8')) as Record<string, Record<string, string>>)
  expect(links).toHaveLength(83)
  for (const [code, link] of links) {
    expect(Object.keys(link), code).toEqual(['files', 'drive', 'youtube'])
    expect(link.drive, code).toMatch(/^https:\/\/drive\.google\.com\/drive\/folders\/[\w-]{33}$/)
    const [module, lesson] = code.split('.').map(part => part.padStart(2, '0'))
    expect(link.files.startsWith(repo + 'm' + module + '-' + lesson + '-'), code).toBe(true)
  }
  expect(new Set(links.map(([, link]) => link.drive)).size).toBe(83)
  await page.goto(path + '#lesson-0.2')
  await expect(page.locator(player).getByRole('link', {name:'Download the video'})).toHaveAttribute('href', links[1][1].drive)
  // The files and the download open with the video, on the lesson’s release day.
  const rows = await page.locator('.lesson-list li').evaluateAll(items => items.map(item => ['youtube.com', 'github.com', 'drive.google.com'].map(site => !!item.querySelector('a[href*="' + site + '"]'))))
  expect(rows).toHaveLength(83)
  for (const [video, files, download] of rows) expect([files, download]).toEqual([video, video])
})

test('the homepage, overview and classroom all lead to a playable lesson', async ({page}) => {
  const external: string[] = []
  page.on('request', r => { if (/youtube|googlevideo|ytimg/.test(r.url())) external.push(r.url()) })
  await page.goto('/#courses')
  const home = page.locator('#courses')
  await expect(home.getByRole('link', {name:/Watch the trailer/})).toHaveAttribute('href', /6GJxndCxHZM/)
  await home.getByRole('link', {name:'Explore the course'}).click()
  await expect(page).toHaveURL(/\/courses\/$/)
  await page.getByRole('link',{name:'Start lesson 0.1'}).click()
  await expect(page).toHaveURL(/#lesson-0\.1$/)
  const screen = page.locator(player)
  await expect(screen).toContainText('Welcome to the course')
  await expect(screen.getByRole('link',{name:'Watch on YouTube'})).toHaveAttribute('href', /NZxpsC5U5y0/)
  await expect(screen.getByRole('link',{name:'Lesson files'})).toHaveAttribute('href', repo+'m00-01-welcome-to-the-course')
  expect(external).toEqual([])
  await page.route('https://www.youtube-nocookie.com/**', route=>route.fulfill({contentType:'text/html',body:'Player test'}))
  await screen.getByRole('button',{name:/Play lesson 0\.1/}).click()
  await expect(screen.locator('iframe')).toHaveAttribute('src', /^https:\/\/www.youtube-nocookie.com\/embed\/NZxpsC5U5y0\?/)
  await screen.getByRole('link',{name:'Next lesson'}).click()
  await expect(screen.locator('iframe')).toHaveCount(0)
  await expect(screen).toContainText('What each film will teach you')
  await expect(screen.getByRole('link',{name:'Lesson files'})).toHaveAttribute('href', repo+'m00-02-what-each-film-will-teach-you')
  await page.goBack()
  await expect(screen).toContainText('Welcome to the course')
})

test('the latest shortcut uses the last released video and the right folder', async ({page})=>{
  await page.goto(path)
  const last = page.locator('.lesson-list a[href*="youtube.com"]').last()
  const youtube = await last.getAttribute('href')
  const files = await last.locator('..').locator('a[href*="github.com"]').getAttribute('href')
  await page.goto('/courses/')
  await page.getByRole('link', {name:/Latest lesson/}).click()
  await expect(page.locator(player).getByRole('link',{name:'Watch on YouTube'})).toHaveAttribute('href',youtube!)
  await expect(page.locator(player).getByRole('link',{name:'Lesson files'})).toHaveAttribute('href',files!)
  await expect(page.locator(player).getByRole('link',{name:'Next lesson'})).toHaveCount(0)
})

test('marking a lesson keeps a local place, a shared link takes precedence and progress can be cleared', async ({page})=>{
  await page.goto(path)
  const screen = page.locator(player)
  await screen.getByRole('button',{name:'Mark complete'}).click()
  await expect(page.locator('.course-progress')).toContainText('1 of 83')
  await page.reload()
  await expect(screen).toContainText('What each film will teach you')
  await page.goto('/courses/')
  await expect(page.getByRole('link', {name:'Continue lesson 0.2'})).toHaveAttribute('href',path+'#lesson-0.2')
  await page.goto(path+'#lesson-1.1')
  await expect(screen).toContainText('Idea to three shots')
  await page.locator('.course-progress').getByRole('button',{name:'Clear progress'}).click()
  await page.getByRole('button',{name:'Confirm reset'}).click()
  await page.goto(path)
  await expect(screen).toContainText('Welcome to the course')
  await expect(page.locator('.course-progress')).toContainText('0 of 83')
})

test('search finds released and scheduled lessons without exposing gated destinations', async ({page})=>{
  await page.setViewportSize({ width: 360, height: 780 })
  await page.goto(path+'#modules')
  const search = page.getByRole('searchbox',{name:'Find a lesson'})
  const rows = page.locator('.lesson-list li:visible')
  await search.fill('logline')
  await expect(rows).toHaveCount(1)
  await expect(rows).toContainText('Writing a logline')
  await search.fill('7.10')
  await expect(rows).toHaveCount(1)
  await expect(rows).toContainText('Your rough cut')
  if (!await rows.locator('.lesson-link').count()) {
    await expect(rows.locator('a, button')).toHaveCount(0)
    await expect(rows).toContainText('25 Jan')
  }
  await search.fill('no matches here')
  await expect(page.locator('#modules')).toContainText('No lessons match')
  await page.getByRole('button',{name:'Clear search'}).click()
  await page.getByRole('button',{name:'Available now'}).click()
  const total = await page.locator('.lesson-list a[href*="youtube.com"]').count()
  await expect(rows).toHaveCount(total)
  await rows.first().getByRole('link',{name:'Welcome to the course'}).click()
  await expect(page.locator(player)).toBeInViewport()
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(360)
})

test('film chapters link to their own timestamp and a relevant module', async ({page})=>{
  await page.goto('/courses/')
  const films=page.locator('.film-showcase li')
  await expect(films).toHaveCount(7)
  const links=await films.locator('a[href*="0J998K3Mku8"]').evaluateAll(nodes=>nodes.map(a=>new URL(a.getAttribute('href')!).searchParams.get('t')))
  expect(links).toEqual(['46s','105s','154s','197s','244s','301s','352s'])
  const sound = films.filter({hasText:'Point Last Seen'})
  await sound.getByRole('link',{name:/Sound/}).click()
  await expect(page.locator('#module-8')).toHaveAttribute('open','')
  await expect(page.locator('#module-8')).toBeInViewport()
  await expect(page.locator('#module-8')).toContainText('Sound you can’t see')
  await page.reload()
  await expect(page.locator('#module-8')).toHaveAttribute('open','')
})

test('mobile lesson search and progress work when persistent storage is unavailable', async ({page})=>{
  await page.addInitScript(()=>{Object.defineProperty(window,'localStorage',{get(){throw new Error('disabled')}})})
  await page.setViewportSize({width:320,height:850})
  await page.goto(path+'#lesson-1.1')
  await page.locator(player).getByRole('button',{name:'Mark complete'}).click()
  await expect(page.locator('.course-progress')).toContainText('1 of 83')
  await expect(page.locator('.course-progress')).toContainText('this tab')
  await page.getByRole('searchbox',{name:'Find a lesson'}).fill('1.1')
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320)
  expect((await new AxeBuilder({page}).include('main').withTags(['wcag2a','wcag2aa','wcag21aa','wcag22aa']).analyze()).violations).toEqual([])
})

test('browsing the curriculum or film chapters leaves the chosen video in place', async ({page})=>{
  await page.route('https://www.youtube-nocookie.com/**', route=>route.fulfill({contentType:'text/html',body:'Player test'}))
  await page.goto(path+'#lesson-1.1')
  const screen = page.locator(player)
  await screen.getByRole('button',{name:/Play lesson 1.1/}).click()
  const video = screen.locator('iframe')
  await expect(video).toHaveAttribute('src', /VVnwleJYr80/)
  await screen.getByRole('link',{name:'All lessons'}).click()
  await expect(video).toHaveAttribute('src', /VVnwleJYr80/)
  await screen.getByRole('link',{name:'Film chapters'}).click()
  await expect(screen).toContainText('Idea to three shots')
  await expect(video).toHaveAttribute('src', /VVnwleJYr80/)
  await page.locator('.film-showcase li').last().getByRole('link',{name:/Final cut/}).click()
  await expect(page.locator('#module-11')).toBeInViewport()
  await expect(video).toHaveAttribute('src', /VVnwleJYr80/)
})

test('a manually entered scheduled lesson link never loads its video or files early', async ({page})=>{
  await page.goto(path+'#lesson-11.4')
  if (await page.locator('.lesson-list a[aria-label^="Watch lesson 11.4 "]').count()) {
    await expect(page.locator(player)).toContainText('First film and final film compared')
  } else {
    await expect(page.locator('.lesson-pending')).toContainText('25 Feb')
    await expect(page.getByRole('button',{name:/Play lesson 11.4/})).toHaveCount(0)
    await expect(page.locator('.lesson-pending a[href^="https"]')).toHaveCount(0)
  }
})

test('the course guide connects a technique to a film, its chapter and the relevant lessons', async ({page})=>{
  await page.goto('/courses/')
  await page.getByRole('button',{name:'Site guide'}).click()
  const guide = page.getByRole('dialog')
  await guide.getByRole('button',{name:'Which film teaches sound?'}).click({timeout:3500})
  await expect(guide).toContainText('Point Last Seen')
  await expect(guide.getByRole('link',{name:/4:04/})).toHaveAttribute('href',/0J998K3Mku8&t=244s/)
  await guide.getByRole('textbox').fill('Where can I see the storyboards?')
  await guide.getByRole('textbox').press('Enter')
  await expect(guide).toContainText('Burnout')
  await guide.getByRole('link',{name:/Module 5/}).click()
  await expect(page.locator('#module-5')).toHaveAttribute('open','')
  await expect(page.locator('#module-5')).toBeInViewport()
})
