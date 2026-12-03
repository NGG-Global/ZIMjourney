/**
 * Journal state for the whole app. Every change is applied in memory at once and
 * written to IndexedDB after ~400ms of quiet (debounced autosave). Pending writes
 * are flushed when the page is hidden or closed, so nothing typed is lost.
 */
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { clearFlags, FLAG_VISITED, getFlag, setFlag } from './flags'
import {
  clearJournalStore,
  emptyJournal,
  loadJournal,
  loadPhotoBlob,
  photoKeyFor,
  saveJournal,
  savePhotoBlob,
  type Journal,
  type SessionData,
  type TaskData,
} from './journal'

const SAVE_DELAY_MS = 400

type JournalApi = {
  ready: boolean
  /** null until the participant has saved a name. */
  journal: Journal | null
  /** The participant visited before, but the browser has since cleared the journal. */
  storageLost: boolean
  start: (name: string) => Promise<void>
  setName: (name: string) => void
  getTask: <T extends TaskData['type']>(n: number, taskId: string, type: T) => Extract<TaskData, { type: T }> | undefined
  setTask: (n: number, taskId: string, data: TaskData) => void
  setChecklist: (n: number, index: number, checked: boolean) => void
  setPhoto: (n: number, taskId: string, blob: Blob) => Promise<void>
  photoUrls: Record<string, string>
  ensurePhotoUrl: (key: string) => void
  resetAll: () => Promise<void>
}

const JournalContext = createContext<JournalApi | null>(null)

export function useJournal(): JournalApi {
  const ctx = useContext(JournalContext)
  if (!ctx) throw new Error('useJournal must be used inside <JournalProvider>')
  return ctx
}

const emptySession = (): SessionData => ({ tasks: {}, checklist: [] })

export function JournalProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false)
  const [journal, setJournal] = useState<Journal | null>(null)
  const [storageLost, setStorageLost] = useState(false)
  const [photoUrls, setPhotoUrls] = useState<Record<string, string>>({})

  const latest = useRef<Journal | null>(null)
  const dirty = useRef(false)
  const timer = useRef<number | undefined>(undefined)
  const loadingPhotos = useRef(new Set<string>())
  const urlsRef = useRef<Record<string, string>>({})

  /* ── Load once ──────────────────────────────────────────────── */
  useEffect(() => {
    let cancelled = false
    // Ask the browser to keep our storage; the answer does not change what we do.
    navigator.storage?.persist?.().catch(() => {})
    loadJournal()
      .catch(() => null)
      .then((j) => {
        if (cancelled) return
        latest.current = j
        setJournal(j)
        setStorageLost(!j && getFlag(FLAG_VISITED))
        setReady(true)
      })
    return () => {
      cancelled = true
    }
  }, [])

  /* ── Autosave ───────────────────────────────────────────────── */
  const flush = useCallback(() => {
    window.clearTimeout(timer.current)
    if (!dirty.current || !latest.current) return
    dirty.current = false
    saveJournal(latest.current).catch(() => {
      dirty.current = true
    })
  }, [])

  useEffect(() => {
    const onHide = () => {
      if (document.visibilityState === 'hidden') flush()
    }
    window.addEventListener('pagehide', flush)
    document.addEventListener('visibilitychange', onHide)
    return () => {
      window.removeEventListener('pagehide', flush)
      document.removeEventListener('visibilitychange', onHide)
    }
  }, [flush])

  const mutate = useCallback(
    (fn: (j: Journal) => Journal) => {
      const base = latest.current
      if (!base) return
      const next = { ...fn(base), updatedAt: new Date().toISOString() }
      latest.current = next
      setJournal(next)
      dirty.current = true
      window.clearTimeout(timer.current)
      timer.current = window.setTimeout(flush, SAVE_DELAY_MS)
    },
    [flush],
  )

  const mutateSession = useCallback(
    (n: number, fn: (s: SessionData) => SessionData) =>
      mutate((j) => ({ ...j, sessions: { ...j.sessions, [n]: fn(j.sessions[n] ?? emptySession()) } })),
    [mutate],
  )

  /* ── Public API ─────────────────────────────────────────────── */
  const start = useCallback(async (name: string) => {
    const j = latest.current ? { ...latest.current, name } : emptyJournal(name)
    latest.current = j
    setJournal(j)
    setStorageLost(false)
    setFlag(FLAG_VISITED)
    await saveJournal(j).catch(() => {})
  }, [])

  const setName = useCallback((name: string) => mutate((j) => ({ ...j, name })), [mutate])

  const getTask = useCallback(
    <T extends TaskData['type']>(n: number, taskId: string, type: T) => {
      const data = journal?.sessions[n]?.tasks[taskId]
      return data && data.type === type ? (data as Extract<TaskData, { type: T }>) : undefined
    },
    [journal],
  )

  const setTask = useCallback(
    (n: number, taskId: string, data: TaskData) =>
      mutateSession(n, (s) => ({ ...s, tasks: { ...s.tasks, [taskId]: data } })),
    [mutateSession],
  )

  const setChecklist = useCallback(
    (n: number, index: number, checked: boolean) =>
      mutateSession(n, (s) => {
        const checklist = s.checklist.slice()
        checklist[index] = checked
        for (let i = 0; i < checklist.length; i++) checklist[i] = !!checklist[i]
        return { ...s, checklist }
      }),
    [mutateSession],
  )

  const setPhoto = useCallback(
    async (n: number, taskId: string, blob: Blob) => {
      const key = photoKeyFor(n, taskId)
      await savePhotoBlob(key, blob)
      const old = urlsRef.current[key]
      const url = URL.createObjectURL(blob)
      urlsRef.current = { ...urlsRef.current, [key]: url }
      setPhotoUrls(urlsRef.current)
      if (old) window.setTimeout(() => URL.revokeObjectURL(old), 1000)
      mutateSession(n, (s) => {
        const prev = s.tasks[taskId]
        const caption = prev && prev.type === 'photo' ? prev.caption : ''
        return { ...s, tasks: { ...s.tasks, [taskId]: { type: 'photo', photoKey: key, caption } } }
      })
      flush() // the photo reference is written at once, not after the debounce
    },
    [mutateSession, flush],
  )

  const ensurePhotoUrl = useCallback((key: string) => {
    if (urlsRef.current[key] || loadingPhotos.current.has(key)) return
    loadingPhotos.current.add(key)
    loadPhotoBlob(key)
      .then((blob) => {
        if (!blob) return
        urlsRef.current = { ...urlsRef.current, [key]: URL.createObjectURL(blob) }
        setPhotoUrls(urlsRef.current)
      })
      .catch(() => {})
      .finally(() => loadingPhotos.current.delete(key))
  }, [])

  const resetAll = useCallback(async () => {
    window.clearTimeout(timer.current)
    dirty.current = false
    await clearJournalStore().catch(() => {})
    clearFlags()
    Object.values(urlsRef.current).forEach((u) => URL.revokeObjectURL(u))
    urlsRef.current = {}
    setPhotoUrls({})
    latest.current = null
    setJournal(null)
    setStorageLost(false)
  }, [])

  const api = useMemo<JournalApi>(
    () => ({
      ready,
      journal,
      storageLost,
      start,
      setName,
      getTask,
      setTask,
      setChecklist,
      setPhoto,
      photoUrls,
      ensurePhotoUrl,
      resetAll,
    }),
    [ready, journal, storageLost, start, setName, getTask, setTask, setChecklist, setPhoto, photoUrls, ensurePhotoUrl, resetAll],
  )

  return <JournalContext.Provider value={api}>{children}</JournalContext.Provider>
}

/** Object URL for a stored photo, loading it from IndexedDB on first use. */
export function usePhotoUrl(key: string | undefined): string | undefined {
  const { photoUrls, ensurePhotoUrl } = useJournal()
  useEffect(() => {
    if (key) ensurePhotoUrl(key)
  }, [key, ensurePhotoUrl])
  return key ? photoUrls[key] : undefined
}
