import type { Session, TextTask as TextTaskConfig } from '../../content/schema'
import { goBack, paths } from '../../router'
import { useJournal } from '../../storage/JournalProvider'
import { t } from '../../strings.he'
import { TaskHeader } from './TaskHeader'
import { fieldDir } from '../../components/fieldDir'

export function TextTask({ session, index, task }: { session: Session; index: number; task: TextTaskConfig }) {
  const { getTask, setTask } = useJournal()
  const text = getTask(session.n, task.id, 'text')?.text ?? ''
  const fieldId = `text-${session.n}-${task.id}`

  return (
    <main className="screen">
      <TaskHeader session={session} index={index} task={task} />
      <div className="screen-body">
        <div className="prompt-card" data-theme="negative">
          <label htmlFor={fieldId} className="prompt-card__label">
            {task.promptHe}
          </label>
          <textarea
            id={fieldId}
            className="fld prompt-card__field"
            rows={5}
            dir={fieldDir(text)}
            placeholder={task.placeholderHe}
            value={text}
            onChange={(e) => setTask(session.n, task.id, { type: 'text', text: e.target.value })}
          />
        </div>
        <button type="button" className="btn btn--primary" onClick={() => goBack(paths.session(session.n))}>
          {t.save}
        </button>
      </div>
    </main>
  )
}
