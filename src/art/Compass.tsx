/** Compass for the values task: ZIM Blue disc, white needle with a ZIM Cyan north half. */
import './art.css'

export function Compass({ size = 58 }: { size?: number }) {
  return (
    <svg className="compass" width={size} height={size} viewBox="0 0 64 64" aria-hidden="true" focusable="false">
      <circle cx="32" cy="32" r="30" fill="#002D72" />
      <circle cx="32" cy="32" r="23" fill="none" stroke="#335790" strokeWidth="1.5" />
      <g className="compass__needle">
        <path d="M32 10 L37 32 L32 54 L27 32 Z" fill="#FFFFFF" />
        <path d="M32 10 L37 32 L27 32 Z" fill="#009CDE" />
      </g>
      <circle cx="32" cy="32" r="3" fill="#002D72" />
    </svg>
  )
}
