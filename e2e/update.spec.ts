import { expect, test as base, type Page } from '@playwright/test'
import { readFile } from 'node:fs/promises'
import { createServer } from 'node:http'
import path from 'node:path'
import { onboard, readStore } from './helpers'

// Serves one production build, then swaps to another at the same address, like a deploy.
const types: Record<string, string> = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json' }
let dir = 'dist'
const test = base.extend({
  baseURL: async ({}, use) => {
    dir = 'dist'
    const server = createServer(async (req, res) => {
      const name = new URL(req.url!, 'http://x').pathname.replace(/\/$/, '/index.html')
      try {
        const body = await readFile(path.join(dir, name))
        res.writeHead(200, { 'content-type': types[path.extname(name)] ?? 'application/octet-stream' }).end(body)
      } catch {
        res.writeHead(404).end()
      }
    })
    await new Promise<void>((r) => server.listen(0, () => r()))
    await use(`http://localhost:${(server.address() as { port: number }).port}/`)
    server.closeAllConnections()
    server.close()
  },
})

const version = (page: Page) => page.evaluate(() => document.querySelector<HTMLScriptElement>('script[type=module]')!.src)

/** Onboard on the first build and come back, so the service worker is in control. */
async function openOldVersion(page: Page) {
  await onboard(page)
  await page.evaluate(() => navigator.serviceWorker.ready)
  await page.reload()
  await expect.poll(() => page.evaluate(() => !!navigator.serviceWorker.controller)).toBe(true)
  return version(page)
}

test.describe('update', () => {
  test('the first opening after a deploy already shows the new version, without extra reloads', async ({ page }) => {
    const old = await openOldVersion(page)
    dir = 'dist-short'
    await page.reload() // the next launch
    expect(await version(page)).not.toBe(old)
    let loads = 0
    page.on('load', () => loads++)
    await page.waitForTimeout(4000)
    expect(loads).toBe(0)
    await expect(page.getByText('שלום, דנה')).toBeVisible()
  })

  test('never reloads while writing; the text is kept', async ({ page }) => {
    const old = await openOldVersion(page)
    await page.goto('./#/session/1/insight')
    await page.getByLabel('היום הבנתי ש...').fill('משפט שנכתב בזמן עדכון')
    dir = 'dist-short'
    await page.evaluate(async () => {
      await (await navigator.serviceWorker.ready).update()
    })
    await page.waitForTimeout(3500)
    expect(await version(page)).toBe(old)
    await expect(page.getByLabel('היום הבנתי ש...')).toHaveValue('משפט שנכתב בזמן עדכון')
    await page.getByLabel('היום הבנתי ש...').pressSequentially('!')
    await page.evaluate(() => {
      window.location.hash = '#/journey'
    })
    await expect.poll(() => version(page).catch(() => old), { timeout: 15_000 }).not.toBe(old)
    const j = (await readStore(page, 'journal:v1')) as { sessions: Record<string, { tasks: Record<string, { text: string }> }> }
    expect(j.sessions['1'].tasks.insight.text).toBe('משפט שנכתב בזמן עדכון!')
  })

  test('a page left open on My journey moves to the new version by itself', async ({ page }) => {
    const old = await openOldVersion(page)
    dir = 'dist-short'
    await page.evaluate(async () => {
      await (await navigator.serviceWorker.ready).update()
    })
    await expect.poll(() => version(page).catch(() => old), { timeout: 15_000 }).not.toBe(old)
    await expect(page.getByText('שלום, דנה')).toBeVisible()
  })

  test('still opens offline', async ({ page, context }) => {
    const v = await openOldVersion(page)
    await context.setOffline(true)
    await page.reload()
    await expect(page.getByText('שלום, דנה')).toBeVisible()
    expect(await version(page)).toBe(v)
  })
})
