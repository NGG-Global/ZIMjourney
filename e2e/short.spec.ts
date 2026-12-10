import { expect, test } from '@playwright/test'
import { onboard, pickValues, SAMPLE, settle, writeInsight } from './helpers'

test('smoke (focusMode short): only the focus line, completion and pass follow the short rules', async ({ page }) => {
  await onboard(page)
  await pickValues(page)
  await writeInsight(page)

  await page.goto('./#/session/1/focus')
  const panel = page.getByRole('tabpanel')
  await expect(panel.getByLabel('הצלחה תיראה כך')).toHaveCount(0)
  await expect(panel.getByLabel('הצעד הראשון שלי')).toHaveCount(0)

  for (let i = 0; i < 3; i++) {
    await page.getByRole('tab', { name: new RegExp(`מיקוד ${i + 1}`) }).click()
    await panel.getByLabel(`מיקוד ${i + 1}`, { exact: true }).fill(SAMPLE.focuses[i].focus)
    await expect(page.getByRole('tab', { name: new RegExp(`מיקוד ${i + 1}`) }).getByRole('img', { name: 'מולא' })).toBeVisible()
  }
  await settle(page)
  await page.reload()

  await page.goto('./#/session/1')
  await expect(page.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '3')

  await page.goto('./#/pass/1')
  const pass = page.getByRole('article', { name: 'כרטיס המסע שלי' })
  for (const f of SAMPLE.focuses) await expect(pass).toContainText(f.focus)
  await expect(pass).not.toContainText('צעד ראשון')
})
