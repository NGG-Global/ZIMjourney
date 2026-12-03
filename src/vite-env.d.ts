/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Test builds only: force focusMode to cover both modes in Playwright. */
  readonly VITE_FOCUS_MODE_OVERRIDE?: 'full' | 'short'
}
