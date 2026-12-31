import { ChevronForward, ExternalLinkIcon } from '../art/icons'
import doneIcon from '../art/zim/commendable-grade.svg'
import graphIcon from '../art/zim/graph-120x120.svg'
import { BackButton } from '../components/BackButton'
import { ProgressBar } from '../components/ProgressBar'
import { TaskBadge } from '../components/TaskBadge'
import { boxColors, currentSession, getSession, isPlaceholderUrl, program } from '../content/program'
import { navigate, paths } from '../router'
import { isTaskDone, sessionProgress } from '../storage/completion'
import { useJournal } from '../storage/JournalProvider'
import { t } from '../strings.he'
import './SessionScreen.css'

export function SessionScreen({ n }: { n: number }) {
  const { journal, setChecklist } = useJournal()
  const session = getSession(n)
  if (!session) return null
  const mode = program.program.focusMode
  const data = journal?.sessions[n]
  const progress = sessionProgress(session, data, mode)
  const current = currentSession()
  // Once a later session opens, My journey links to that session's pass, so this one needs its own link.
  const isPast = !!current && n < current.n

  return (
    <main className="screen session">
      <div className="screen-head session__head">
        <BackButton fallback={paths.journey()} label={t.backToJourney} />
        <p className="session__eyebrow eyebrow--en" dir="ltr">
          {t.sessionLabelEn(session.n, session.en)}
        </p>
        <h1 className="session__title">{session.he}</h1>
        <p className="session__line">{t.sessionTasksLine(session.tasks.length)}</p>
        <ProgressBar done={progress.done} total={progress.total} label={t.progressLabel(session.n)} />
      </div>

      <div className="session__body">
        <ul className="session__tasks">
          {session.tasks.map((task, i) => {
            const done = isTaskDone(task, data?.tasks[task.id], mode)
            const box = boxColors[task.box]
            return (
              <li key={task.id}>
                <button type="button" className="task-row tap" onClick={() => navigate(paths.task(n, task.id))}>
                  <span className="task-row__main">
                    <TaskBadge n={i + 1} done={done} motionKey={`task:${n}:${task.id}`} />
                    <span className="task-row__text">
                      <span className="task-row__title">
                        {task.titleHe}
                        {task.tagHe && <span className="tag tag--cyan">{task.tagHe}</span>}
                      </span>
                      <span className="task-row__desc">{task.descHe}</span>
                    </span>
                  </span>
                  <span
                    className="task-row__rib"
                    aria-hidden="true"
                    style={{ background: `repeating-linear-gradient(180deg, ${box.main} 0 5px, ${box.dark} 5px 7px)` }}
                  />
                </button>
              </li>
            )
          })}
        </ul>

        {progress.complete && (
          <div className="session__done" role="status" data-theme="negative">
            <div className="session__done-top">
              <span className="session__done-disc" aria-hidden="true">
                <img src={doneIcon} alt="" width={48} height={48} />
              </span>
              <div>
                <p className="session__done-title">{t.allDoneTitle}</p>
                <p className="session__done-body">{t.allDoneBody}</p>
              </div>
            </div>
            <button type="button" className="btn btn--primary session__done-cta" onClick={() => navigate(paths.pass(n))}>
              {t.allDoneCta}
              <ChevronForward size={18} strokeWidth={2} />
            </button>
          </div>
        )}

        {isPast && !progress.complete && (
          <button type="button" className="btn btn--secondary" onClick={() => navigate(paths.pass(n))}>
            {t.sessionPassCta}
          </button>
        )}

        {session.groupActivities.length > 0 && (
          <section className="session__group" aria-labelledby="group-label">
            <p id="group-label" className="section-label">
              {t.groupActivitiesLabel}
            </p>
            {session.groupActivities.map((a) =>
              isPlaceholderUrl(a.url) ? (
                <div key={a.id} className="activity-row activity-row--pending">
                  <img src={graphIcon} alt="" className="activity-row__glyph" width={56} height={56} />
                  <span className="activity-row__text">
                    <span className="activity-row__title">{a.titleHe}</span>
                    <span className="activity-row__desc">{a.descHe}</span>
                    <span className="activity-row__soon">{t.activityComingSoon}</span>
                  </span>
                </div>
              ) : (
                <a key={a.id} className="activity-row tap" href={a.url} target="_blank" rel="noopener noreferrer">
                  <img src={graphIcon} alt="" className="activity-row__glyph" width={56} height={56} />
                  <span className="activity-row__text">
                    <span className="activity-row__title">{a.titleHe}</span>
                    <span className="activity-row__desc">{a.descHe}</span>
                  </span>
                  <ExternalLinkIcon size={18} className="activity-row__icon" />
                  <span className="visually-hidden">{t.opensInNewTab}</span>
                </a>
              ),
            )}
          </section>
        )}

        {session.checklist.length > 0 && (
          <section className="checklist card" aria-labelledby="checklist-title">
            <span className="rule" aria-hidden="true" />
            {session.checklistTitleEn && (
              <p className="checklist__en eyebrow--en" dir="ltr">
                {session.checklistTitleEn}
              </p>
            )}
            <h2 id="checklist-title" className="checklist__title">
              {session.checklistTitleHe}
            </h2>
            <div className="checklist__items">
              {session.checklist.map((item, i) => (
                <label key={i} className="checklist__item">
                  <input
                    className="ck"
                    type="checkbox"
                    checked={!!data?.checklist[i]}
                    onChange={(e) => setChecklist(n, i, e.target.checked)}
                  />
                  <span>{item}</span>
                </label>
              ))}
            </div>
          </section>
        )}
      </div>
    </main>
  )
}
