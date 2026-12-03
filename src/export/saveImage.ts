/**
 * Save the Journey pass as an image (SPEC §4).
 * Render at 2× with html-to-image once fonts and photos are ready, then hand the
 * PNG to the share sheet (iOS/Android "Save Image") or download it.
 * html-to-image is loaded only when needed, to keep the first load small.
 */
import { detectPlatform } from '../pwa/install'

export type SaveOutcome = 'shared' | 'downloaded' | 'cancelled'

export async function renderNodeToPng(node: HTMLElement, background: string): Promise<Blob> {
  await document.fonts.ready
  await Promise.all(Array.from(node.querySelectorAll('img')).map((img) => img.decode().catch(() => undefined)))
  const { toBlob } = await import('html-to-image')
  const options = { pixelRatio: 2, backgroundColor: background, cacheBust: false }
  node.dataset.exporting = 'true'
  try {
    let blob = await toBlob(node, options)
    // Precaution: WebKit can drop images from the first render of an SVG
    // foreignObject; a second pass uses the now-decoded copies.
    if (detectPlatform() === 'ios' || isDesktopSafari()) blob = await toBlob(node, options)
    if (!blob) throw new Error('render failed')
    return blob
  } finally {
    delete node.dataset.exporting
  }
}

function isDesktopSafari() {
  const ua = navigator.userAgent
  return /Safari/.test(ua) && !/Chrome|Chromium|CriOS|Edg|OPR|Android/.test(ua)
}

/** Share sheet when the browser can share files, download otherwise. */
export async function deliverPng(blob: Blob, filename: string, title: string): Promise<SaveOutcome> {
  const file = new File([blob], filename, { type: 'image/png' })
  if (navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file], title })
      return 'shared'
    } catch (err) {
      if ((err as DOMException)?.name === 'AbortError') return 'cancelled'
      throw err
    }
  }
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.rel = 'noopener'
  document.body.appendChild(a)
  a.click()
  a.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 4000)
  return 'downloaded'
}
