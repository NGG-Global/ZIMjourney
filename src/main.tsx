import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './styles/fonts.css'
import './styles/tokens.css'
import './styles/base.css'
import './styles/ui.css'
import './pwa/install'
import './pwa/update'
import { App } from './App'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

// Warm the export chunk while this version is current, so "save as image" still
// works if a new version is deployed while the journal is open. The service
// worker precaches it anyway, so this costs no extra download.
const warmExport = () => void import('html-to-image').catch(() => {})
if (typeof window.requestIdleCallback === 'function') window.requestIdleCallback(warmExport, { timeout: 4000 })
else setTimeout(warmExport, 2500) // Safari has no requestIdleCallback
