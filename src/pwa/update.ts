/**
 * Keeps an open journal on the newest version. Opening the app already loads it
 * (public/sw-latest.js); this covers a page that stays open, or a Home Screen app
 * that is resumed, while a new version is deployed. It reloads only on My journey,
 * where nothing is being written, and only after a quiet moment, so the autosave
 * has finished.
 */
import { useEffect } from 'react'

const QUIET_MS = 1500
const sw = 'serviceWorker' in navigator ? navigator.serviceWorker : undefined

/** A new worker has taken over, so this page may be running old code. */
let takenOver = false
sw?.addEventListener('controllerchange', () => {
  takenOver = true
})
// Tells the new worker that this page looks after itself, so it is not reloaded while someone is writing.
sw?.addEventListener('message', (e: MessageEvent<{ type?: string }>) => {
  if (e.data?.type === 'NEW_VERSION') (e.source as ServiceWorker | null)?.postMessage({ type: 'UPDATES_ITSELF' })
})

document.addEventListener('visibilitychange', () => {
  if (document.visibilityState !== 'visible') return
  sw?.getRegistration()
    .then((r) => r?.update())
    .catch(() => {}) // offline: try again next time
})

const entryScript = (doc: Document) => doc.querySelector('script[type="module"][src]')?.getAttribute('src')

/** True when the deployed page loads different code from this one: a first visit, or a page opened fresh, does not. */
async function isOutdated(): Promise<boolean> {
  const res = await fetch('./index.html', { cache: 'no-store' })
  if (!res.ok) return false
  const latest = entryScript(new DOMParser().parseFromString(await res.text(), 'text/html'))
  return !!latest && latest !== entryScript(document)
}

/** Call from a screen where reloading is safe. */
export function useReloadWhenUpdated() {
  useEffect(() => {
    let quietSince = Date.now()
    let outdated = false
    const timer = window.setInterval(() => {
      if (takenOver) {
        takenOver = false
        isOutdated().then(
          (yes) => (outdated = yes),
          () => (takenOver = true), // no connection: ask again
        )
      }
      if (document.visibilityState !== 'visible' || document.querySelector('dialog[open]')) quietSince = Date.now()
      else if (outdated && Date.now() - quietSince >= QUIET_MS) {
        outdated = false
        window.location.reload()
      }
    }, 500)
    return () => window.clearInterval(timer)
  }, [])
}
