import type { ReactNode } from 'react'
import { ValuesStrip } from './ValuesStrip'
import './NavyHeader.css'

/** ZIM Blue screen header (negative theme), closed by the values strip. */
export function NavyHeader({ children, className = '', introStrip = false }: { children: ReactNode; className?: string; introStrip?: boolean }) {
  return (
    <header className={`navy-header ${className}`} data-theme="negative">
      {children}
      <ValuesStrip className={`navy-header__strip ${introStrip ? 'values-strip--intro' : ''}`} />
    </header>
  )
}
