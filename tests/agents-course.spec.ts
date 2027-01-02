import { readFileSync } from 'node:fs'
import { expect, test } from '@playwright/test'

const path = '/courses/ai-agents-explained-for-students/'
const repo = 'https://github.com/cxbxmxcx/ai-agents-explained-course/tree/main/lessons/'
const drive = /^https:\/\/drive\.google\.com\/drive\/folders\/[\w-]{33}$/

test('the home page and the course list both lead to the agents course', async ({ page }) => {
  for (const url of ['/', '/courses/']) {
    await page.goto(url)
    const feature = page.locator('.course-feature')
    await expect(feature.getByRole('heading', { name: 'AI Agents Explained for Students' })).toBeVisible()
    await expect(feature.getByRole('link', { name: 'Get the lesson files' })).toHaveAttribute('href', 'https://github.com/cxbxmxcx/ai-agents-explained-course')
    await feature.locator('.btn-primary').click()
    await expect(page).toHaveURL(new RegExp(path + '$'))
    await expect(page.locator('h1')).toHaveText('AI Agents Explained for Students')
  }
  await page.goto('/courses/')
  const courses = page.getByRole('navigation', { name: 'Free courses' }).getByRole('link')
  await expect(courses).toHaveCount(2)
  expect(await courses.evaluateAll(links => links.map(link => link.getAttribute('href')))).toEqual(['/courses/learn-ai-filmmaking/', path])
})

test('every lesson opens its files, and only released ones open a video or its download', async ({ page }) => {
  await page.goto(path)
  await expect(page.locator('.module-plan details')).toHaveCount(6)
  const rows = page.locator('.lesson-list li')
  await expect(rows).toHaveCount(35)
  const list = await rows.evaluateAll(items => items.map(item => ({
    code: item.querySelector('.lesson-code')!.textContent!,
    links: [...item.querySelectorAll('.lesson-link')].map(link => ({ text: link.textContent!, href: link.getAttribute('href')! })),
    released: !!item.querySelector('a.lesson-name'),
  })))
  expect(list.filter(item => item.code === 'Quiz')).toHaveLength(5)
  const folders = list.map(item => item.links.find(link => link.text.startsWith('Files'))!.href)
  for (const folder of folders) expect(folder.startsWith(repo), folder).toBe(true)
  expect(new Set(folders).size).toBe(35)
  for (const item of list) {
    expect(item.links.some(link => link.text.startsWith('Download') && drive.test(link.href)), item.code).toBe(item.released)
    expect(item.links.some(link => /youtu/.test(link.href)), item.code).toBe(item.released)
  }
  // Released lessons come first: nothing is out ahead of the one before it.
  const states = list.map(item => item.released)
  expect(states.lastIndexOf(true)).toBeLessThan(states.includes(false) ? states.indexOf(false) : 35)
})

// The daily build shows each video from its release day, so a gap in the links
// would only appear that day. Catch it when the links are added.
test('video links are added in course order, without a gap', () => {
  const links = JSON.parse(readFileSync('src/data/agents-course-links.json', 'utf8')) as Record<string, { youtube?: string }>
  const added = Object.values(links).map(link => !!link.youtube)
  expect(added).toHaveLength(35)
  expect(added.lastIndexOf(true)).toBeLessThan(added.includes(false) ? added.indexOf(false) : 35)
})

test('every video has a folder of its own to download it from, and the player links to it', async ({ page }) => {
  // Checked in the data too: a link that waits for its release day isn’t on the page yet.
  const links = JSON.parse(readFileSync('src/data/agents-course-links.json', 'utf8')) as Record<string, Record<string, string>>
  for (const [code, link] of Object.entries(links)) {
    expect(Object.keys(link).filter(key => key !== 'youtube'), code).toEqual(['files', 'drive'])
    expect(link.files.startsWith(repo), code).toBe(true)
    expect(link.drive, code).toMatch(drive)
  }
  expect(new Set(Object.values(links).map(link => link.drive)).size).toBe(35)
  await page.goto(path + '#lesson-0.2')
  const download = page.locator('.course-player').getByRole('link', { name: 'Download the video' })
  if (await page.locator('.lesson-list a.lesson-name').count()) await expect(download).toHaveAttribute('href', links['0.2'].drive)
  else await expect(download).toHaveCount(0)
})

test('the page opens on the start date, then on the player once a lesson is out', async ({ page }) => {
  await page.goto(path)
  const opening = page.locator('.course-player')
  await expect(opening).toHaveCount(1)
  if (await page.locator('.lesson-list a.lesson-name').count()) {
    await expect(opening.getByRole('link', { name: 'Lesson files' })).toHaveAttribute('href', new RegExp('^' + repo))
    await expect(page.locator('.course-progress')).toContainText('0 of 35')
  } else {
    await expect(opening).toContainText('Starts Friday 1 January 2027')
    await expect(page.locator('.course-progress')).toHaveCount(0)
    await expect(page.getByRole('button', { name: 'Available now' })).toHaveCount(0)
    await opening.getByRole('link', { name: 'See the lessons' }).click()
    await expect(page.locator('#modules')).toBeInViewport()
  }
})

test('the picture comes apart into model, harness and agent', async ({ page }) => {
  await page.goto(path)
  const parts = page.getByRole('complementary', { name: 'What’s inside an agent' })
  await expect(parts.getByRole('img')).toHaveAttribute('alt', /pink brain on a stand/)
  await expect(parts).toContainText('It can only ask')
  await parts.getByRole('button', { name: 'Harness' }).click()
  await expect(parts.getByRole('img')).toHaveAttribute('alt', /empty glass dome/)
  await expect(parts).toContainText('instructions, tools, memory and limits')
  await parts.getByRole('button', { name: 'Agent' }).click()
  await expect(parts.getByRole('img')).toHaveAttribute('alt', /lights up in a smile/)
  await expect(parts.getByRole('button', { name: 'Agent' })).toHaveAttribute('aria-pressed', 'true')
})

test('search finds lessons and quizzes, and a module card opens its lessons', async ({ page }) => {
  await page.goto(path)
  const search = page.getByRole('searchbox', { name: 'Find a lesson' })
  const rows = page.locator('.lesson-list li:visible')
  await search.fill('quiz')
  await expect(rows).toHaveCount(5)
  await search.fill('1.q')
  await expect(rows).toHaveCount(1)
  await expect(rows).toContainText('Module 1 quiz')
  await search.fill('lesson 1.3')
  await expect(rows).toHaveCount(1)
  await expect(rows).toContainText('The harness: everything around the model')
  await page.getByRole('button', { name: 'Clear search' }).click()
  await page.locator('.module-cards li').nth(3).getByRole('link').click()
  await expect(page.locator('#module-3')).toHaveAttribute('open', '')
  await expect(page.locator('#module-3')).toBeInViewport()
  await expect(page.locator('#module-3')).toContainText('Context: what your agent can see right now')
})

test('a shared link to a scheduled lesson gives its date, without the video', async ({ page }) => {
  await page.goto(path + '#lesson-5.4')
  if (await page.getByRole('link', { name: 'Watch lesson 5.4 on YouTube' }).count()) {
    await expect(page.locator('.course-player')).toContainText('Finish your agent')
  } else {
    await expect(page.locator('.lesson-pending')).toContainText('Lesson 5.4 · Finish your agent is scheduled for 2 Feb')
    await expect(page.getByRole('button', { name: /Play lesson 5\.4/ })).toHaveCount(0)
    await expect(page.locator('.lesson-pending a[href^="https"]')).toHaveCount(0)
  }
})

test('the two courses keep separate progress', async ({ page }) => {
  await page.goto('/courses/learn-ai-filmmaking/')
  await page.locator('.course-player').getByRole('button', { name: 'Mark complete' }).click()
  await expect(page.locator('.course-progress')).toContainText('1 of 83')
  await page.goto(path)
  await expect(page.locator('.course-player')).toBeVisible()
  if (await page.locator('.course-progress').count()) await expect(page.locator('.course-progress')).toContainText('0 of 35')
  expect(await page.evaluate(() => Object.keys(localStorage).filter(key => key.endsWith(':completed:v1')))).toEqual(['learn-ai-filmmaking:completed:v1'])
})

test('on this page the guide answers about this course', async ({ page }) => {
  await page.goto(path)
  await page.getByRole('button', { name: 'Site guide' }).click()
  const guide = page.getByRole('dialog')
  await expect(guide.getByRole('button', { name: 'Which film teaches sound?' })).toHaveCount(0)
  await guide.getByRole('textbox').fill('Where can I download the files for lesson 1.3?')
  await guide.getByRole('textbox').press('Enter')
  await expect(guide).toContainText('1.3 · The harness: everything around the model')
  await expect(guide.getByRole('link', { name: 'Files for 1.3' })).toHaveAttribute('href', repo + 'm01-03-the-harness')
  await guide.getByRole('textbox').fill('Which book goes with the course?')
  await guide.getByRole('textbox').press('Enter')
  await expect(guide.getByRole('link', { name: /AI Agents in Action, Second Edition/i })).toHaveAttribute('href', '/books/ai-agents-in-action-second-edition/')
})

test('the book page introduces the course that goes with it', async ({ page }) => {
  await page.goto('/books/ai-agents-in-action-second-edition/')
  const notice = page.locator('.notice', { hasText: 'AI Agents Explained for Students' })
  await expect(notice).toContainText('without code')
  await notice.getByRole('link', { name: 'Explore the course' }).click()
  await expect(page).toHaveURL(new RegExp(path + '$'))
})
