import { expect, test } from '@playwright/test'
import { fillFocusFull, onboard, pickValues, SAMPLE, settle, writeInsight } from './helpers'

// ACCEPTANCE: onboard → fill values + insight + focus → reload → data persists → open pass.
// The short focus mode runs the same flow in short.spec.ts.
test('smoke: onboard, fill tasks, reload, data persists, open pass (focusMode full)', async ({ page }) => {
  await onboard(page)
  await pickValues(page)
  await writeInsight(page)
  await fillFocusFull(page)
  await settle(page)

  await page.reload()
  await page.goto('./#/session/1')
  // values, insight and focus are done; photo is not
  await expect(page.getByRole('img', { name: 'הושלם' })).toHaveCount(3)
  await expect(page.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '3')

  await page.goto('./#/session/1/values')
  for (let i = 0; i < 3; i++) await expect(page.getByLabel(`ערך ${i + 1}`)).toHaveValue(SAMPLE.values[i])
  await page.goto('./#/session/1/insight')
  await expect(page.getByLabel('היום הבנתי ש...')).toHaveValue(SAMPLE.insight)

  await page.goto('./#/session/1/focus')
  await page.getByRole('button', { name: 'למיקוד הבא' }).click()
  await page.getByRole('button', { name: 'למיקוד הבא' }).click()
  await page.getByRole('button', { name: 'סיום וצפייה בכרטיס המסע' }).click()
  await expect(page).toHaveURL(/#\/pass\/1$/)

  const pass = page.getByRole('article', { name: 'כרטיס המסע שלי' })
  await expect(pass).toContainText(SAMPLE.name)
  await expect(pass).toContainText(SAMPLE.insight)
  for (const v of SAMPLE.values) await expect(pass).toContainText(v)
  for (const f of SAMPLE.focuses) {
    await expect(pass).toContainText(f.focus)
    await expect(pass).toContainText(`צעד ראשון: ${f.step}`)
  }
})

test('first visit shows Welcome; later visits open on My journey', async ({ page }) => {
  await page.goto('./')
  await expect(page).toHaveURL(/#\/welcome$/)
  await onboard(page)
  await page.goto('./')
  await expect(page).toHaveURL(/#\/journey$/)
  await expect(page.getByRole('heading', { name: 'המסע שלי' })).toBeVisible()
})
