/** Completion rules (SPEC §2). Shared by the hub, the journey route and the pass. */
import type { FocusMode, Session, Task, TeamTask } from '../content/schema'
import type { FocusItem, SessionData, TaskData, TeamMember } from './journal'

const filled = (s: string | undefined) => !!s && s.trim().length > 0

export function isFocusItemDone(item: FocusItem | undefined, mode: FocusMode): boolean {
  if (!item || !filled(item.focus)) return false
  return mode === 'short' || filled(item.step)
}

/** An action that is only a tapped topic ("הכרה:") still needs to be written. */
export const hasAction = (m: TeamMember) => filled(m.action) && !m.action.trim().endsWith(':')

/** The three steps for one person: profile, every lever, action. */
export function memberSteps(task: TeamTask, m: TeamMember): number {
  const profile = task.profiles.some((p) => m.profiles.includes(p.id))
  const levers = task.levers.every((l) => m.levers[l.id])
  return Number(profile) + Number(levers) + Number(hasAction(m))
}
export const isMemberDone = (task: TeamTask, m: TeamMember) => memberSteps(task, m) === 3

export function isTaskDone(task: Task, data: TaskData | undefined, mode: FocusMode): boolean {
  if (!data || data.type !== task.type) return false
  switch (data.type) {
    case 'photo':
      return !!data.photoKey
    case 'values':
      return data.values.filter(filled).length === 3
    case 'text':
      return filled(data.text)
    case 'team': {
      if (task.type !== 'team' || data.members.length === 0) return false
      const picked = data.members.filter((m) => m.first).length
      return data.members.every((m) => isMemberDone(task, m)) && picked === Math.min(task.firstPicks, data.members.length)
    }
    case 'focus': {
      const count = task.type === 'focus' ? task.count : 0
      return Array.from({ length: count }, (_, i) => data.items[i]).every((it) => isFocusItemDone(it, mode))
    }
  }
}

export function sessionProgress(session: Session, data: SessionData | undefined, mode: FocusMode) {
  const total = session.tasks.length
  const done = session.tasks.filter((task) => isTaskDone(task, data?.tasks[task.id], mode)).length
  return { done, total, complete: total > 0 && done === total }
}
