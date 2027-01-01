/**
 * Line icons, 24×24, stroke-based. Drawn to the ZIM Design System rule for UI glyphs
 * (1.5px stroke, round caps, ZIM Blue via currentColor); shapes from the approved mockup
 * where it has them. Decorative by default (aria-hidden); pass `label` to expose one.
 */
import type { ReactNode, SVGProps } from 'react'

type IconProps = { size?: number; strokeWidth?: number; label?: string } & Omit<SVGProps<SVGSVGElement>, 'children'>

function Icon({ size = 24, strokeWidth = 1.5, label, children, ...rest }: IconProps & { children: ReactNode }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      {...(label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true })}
      focusable="false"
      {...rest}
    >
      {children}
    </svg>
  )
}

/** Forward in RTL: points left. */
export const ChevronForward = (p: IconProps) => (
  <Icon {...p}>
    <path d="M15 6l-6 6 6 6" />
  </Icon>
)

/** Back in RTL: points right. */
export const ChevronBack = (p: IconProps) => (
  <Icon {...p}>
    <path d="M9 6l6 6-6 6" />
  </Icon>
)

export const CheckIcon = (p: IconProps) => (
  <Icon strokeWidth={2.6} {...p}>
    <path className="check-path" pathLength={1} d="M5 12.5l4.5 4.5L19 7.5" />
  </Icon>
)

export const CameraIcon = (p: IconProps) => (
  <Icon strokeWidth={1.5} {...p}>
    <path d="M4 8h3l2-3h6l2 3h3v11H4z" />
    <circle cx="12" cy="13" r="3.5" />
  </Icon>
)

export const ImageIcon = (p: IconProps) => (
  <Icon strokeWidth={1.5} {...p}>
    <rect x="3" y="3" width="18" height="18" rx="2" />
    <circle cx="9" cy="9" r="2" />
    <path d="M21 15l-5-5L5 21" />
  </Icon>
)

export const ExternalLinkIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M14 4h6v6" />
    <path d="M20 4l-9 9" />
    <path d="M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" />
  </Icon>
)

export const DownloadIcon = (p: IconProps) => (
  <Icon strokeWidth={2.2} {...p}>
    <path d="M12 4v11" />
    <path d="M7 10l5 5 5-5" />
    <path d="M5 20h14" />
  </Icon>
)

export const TicketIcon = (p: IconProps) => (
  <Icon strokeWidth={1.5} {...p}>
    <path d="M3 7h18v4a2 2 0 0 0 0 4v4H3v-4a2 2 0 0 0 0-4z" />
    <path d="M14 7v12" strokeDasharray="2 2" />
  </Icon>
)

export const LockIcon = (p: IconProps) => (
  <Icon strokeWidth={1.5} {...p}>
    <rect x="5" y="11" width="14" height="10" rx="2" />
    <path d="M8 11V8a4 4 0 0 1 8 0v3" />
  </Icon>
)

export const GearIcon = (p: IconProps) => (
  <Icon strokeWidth={1.5} {...p}>
    <circle cx="12" cy="12" r="3" />
    <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h0a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51h0a1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v0a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
  </Icon>
)

export const CloseIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M6 6l12 12" />
    <path d="M18 6L6 18" />
  </Icon>
)

/** iOS share glyph (box with an up arrow), used in the add-to-Home-Screen tip. */
export const ShareIcon = (p: IconProps) => (
  <Icon strokeWidth={1.5} {...p}>
    <path d="M12 3v12" />
    <path d="M8 7l4-4 4 4" />
    <path d="M6 11H5a1 1 0 0 0-1 1v8a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-8a1 1 0 0 0-1-1h-1" />
  </Icon>
)

export const PlusSquareIcon = (p: IconProps) => (
  <Icon strokeWidth={1.5} {...p}>
    <rect x="3" y="3" width="18" height="18" rx="3" />
    <path d="M12 8v8" />
    <path d="M8 12h8" />
  </Icon>
)

export const AlertIcon = (p: IconProps) => (
  <Icon strokeWidth={1.5} {...p}>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 7.5v5.5" />
    <path d="M12 16.5h.01" />
  </Icon>
)

export const PlusIcon = (p: IconProps) => (
  <Icon strokeWidth={2} {...p}>
    <path d="M12 5v14M5 12h14" />
  </Icon>
)

/* ── Team map profiles ── */
export const PersonIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M12 4a3.5 3.5 0 1 0 0 7a3.5 3.5 0 0 0 0-7M5 20c0-4 3-6 7-6s7 2 7 6M12 14v4" />
  </Icon>
)
export const CapIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M12 5L3 9.5l9 4.5 9-4.5zM7 12v4c1.5 1.6 8.5 1.6 10 0v-4M21 9.5V15" />
  </Icon>
)
export const StarIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M12 4l2.4 5 5.6.7-4.1 3.8 1.1 5.5-5-2.8-5 2.8 1.1-5.5L4 9.7 9.6 9z" />
  </Icon>
)
export const BatteryLowIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M3 8h15v8H3zM21 11v2M6 10.5v3" />
  </Icon>
)

/* ── Ideas for inspiration ── */
export const TrophyIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M8 4h8v6a4 4 0 0 1-8 0zM8 6H4.5c0 3 1.2 4.5 3.7 4.8M16 6h3.5c0 3-1.2 4.5-3.7 4.8M12 14v3M8.5 20h7M10 20c0-2 .7-3 2-3s2 1 2 3" />
  </Icon>
)
export const MegaphoneIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M4 10v4h3l9 4.5v-13L7 10zM7 14l1.2 5h2.3l-1-4M19 10c.7 1.2.7 2.8 0 4" />
  </Icon>
)
export const KeyIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M15.5 4a4.5 4.5 0 1 0 0 9a4.5 4.5 0 0 0 0-9M12.2 11.8L4 20M7 17l2.5 2.5M16.5 7.5h.01" />
  </Icon>
)
export const PeopleIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M9 5a3 3 0 1 0 0 6a3 3 0 0 0 0-6M3 19c0-3.5 2.4-5 6-5s6 1.5 6 5M16 5.5a2.7 2.7 0 0 1 0 5.2M17.5 14.3c2.3.5 3.5 2 3.5 4.7" />
  </Icon>
)
export const HeartIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M12 19.5C7 15.5 4 12.8 4 9.3A4.2 4.2 0 0 1 12 7.4a4.2 4.2 0 0 1 8 1.9c0 3.5-3 6.2-8 10.2z" />
  </Icon>
)
export const ChatIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M12 5c-4.7 0-8 2.7-8 6.3c0 2 1 3.7 2.7 4.8L6 20l4.2-2.5c.6.1 1.2.1 1.8.1c4.7 0 8-2.7 8-6.3S16.7 5 12 5M8.5 11.3h.01M12 11.3h.01M15.5 11.3h.01" />
  </Icon>
)
