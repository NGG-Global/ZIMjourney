/**
 * Journal persistence (SPEC §3). One IndexedDB store via idb-keyval:
 *   journal:v1           → the Journal object
 *   photo:<session>-<id> → the photo Blob for a photo task
 * Nothing leaves the device.
 */
import { clear, createStore, del, get, set } from 'idb-keyval'

export const JOURNAL_KEY = 'journal:v1'
const store = createStore('zim-journey', 'journal')

export type FocusItem = { focus: string; success: string; values: string[]; step: string; stop: string }

/** One person on the team map. `levers` holds only the motivators already answered, by id; "other" is the participant's own. */
export type TeamMember = {
  id: string
  name: string
  profiles: string[]
  levers: Record<string, 'has' | 'missing'>
  otherText: string
  actions: string[]
  first: boolean
}

export type TaskData =
  | { type: 'photo'; photoKey?: string; caption: string }
  | { type: 'values'; values: [string, string, string] }
  | { type: 'text'; text: string }
  | { type: 'focus'; items: FocusItem[] }
  | { type: 'team'; members: TeamMember[] }

export type SessionData = {
  tasks: Record<string, TaskData>
  checklist: boolean[]
}

export type Journal = {
  version: 1
  name: string
  createdAt: string
  updatedAt: string
  sessions: Record<number, SessionData>
}

export const CURRENT_VERSION = 1

export function emptyJournal(name = ''): Journal {
  const now = new Date().toISOString()
  return { version: CURRENT_VERSION, name, createdAt: now, updatedAt: now, sessions: {} }
}

export const emptyFocusItem = (): FocusItem => ({ focus: '', success: '', values: [], step: '', stop: '' })

/** Until 1 Jan 2027 a person had a single `action`. Keep it as the first of the actions. */
function upgradeMember(m: Omit<TeamMember, 'actions' | 'otherText'> & Partial<TeamMember> & { action?: string }): TeamMember {
  const { action, ...rest } = m
  return { ...rest, otherText: m.otherText ?? '', actions: m.actions ?? (action?.trim() ? [action] : []) }
}

/**
 * Migration hook. Each future schema version adds a step here that upgrades
 * the stored object by one version; unknown or broken data returns null.
 */
export function migrate(raw: unknown): Journal | null {
  if (!raw || typeof raw !== 'object') return null
  const data = raw as { version?: unknown }
  switch (data.version) {
    case 1: {
      const j = raw as Journal
      if (typeof j.name !== 'string' || typeof j.sessions !== 'object' || j.sessions === null) return null
      for (const s of Object.values(j.sessions)) {
        for (const task of Object.values(s.tasks)) if (task.type === 'team') task.members = task.members.map(upgradeMember)
      }
      return j
    }
    // case 2: return migrate(upgradeV1toV2(raw))
    default:
      return null
  }
}

export async function loadJournal(): Promise<Journal | null> {
  return migrate(await get(JOURNAL_KEY, store))
}

export async function saveJournal(journal: Journal): Promise<void> {
  await set(JOURNAL_KEY, journal, store)
}

export const photoKeyFor = (sessionN: number, taskId: string) => `photo:${sessionN}-${taskId}`

export async function savePhotoBlob(key: string, blob: Blob): Promise<void> {
  await set(key, blob, store)
}

export async function loadPhotoBlob(key: string): Promise<Blob | undefined> {
  const v = await get(key, store)
  return v instanceof Blob ? v : undefined
}

export async function deletePhotoBlob(key: string): Promise<void> {
  await del(key, store)
}

/** Removes every journal record and photo from IndexedDB. */
export async function clearJournalStore(): Promise<void> {
  await clear(store)
}
