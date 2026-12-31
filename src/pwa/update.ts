/**
 * Moves an open journal to a newly deployed version. Left alone, a new service
 * worker waits until every tab and window of the app is closed; a plain refresh
 * is not enough. So the app itself tells the waiting worker to take over, then
 * reloads. It does so only on My journey, where nothing is being written, and
 * only after a quiet moment, so the autosave has finished.
 */
import { useEffect } from 'react'

const QUIET_MS = 1500
const sw = 'serviceWorker' in navigator ? navigator.serviceWorker : undefined

/** A new worker has taken over (asked by this page or by another tab), but this page still runs the old code. */
let takenOver = false
sw?.addEventListener('controllerchange', () => {
  takenOver = true
})

// A Home Screen app is usually resumed, not reopened, so look for a new version then too.
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState !== 'visible') return
  sw?.getRegistration()
    .then((r) => r?.update())
    .catch(() => {}) // offline: try again next time
})

/** Call from a screen where reloading is safe. */
export function useReloadWhenUpdated() {
  useEffect(() => {
    if (!sw) return
    let quietSince = Date.now()
    const timer = window.setInterval(() => {
      if (document.visibilityState !== 'visible' || document.querySelector('dialog[open]')) quietSince = Date.now()
      if (Date.now() - quietSince < QUIET_MS) return
      if (takenOver) {
        takenOver = false
        window.location.reload()
        return
      }
      sw.getRegistration()
        .then((r) => r?.waiting?.postMessage({ type: 'SKIP_WAITING' }))
        .catch(() => {})
    }, 500)
    return () => window.clearInterval(timer)
  }, [])
}
