import { describe, expect, it } from 'vitest'
import { filterGalleryImages } from '../features/gallery/filterImages.ts'
import {
  formatFileSize,
  formatMimeType,
  formatResolution,
} from '../features/gallery/formatImageInfo.ts'
import {
  ImageFileError,
  mimeTypeForFile,
  readImageFile,
} from '../features/gallery/readImageFile.ts'
import { downloadBlob } from '../features/gallery/downloadImage.ts'
import { createMemoryGalleryRepository } from '../services/galleryRepository.ts'
import { createIndexedDbGalleryRepository } from '../services/indexedDbGalleryRepository.ts'
import type { GalleryImageRecord } from '../types/gallery.ts'
import { PROMPT_CATEGORIES } from '../types/prompt.ts'

function record(
  patch: Partial<GalleryImageRecord> & Pick<GalleryImageRecord, 'id' | 'name'>,
): GalleryImageRecord {
  return {
    category: 'character',
    imageBlob: new Blob(['pixels'], { type: 'image/png' }),
    originalFileName: `${patch.name}.png`,
    mimeType: 'image/png',
    width: 10,
    height: 20,
    fileSize: 6,
    memo: '',
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
    ...patch,
  }
}

describe('gallery filters', () => {
  const images = [
    record({
      id: 'a',
      name: 'Goblin',
      category: 'monster',
      createdAt: '2026-01-01T00:00:00.000Z',
    }),
    record({
      id: 'b',
      name: '기사',
      category: 'character',
      createdAt: '2026-03-01T00:00:00.000Z',
    }),
    record({
      id: 'c',
      name: '눈 마을',
      category: 'village',
      createdAt: '2026-02-01T00:00:00.000Z',
    }),
  ]

  it('keeps the shared categories and leaves 전체 out of them', () => {
    const labels: string[] = PROMPT_CATEGORIES.map((category) => category.label)
    expect(labels).toEqual([
      '캐릭터',
      '몬스터',
      '장비',
      '마을',
      '필드',
      '던전',
      '기타',
    ])
    expect(labels).not.toContain('전체')
  })

  it('searches part of a name without case sensitivity and combines the category', () => {
    expect(
      filterGalleryImages(images, {
        category: 'all',
        query: 'gob',
        sort: 'newest',
      }).map((image) => image.id),
    ).toEqual(['a'])

    expect(
      filterGalleryImages(images, {
        category: 'village',
        query: '마을',
        sort: 'newest',
      }).map((image) => image.id),
    ).toEqual(['c'])

    expect(
      filterGalleryImages(images, {
        category: 'character',
        query: 'gob',
        sort: 'newest',
      }),
    ).toEqual([])
  })

  it('sorts by newest, oldest, and name', () => {
    expect(
      filterGalleryImages(images, {
        category: 'all',
        query: '',
        sort: 'newest',
      }).map((image) => image.id),
    ).toEqual(['b', 'c', 'a'])
    expect(
      filterGalleryImages(images, {
        category: 'all',
        query: '',
        sort: 'oldest',
      }).map((image) => image.id),
    ).toEqual(['a', 'c', 'b'])
    expect(
      filterGalleryImages(images, {
        category: 'all',
        query: '',
        sort: 'name',
      }).map((image) => image.name),
    ).toEqual(['기사', '눈 마을', 'Goblin'])
  })
})

describe('image files', () => {
  it('accepts png, jpeg, and webp and rejects other types', () => {
    expect(
      mimeTypeForFile(new File(['a'], 'a.png', { type: 'image/png' })),
    ).toBe('image/png')
    expect(
      mimeTypeForFile(new File(['a'], 'a.jpg', { type: 'image/jpeg' })),
    ).toBe('image/jpeg')
    expect(mimeTypeForFile(new File(['a'], 'a.jpeg', { type: '' }))).toBe(
      'image/jpeg',
    )
    expect(
      mimeTypeForFile(new File(['a'], 'a.webp', { type: 'image/webp' })),
    ).toBe('image/webp')
    expect(
      mimeTypeForFile(new File(['a'], 'a.gif', { type: 'image/gif' })),
    ).toBeNull()
  })

  it('reads dimensions without replacing the original file', async () => {
    const file = new File([new Uint8Array([1, 2, 3, 4])], 'knight.png', {
      type: 'image/png',
    })
    const original = globalThis.createImageBitmap
    globalThis.createImageBitmap = async () =>
      ({
        width: 1254,
        height: 800,
        close() {},
      }) as ImageBitmap

    try {
      const info = await readImageFile(file)
      expect(info.blob).toBe(file)
      expect(info.width).toBe(1254)
      expect(info.height).toBe(800)
      expect(info.fileSize).toBe(4)
      expect(info.originalFileName).toBe('knight.png')
      expect(info.mimeType).toBe('image/png')
    } finally {
      globalThis.createImageBitmap = original
    }
  })

  it('rejects a file that cannot be decoded', async () => {
    const file = new File(['nope'], 'broken.png', { type: 'image/png' })
    const original = globalThis.createImageBitmap
    globalThis.createImageBitmap = async () => {
      throw new Error('decode')
    }

    try {
      await expect(readImageFile(file)).rejects.toBeInstanceOf(ImageFileError)
    } finally {
      globalThis.createImageBitmap = original
    }
  })

  it('formats resolution, type, and size', () => {
    expect(formatResolution(1254, 800)).toBe('1254 × 800')
    expect(formatMimeType('image/png')).toBe('PNG')
    expect(formatMimeType('image/jpeg')).toBe('JPEG')
    expect(formatFileSize(4)).toBe('4 B')
    expect(formatFileSize(1536)).toBe('1.5 KB')
  })
})

describe('gallery repository', () => {
  it('saves, updates, and removes records in memory', async () => {
    const repository = createMemoryGalleryRepository()
    const created = record({ id: '1', name: '검' })
    await repository.save(created)
    created.name = '창'
    created.updatedAt = '2026-04-01T00:00:00.000Z'
    await repository.save(created)

    const listed = await repository.list()
    expect(listed).toHaveLength(1)
    expect(listed[0]?.name).toBe('창')
    expect(listed[0]?.createdAt).toBe('2026-01-01T00:00:00.000Z')

    await repository.remove('1')
    expect(await repository.list()).toEqual([])
  })

  it('downloads the original blob under the original file name', async () => {
    const blob = new Blob(['original-bytes'], { type: 'image/png' })
    const created: string[] = []
    const revoked: string[] = []
    const originalCreate = URL.createObjectURL
    const originalRevoke = URL.revokeObjectURL
    URL.createObjectURL = () => {
      created.push('blob:original')
      return 'blob:original'
    }
    URL.revokeObjectURL = (url) => {
      revoked.push(String(url))
    }
    const clicks: string[] = []
    const originalClick = HTMLAnchorElement.prototype.click
    HTMLAnchorElement.prototype.click = function click() {
      clicks.push(this.download)
    }

    try {
      downloadBlob(blob, 'knight.png')
      await new Promise((resolve) => setTimeout(resolve, 0))
      expect(clicks).toEqual(['knight.png'])
      expect(created).toEqual(['blob:original'])
      expect(revoked).toEqual(['blob:original'])
    } finally {
      HTMLAnchorElement.prototype.click = originalClick
      URL.createObjectURL = originalCreate
      URL.revokeObjectURL = originalRevoke
    }
  })
})

describe('indexedDB gallery repository', () => {
  const hasIndexedDb = typeof indexedDB !== 'undefined'

  it.skipIf(!hasIndexedDb)(
    'keeps the blob after a new repository is opened',
    async () => {
      const first = createIndexedDbGalleryRepository()
      const blob = new Blob(['stored-pixels'], { type: 'image/webp' })
      await first.save(
        record({
          id: 'kept',
          name: '들판',
          imageBlob: blob,
          mimeType: 'image/webp',
        }),
      )

      const second = createIndexedDbGalleryRepository()
      const listed = await second.list()
      expect(listed.map((image) => image.id)).toEqual(['kept'])
      expect(listed[0]?.imageBlob).toBeInstanceOf(Blob)
      expect(await listed[0]?.imageBlob.text()).toBe('stored-pixels')

      await second.remove('kept')
      expect(await first.list()).toEqual([])
      await new Promise<void>((resolve, reject) => {
        const request = indexedDB.deleteDatabase('darkness-studio')
        request.onsuccess = () => resolve()
        request.onerror = () => reject(request.error)
        request.onblocked = () => resolve()
      })
    },
  )
})
