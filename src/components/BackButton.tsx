import { ChevronBack } from '../art/icons'
import { goBack } from '../router'
import './BackButton.css'

/** Back chevron (points right in RTL). Steps back in history, or goes to `fallback`. */
export function BackButton({ fallback, label, onNavy = false }: { fallback: string; label: string; onNavy?: boolean }) {
  return (
    <button type="button" className={`back-btn tap ${onNavy ? 'back-btn--navy' : ''}`} aria-label={label} onClick={() => goBack(fallback)}>
      <ChevronBack size={22} />
    </button>
  )
}
