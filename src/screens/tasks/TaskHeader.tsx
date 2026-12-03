import type { ReactNode } from 'react'
import { BackButton } from '../../components/BackButton'
import type { Session, Task } from '../../content/schema'
import { paths } from '../../router'
import { t } from '../../strings.he'
import './tasks.css'

/** Light task-screen header: back, "משימה N מתוך M", title, intro. `aside` sits beside the title (e.g. the compass). */
export function TaskHeader({ session, index, task, aside }: { session: Session; index: number; task: Task; aside?: ReactNode }) {
  const eyebrow = t.taskOf(index + 1, session.tasks.length) + (task.screenNoteHe ? ` · ${task.screenNoteHe}` : '')
  const titleBlock = (
    <>
      <p className="eyebrow">{eyebrow}</p>
      <h1 className="screen-title">{task.screenTitleHe ?? task.titleHe}</h1>
    </>
  )
  return (
    <div className="screen-head">
      <BackButton fallback={paths.session(session.n)} label={t.backToSession} />
      {aside ? (
        <div className="task-head__row">
          <div className="task-head__titles">{titleBlock}</div>
          {aside}
        </div>
      ) : (
        titleBlock
      )}
      <p className={`screen-intro ${aside ? 'task-head__intro--after-row' : ''}`}>{task.introHe}</p>
    </div>
  )
}
