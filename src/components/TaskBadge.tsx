import { useLayoutEffect, useRef } from 'react'
import { CheckIcon } from '../art/icons'
import { animate, useBecameTrue } from '../motion/motion'
import { t } from '../strings.he'
import './TaskBadge.css'

/**
 * Number circle on a task row. Turns into a navy circle with a check when the
 * task is done; if it became done since the hub was last shown, the circle
 * bounces (1 → 1.15 → 1) and the check draws in.
 */
export function TaskBadge({ n, done, motionKey }: { n: number; done: boolean; motionKey: string }) {
  const became = useBecameTrue(motionKey, done)
  const ref = useRef<HTMLSpanElement>(null)

  useLayoutEffect(() => {
    if (!became || !ref.current) return
    animate(ref.current, [{ transform: 'scale(1)' }, { transform: 'scale(1.15)' }, { transform: 'scale(1)' }], {
      duration: 300,
      easing: 'ease-out',
      delay: 180,
    })
    animate(ref.current.querySelector('.check-path'), [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], {
      duration: 320,
      easing: 'ease-out',
      delay: 260,
      fill: 'backwards',
    })
  }, [became])

  return (
    <span ref={ref} className={`task-badge ${done ? 'task-badge--done' : ''}`}>
      {done ? <CheckIcon size={18} label={t.doneLabel} /> : <span aria-hidden="true">{n}</span>}
    </span>
  )
}
