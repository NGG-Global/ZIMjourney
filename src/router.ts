/**
 * Minimal hash router. Hash URLs mean GitHub Pages never serves a 404 on refresh,
 * and the browser Back button walks through screens.
 *
 *   #/welcome · #/journey · #/session/1 · #/session/1/values · #/pass · #/pass/1
 *   #/session/2/team/plan · a view inside a task that has several (the team map)
 *
 * Screen changes run inside a View Transition where supported; the direction
 * (forward / back) is exposed on <html data-nav> so CSS can slide the right way.
 */
import { useSyncExternalStore } from 'react'
import { flushSync } from 'react-dom'
import { prefersReducedMotion } from './motion/motion'

export type Route =
  | { name: 'welcome' }
  | { name: 'journey' }
  | { name: 'session'; n: number }
  | { name: 'task'; n: number; taskId: string; view?: string }
  | { name: 'pass'; n?: number }
  | { name: 'notFound'; path: string }

export const paths = {
  welcome: () => '#/welcome',
  journey: () => '#/journey',
  session: (n: number) => `#/session/${n}`,
  task: (n: number, taskId: string, view?: string) =>
    `#/session/${n}/${encodeURIComponent(taskId)}${view ? `/${encodeURIComponent(view)}` : ''}`,
  pass: (n?: number) => (n === undefined ? '#/pass' : `#/pass/${n}`),
}

const toInt = (s: string | undefined) => (s && /^\d+$/.test(s) ? Number(s) : NaN)

export function parseHash(hash: string): Route {
  const path = hash.replace(/^#/, '') || '/'
  const parts = path.split('/').filter(Boolean)
  const [head, a, b, c] = parts

  if (parts.length === 0) return { name: 'journey' }
  if (head === 'welcome' && parts.length === 1) return { name: 'welcome' }
  if (head === 'journey' && parts.length === 1) return { name: 'journey' }
  if (head === 'session') {
    const n = toInt(a)
    if (!Number.isNaN(n) && parts.length === 2) return { name: 'session', n }
    if (!Number.isNaN(n) && parts.length === 3 && b) return { name: 'task', n, taskId: decodeURIComponent(b) }
    if (!Number.isNaN(n) && parts.length === 4 && b && c) return { name: 'task', n, taskId: decodeURIComponent(b), view: decodeURIComponent(c) }
  }
  if (head === 'pass') {
    if (parts.length === 1) return { name: 'pass' }
    const n = toInt(a)
    if (!Number.isNaN(n) && parts.length === 2) return { name: 'pass', n }
  }
  return { name: 'notFound', path }
}

/* ── History bookkeeping ───────────────────────────────────────────────
   Entries pushed by the app carry an index, so the in-app back button can tell
   whether there is an earlier app screen to return to, and popstate can tell
   back from forward. Scroll positions are remembered per index. */
type NavState = { zimIdx: number }

const readIdx = (state: unknown): number => {
  const st = state as Partial<NavState> | null
  return typeof st?.zimIdx === 'number' ? st.zimIdx : 0
}

let currentIdx = readIdx(window.history.state)
const hashByIdx = new Map<number, string>([[currentIdx, window.location.hash]])
const scrollByIdx = new Map<number, number>()

/* ── Store ─────────────────────────────────────────────────────────── */
let hash = window.location.hash
const listeners = new Set<() => void>()

function subscribe(onChange: () => void) {
  listeners.add(onChange)
  return () => listeners.delete(onChange)
}
const getHash = () => hash

export function useHash(): string {
  return useSyncExternalStore(subscribe, getHash, getHash)
}

type Dir = 'forward' | 'back' | 'none'

function commit(dir: Dir, restoreScrollIdx?: number) {
  const apply = () => {
    hash = window.location.hash
    flushSync(() => listeners.forEach((l) => l()))
    const y = restoreScrollIdx !== undefined ? (scrollByIdx.get(restoreScrollIdx) ?? 0) : 0
    window.scrollTo(0, y)
  }
  const root = document.documentElement
  root.dataset.nav = dir
  const vt = (document as Document & { startViewTransition?: (cb: () => void) => unknown }).startViewTransition
  if (dir !== 'none' && vt && !prefersReducedMotion()) {
    vt.call(document, apply)
  } else {
    apply()
  }
}

window.addEventListener('popstate', (e) => {
  const idx = readIdx(e.state)
  const dir: Dir = idx < currentIdx ? 'back' : idx > currentIdx ? 'forward' : 'none'
  scrollByIdx.set(currentIdx, window.scrollY)
  currentIdx = idx
  hashByIdx.set(idx, window.location.hash)
  commit(dir, idx)
})

// Manual edits of the hash (or old links) arrive as hashchange without our state.
window.addEventListener('hashchange', () => {
  if (window.location.hash !== hash) commit('none')
})

export function navigate(to: string, opts: { replace?: boolean; dir?: Dir } = {}) {
  if (to === window.location.hash && !opts.replace) return
  scrollByIdx.set(currentIdx, window.scrollY)
  if (opts.replace) {
    window.history.replaceState({ zimIdx: currentIdx } satisfies NavState, '', to)
  } else {
    currentIdx += 1
    window.history.pushState({ zimIdx: currentIdx } satisfies NavState, '', to)
  }
  hashByIdx.set(currentIdx, to)
  commit(opts.dir ?? (opts.replace ? 'none' : 'forward'))
}

/** In-app back: step back in history when the previous entry is ours, otherwise go to `fallback`. */
export function goBack(fallback: string) {
  if (currentIdx > 0) window.history.back()
  else navigate(fallback, { replace: true, dir: 'back' })
}

/** Goes to a parent screen: back in history when it is the previous entry, so it is never stacked twice. */
export function returnTo(path: string) {
  if (currentIdx > 0 && hashByIdx.get(currentIdx - 1) === path) window.history.back()
  else navigate(path, { replace: true, dir: 'back' })
}

/** True while the browser is in standalone (installed PWA) mode. */
export const isStandalone = () =>
  window.matchMedia('(display-mode: standalone)').matches ||
  (navigator as Navigator & { standalone?: boolean }).standalone === true
