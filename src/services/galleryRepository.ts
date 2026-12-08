import type { GalleryImageRecord } from '../types/gallery.ts'

export interface GalleryRepository {
  list(): Promise<GalleryImageRecord[]>
  save(record: GalleryImageRecord): Promise<void>
  remove(id: string): Promise<void>
}

export function createMemoryGalleryRepository(
  initial: GalleryImageRecord[] = [],
): GalleryRepository {
  const records = new Map(initial.map((record) => [record.id, record]))

  return {
    async list() {
      return [...records.values()]
    },
    async save(record) {
      records.set(record.id, record)
    },
    async remove(id) {
      records.delete(id)
    },
  }
}
