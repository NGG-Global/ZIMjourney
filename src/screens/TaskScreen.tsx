import { getSession } from '../content/program'
import { FocusTask } from './tasks/FocusTask'
import { PhotoTask } from './tasks/PhotoTask'
import { TeamTask } from './tasks/TeamTask'
import { TextTask } from './tasks/TextTask'
import { ValuesTask } from './tasks/ValuesTask'

/** Renders the generic component for the task's type, from config. */
export function TaskScreen({ n, taskId, view }: { n: number; taskId: string; view?: string }) {
  const session = getSession(n)
  const index = session?.tasks.findIndex((x) => x.id === taskId) ?? -1
  if (!session || index < 0) return null
  const task = session.tasks[index]
  const common = { session, index }
  switch (task.type) {
    case 'photo':
      return <PhotoTask {...common} task={task} />
    case 'values':
      return <ValuesTask {...common} task={task} />
    case 'text':
      return <TextTask {...common} task={task} />
    case 'focus':
      return <FocusTask {...common} task={task} />
    case 'team':
      return <TeamTask {...common} task={task} view={view} />
  }
}
