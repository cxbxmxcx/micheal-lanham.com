import { test, expect } from '@playwright/test'

test('the Tool Desk shows the checked date, the Kling price rise, and stays truthful about unchecked rows', async ({ page }) => {
  await page.goto('/courses/learn-ai-filmmaking/tool-desk/')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Tool Desk')
  await expect(page).toHaveTitle(/Tool Desk — Learn AI Filmmaking/)
  await expect(page.getByText('Last checked 4 December 2026')).toBeVisible()
  // The Kling 4.0 row carries both prices — today's and the lessons' — and marks the rise.
  const models = page.getByRole('region', { name: /Video models/ })
  const kling = models.locator('tbody tr').filter({ has: page.getByRole('rowheader', { name: /^Kling 4\.0 Price rose/ }) })
  await expect(kling).toHaveCount(1)
  await expect(kling).toContainText('15.7 at 720p')
  await expect(kling).toContainText('12 at 720p')
  await expect(kling).toContainText('Price rose')
  // Rows not re-checked on 4 Dec say so instead of inventing a number.
  await expect(models.locator('tbody tr', { hasText: 'Veo 3.1' })).toContainText('Not re-checked')
  // The changelog opens with the page's first entry.
  await expect(page.getByRole('heading', { name: 'What changed' })).toBeVisible()
  await expect(page.getByText('Page opened. Kling 4.0 at 720p rose from 12 to 15.7 credits a second')).toBeVisible()
})

test('the Tool Desk fits a 320 px phone, with its tables scrolling inside their own frames', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 740 })
  await page.goto('/courses/learn-ai-filmmaking/tool-desk/')
  await expect(page.locator('h1')).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)
  // The plans table is wider than the phone; its own frame scrolls and is keyboard-reachable.
  const plans = page.getByRole('region', { name: 'Runway plans' })
  await expect(plans).toHaveAttribute('tabindex', '0')
  expect(await plans.evaluate(element => element.scrollWidth - element.clientWidth)).toBeGreaterThan(0)
})

test('the course page and the Tool Desk link to each other', async ({ page }) => {
  await page.goto('/courses/learn-ai-filmmaking/')
  await page.getByRole('link', { name: 'Tool Desk: current tools and prices', exact: true }).click()
  await expect(page).toHaveURL(/\/courses\/learn-ai-filmmaking\/tool-desk\/$/)
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Tool Desk')
  await page.getByRole('link', { name: 'Learn AI Filmmaking', exact: true }).last().click()
  await expect(page).toHaveURL(/\/courses\/learn-ai-filmmaking\/$/)
})
