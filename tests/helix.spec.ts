import { expect, test } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'

const topics = [
  ['Instinctual learning', 'instinctual-learning', 'New experience', 'earlier training'],
  ['Agent harnesses', 'agent-harnesses', 'Open the harness', 'software'],
  ['Metacognition for agents', 'metacognition', 'Reason it through', 'reasoning'],
  ['Directed Intelligent Evolution', 'directed-intelligent-evolution', 'Select a design', 'variations'],
] as const

test('the opening introduces Micheal and leads to his four ideas without book scenarios', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('h1')).toHaveAccessibleName('I build AI agents. I teach you how.')
  await expect(page.locator('#top')).toContainText('Micheal Lanham')
  await expect(page.getByRole('link', { name: 'Explore in 3D' })).toBeVisible({ timeout: 1500 })
  await expect(page.locator('main')).not.toContainText(/Revenue agent|Returns agent|Calendar agent|Replay a run/)
  await page.getByRole('link', { name: 'Explore in 3D' }).click()
  await expect(page.locator('#ideas')).toBeInViewport()
  const nav = page.getByRole('navigation', { name: 'Four ideas' })
  for (const [name, id, action, phrase] of topics) {
    const link = nav.getByRole('link', { name, exact: true })
    await link.click()
    await expect(link).toHaveAttribute('aria-current', 'location')
    await expect(page).toHaveURL(new RegExp('#' + id + '$'))
    const article = page.locator('#ideas article:visible')
    await expect(article).toHaveCount(1)
    await expect(article).toContainText(phrase)
    const change = article.getByRole('button', { name: action })
    const initial = await article.locator('.hx-explanation').textContent()
    await change.click()
    await expect(change).toHaveAttribute('aria-pressed', 'true')
    await expect(article.locator('.hx-explanation')).not.toHaveText(initial!)
    await expect(article.locator('a.hx-resource')).toHaveAttribute('href', /^\/(books|demos|work)\//)
  }
  await page.goBack()
  await expect(nav.getByRole('link', { name: 'Metacognition for agents' })).toHaveAttribute('aria-current', 'location')
})

if (process.env.STATIC_CHECK) {
  test('all four explanations, stills and resources remain readable without JavaScript', async ({ browser }) => {
    const page = await browser.newPage({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } })
    try {
      await page.goto('/#agent-harnesses')
      await expect(page.locator('#ideas article:visible')).toHaveCount(4)
      await expect(page.locator('#ideas article img:visible')).toHaveCount(4)
      await expect(page.locator('#ideas a.hx-resource:visible')).toHaveCount(4)
      await expect(page.locator('#ideas button:visible')).toHaveCount(0)
      await expect(page.locator('#agent-harnesses h3')).toBeInViewport()
      for (const [, , , text] of topics) await expect(page.locator('#ideas')).toContainText(text)
    } finally { await page.close() }
  })
}

test('a direct idea link and the site guide agree about the selected concept', async ({ page, baseURL }) => {
  const external: string[] = []
  page.on('request', req => { if (/^https?:/.test(req.url()) && !req.url().startsWith(baseURL!)) external.push(req.url()) })
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/#metacognition')
  const active = page.locator('#ideas article:visible')
  await expect(active).toContainText('reasoning')
  await expect(active.locator('h3')).toBeInViewport()
  await active.getByRole('button', { name: 'Reason it through' }).click()
  const guide = active.getByRole('button', { name: 'Site guide' })
  await guide.click()
  const dialog = page.getByRole('dialog', { name: 'Site guide' })
  await expect(dialog).toContainText('Reason it through')
  await dialog.getByRole('button', { name: 'Explain this view' }).click()
  await expect(dialog).toContainText((await active.locator('.hx-explanation').textContent())!)
  await expect(dialog).toContainText('Compare both routes')
  await dialog.getByRole('button', { name: 'More questions' }).click()
  await dialog.getByRole('button', { name: 'How do these ideas fit together?' }).click()
  for (const [name, id] of topics) {
    await expect(dialog.getByRole('link', { name: new RegExp(name) })).toHaveAttribute('href', '/#' + id)
  }
  const input = dialog.getByRole('textbox')
  await input.fill('How do harnesses work?')
  await input.press('Enter')
  await expect(dialog.getByRole('link', { name: /Agent harnesses/ })).toHaveAttribute('href', '/#agent-harnesses')
  await input.fill('What is the weather in Toronto?')
  await input.press('Enter')
  await expect(dialog).toContainText(/couldn’t match/)
  expect((await new AxeBuilder({ page }).include('dialog').withTags(['wcag2a','wcag2aa','wcag21aa']).analyze()).violations).toEqual([])
  await page.keyboard.press('Escape')
  await expect(guide).toBeFocused()
  expect(external).toEqual([])
})

test('missing WebGL leaves illustrated explanations usable', async ({ page }) => {
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext
    Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', {
      value(this: HTMLCanvasElement, type: string, ...args: unknown[]) {
        return type.startsWith('webgl') ? null : Reflect.apply(original, this, [type, ...args])
      },
    })
  })
  await page.goto('/#agent-harnesses')
  const active = page.locator('#ideas article:visible')
  await expect(active).toContainText('3D unavailable')
  const image = active.locator('figure img')
  await expect(image).toBeVisible()
  const original = await image.getAttribute('src')
  await active.getByRole('button', { name: 'Open the harness' }).click()
  await expect(image).not.toHaveAttribute('src', original!)
  await expect.poll(() => image.evaluate(el => (el as HTMLImageElement).naturalWidth)).toBeGreaterThan(100)
})

test('each 3D explanation changes the actual model and supports keyboard rotation and reset', async ({ page }) => {
  await page.goto('/')
  test.skip(!await page.evaluate(() => !!document.createElement('canvas').getContext('webgl2')), 'WebGL 2 unavailable')
  const article = page.locator('#ideas article:visible')
  for (const [name,,action] of topics) {
    const link = page.getByRole('navigation', { name: 'Four ideas' }).getByRole('link', { name, exact: true })
    await link.click()
    await expect(link).toHaveAttribute('aria-current', 'location')
    const rotate = article.getByRole('button', { name: 'Rotate left' })
    await expect(rotate).toBeVisible({ timeout: 10000 })
    const scene = article.locator('canvas')
    const sample = async () => {
      const {x,y,width,height} = (await scene.boundingBox())!
      return page.screenshot({ clip: { x:x+width*.14, y:y+height*.22, width:width*.72, height:height*.54 } })
    }
    const first = await sample()
    await rotate.focus()
    await page.keyboard.press('Enter')
    await expect.poll(async () => first.equals(await sample())).toBe(false)
    await article.getByRole('button', { name: 'Reset view' }).click()
    await expect.poll(async () => first.equals(await sample())).toBe(true)
    await article.getByRole('button', { name: action }).click()
    await expect.poll(async () => first.equals(await sample())).toBe(false)
  }
})

test('labels track a dragged model and stills preserve the chosen view when WebGL stops', async ({ page }) => {
  await page.goto('/#agent-harnesses')
  test.skip(!await page.evaluate(() => !!document.createElement('canvas').getContext('webgl2')), 'WebGL 2 unavailable')
  const panel = page.locator('#agent-harnesses')
  const scene = panel.locator('canvas.ready')
  await scene.waitFor()
  const pin = panel.locator('svg path').first()
  const first = await pin.getAttribute('d')
  const box = (await scene.boundingBox())!
  await page.mouse.move(box.x + box.width * .5, box.y + box.height * .5)
  await page.mouse.down()
  await page.mouse.move(box.x + box.width * .3, box.y + box.height * .4, { steps: 4 })
  await page.mouse.up()
  await expect(pin).not.toHaveAttribute('d', first!)
  await panel.getByRole('button', { name: 'Open the harness' }).click()
  await panel.getByRole('button', { name: 'Still image' }).click()
  const image = panel.locator('figure img')
  await expect(image).toHaveAttribute('src', '/helix/agent-harnesses-1.webp')
  await panel.getByRole('button', { name: 'View in 3D' }).click()
  await scene.waitFor()
  const lost = await scene.evaluate(canvas => {
    const extension = (canvas as HTMLCanvasElement).getContext('webgl2')?.getExtension('WEBGL_lose_context')
    extension?.loseContext()
    return !!extension
  })
  if (lost) {
    await expect(image).toBeVisible()
    await expect(image).toHaveAttribute('src', '/helix/agent-harnesses-1.webp')
    await panel.getByRole('button', { name: 'Retry 3D' }).click()
    await expect(scene).toBeVisible()
  }
  await expect(panel.getByRole('button', { name: 'Open the harness' })).toHaveAttribute('aria-pressed', 'true')
})

// Each width loads all four scenes. Keep their time budgets independent on software WebGL.
for (const width of [320, 390, 768, 1024, 1440]) {
  test(`idea navigation and captions fit at ${width} px`, async ({ page }) => {
    await page.goto('/#ideas')
    await page.setViewportSize({ width, height: 900 })
    for (const [name] of topics) {
      const link = page.getByRole('navigation', { name: 'Four ideas' }).getByRole('link', { name, exact: true })
      await link.click()
      await expect(link).toHaveAttribute('aria-current', 'location')
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
      const marks = page.getByRole('article', { name, exact: true }).locator('.hx-pin')
      await expect(marks).toHaveCount(2)
      for (const pin of await marks.all()) {
        const box = (await pin.boundingBox())!
        expect(box.x).toBeGreaterThanOrEqual(0)
        expect(box.x + box.width).toBeLessThanOrEqual(width)
      }
    }
  })
}

test('the guide follows the current book', async ({ page }) => {
  await page.goto('/books/evolutionary-deep-learning/')
  await page.getByRole('button', { name: 'Site guide' }).click()
  const dialog = page.getByRole('dialog')
  await dialog.getByRole('button', { name: 'Who is this for?' }).click()
  await expect(dialog).toContainText('genetic algorithms')
})

test('The guide follows book and demo relationships in both directions and recognizes specific subjects', async ({ page }) => {
  const ask = page.getByRole('button', { name: 'Site guide', exact: true })
  const dialog = page.getByRole('dialog')
  await page.goto('/books/self-improving-agents/')
  await ask.click()
  await dialog.getByRole('button', { name: 'What should I try next?' }).click()
  const companion = dialog.getByRole('link', { name: /The Selection Engine/ })
  await expect(companion).toHaveAttribute('href', '/demos/selection-engine/', { timeout: 1500 })
  await companion.click()
  await ask.click()
  await dialog.getByRole('button', { name: 'What should I try next?' }).click()
  await expect(dialog.getByRole('link', { name: /Self-Improving Agents/ })).toHaveAttribute('href', '/books/self-improving-agents/')
  await dialog.getByRole('textbox').fill('Can you recommend a book on reinforcement learning for games?')
  await dialog.getByRole('textbox').press('Enter')
  await expect(dialog.getByRole('link').first()).toHaveAttribute('href', '/books/reinforcement-learning-for-games/')
})

test('the guide on the demos page points phone visitors to playable games', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/demos/')
  await page.getByRole('button', { name: 'Site guide' }).click()
  const dialog = page.getByRole('dialog')
  const prompt = dialog.getByRole('button', { name: 'What can I play on my phone?' })
  await expect(prompt).toBeVisible({ timeout: 1500 })
  await prompt.click()
  await expect(dialog.locator('a[href^="/demos/"]')).toHaveCount(3)
  await expect(dialog.getByRole('link', { name: /The Difference Engine/ })).toBeVisible()
  await expect(dialog).not.toContainText('Perceptron')
})
