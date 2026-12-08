import type { PromptCategoryId } from './prompt.ts'

export interface GalleryImageRecord {
  id: string
  name: string
  category: PromptCategoryId
  imageBlob: Blob
  originalFileName: string
  mimeType: string
  width: number
  height: number
  fileSize: number
  memo: string
  createdAt: string
  updatedAt: string
}

export interface GalleryImageFile {
  blob: Blob
  originalFileName: string
  mimeType: string
  width: number
  height: number
  fileSize: number
}

export interface GalleryFormValues {
  name: string
  category: PromptCategoryId
  memo: string
  image: GalleryImageFile | null
}

export type GallerySort = 'newest' | 'oldest' | 'name'

export type GalleryCategoryFilter = 'all' | PromptCategoryId
