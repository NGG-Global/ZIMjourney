import { expect, test } from '@playwright/test'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import program from '../content/program.json' with { type: 'json' }
import { onboard, pickValues, readStore, SAMPLE, settle } from './helpers'

const here = path.dirname(fileURLToPath(import.meta.url))

test('route: 5 ports from config, open sessions as configured, locked deep link redirects', async ({ page }) => {
  await onboard(page)
  const stops = page.locator('.route__stop')
  await expect(stops).toHaveCount(program.sessions.length)
  await expect(page.locator('.route__card')).toHaveCount(program.sessions.filter((s) => s.status === 'open').length)
  for (const s of program.sessions) await expect(page.locator('.route')).toContainText(s.he)
  await page.goto('./#/session/3')
  await expect(page).toHaveURL(/#\/journey$/)
  await expect(page.getByRole('status')).toContainText('המפגש הזה עוד לא נפתח')
})

test('values: chip fills next slot, tap again clears, 4th chip shows toast, typed values work', async ({ page }) => {
  await onboard(page)
  await page.goto('./#/session/1/values')
  const chip = (v: string) => page.getByRole('button', { name: v, exact: true })
  await chip('אמון').click()
  await chip('אכפתיות').click()
  await expect(page.getByLabel('ערך 1')).toHaveValue('אמון')
  await expect(page.getByLabel('ערך 2')).toHaveValue('אכפתיות')
  await expect(chip('אמון')).toHaveAttribute('aria-pressed', 'true')
  await chip('אמון').click()
  await expect(page.getByLabel('ערך 1')).toHaveValue('')
  await page.getByLabel('ערך 1').fill('אומץ')
  await expect(page.getByLabel('ערך 1')).toHaveAttribute('dir', 'auto')
  await chip('צמיחה').click()
  await expect(page.getByLabel('ערך 3')).toHaveValue('צמיחה')
  await chip('כבוד').click()
  await expect(page.getByRole('status')).toContainText('כבר נבחרו 3 ערכים. מחקו אחד כדי להחליף.')
  // Hebrew typed text resolves to RTL
  const direction = await page.getByLabel('ערך 1').evaluate((el) => getComputedStyle(el).direction)
  expect(direction).toBe('rtl')
})

test('focus: value chips are the 3 chosen values; tab arrow keys follow RTL order', async ({ page }) => {
  await onboard(page)
  await pickValues(page)
  await page.goto('./#/session/1/focus')
  const chips = page.getByRole('tabpanel').locator('.focus__values .chip')
  await expect(chips).toHaveText(SAMPLE.values)
  const tab = (i: number) => page.getByRole('tab', { name: new RegExp(`מיקוד ${i}`) })
  await tab(1).focus()
  await page.keyboard.press('ArrowLeft') // in RTL, left is forward
  await expect(tab(2)).toBeFocused()
  await expect(tab(2)).toHaveAttribute('aria-selected', 'true')
  await page.keyboard.press('ArrowRight')
  await expect(tab(1)).toBeFocused()
  await page.keyboard.press('End')
  await expect(tab(3)).toBeFocused()
  const [x1, x3] = await Promise.all([tab(1).boundingBox(), tab(3).boundingBox()])
  expect(x1!.x).toBeGreaterThan(x3!.x) // tab 1 sits on the right
})

test('autosave: text is in IndexedDB within ~0.5s of the last keystroke', async ({ page }) => {
  await onboard(page)
  await page.goto('./#/session/1/insight')
  await page.getByLabel('היום הבנתי ש...').pressSequentially('נשמר בלי ללחוץ')
  await page.waitForTimeout(550)
  const journal = (await readStore(page, 'journal:v1')) as { sessions: Record<string, { tasks: Record<string, { text: string }> }> }
  expect(journal.sessions['1'].tasks.insight.text).toBe('נשמר בלי ללחוץ')
})

test('checklist persists across reloads', async ({ page }) => {
  await onboard(page)
  await page.goto('./#/session/1')
  const box = page.getByRole('checkbox').nth(1)
  await box.check()
  await settle(page)
  await page.reload()
  await expect(page.getByRole('checkbox').nth(1)).toBeChecked()
  await expect(page.getByRole('checkbox').nth(0)).not.toBeChecked()
})

test('heat map row opens the configured URL in a new tab', async ({ page }) => {
  await onboard(page)
  await page.goto('./#/session/1')
  const link = page.getByRole('link', { name: /מפת החום שלנו/ })
  await expect(link).toHaveAttribute('href', program.sessions[0].groupActivities[0].url)
  await expect(link).toHaveAttribute('target', '_blank')
  await expect(link).toHaveAttribute('rel', /noopener/)
})

test.describe('photo on a touch phone', () => {
  test.use({ hasTouch: true, isMobile: true })
  test('offers the camera (capture) and the gallery as two buttons', async ({ page }) => {
    await onboard(page)
    await page.goto('./#/session/1/photo')
    const camera = page.getByLabel('צילום', { exact: true })
    const gallery = page.getByLabel('בחירה מהגלריה')
    await expect(page.locator('.photo-actions__camera')).toBeVisible()
    await expect(camera).toHaveAttribute('capture', 'environment')
    await expect(gallery).not.toHaveAttribute('capture')
    await camera.setInputFiles(path.join(here, 'fixtures/portrait-exif6.jpg'))
    await expect(page.getByRole('img', { name: 'התמונה שבחרתי' })).toBeVisible()
  })
})

test('photo: EXIF portrait stored upright, ≤1600px, shown uncropped; pass PNG downloads', async ({ page }) => {
  await onboard(page)
  await page.goto('./#/session/1/photo')
  await page.getByLabel('בחירה מהגלריה').setInputFiles(path.join(here, 'fixtures/portrait-exif6.jpg'))
  const img = page.getByRole('img', { name: 'התמונה שבחרתי' })
  await expect(img).toBeVisible()
  await expect(img).toHaveCSS('object-fit', 'contain')
  // A mouse-only device shows the gallery button only: "capture" would just open a file dialog.
  await expect(page.locator('.photo-actions__camera')).toBeHidden()

  const info = await page.evaluate(async () => {
    const blob: Blob = await new Promise((resolve) => {
      const open = indexedDB.open('zim-journey')
      open.onsuccess = () => {
        const req = open.result.transaction('journal').objectStore('journal').get('photo:1-photo')
        req.onsuccess = () => resolve(req.result)
      }
    })
    const bmp = await createImageBitmap(blob)
    const canvas = new OffscreenCanvas(bmp.width, bmp.height)
    const ctx = canvas.getContext('2d', { willReadFrequently: true })!
    ctx.drawImage(bmp, 0, 0)
    const top = ctx.getImageData(bmp.width / 2, 10, 1, 1).data
    return { type: blob.type, w: bmp.width, h: bmp.height, topRed: top[0] }
  })
  expect(info.type).toBe('image/jpeg')
  expect(Math.max(info.w, info.h)).toBeLessThanOrEqual(1600)
  expect(info.h).toBeGreaterThan(info.w) // portrait
  expect(info.topRed).toBeGreaterThan(200) // the orange band is on top: upright

  await page.goto('./#/pass/1')
  await expect(page.locator('.pass__photo')).toBeVisible()
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: 'שמירה כתמונה בגלריה' }).click(),
  ])
  expect(download.suggestedFilename()).toBe('ZIM-Journey-Session1.png')
  await expect(page.getByRole('status')).toContainText('התמונה נשמרה')
})

test('settings: rename, then delete all data behind an in-page confirm', async ({ page }) => {
  await onboard(page)
  await page.getByRole('button', { name: 'הגדרות' }).click()
  const sheet = page.getByRole('dialog', { name: 'הגדרות' })
  await sheet.getByLabel('השם שלי').fill('נועה')
  await sheet.getByRole('button', { name: 'סגירה' }).click()
  await expect(page.getByText('שלום, נועה')).toBeVisible()

  await page.getByRole('button', { name: 'הגדרות' }).click()
  await page.getByRole('button', { name: 'מחיקת כל הנתונים' }).click()
  const confirm = page.getByRole('dialog', { name: 'למחוק את כל הנתונים?' })
  await expect(confirm).toBeVisible()
  await confirm.getByRole('button', { name: 'כן, למחוק הכול' }).click()
  await expect(page).toHaveURL(/#\/welcome$/)
  expect(await readStore(page, 'journal:v1')).toBeUndefined()
  expect(await page.evaluate(() => Object.keys(localStorage).filter((k) => k.startsWith('zim:')))).toEqual([])
})

test('storage-loss notice when the journal is gone but the visited flag remains', async ({ page }) => {
  await page.goto('./')
  await page.evaluate(() => localStorage.setItem('zim:visited', '1'))
  await page.reload()
  await expect(page.getByRole('note')).toContainText('נראה שהנתונים נמחקו מהדפדפן')
})

test('no network requests beyond same-origin static files', async ({ page, baseURL }) => {
  const foreign: string[] = []
  page.on('request', (r) => {
    const url = r.url()
    if (!url.startsWith(baseURL!) && !url.startsWith('blob:') && !url.startsWith('data:')) foreign.push(url)
  })
  await onboard(page)
  for (const p of ['#/session/1', '#/session/1/photo', '#/session/1/values', '#/session/1/insight', '#/session/1/focus', '#/pass/1']) {
    await page.goto('./' + p)
    await page.waitForLoadState('networkidle')
  }
  const download = page.waitForEvent('download')
  await page.getByRole('button', { name: 'שמירה כתמונה בגלריה' }).click()
  await download
  expect(foreign).toEqual([])
})

test('no console errors or warnings across the app', async ({ page }) => {
  const problems: string[] = []
  page.on('console', (m) => {
    if (m.type() === 'error' || m.type() === 'warning') problems.push(`${m.type()}: ${m.text()}`)
  })
  page.on('pageerror', (e) => problems.push(`pageerror: ${e.message}`))
  await onboard(page)
  for (const p of ['#/session/1', '#/session/1/photo', '#/session/1/values', '#/session/1/insight', '#/session/1/focus', '#/pass/1', '#/journey']) {
    await page.goto('./' + p)
    await page.waitForTimeout(300)
  }
  expect(problems).toEqual([])
})

test.describe('reduced motion', () => {
  test.use({ contextOptions: { reducedMotion: 'reduce' } })
  test('no animations run anywhere', async ({ page }) => {
    await onboard(page)
    for (const p of ['#/welcome', '#/journey', '#/session/1', '#/session/1/values', '#/pass/1']) {
      await page.goto('./' + p)
      expect(await page.evaluate(() => document.getAnimations().length), p).toBe(0)
    }
  })
})

for (const width of [360, 480]) {
  test(`layout holds at ${width}px: no horizontal scroll`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 })
    await onboard(page)
    for (const p of ['#/journey', '#/session/1', '#/session/1/values', '#/session/1/focus', '#/pass/1']) {
      await page.goto('./' + p)
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
      expect(overflow, p).toBeLessThanOrEqual(0)
    }
  })
}

test('desktop: the app is a centred phone-width column', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 })
  await onboard(page)
  const box = await page.locator('#root').boundingBox()
  expect(box!.width).toBeLessThanOrEqual(480)
  expect(Math.abs(box!.x + box!.width / 2 - 640)).toBeLessThan(2)
})

test('masthead: ship and program name on every screen after Welcome, kept across navigation', async ({ page }) => {
  await page.goto('./')
  await expect(page.locator('.masthead')).toHaveCount(0)
  await onboard(page)
  const masthead = page.locator('.masthead')
  await expect(masthead).toBeVisible()
  await expect(masthead).toContainText(program.program.name)
  await expect(masthead.locator('.ship-scene--banner')).toBeVisible()
  // Tag the element; in-app navigation must keep the same node (the ship keeps sailing).
  await masthead.evaluate((el) => el.setAttribute('data-probe', '1'))
  await page.locator('.route__card').first().click()
  await expect(page).toHaveURL(/#\/session\/1$/)
  await page.locator('.task-row').first().click()
  await expect(page).toHaveURL(/#\/session\/1\/photo$/)
  await page.goBack()
  await page.goBack()
  await expect(page).toHaveURL(/#\/journey$/)
  await expect(page.locator('.masthead[data-probe="1"]')).toHaveCount(1)
  await page.goto('./#/pass/1')
  await expect(page.locator('.masthead')).toContainText(program.program.name)
})

test('route: earlier sessions are marked done and stay editable, the latest open one is active', async ({ page }) => {
  await onboard(page)
  const open = program.sessions.filter((s) => s.status === 'open')
  const cards = page.locator('.route__card')
  for (let i = 0; i < open.length - 1; i++) {
    await expect(cards.nth(i).locator('.tag')).toHaveText('הושלם')
    await expect(cards.nth(i)).toContainText('להשלמת המשימות')
  }
  await expect(cards.last().locator('.tag')).toHaveText('פעיל')
  await expect(page.locator('.tag', { hasText: 'פעיל' })).toHaveCount(1)
  await page.evaluate(() => document.fonts.ready)
  await page.waitForTimeout(1500)
  await page.screenshot({ path: 'test-results/screens/02b-journey-status.png', fullPage: true })
  await cards.first().click()
  await expect(page).toHaveURL(/#\/session\/1$/)
  // Everything from session 1 is still there: its tasks and its own pass.
  await expect(page.locator('.task-row')).toHaveCount(program.sessions[0].tasks.length)
  await page.getByRole('button', { name: 'כרטיס המסע של המפגש' }).click()
  await expect(page).toHaveURL(/#\/pass\/1$/)
})
