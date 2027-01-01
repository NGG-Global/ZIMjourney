/** Read-only helpers for the team map, shared by the task, the plan and the pass. */
import type { TeamTask } from '../content/schema'
import { t } from '../strings.he'
import { motivatorsFor } from './completion'
import type { TeamMember } from './journal'

export const profileNames = (task: TeamTask, m: TeamMember) =>
  task.profiles
    .filter((p) => m.profiles.includes(p.id))
    .map((p) => p.labelHe)
    .join(' · ')

export const writtenActions = (m: TeamMember) => m.actions.map((a) => a.trim()).filter(Boolean)

const missingMotivators = (task: TeamTask, m: TeamMember) => motivatorsFor(task, m).filter((x) => m.levers[x.id] === 'missing')

/**
 * "יציבות · חסר ל־2 עובדים": what is missing for most people. Empty when nothing is
 * missing, or when more than two are tied: then there is no pattern to point at.
 */
export function teamInsight(task: TeamTask, members: TeamMember[]): string {
  const counts = new Map<string, number>()
  for (const m of members) for (const x of missingMotivators(task, m)) counts.set(x.labelHe, (counts.get(x.labelHe) ?? 0) + 1)
  const top = Math.max(0, ...counts.values())
  const labels = [...counts].filter(([, k]) => k === top).map(([label]) => label)
  return top === 0 || labels.length > 2 ? '' : t.teamInsight(labels.join(', '), top)
}

/** What the plan says is missing for one person. */
export function missingText(task: TeamTask, m: TeamMember): string {
  const motivators = motivatorsFor(task, m)
  if (motivators.length === 0 || motivators.some((x) => !m.levers[x.id])) return t.teamNotExamined
  const labels = missingMotivators(task, m).map((x) => x.labelHe)
  if (m.levers.other === 'missing') labels.push(m.otherText.trim() || task.copy.otherLabelHe)
  return labels.join(', ') || t.teamNothingMissing
}
