/** Small motion helpers. Every effect checks reduced motion first. */
import { useEffect, useRef } from 'react'

const rmQuery = typeof window !== 'undefined' ? window.matchMedia('(prefers-reduced-motion: reduce)') : null

export const prefersReducedMotion = () => rmQuery?.matches ?? false

/** Web Animations API wrapper that does nothing under reduced motion. */
export function animate(
  el: Element | null | undefined,
  keyframes: Keyframe[] | PropertyIndexedKeyframes,
  options: KeyframeAnimationOptions,
): Animation | null {
  if (!el || prefersReducedMotion() || typeof el.animate !== 'function') return null
  return el.animate(keyframes, options)
}

/**
 * Remembers boolean states across screen mounts (module scope), so a component
 * can tell that something *became* true since it was last shown, e.g. a task
 * that was completed on its own screen and is now seen again in the hub.
 */
const seen = new Map<string, boolean>()

/** True only on the render where `value` flips from false to true for `key`. */
export function useBecameTrue(key: string, value: boolean): boolean {
  const prev = seen.get(key)
  const became = value && prev === false
  useEffect(() => {
    seen.set(key, value)
  }, [key, value])
  return became
}

/** Runs once per page load for `key` (e.g. the journey route's first-view intro). */
const onceKeys = new Set<string>()
export function useFirstTime(key: string): boolean {
  const first = useRef(!onceKeys.has(key))
  useEffect(() => {
    onceKeys.add(key)
  }, [key])
  return first.current
}
