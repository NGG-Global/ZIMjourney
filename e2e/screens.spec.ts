import { expect, test } from '@playwright/test'
import { fillFocusFull, onboard, pickValues, SAMPLE, settle, writeInsight, writeReason } from './helpers'

// One screenshot per screen at 390×844, with the mockup's sample data, saved to
// test-results/screens/ for comparison with reference/screens/.
test.use({ contextOptions: { reducedMotion: 'reduce' } })

test('screenshots of every screen', async ({ page }) => {
  const shot = async (name: string) => {
    await page.evaluate(() => document.fonts.ready)
    await page.waitForTimeout(200)
    await page.screenshot({ path: `test-results/screens/${name}.png` })
  }
  await page.goto('./')
  await page.getByLabel('איך לקרוא לך?').fill(SAMPLE.name)
  await page.getByLabel('איך לקרוא לך?').blur()
  await shot('01-welcome')
  await page.getByRole('button', { name: 'עולים לסיפון' }).click()
  await expect(page).toHaveURL(/#\/journey$/)

  await pickValues(page)
  await writeInsight(page)
  await fillFocusFull(page)
  await writeReason(page)
  await settle(page)

  const screens: [string, string][] = [
    ['02-journey', '#/journey'],
    ['03-session', '#/session/1'],
    ['04-photo', '#/session/1/photo'],
    ['05-values', '#/session/1/values'],
    ['06-insight', '#/session/1/insight'],
    ['07-focus', '#/session/1/focus'],
    ['08-summary', '#/pass/1'],
  ]
  for (const [name, hash] of screens) {
    await page.goto('./' + hash)
    await shot(name)
  }
  void onboard
})
