import { expect, type Page } from '@playwright/test'

export const SAMPLE = {
  name: 'דנה',
  reason: 'מנהלת שהצוות פונה אליה לפני שמשהו נשבר, ולא אחרי.',
  values: ['Responsibility', 'Transparency', 'Courage'],
  insight: 'אני מחזיקה את הצוות קרוב מדי, ובגלל זה הם לא מתאמנים בקבלת החלטות.',
  focuses: [
    { focus: 'להאציל החלטות יומיומיות לראשי הצוותים', success: 'אני מגיעה לישיבת הבוקר בלי רשימת אישורים', step: 'לבחור שני תחומים ולהודיע עליהם בישיבת הצוות', stop: 'לענות במקום הצוות בקבוצת הוואטסאפ', values: ['Responsibility'] },
    { focus: 'משוב שוטף, לא רק בשיחה השנתית', success: 'כל עובד יודע איפה הוא עומד', step: 'שיחת משוב קצרה עם שני עובדים', stop: 'לדחות שיחות לא נעימות', values: ['Transparency'] },
    { focus: 'להציג למנהל שלי את העומס בצוות עם נתונים', success: 'החלטה על תגבור עד הרבעון הבא', step: 'לאסוף נתוני שעות נוספות מהחודש האחרון', stop: '', values: ['Courage', 'Transparency'] },
  ],
}

export async function onboard(page: Page, name = SAMPLE.name) {
  await page.goto('./')
  await expect(page).toHaveURL(/#\/welcome$/)
  await page.getByLabel('איך לקרוא לך?').fill(name)
  await page.getByRole('button', { name: 'עולים לסיפון' }).click()
  await expect(page).toHaveURL(/#\/journey$/)
}

export async function pickValues(page: Page, values = SAMPLE.values) {
  await page.goto('./#/session/1/values')
  for (const v of values) await page.getByRole('button', { name: v, exact: true }).click()
}

export async function writeInsight(page: Page, text = SAMPLE.insight) {
  await page.goto('./#/session/1/insight')
  await page.getByLabel('היום הבנתי ש...').fill(text)
}

export async function fillFocusFull(page: Page) {
  await page.goto('./#/session/1/focus')
  for (let i = 0; i < 3; i++) {
    const f = SAMPLE.focuses[i]
    await page.getByRole('tab', { name: new RegExp(`מיקוד ${i + 1}`) }).click()
    const panel = page.getByRole('tabpanel')
    await panel.getByLabel(`תחום מיקוד ${i + 1}`).fill(f.focus)
    await panel.getByLabel('איך נראית ההצלחה?').fill(f.success)
    for (const v of f.values) await panel.getByRole('button', { name: v, exact: true }).click()
    await panel.getByLabel('הצעד הראשון שלי').fill(f.step)
    await panel.getByLabel('מה אני מפסיק/ה לעשות?').fill(f.stop)
  }
}

export async function writeReason(page: Page, text = SAMPLE.reason) {
  await page.goto('./#/session/1/photo')
  await page.getByLabel('למה דווקא התמונה הזאת?').fill(text)
}

/** Lets the 400ms autosave debounce write to IndexedDB. */
export const settle = (page: Page) => page.waitForTimeout(600)

/** Reads a record straight from the app's IndexedDB store. */
export function readStore(page: Page, key: string) {
  return page.evaluate(
    (k) =>
      new Promise<unknown>((resolve, reject) => {
        const open = indexedDB.open('zim-journey')
        open.onerror = () => reject(open.error)
        open.onsuccess = () => {
          const req = open.result.transaction('journal').objectStore('journal').get(k)
          req.onsuccess = () => resolve(req.result)
          req.onerror = () => reject(req.error)
        }
      }),
    key,
  )
}
