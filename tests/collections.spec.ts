import { test, expect } from '@playwright/test'

const scenes = [
  ['/demos/selection-engine/', 'Select a design', 'Next generation'],
  ['/demos/instinct-engine/', 'New experience', 'New procedure'],
  ['/demos/difference-engine/', 'Extend the row', 'Next value'],
  ['/demos/perceptron/', 'Change a weight', 'New output'],
  ['/demos/multilayer-perceptron/', 'Combine signals', 'Output'],
  ['/demos/autoencoder/', 'Decode', 'Reconstruction'],
  ['/courses/', 'Close-up', 'Reaction'],
  ['/courses/learn-ai-filmmaking/', 'Close-up', 'Reaction'],
] as const

if (process.env.STATIC_CHECK) {
  test('the static collections still offer every book, demo and lesson without script controls', async ({ browser }) => {
    const page = await browser.newPage({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } })
    try {
      await page.goto('/books/')
      await expect(page.locator('.library-grid .book-preview')).toHaveCount(13)
      await expect(page.locator('.coming-next a')).toHaveCount(2)
      await expect(page.locator('main button:visible')).toHaveCount(0)
      await page.goto('/demos/')
      await expect(page.locator('main a[href^="/demos/"][href$="-engine/"]:not([aria-hidden])')).toHaveCount(3)
      await expect(page.locator('main button:visible')).toHaveCount(0)
      await page.goto('/courses/learn-ai-filmmaking/')
      await expect(page.locator('.module-plan details')).toHaveCount(12)
      await expect(page.locator('main button:visible')).toHaveCount(0)
      await expect(page.locator('.hx-frame img')).toBeVisible()
      await page.locator('#shot-design summary').click()
      await expect(page.locator('#shot-design .lesson-list')).toBeVisible()
    } finally { await page.close() }
  })
}

test('book browsing follows filters and carries the selected title to its page', async ({ page }) => {
  await page.goto('/books/')
  const shelf = page.getByRole('region', { name: 'Featured books' })
  await expect(shelf).toContainText('Self-Improving Agents')
  await shelf.getByRole('button', { name: 'Next book' }).click()
  await expect(shelf).toContainText('AI Agents in Action, Second Edition')
  await shelf.getByRole('button', { name: 'Previous book' }).click()
  await expect(shelf).toContainText('Self-Improving Agents')
  await page.getByRole('button', { name: 'Machine learning', exact: true }).click()
  await expect(shelf).toContainText('Evolutionary Deep Learning')
  await shelf.getByRole('button', { name: 'Turn book over' }).click()
  await expect(shelf).toContainText('genetic algorithms')
  await shelf.getByRole('link', { name: 'View book' }).click()
  await expect(page).toHaveURL(/books\/evolutionary-deep-learning\/$/)
  await expect(page.getByRole('button', { name: 'Turn book over' })).toBeVisible()
  await expect(page.getByRole('link', { name: 'View at Manning' })).toBeVisible()
})

test('live book geometry uses a working front, back and reset, including unpublished titles', async ({ page }) => {
  await page.goto('/books/')
  test.skip(!await page.evaluate(() => !!document.createElement('canvas').getContext('webgl2')), 'WebGL 2 unavailable')
  for (const slug of ['self-improving-agents', 'instinctual-learning-agent-harness']) {
    await page.goto('/books/' + slug + '/')
    const frame = page.locator('.hx-frame')
    await expect(frame.locator('canvas.ready')).toBeVisible()
    const front = await frame.screenshot()
    await page.getByRole('button', { name: 'Turn book over' }).click()
    await expect.poll(async () => front.equals(await frame.screenshot())).toBe(false)
    await page.getByRole('button', { name: 'Show front cover' }).click()
    await expect.poll(async () => front.equals(await frame.screenshot())).toBe(true)
    await page.getByRole('button', { name: 'Still image' }).click()
    await expect(frame.locator('canvas')).toHaveCount(0)
    await expect(frame.locator('.book-art')).toBeVisible()
  }
})

test('demo library switches the featured model and retains access to all games', async ({ page }) => {
  await page.goto('/demos/')
  const feature = page.locator('.demo-preview-featured')
  await expect(feature).toContainText('The Selection Engine')
  await feature.getByRole('button', { name: 'Next demo' }).click()
  await expect(feature).toContainText('The Instinct Engine')
  await expect(feature.getByRole('link', { name: 'Play The Instinct Engine' })).toHaveAttribute('href', '/demos/Instinct_Engine/index.html')
  await expect(page.locator('.lab-library-grid .demo-preview')).toHaveCount(5)
  await feature.getByRole('link', { name: 'Explore The Instinct Engine' }).click()
  await expect(page).toHaveURL(/demos\/instinct-engine\/$/)
})

test('each learning diagram changes pose and explains what changed', async ({ page }) => {
  test.slow()
  for (const [url, action, pin] of scenes) {
    await page.goto(url)
    const figure = page.locator('.hx-figure')
    await expect(figure).toBeInViewport()
    const button = page.getByRole('button', { name: action, exact: true })
    const before = await figure.locator('.hx-frame img').getAttribute('src')
    await button.click()
    await expect(button).toHaveAttribute('aria-pressed', 'true')
    await expect(figure).toContainText(pin)
    await expect(figure.locator('.hx-frame img')).not.toHaveAttribute('src', before!)
    await expect.poll(() => figure.locator('.hx-frame img').evaluate(img => (img as HTMLImageElement).naturalWidth)).toBe(980)
    if (await page.evaluate(() => !!document.createElement('canvas').getContext('webgl2'))) {
      await expect(figure.locator('canvas.ready')).toBeVisible()
      await figure.getByRole('button', { name: 'Rotate right' }).click()
      await figure.getByRole('button', { name: 'Reset view' }).click()
    }
  }
})

test('a framing comparison leads straight to the course shot design lessons', async ({ page }) => {
  await page.goto('/courses/')
  await page.getByRole('button', { name: 'Close-up', exact: true }).click()
  await page.getByRole('link', { name: /Shot design lessons/ }).click()
  await expect(page).toHaveURL(/learn-ai-filmmaking\/#shot-design$/)
  await expect(page.locator('#shot-design')).toBeInViewport()
  await expect(page.locator('#shot-design')).toHaveAttribute('open', '')
  await expect(page.locator('#shot-design')).toContainText('Film language for prompts')
  await page.reload()
  await expect(page.locator('#shot-design')).toHaveAttribute('open', '')
  await page.locator('#shot-design summary').click()
  await expect(page.locator('#shot-design')).not.toHaveAttribute('open', '')
  await page.getByRole('link', { name: /Shot design lessons/ }).click()
  await expect(page.locator('#shot-design')).toHaveAttribute('open', '')
})

test('the book shortcut reaches the filters and selecting a topic keeps them in view', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 720 })
  await page.goto('/books/')
  await page.getByRole('link', { name: 'Browse by topic' }).click()
  const filter = page.getByRole('button', { name: 'Games & AR' })
  await expect(filter).toBeInViewport()
  await filter.click()
  await expect(filter).toHaveAttribute('aria-pressed', 'true')
  await expect(filter).toBeFocused()
  await expect(filter).toBeInViewport()
  await page.getByRole('link', { name: 'Browse by topic' }).click()
  await expect(filter).toHaveAttribute('aria-pressed', 'true')
  await expect(filter).toBeInViewport()
})

test('collection pages keep usable stills and controls on small phones without WebGL', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 740 })
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext
    Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', {
      value(this: HTMLCanvasElement, type: string, ...args: unknown[]) {
        return type.startsWith('webgl') ? null : Reflect.apply(original, this, [type, ...args])
      },
    })
  })
  for (const url of ['/books/', '/books/learn-ai-filmmaking/', '/demos/', '/demos/multilayer-perceptron/', '/courses/', '/courses/learn-ai-filmmaking/']) {
    await page.goto(url)
    await page.locator('.hx-frame').scrollIntoViewIfNeeded()
    await expect(page.getByRole('button', { name: 'Retry 3D' })).toBeVisible()
    await expect(page.locator('.hx-frame').locator('img, .book-type-cover').first()).toBeVisible()
    expect(await page.evaluate(() => document.documentElement.scrollWidth), url).toBeLessThanOrEqual(320)
  }
})
