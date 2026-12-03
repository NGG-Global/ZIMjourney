/** Completion rules (SPEC §2). Shared by the hub, the journey route and the pass. */
import type { FocusMode, Session, Task } from '../content/schema'
import type { FocusItem, SessionData, TaskData } from './journal'

const filled = (s: string | undefined) => !!s && s.trim().length > 0

export function isFocusItemDone(item: FocusItem | undefined, mode: FocusMode): boolean {
  if (!item || !filled(item.focus)) return false
  return mode === 'short' || filled(item.step)
}

export function isTaskDone(task: Task, data: TaskData | undefined, mode: FocusMode): boolean {
  if (!data || data.type !== task.type) return false
  switch (data.type) {
    case 'photo':
      return !!data.photoKey
    case 'values':
      return data.values.filter(filled).length === 3
    case 'text':
      return filled(data.text)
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
