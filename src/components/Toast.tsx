import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { prefersReducedMotion } from '../motion/motion'
import './Toast.css'

type ToastApi = { show: (message: string) => void }
const ToastContext = createContext<ToastApi>({ show: () => {} })

export const useToast = () => useContext(ToastContext)

const VISIBLE_MS = 2600
const LEAVE_MS = 200

/** Dark navy toast at the bottom; slides up 12px + fades in, leaves the same way. */
export function ToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<{ id: number; text: string; leaving: boolean } | null>(null)
  const timers = useRef<number[]>([])

  const clearTimers = () => {
    timers.current.forEach((t) => window.clearTimeout(t))
    timers.current = []
  }

  const show = useCallback((text: string) => {
    clearTimers()
    const id = Date.now()
    setToast({ id, text, leaving: false })
    const leaveAfter = prefersReducedMotion() ? 0 : LEAVE_MS
    timers.current.push(
      window.setTimeout(() => setToast((t) => (t && t.id === id ? { ...t, leaving: true } : t)), VISIBLE_MS),
      window.setTimeout(() => setToast((t) => (t && t.id === id ? null : t)), VISIBLE_MS + leaveAfter),
    )
  }, [])

  useEffect(() => clearTimers, [])
  const api = useMemo(() => ({ show }), [show])

  return (
    <ToastContext.Provider value={api}>
      {children}
      {/* The live region stays mounted so screen readers announce each new message. */}
      <div className="toast-region" role="status" aria-live="polite">
        {toast && (
          <div key={toast.id} className={`toast ${toast.leaving ? 'toast--leaving' : ''}`}>
            {toast.text}
          </div>
        )}
      </div>
    </ToastContext.Provider>
  )
}
