/**
 * Photo preparation (SPEC §2.4): decode with EXIF orientation applied,
 * downscale to at most 1600px on the long edge, re-encode as JPEG 0.85.
 */
const MAX_EDGE = 1600
const QUALITY = 0.85

/** Reads the EXIF Orientation tag (1–8) from a JPEG; 1 when absent or not a JPEG. */
export async function readExifOrientation(file: Blob): Promise<number> {
  try {
    const view = new DataView(await file.slice(0, 128 * 1024).arrayBuffer())
    if (view.getUint16(0) !== 0xffd8) return 1
    let offset = 2
    while (offset + 4 < view.byteLength) {
      const marker = view.getUint16(offset)
      const size = view.getUint16(offset + 2)
      if (marker === 0xffe1 && view.getUint32(offset + 4) === 0x45786966 /* "Exif" */) {
        const tiff = offset + 10
        const little = view.getUint16(tiff) === 0x4949
        const ifd = tiff + view.getUint32(tiff + 4, little)
        const entries = view.getUint16(ifd, little)
        for (let i = 0; i < entries; i++) {
          const entry = ifd + 2 + i * 12
          if (view.getUint16(entry, little) === 0x0112) return view.getUint16(entry + 8, little)
        }
        return 1
      }
      if ((marker & 0xff00) !== 0xff00) return 1
      offset += 2 + size
    }
  } catch {
    /* fall through */
  }
  return 1
}

type Decoded = { source: CanvasImageSource; width: number; height: number; dispose: () => void }

async function decodeWithBitmap(file: Blob): Promise<Decoded> {
  const bmp = await createImageBitmap(file, { imageOrientation: 'from-image' })
  return { source: bmp, width: bmp.width, height: bmp.height, dispose: () => bmp.close() }
}

async function decodeWithImage(file: Blob): Promise<Decoded> {
  const url = URL.createObjectURL(file)
  const img = new Image()
  img.src = url
  try {
    await img.decode()
  } catch (err) {
    URL.revokeObjectURL(url)
    throw err
  }
  return { source: img, width: img.naturalWidth, height: img.naturalHeight, dispose: () => URL.revokeObjectURL(url) }
}

export async function preparePhoto(file: Blob): Promise<Blob> {
  const orientation = await readExifOrientation(file)
  let decoded: Decoded
  try {
    decoded = await decodeWithBitmap(file)
  } catch {
    decoded = await decodeWithImage(file)
  }

  try {
    // Orientations 5–8 swap width and height. If the decoder left the image in
    // sensor orientation (landscape for a portrait shot), rotate it ourselves.
    const swaps = orientation >= 5 && orientation <= 8
    const rawLandscape = decoded.width > decoded.height
    const manualRotate = swaps && rawLandscape && decoded.width !== decoded.height ? orientation : 1

    const outW0 = manualRotate === 1 ? decoded.width : decoded.height
    const outH0 = manualRotate === 1 ? decoded.height : decoded.width
    const scale = Math.min(1, MAX_EDGE / Math.max(outW0, outH0))
    const outW = Math.max(1, Math.round(outW0 * scale))
    const outH = Math.max(1, Math.round(outH0 * scale))

    const canvas = document.createElement('canvas')
    canvas.width = outW
    canvas.height = outH
    const ctx = canvas.getContext('2d')
    if (!ctx) throw new Error('canvas unavailable')
    ctx.imageSmoothingQuality = 'high'

    const dw = Math.round(decoded.width * scale)
    const dh = Math.round(decoded.height * scale)
    // Standard EXIF orientation matrices, applied to the scaled raw image (dw × dh).
    switch (manualRotate) {
      case 5:
        ctx.transform(0, 1, 1, 0, 0, 0)
        break
      case 6:
        ctx.transform(0, 1, -1, 0, dh, 0)
        break
      case 7:
        ctx.transform(0, -1, -1, 0, dh, dw)
        break
      case 8:
        ctx.transform(0, -1, 1, 0, 0, dw)
        break
    }
    ctx.drawImage(decoded.source, 0, 0, dw, dh)

    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/jpeg', QUALITY))
    if (!blob) throw new Error('encode failed')
    return blob
  } finally {
    decoded.dispose()
  }
}
