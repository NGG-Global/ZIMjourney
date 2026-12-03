/**
 * Tiny localStorage flags. They live outside IndexedDB on purpose: if the
 * browser clears the journal but keeps these, we can tell the participant
 * that their data was probably removed (SPEC §5).
 */
const PREFIX = 'zim:'
export const FLAG_VISITED = 'visited'
export const FLAG_INSTALL_TIP = 'installTipDismissed'

export function getFlag(name: string): boolean {
  try {
    return window.localStorage.getItem(PREFIX + name) === '1'
  } catch {
    return false
  }
}

export function setFlag(name: string, on = true) {
  try {
    if (on) window.localStorage.setItem(PREFIX + name, '1')
    else window.localStorage.removeItem(PREFIX + name)
  } catch {
    /* storage unavailable (private mode); flags are best-effort */
  }
}

export function clearFlags() {
  try {
    Object.keys(window.localStorage)
      .filter((k) => k.startsWith(PREFIX))
      .forEach((k) => window.localStorage.removeItem(k))
  } catch {
    /* ignore */
  }
}
