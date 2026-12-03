/**
 * Program content. content/program.json is validated against ./schema.ts at build
 * time (vite.config.ts), so the runtime only needs the types.
 */
import raw from '../../content/program.json'
import type { BoxColor, Program, Session } from './schema'

export const program = raw as unknown as Program

export const boxColorVar: Record<BoxColor, string> = {
  orange: 'var(--box-orange)',
  teal: 'var(--box-teal)',
  sand: 'var(--box-sand)',
  steel: 'var(--box-steel)',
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

export type { Program, Session } from './schema'
