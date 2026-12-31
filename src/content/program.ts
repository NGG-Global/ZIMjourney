/**
 * Program content. content/program.json is validated against ./schema.ts at build
 * time (vite.config.ts), so the runtime only needs the types.
 */
import raw from '../../content/program.json'
import type { BoxColor, Program, Session, Task } from './schema'

const base = raw as unknown as Program

/**
 * Test builds can force the focus mode (VITE_FOCUS_MODE_OVERRIDE=short) to cover
 * both modes; production builds never set it, so program.json decides.
 */
const modeOverride = import.meta.env.VITE_FOCUS_MODE_OVERRIDE
const withMode: Program =
  modeOverride === 'short' || modeOverride === 'full'
    ? { ...base, program: { ...base.program, focusMode: modeOverride } }
    : base

/** Preview and test builds can open sessions that are still locked in program.json (VITE_OPEN_SESSIONS_OVERRIDE=2). */
const openOverride = (import.meta.env.VITE_OPEN_SESSIONS_OVERRIDE ?? '').split(',').filter(Boolean).map(Number)
export const program: Program = openOverride.length
  ? { ...withMode, sessions: withMode.sessions.map((s) => (openOverride.includes(s.n) ? { ...s, status: 'open' as const } : s)) }
  : withMode

/**
 * Container colours for the task-row rib. ZIM's boxes are red (dry) and white
 * (ZIMonitor reefers); blue containers are never drawn. The white reefer is shown
 * in Grey 20% so it reads on a white card.
 */
export const boxColors: Record<BoxColor, { main: string; dark: string }> = {
  red: { main: 'var(--red-100)', dark: 'var(--wine-berry)' },
  'red-light': { main: 'var(--red-80)', dark: 'var(--red-100)' },
  wine: { main: 'var(--wine-berry)', dark: '#5c1e2c' /* derived: wine berry, darker */ },
  white: { main: 'var(--grey-20)', dark: '#c4c4c4' /* derived: grey groove */ },
}

/** A session is open when config says so, or once the device date passes `opensAt`. */
export function isSessionOpen(session: Session, now: Date = new Date()): boolean {
  if (session.status === 'open') return true
  if (session.opensAt) {
    const t = Date.parse(session.opensAt)
    return !Number.isNaN(t) && now.getTime() >= t
  }
  return false
}

export function getSession(n: number): Session | undefined {
  return program.sessions.find((s) => s.n === n)
}

/** The latest open session: the one the journey header and `#/pass` refer to. */
export function currentSession(now: Date = new Date()): Session | undefined {
  const open = program.sessions.filter((s) => isSessionOpen(s, now))
  return open[open.length - 1]
}

export function findTask<T extends Task['type']>(session: Session, type: T): Extract<Task, { type: T }> | undefined {
  return session.tasks.find((t): t is Extract<Task, { type: T }> => t.type === type)
}

/** Group-activity URLs still holding the kit placeholder are shown as "coming soon", not linked. */
export const isPlaceholderUrl = (url: string) => url.includes('REPLACE-WITH')

export type { Program, Session, Task } from './schema'
