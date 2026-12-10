import { useRef } from 'react'
import { Compass } from '../../art/Compass'
import { useToast } from '../../components/Toast'
import { program } from '../../content/program'
import type { Session, ValuesTask as ValuesTaskConfig } from '../../content/schema'
import { animate } from '../../motion/motion'
import { goBack, paths } from '../../router'
import { useJournal } from '../../storage/JournalProvider'
import { t } from '../../strings.he'
import { TaskHeader } from './TaskHeader'
import { fieldDir } from '../../components/fieldDir'

type Three = [string, string, string]

export function ValuesTask({ session, index, task }: { session: Session; index: number; task: ValuesTaskConfig }) {
  const { getTask, setTask } = useJournal()
  const toast = useToast()
  const values: Three = getTask(session.n, task.id, 'values')?.values ?? ['', '', '']
  const badgeRefs = useRef<(HTMLSpanElement | null)[]>([])
  const inputRefs = useRef<(HTMLInputElement | null)[]>([])

  const save = (next: Three) => setTask(session.n, task.id, { type: 'values', values: next })

  function setSlot(i: number, v: string) {
    const next = values.slice() as Three
    next[i] = v
    save(next)
  }

  function pick(word: string) {
    const selected = values.indexOf(word)
    if (selected >= 0) {
      setSlot(selected, '')
      return
    }
    const slot = values.findIndex((v) => !v.trim())
    if (slot < 0) {
      toast.show(t.valuesFull)
      return
    }
    setSlot(slot, word)
    animate(badgeRefs.current[slot], [{ transform: 'scale(1)' }, { transform: 'scale(1.25)' }, { transform: 'scale(1)' }], {
      duration: 320,
      easing: 'ease-out',
    })
    animate(inputRefs.current[slot], [{ opacity: 0.35 }, { opacity: 1 }], { duration: 240, easing: 'ease-out' })
  }

  return (
    <main className="screen">
      <TaskHeader session={session} index={index} task={task} aside={<Compass />} />
      <div className="screen-body values">
        <div className="values__slots">
          {values.map((v, i) => (
            <label key={i} className="values__slot">
              <span
                ref={(el) => {
                  badgeRefs.current[i] = el
                }}
                className="values__badge"
                aria-hidden="true"
              >
                {i + 1}
              </span>
              <input
                ref={(el) => {
                  inputRefs.current[i] = el
                }}
                className="fld"
                type="text"
                dir={fieldDir(v)}
                maxLength={60}
                aria-label={t.valueSlotLabel(i + 1)}
                placeholder={task.inputPlaceholderHe}
                value={v}
                onChange={(e) => setSlot(i, e.target.value)}
              />
            </label>
          ))}
        </div>

        <p className="values__chips-label">{task.chipsLabelHe}</p>
        <div className="chips">
          {program.values.map((word) => (
            <button key={word} type="button" className="chip" dir="auto" aria-pressed={values.includes(word)} onClick={() => pick(word)}>
              {word}
            </button>
          ))}
        </div>

        <button type="button" className="btn btn--primary values__save" onClick={() => goBack(paths.session(session.n))}>
          {t.save}
        </button>
      </div>
    </main>
  )
}
