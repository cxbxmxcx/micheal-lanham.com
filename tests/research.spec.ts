import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'

test('the guide grounds answers, learns an explicit preference and forgets it on reset', async ({ page }) => {
  const requests: string[] = []
  page.on('request', req => requests.push(req.url()))
  await page.goto('/')
  expect(requests.some(url => url.includes('potion'))).toBe(false)
  const open = page.getByRole('button', { name: 'Ask the guide' })
  await open.click()
  const dialog = page.getByRole('dialog')
  const ask = async () => {
    await dialog.getByRole('textbox').fill('I know Python. Where do I begin?')
    await dialog.getByRole('textbox').press('Enter')
  }
  await ask()
  await expect(dialog.getByRole('link').first()).toContainText('AI Agents in Action')
  await dialog.getByText('Why this answer?').click()
  await expect(dialog).toContainText('Potion')
  await dialog.getByRole('button', { name: 'Change recommendation' }).click()
  await dialog.getByRole('button', { name: 'Make a game in Python' }).click()
  await expect(dialog.getByRole('link').first()).toContainText('Python Game Development')
  await page.keyboard.press('Escape')
  await open.click()
  await ask()
  await expect(dialog).toContainText('Saved choice')
  await dialog.getByRole('button', { name: 'Forget choices' }).click()
  await ask()
  await expect(dialog.getByRole('link').first()).toContainText('AI Agents in Action')
  expect(requests.some(url => url.toLowerCase().includes('python.'))).toBe(false)
})

test('the guide checks the schedule, respects unreleased links and understands follow-ups', async ({ page }) => {
  await page.goto('/courses/learn-ai-filmmaking/')
  const links = page.locator('.lesson-list a[href*="youtube.com"]')
  const latest = await links.last().getAttribute('href')
  await page.getByRole('button', {name: 'Site guide'}).click()
  const dialog = page.getByRole('dialog')
  async function ask(query: string) {
    await dialog.getByRole('textbox').fill(query)
    await dialog.getByRole('textbox').press('Enter')
    await expect(dialog.locator('.hx-question')).toHaveText(query)
  }
  await ask('Which lessons are live?')
  await expect(dialog.locator('a').first()).toHaveAttribute('href', latest!)
  await ask('Where can I download the files?')
  await expect(dialog.locator('a').first()).toHaveAttribute('href', /learn-ai-filmmaking-course\/tree\/main\/lessons\//)
  await ask('Can I watch 0.2?')
  await expect(dialog.locator('a').first()).toHaveAttribute('href', /0J998K3Mku8/)
  await ask('and the files?')
  await expect(dialog.locator('a').first()).toHaveAttribute('href', /lessons\/m00-02-what-each-film-will-teach-you$/)
  await expect(dialog.getByRole('link', {name: 'Download lesson 0.2'})).toHaveAttribute('href', /drive\.google\.com\/drive\/folders\//)
  await ask('Show lesson 11.4')
  const released = await page.locator('a[aria-label="Watch lesson 11.4 on YouTube"]').count()
  if (!released) await expect(dialog.locator('a[href*="github.com"],a[href*="youtube.com"],a[href*="drive.google.com"]')).toHaveCount(0)
})

test('mobile visitors can change the concept before the rotation controls', async ({page}) => {
  await page.setViewportSize({width:390,height:844})
  await page.goto('/')
  await page.getByRole('link',{name:'Explore in 3D'}).click()
  await expect(page.getByRole('button',{name:'New experience'})).toBeInViewport({ratio:1})
})

test('the research page runs four experiments and exposes the evaluation', async ({page}) => {
  test.slow()
  await page.goto('/research/')
  await expect(page.locator('h1')).toBeVisible()
  const area = page.locator('#experiments')
  for (const [name,action,text] of [
    ['Instinctual learning','Teach a preference','game'],
    ['Agent harnesses','Connect the schedule','released'],
    ['Metacognition for agents','Ask for clarification','Which'],
    ['Directed Intelligent Evolution','Run selection','questions'],
  ]) {
    await area.getByRole('link',{name,exact:true}).click()
    if (name==='Instinctual learning') {
      await expect(area.locator('.trial-result')).toContainText('No clear match')
      await area.getByRole('button',{name:'With model'}).click()
      await expect(area.locator('.trial-result')).toContainText('Build a first agent')
    }
    await area.getByRole('button',{name:action,exact:true}).click()
    await expect(area.locator('.trial-result')).toContainText(text)
  }
  await expect(page.locator('#evidence')).toContainText('held out')
  expect((await new AxeBuilder({page}).include('#experiments').withTags(['wcag2a','wcag2aa','wcag21aa']).analyze()).violations).toEqual([])
})

test('first-time visitors can ask who built the site and find specific books and code', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', {name:'Ask the guide'}).click()
  const dialog = page.getByRole('dialog')
  const input = dialog.getByRole('textbox')
  for (const [query, expected] of [
    ['Who is Micheal?', '/#about'],
    ['What is this site about?', '/#about'],
    ['Who are you?', '/#about'],
    ['How does this site learn?', '/research/'],
    ['What is your latest book?', '/books/ai-agents-in-action-second-edition/'],
    ['Help me make my first agent', '/books/ai-agents-in-action-second-edition/'],
    ['Where is the GitHub code for AI Agents in Action?', 'https://github.com/cxbxmxcx/AI-Agent-Workflows'],
    ['Where can I get your books?', '/books/'],
    ['Do you have a course?', '/courses/learn-ai-filmmaking/'],
    ['Can you teach me how to make a film?', '/courses/learn-ai-filmmaking/'],
    ['What is an agent?', '/#agent-harnesses'],
  ]) {
    await input.fill(query)
    await input.press('Enter')
    await expect(dialog.locator('.hx-question')).toHaveText(query)
    expect.soft(await dialog.locator('a').first().getAttribute('href'),query).toBe(expected)
  }
})

test('a blocked model falls back to local text matching and direct lookups', async ({page}) => {
  await page.route('**/guide/*.bin',route=>route.abort())
  await page.goto('/')
  await page.getByRole('button', {name:'Ask the guide'}).click()
  const dialog=page.getByRole('dialog')
  const input=dialog.getByRole('textbox')
  await input.fill('What is an agent harness?')
  await input.press('Enter')
  await expect(dialog.getByRole('link').first()).toHaveAttribute('href','/#agent-harnesses')
  await dialog.getByText('Why this answer?').click()
  await expect(dialog).toContainText('Model unavailable')
  await input.fill('Watch lesson 0.2')
  await input.press('Enter')
  await expect(dialog.getByRole('link').first()).toHaveAttribute('href',/0J998K3Mku8/)
})

test('the architecture review lets a visitor verify both findings', async ({page}) => {
  await page.goto('/work/')
  await page.locator('.review-callout').click()
  const sample=page.locator('#sample')
  for (const [name,answer] of [['Lesson lookup','lessons released'], ['Book choice','AI Agents in Action']]) {
    await sample.getByRole('button',{name}).click()
    await sample.getByRole('button',{name:'Test the current guide'}).click()
    await expect(sample.locator('.trial-result')).toContainText('Expected topic matched')
    await expect(sample.locator('.trial-result')).toContainText(answer)
  }
})

test('the public example changes its answer and diagram after a correction and can undo it', async ({page}) => {
  await page.goto('/research/')
  const hero=page.locator('.research-hero')
  await expect(hero.locator('.research-output')).toContainText('AI Agents in Action')
  await hero.getByRole('button',{name:'I meant game development'}).click()
  await expect(hero.locator('.research-output')).toContainText('Python Game Development')
  await expect(hero.locator('.match-strip')).toContainText('Saved choice')
  await hero.getByRole('button',{name:'Latest lesson'}).click()
  await expect(hero.locator('.research-output')).toContainText('lessons released')
  await hero.getByRole('button',{name:'First book'}).click()
  await expect(hero.locator('.research-output')).toContainText('Python Game Development')
  await hero.getByRole('button',{name:'Forget this choice'}).click()
  await expect(hero.locator('.research-output')).toContainText('AI Agents in Action')
  await expect(hero.locator('.match-strip b')).toHaveCount(2)
  await hero.getByRole('button',{name:'Team review'}).click()
  await expect(hero.locator('.research-output a')).toHaveAttribute('href','/work/architecture-reviews/')
})

test('a reader without JavaScript can inspect all four notes and the comparison', async ({ browser, baseURL }) => {
  test.skip(!process.env.STATIC_CHECK, 'Requires the prerendered site')
  const page = await browser.newPage({ javaScriptEnabled:false,baseURL })
  try {
    await page.goto('/research/')
    await expect(page.locator('#experiments article:visible')).toHaveCount(4)
    await expect(page.locator('.research button:visible')).toHaveCount(0)
    await page.locator('.research-audit summary').click()
    await expect(page.locator('.research-audit li:visible')).toHaveCount(24)
  } finally { await page.close() }
})

test('pasting a second research link in the same tab reveals the new section', async ({page}) => {
  await page.emulateMedia({reducedMotion:'reduce'})
  await page.goto('/research/')
  await expect(page.locator('.research-output')).toContainText('AI Agents in Action')
  await page.goto('/research/#metacognition')
  const heading = page.locator('#metacognition h3')
  await expect(heading).toBeInViewport({ratio:1,timeout:2500})
  await page.goto('/research/#evidence')
  await expect(page.locator('#evidence h2')).toBeInViewport({ratio:1,timeout:2500})
  await page.goBack()
  await expect(heading).toBeInViewport({ratio:1,timeout:2500})
})
