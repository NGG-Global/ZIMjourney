import { expect, test, type Page } from '@playwright/test'
import { onboard, readStore, settle, writeInsight, SAMPLE } from './helpers'

const MAP = './#/session/2/team'

async function addMembers(page: Page, names: string[]) {
  await page.goto(MAP)
  await page.getByRole('button', { name: 'הוספת עובד/ת' }).click()
  const sheet = page.getByRole('dialog', { name: 'מי בצוות שלי?' })
  for (const n of names) {
    await sheet.getByLabel('שם פרטי או ראשי תיבות').fill(n)
    await sheet.getByRole('button', { name: 'הוספה' }).click()
  }
  await sheet.getByRole('button', { name: 'סיום' }).click()
  await expect(sheet).toBeHidden()
}

type M = { profile: string; missing: number[]; action: string }
async function fillMember(page: Page, m: M) {
  await page.getByRole('button', { name: m.profile, exact: true }).click()
  for (const [i, lever] of ['אוטונומיה', 'מומחיות', 'משמעות'].entries()) {
    const group = page.getByRole('group', { name: new RegExp(lever) })
    await group.getByRole('button', { name: m.missing.includes(i) ? 'חסר' : 'יש', exact: true }).click()
  }
  await page.getByLabel('מה הוא צריך ממני?').fill(m.action)
}

const NAMES = ['רונית', 'יואב', 'א.כ.', 'תמר']
const DATA: M[] = [
  { profile: 'ותיק/ה', missing: [2], action: 'להזמין אותה להוביל קליטה של עובדים חדשים' },
  { profile: 'חדש/ה', missing: [0, 1], action: 'פגישת משוב קבועה בכל יום ראשון' },
  { profile: 'כישרון מפתח בסיכון', missing: [2], action: 'שיחה על התפקיד הבא, עד אמצע החודש' },
  { profile: 'שחוק/ה', missing: [2], action: 'לעבור יחד על סדרי העדיפויות' },
]

async function fillTeam(page: Page) {
  await addMembers(page, NAMES)
  await page.getByRole('button', { name: 'הבא: רונית' }).click()
  for (const [i, m] of DATA.entries()) {
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(NAMES[i])
    await fillMember(page, m)
    await page.getByRole('button', { name: i < 3 ? `הבא: ${NAMES[i + 1]}` : 'לתכנית העבודה' }).click()
  }
  await expect(page).toHaveURL(/#\/session\/2\/team\/plan$/)
}

test('full flow: map, people, plan, pass; done in the hub; survives a reload', async ({ page }) => {
  await onboard(page)
  await writeInsight(page) // session 1 data must stay untouched
  await fillTeam(page)
  await expect(page.locator('.team-insight')).toContainText('משמעות · 3 מתוך 4')
  for (const n of ['רונית', 'א.כ.', 'תמר']) await page.getByRole('button', { name: `להתחיל כאן: ${n}` }).click()
  await page.getByRole('button', { name: 'להתחיל כאן: יואב' }).click()
  await expect(page.getByRole('status')).toContainText('כבר נבחרו 3')
  await expect(page.getByText('נבחרו 3 מתוך 3')).toBeVisible()
  // Back from the plan returns to the map, not through every person.
  await page.getByRole('button', { name: 'חזרה למפה' }).click()
  await expect(page).toHaveURL(/#\/session\/2\/team$/)
  await expect(page.locator('.team-node--done')).toHaveCount(4)
  await settle(page)
  await page.reload()
  await expect(page.locator('.team-node--done')).toHaveCount(4)
  await page.goto('./#/session/2')
  await expect(page.getByText('כל המשימות הושלמו')).toBeVisible()
  const j = (await readStore(page, 'journal:v1')) as { version: number; sessions: Record<string, { tasks: Record<string, { text?: string }> }> }
  expect(j.version).toBe(1)
  expect(j.sessions['1'].tasks.insight.text).toBe(SAMPLE.insight)
})

test('pass: chosen people and actions; profiles hidden unless switched on; image downloads', async ({ page }) => {
  await onboard(page)
  await fillTeam(page)
  await page.getByRole('button', { name: 'להתחיל כאן: תמר' }).click()
  await page.getByRole('button', { name: 'סיום וצפייה בכרטיס המסע' }).click()
  const pass = page.locator('.pass')
  await expect(pass).toContainText('תמר')
  await expect(pass).toContainText('לעבור יחד על סדרי העדיפויות')
  await expect(pass).not.toContainText('יואב')
  await expect(pass).not.toContainText('שחוק')
  await page.getByLabel(/להציג את הסיווג בתמונה/).check()
  await expect(pass).toContainText('שחוק/ה')
  const download = page.waitForEvent('download')
  await page.getByRole('button', { name: 'שמירה כתמונה בגלריה' }).click()
  expect((await download).suggestedFilename()).toBe('ZIM-Journey-Session2.png')
})

test('suggested needs start the action but do not complete it', async ({ page }) => {
  await onboard(page)
  await addMembers(page, ['מ.'])
  await page.getByRole('button', { name: 'הבא: מ.' }).click()
  await fillMember(page, { ...DATA[3], action: '' })
  await page.getByRole('button', { name: 'תעדוף', exact: true }).click()
  const field = page.getByLabel('מה הוא צריך ממני?')
  await expect(field).toHaveValue('תעדוף: ')
  await expect(page.getByRole('img', { name: 'הושלמו 2 מתוך 3 שלבים' })).toBeVisible()
  await field.pressSequentially('להוריד משימה אחת')
  await expect(page.getByRole('img', { name: 'הושלמו 3 מתוך 3 שלבים' })).toBeVisible()
})

test('limits: 8 people at most; a name left in the field is kept; removal is confirmed', async ({ page }) => {
  await onboard(page)
  await addMembers(page, ['א', 'ב', 'ג', 'ד', 'ה', 'ו', 'ז'])
  await page.getByRole('button', { name: 'הוספת עובד/ת' }).click()
  await page.getByLabel('שם פרטי או ראשי תיבות').fill('ח')
  await page.getByRole('button', { name: 'סיום' }).click()
  await expect(page.locator('.team-node')).toHaveCount(8)
  await expect(page.getByRole('button', { name: 'הוספת עובד/ת' })).toHaveCount(0)
  await page.locator('.team-node').first().click()
  await page.getByRole('button', { name: 'הסרה מהמפה' }).click()
  await page.getByRole('button', { name: 'ביטול' }).click()
  await page.getByRole('button', { name: 'הסרה מהמפה' }).click()
  await page.getByRole('button', { name: 'כן, להסיר' }).click()
  await expect(page).toHaveURL(/#\/session\/2\/team$/)
  await expect(page.locator('.team-node')).toHaveCount(7)
})

test('unknown person or view falls back safely', async ({ page }) => {
  await onboard(page)
  await page.goto('./#/session/2/team/nobody')
  await expect(page).toHaveURL(/#\/session\/2\/team$/)
  await page.goto('./#/session/1/insight/extra')
  await expect(page).toHaveURL(/#\/session\/1\/insight$/)
})

for (const width of [320, 360, 390, 480]) {
  test(`8 people fit at ${width}px: no overflow, no overlapping circles`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 })
    await onboard(page)
    await addMembers(page, ['א', 'ב', 'ג', 'ד', 'ה', 'ו', 'ז', 'ח'])
    const boxes = await page.locator('.team-node').evaluateAll((els) => els.map((e) => e.getBoundingClientRect()).map((r) => ({ x: r.x + r.width / 2, y: r.y + r.height / 2, l: r.left, r: r.right })))
    for (let i = 0; i < boxes.length; i++) {
      expect(boxes[i].l).toBeGreaterThanOrEqual(0)
      expect(boxes[i].r).toBeLessThanOrEqual(width)
      for (let k = i + 1; k < boxes.length; k++) expect(Math.hypot(boxes[i].x - boxes[k].x, boxes[i].y - boxes[k].y)).toBeGreaterThan(79)
    }
    for (const p of ['', '/plan']) {
      await page.goto(MAP + p)
      expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0)
    }
  })
}

test.describe('screenshots', () => {
  test.use({ contextOptions: { reducedMotion: 'reduce' } })
  test('team screens; no console problems, no outside requests', async ({ page, baseURL }) => {
    const problems: string[] = []
    page.on('console', (m) => ['error', 'warning'].includes(m.type()) && problems.push(m.text()))
    page.on('pageerror', (e) => problems.push(e.message))
    page.on('request', (r) => !r.url().startsWith(baseURL!) && !/^(blob|data):/.test(r.url()) && problems.push(r.url()))
    const shot = async (name: string) => {
      await page.evaluate(() => document.fonts.ready)
      await page.waitForTimeout(200)
      await page.screenshot({ path: `test-results/screens/${name}.png`, fullPage: true })
    }
    await onboard(page)
    await page.goto('./#/session/2')
    await shot('09-session2')
    await page.goto(MAP)
    await shot('10-team-empty')
    await page.getByRole('button', { name: 'הוספת עובד/ת' }).click()
    await shot('11-team-add')
    await page.getByRole('button', { name: 'סיום' }).click()
    await fillTeam(page)
    for (const n of ['רונית', 'א.כ.', 'תמר']) await page.getByRole('button', { name: `להתחיל כאן: ${n}` }).click()
    await page.waitForTimeout(2900)
    await shot('14-team-plan')
    await page.goto(MAP)
    await shot('12-team-map')
    await page.locator('.team-node').nth(3).click()
    await shot('13-team-member')
    await page.goto('./#/pass/2')
    await shot('15-pass2')
    expect(problems).toEqual([])
  })
})
