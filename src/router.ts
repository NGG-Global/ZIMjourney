/**
 * Minimal hash router. Hash URLs mean GitHub Pages never serves a 404 on refresh,
 * and the browser Back button walks through screens.
 *
 *   #/welcome · #/journey · #/session/1 · #/session/1/values · #/pass · #/pass/1
 */
import { useSyncExternalStore } from 'react'

export type Route =
  | { name: 'welcome' }
  | { name: 'journey' }
  | { name: 'session'; n: number }
  | { name: 'task'; n: number; taskId: string }
  | { name: 'pass'; n?: number }
  | { name: 'notFound'; path: string }

export const paths = {
  welcome: () => '#/welcome',
  journey: () => '#/journey',
  session: (n: number) => `#/session/${n}`,
  task: (n: number, taskId: string) => `#/session/${n}/${encodeURIComponent(taskId)}`,
  pass: (n?: number) => (n === undefined ? '#/pass' : `#/pass/${n}`),
}

const toInt = (s: string | undefined) => (s && /^\d+$/.test(s) ? Number(s) : NaN)

export function parseHash(hash: string): Route {
  const path = hash.replace(/^#/, '') || '/'
  const parts = path.split('/').filter(Boolean)
  const [head, a, b] = parts

  if (parts.length === 0) return { name: 'journey' }
  if (head === 'welcome' && parts.length === 1) return { name: 'welcome' }
  if (head === 'journey' && parts.length === 1) return { name: 'journey' }
  if (head === 'session') {
    const n = toInt(a)
    if (!Number.isNaN(n) && parts.length === 2) return { name: 'session', n }
    if (!Number.isNaN(n) && parts.length === 3 && b) return { name: 'task', n, taskId: decodeURIComponent(b) }
  }
  if (head === 'pass') {
    if (parts.length === 1) return { name: 'pass' }
    const n = toInt(a)
    if (!Number.isNaN(n) && parts.length === 2) return { name: 'pass', n }
  }
  return { name: 'notFound', path }
}

/* History entries pushed by the app carry an index, so the in-app back button
   can tell whether there is an earlier app screen to return to. */
type NavState = { zimIdx: number }

const currentIdx = (): number => {
  const st = window.history.state as Partial<NavState> | null
  return typeof st?.zimIdx === 'number' ? st.zimIdx : 0
}

const NAV_EVENT = 'zim:navigate'

function subscribe(onChange: () => void) {
  window.addEventListener('popstate', onChange)
  window.addEventListener('hashchange', onChange)
  window.addEventListener(NAV_EVENT, onChange)
  return () => {
    window.removeEventListener('popstate', onChange)
    window.removeEventListener('hashchange', onChange)
    window.removeEventListener(NAV_EVENT, onChange)
  }
}

const getHash = () => window.location.hash

export function useHash(): string {
  return useSyncExternalStore(subscribe, getHash, getHash)
}

export function navigate(hash: string, opts: { replace?: boolean } = {}) {
  if (hash === window.location.hash && !opts.replace) return
  if (opts.replace) {
    window.history.replaceState({ zimIdx: currentIdx() } satisfies NavState, '', hash)
  } else {
    window.history.pushState({ zimIdx: currentIdx() + 1 } satisfies NavState, '', hash)
  }
  window.dispatchEvent(new Event(NAV_EVENT))
}

/** In-app back: step back in history when the previous entry is ours, otherwise go to `fallback`. */
export function goBack(fallback: string) {
  if (currentIdx() > 0) window.history.back()
  else navigate(fallback, { replace: true })
}
