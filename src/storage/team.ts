/** Read-only helpers for the team map, shared by the task, the plan and the pass. */
import type { TeamTask } from '../content/schema'
import { t } from '../strings.he'
import type { TeamMember } from './journal'

export const profileNames = (task: TeamTask, m: TeamMember) =>
  task.profiles
    .filter((p) => m.profiles.includes(p.id))
    .map((p) => p.labelHe)
    .join(' · ')

/** "משמעות · 4 מתוך 6": the lever (or levers, on a tie) missing for most people; empty when nothing is missing. */
export function teamInsight(task: TeamTask, members: TeamMember[]): string {
  const counts = task.levers.map((l) => ({ label: l.labelHe, k: members.filter((m) => m.levers[l.id] === 'missing').length }))
  const top = Math.max(0, ...counts.map((c) => c.k))
  if (top === 0) return ''
  return t.teamInsight(counts.filter((c) => c.k === top).map((c) => c.label).join(', '), top, members.length)
}

/** What the plan says is missing for one person. */
export function missingText(task: TeamTask, m: TeamMember): string {
  if (task.levers.some((l) => !m.levers[l.id])) return t.teamNotExamined
  return task.levers.filter((l) => m.levers[l.id] === 'missing').map((l) => l.labelHe).join(', ') || t.teamNothingMissing
}
