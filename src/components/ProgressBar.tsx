import { useEffect, useState } from 'react'
import './ProgressBar.css'

/**
 * Thin progress bar. The fill is scaled (transform only) from the inline-start
 * edge; it grows from 0 on mount and animates on every change.
 */
export function ProgressBar({ done, total, label }: { done: number; total: number; label: string }) {
  const target = total > 0 ? Math.min(1, done / total) : 0
  const [shown, setShown] = useState(0)

  useEffect(() => {
    // Two frames so the browser paints the 0 state before transitioning.
    let r2 = 0
    const r1 = requestAnimationFrame(() => {
      r2 = requestAnimationFrame(() => setShown(target))
    })
    return () => {
      cancelAnimationFrame(r1)
      cancelAnimationFrame(r2)
    }
  }, [target])

  return (
    <div
      className="progress"
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={total}
      aria-valuenow={done}
    >
      <div className="progress__fill" style={{ transform: `scaleX(${shown})` }} />
    </div>
  )
}
