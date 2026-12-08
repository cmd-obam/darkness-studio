import type { GalleryImageFile } from '../../types/gallery.ts'

const MIME_BY_EXTENSION: Record<string, string> = {
  png: 'image/png',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  webp: 'image/webp',
}

export class ImageFileError extends Error {
  readonly reason: 'unsupported' | 'unreadable'

  constructor(reason: 'unsupported' | 'unreadable') {
    super(reason)
    this.reason = reason
  }
}

function extensionOf(fileName: string): string {
  const extension = fileName.split('.').pop()?.toLowerCase() ?? ''
  return extension
}

export function mimeTypeForFile(file: File): string | null {
  if (file.type === 'image/png' || file.type === 'image/webp') {
    return file.type
  }
  if (file.type === 'image/jpeg' || file.type === 'image/jpg') {
    return 'image/jpeg'
  }
  if (file.type && file.type !== 'application/octet-stream') {
    return null
  }

  return MIME_BY_EXTENSION[extensionOf(file.name)] ?? null
}

export async function readImageFile(file: File): Promise<GalleryImageFile> {
  const mimeType = mimeTypeForFile(file)
  if (!mimeType) {
    throw new ImageFileError('unsupported')
  }

  let width: number
  let height: number
  try {
    const bitmap = await createImageBitmap(file)
    width = bitmap.width
    height = bitmap.height
    bitmap.close()
  } catch {
    throw new ImageFileError('unreadable')
  }

  if (!width || !height) {
    throw new ImageFileError('unreadable')
  }

  return {
    blob: file,
    originalFileName: file.name,
    mimeType,
    width,
    height,
    fileSize: file.size,
  }
}
