import { useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react'
import { CheckIcon, ImageIcon } from '../../art/icons'
import { findTask, program } from '../../content/program'
import type { FocusTask as FocusTaskConfig, Session } from '../../content/schema'
import { animate, prefersReducedMotion, useBecameTrue } from '../../motion/motion'
import { navigate, paths } from '../../router'
import { isFocusItemDone } from '../../storage/completion'
import { emptyFocusItem, type FocusItem } from '../../storage/journal'
import { usePhotoUrl, useJournal } from '../../storage/JournalProvider'
import { t } from '../../strings.he'
import { TaskHeader } from './TaskHeader'
import { fieldDir } from '../../components/fieldDir'

export function FocusTask({ session, index, task }: { session: Session; index: number; task: FocusTaskConfig }) {
  const { getTask, setTask } = useJournal()
  const mode = program.program.focusMode
  const full = mode === 'full'
  const [tab, setTab] = useState(0)
  const tabsRef = useRef<HTMLDivElement>(null)

  const stored = getTask(session.n, task.id, 'focus')?.items ?? []
  const items: FocusItem[] = Array.from({ length: task.count }, (_, i) => stored[i] ?? emptyFocusItem())
  const item = items[tab]

  // Reminder strip: the photo and the values chosen earlier in this session.
  const photoTask = findTask(session, 'photo')
  const valuesTask = findTask(session, 'values')
  const photoKey = photoTask ? getTask(session.n, photoTask.id, 'photo')?.photoKey : undefined
  const photoUrl = usePhotoUrl(photoKey)
  const chosen = valuesTask ? (getTask(session.n, valuesTask.id, 'values')?.values ?? []).map((v) => v.trim()).filter(Boolean) : []
  const valuesTaskNo = valuesTask ? session.tasks.indexOf(valuesTask) + 1 : 0

  function update(patch: Partial<FocusItem>) {
    const next = items.map((it, i) => (i === tab ? { ...it, ...patch } : it))
    setTask(session.n, task.id, { type: 'focus', items: next })
  }

  function goTab(i: number, focusTab = false) {
    setTab(i)
    if (focusTab) tabsRef.current?.querySelectorAll<HTMLButtonElement>('[role="tab"]')[i]?.focus()
  }

  function onTabKey(e: KeyboardEvent) {
    // RTL: ArrowLeft moves forward.
    const step = e.key === 'ArrowLeft' ? 1 : e.key === 'ArrowRight' ? -1 : 0
    if (step) {
      e.preventDefault()
      goTab((tab + step + task.count) % task.count, true)
    } else if (e.key === 'Home' || e.key === 'End') {
      e.preventDefault()
      goTab(e.key === 'Home' ? 0 : task.count - 1, true)
    }
  }

  function next() {
    if (tab < task.count - 1) {
      setTab(tab + 1)
      tabsRef.current?.scrollIntoView({ block: 'start', behavior: prefersReducedMotion() ? 'auto' : 'smooth' })
    } else {
      navigate(paths.pass(session.n))
    }
  }

  const f = task.fields
  const panelId = `focus-panel-${task.id}`

  return (
    <main className="screen">
      <TaskHeader session={session} index={index} task={task} />
      <div className="screen-body focus">
        <div className="focus__reminder">
          <div className="focus__thumb">
            {photoUrl ? <img src={photoUrl} alt={photoTask?.titleHe ?? ''} /> : <ImageIcon size={22} className="focus__thumb-icon" />}
          </div>
          <div className="focus__reminder-text">
            {valuesTask && <p className="focus__reminder-label">{valuesTask.titleHe}</p>}
            <div className="tags">
              {chosen.length > 0 ? (
                chosen.map((v, i) => (
                  <span key={i} className="tag" dir="auto">
                    {v}
                  </span>
                ))
              ) : (
                <span className="empty-note">{t.valuesNone}</span>
              )}
            </div>
          </div>
        </div>

        <div ref={tabsRef} className="focus__tabs" role="tablist" aria-label={t.focusTabsLabel} onKeyDown={onTabKey}>
          {items.map((it, i) => (
            <button
              key={i}
              type="button"
              role="tab"
              id={`focus-tab-${i}`}
              className="focus__tab tap"
              aria-selected={i === tab}
              aria-controls={panelId}
              tabIndex={i === tab ? 0 : -1}
              onClick={() => goTab(i)}
            >
              {t.focusTab(i + 1)}
              <TabCheck done={isFocusItemDone(it, mode)} motionKey={`focus:${session.n}:${task.id}:${i}`} />
            </button>
          ))}
        </div>

        <div id={panelId} className="focus__panel" role="tabpanel" aria-labelledby={`focus-tab-${tab}`}>
          <label className="label">
            {`${f.focus.labelHe} ${tab + 1}`}
            <input
              className="fld"
              type="text"
              dir={fieldDir(item.focus)}
              placeholder={f.focus.placeholderHe}
              value={item.focus}
              onChange={(e) => update({ focus: e.target.value })}
            />
          </label>

          {full && (
            <>
              <label className="label">
                {f.success.labelHe}
                <textarea
                  className="fld"
                  rows={2}
                  dir={fieldDir(item.success)}
                  placeholder={f.success.placeholderHe}
                  value={item.success}
                  onChange={(e) => update({ success: e.target.value })}
                />
              </label>

              <div className="focus__values" role="group" aria-labelledby="focus-values-label">
                <p id="focus-values-label" className="focus__values-label">
                  {f.values.labelHe}
                </p>
                <div className="chips">
                  {chosen.length > 0 ? (
                    chosen.map((w) => {
                      const on = item.values.includes(w)
                      return (
                        <button
                          key={w}
                          type="button"
                          dir="auto"
                          className="chip chip--soft"
                          aria-pressed={on}
                          onClick={() => update({ values: on ? item.values.filter((x) => x !== w) : [...item.values, w] })}
                        >
                          {w}
                        </button>
                      )
                    })
                  ) : (
                    <span className="empty-note">{t.valuesWillAppear(valuesTaskNo)}</span>
                  )}
                </div>
              </div>

              <label className="label">
                {f.step.labelHe}
                <input
                  className="fld"
                  type="text"
                  dir={fieldDir(item.step)}
                  placeholder={f.step.placeholderHe}
                  value={item.step}
                  onChange={(e) => update({ step: e.target.value })}
                />
              </label>

              <label className="label">
                {f.stop.labelHe}
                <input
                  className="fld"
                  type="text"
                  dir={fieldDir(item.stop)}
                  placeholder={f.stop.placeholderHe}
                  value={item.stop}
                  onChange={(e) => update({ stop: e.target.value })}
                />
              </label>
            </>
          )}

          <button type="button" className="btn btn--primary focus__cta" onClick={next}>
            {tab < task.count - 1 ? t.focusNext : t.focusFinish}
          </button>
        </div>
      </div>
    </main>
  )
}

/** Small check on a focus tab; pops in when the tab becomes complete. */
function TabCheck({ done, motionKey }: { done: boolean; motionKey: string }) {
  const became = useBecameTrue(motionKey, done)
  const ref = useRef<HTMLSpanElement>(null)
  useLayoutEffect(() => {
    if (became) {
      animate(ref.current, [{ transform: 'scale(0)' }, { transform: 'scale(1.3)' }, { transform: 'scale(1)' }], {
        duration: 280,
        easing: 'ease-out',
      })
    }
  }, [became])
  if (!done) return null
  return (
    <span ref={ref} className="focus__tab-check">
      <CheckIcon size={14} strokeWidth={3} label={t.filledLabel} />
    </span>
  )
}
