/* Loaded by the generated service worker (vite.config.ts, workbox.importScripts).
   Goal: whoever opens the journal sees the newest version, with nothing to close or refresh.
   If you change this file, rename it, so that browsers do not reuse a cached copy. */

// 1. Opening the app: the newest page from the network; the saved copy when offline or slow.
const NETWORK_WAIT_MS = 3000
const savedPage = () => caches.match(new URL('index.html', self.registration.scope).href, { ignoreSearch: true })

self.addEventListener('fetch', (event) => {
  if (event.request.mode !== 'navigate') return
  event.respondWith(
    (async () => {
      const abort = new AbortController()
      const timer = setTimeout(() => abort.abort(), NETWORK_WAIT_MS)
      try {
        const fresh = await fetch(event.request.url, { cache: 'no-store', signal: abort.signal })
        if (!fresh.ok) throw new Error(String(fresh.status))
        // Read it fully inside the time limit: a stalled download also falls back.
        const html = await fresh.text()
        return new Response(html, { headers: { 'content-type': 'text/html; charset=utf-8' } })
      } catch {
        return (await savedPage()) ?? fetch(event.request)
      } finally {
        clearTimeout(timer)
      }
    })(),
  )
})

// 2. Pages already open when this version arrives. Current versions answer the question below
//    and reload themselves at a safe moment (src/pwa/update.ts). Older versions cannot answer,
//    and would stay old until every tab is closed, so they are moved to the new version here.
//    Their autosave writes on the way out (pagehide).
const answered = new Set()
self.addEventListener('message', (event) => {
  if (event.data?.type === 'UPDATES_ITSELF' && event.source) answered.add(event.source.id)
})
self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      await self.clients.claim()
      const pages = await self.clients.matchAll({ type: 'window' })
      if (pages.length === 0) return
      for (const page of pages) page.postMessage({ type: 'NEW_VERSION' })
      await new Promise((r) => setTimeout(r, 1000))
      for (const page of pages) {
        // Not awaited: the navigation itself waits for this activation to end.
        if (!answered.has(page.id)) page.navigate(self.registration.scope).catch(() => {})
      }
    })(),
  )
})
