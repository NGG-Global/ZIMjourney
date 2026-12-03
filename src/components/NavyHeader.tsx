import type { ReactNode } from 'react'
import { WaveEdge } from '../art/WaveEdge'
import './NavyHeader.css'

/** Navy screen header that ends in the drifting wave edge. */
export function NavyHeader({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <header className={`navy-header ${className}`}>
      {children}
      <WaveEdge />
    </header>
  )
}
