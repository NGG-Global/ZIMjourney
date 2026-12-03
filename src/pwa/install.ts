/**
 * Install support. Chrome on Android fires `beforeinstallprompt` once the app is
 * installable; we keep the event so the tip can offer a real install button.
 * Imported from main.tsx so the listener exists before the event can fire.
 */
import { useSyncExternalStore } from 'react'

export type InstallPromptEvent = Event & {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

let deferred: InstallPromptEvent | null = null
let installed = false
const listeners = new Set<() => void>()
const emit = () => listeners.forEach((l) => l())

window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault()
  deferred = e as InstallPromptEvent
  emit()
})
window.addEventListener('appinstalled', () => {
  installed = true
  deferred = null
  emit()
})

const subscribe = (l: () => void) => {
  listeners.add(l)
  return () => listeners.delete(l)
}

export function useInstallPrompt() {
  const evt = useSyncExternalStore(subscribe, () => deferred)
  const done = useSyncExternalStore(subscribe, () => installed)
  return { promptEvent: evt, installed: done }
}

export async function runInstallPrompt(): Promise<boolean> {
  if (!deferred) return false
  const evt = deferred
  deferred = null
  emit()
  await evt.prompt()
  const choice = await evt.userChoice
  return choice.outcome === 'accepted'
}

export type Platform = 'ios' | 'android' | 'other'

export function detectPlatform(): Platform {
  const ua = navigator.userAgent
  const iPadOS = navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1
  if (/iPhone|iPad|iPod/.test(ua) || iPadOS) return 'ios'
  if (/Android/i.test(ua)) return 'android'
  return 'other'
}
