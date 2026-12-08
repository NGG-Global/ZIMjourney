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
export const program: Program =
  modeOverride === 'short' || modeOverride === 'full'
    ? { ...base, program: { ...base.program, focusMode: modeOverride } }
    : base

/** Container colours for the task-row rib: ZIM's red dry boxes and its blue and cyan livery. */
export const boxColors: Record<BoxColor, { main: string; dark: string }> = {
  red: { main: 'var(--red-100)', dark: 'var(--wine-berry)' },
  cyan: { main: 'var(--cyan-100)', dark: 'var(--lochmara)' },
  blue: { main: 'var(--blue-100)', dark: 'var(--blue-80)' },
  'light-blue': { main: 'var(--blue-30)', dark: 'var(--blue-40)' },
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
