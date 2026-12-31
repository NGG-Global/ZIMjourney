/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Test builds only: force focusMode to cover both modes in Playwright. */
  readonly VITE_FOCUS_MODE_OVERRIDE?: 'full' | 'short'
  /** Preview and test builds only: comma-separated session numbers to open. */
  readonly VITE_OPEN_SESSIONS_OVERRIDE?: string
}
