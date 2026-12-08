import { useEffect, useState } from 'react'

import type { GalleryRepository } from '../../services/galleryRepository.ts'
import type {
  GalleryCategoryFilter,
  GalleryFormValues,
  GalleryImageRecord,
  GallerySort,
} from '../../types/gallery.ts'
import {
  PROMPT_CATEGORIES,
  PROMPT_CATEGORY_LABELS,
} from '../../types/prompt.ts'
import { filterGalleryImages } from './filterImages.ts'
import { ImageDetailDialog } from './ImageDetailDialog.tsx'
import { ImageFormDialog } from './ImageFormDialog.tsx'
import {
  GALLERY_DELETE_CONFIRM,
  GALLERY_EMPTY,
  GALLERY_NO_MATCH,
  GALLERY_SAVE_ERROR,
} from './messages.ts'
import { useObjectUrl } from './useObjectUrl.ts'

const FILTERS: { id: GalleryCategoryFilter; label: string }[] = [
  { id: 'all', label: '전체' },
  ...PROMPT_CATEGORIES.map((category) => ({
    id: category.id,
    label: category.label,
  })),
]

export function GalleryBrowser({
  repository,
}: {
  repository: GalleryRepository
}) {
  const [images, setImages] = useState<GalleryImageRecord[]>([])
  const [ready, setReady] = useState(false)
  const [storageError, setStorageError] = useState<string | null>(null)
  const [category, setCategory] = useState<GalleryCategoryFilter>('all')
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState<GallerySort>('newest')
  const [formMode, setFormMode] = useState<'create' | 'edit' | null>(null)
  const [editing, setEditing] = useState<GalleryImageRecord | null>(null)
  const [detail, setDetail] = useState<GalleryImageRecord | null>(null)

  useEffect(() => {
    let cancelled = false

    async function load() {
      try {
        const next = await repository.list()
        if (!cancelled) setImages(next)
      } catch {
        if (!cancelled) setStorageError(GALLERY_SAVE_ERROR)
      } finally {
        if (!cancelled) setReady(true)
      }
    }

    void load()
    return () => {
      cancelled = true
    }
  }, [repository])

  const visible = filterGalleryImages(images, { category, query, sort })
  const hasImages = images.length > 0
  const filtering = category !== 'all' || query.trim().length > 0

  async function reload() {
    setImages(await repository.list())
  }

  async function submit(values: GalleryFormValues) {
    const now = new Date().toISOString()
    if (formMode === 'edit' && editing) {
      const next: GalleryImageRecord = {
        ...editing,
        name: values.name,
        category: values.category,
        memo: values.memo,
        updatedAt: now,
      }
      if (values.image) {
        next.imageBlob = values.image.blob
        next.originalFileName = values.image.originalFileName
        next.mimeType = values.image.mimeType
        next.width = values.image.width
        next.height = values.image.height
        next.fileSize = values.image.fileSize
      }
      await repository.save(next)
    } else {
      if (!values.image) return
      await repository.save({
        id: crypto.randomUUID(),
        name: values.name,
        category: values.category,
        imageBlob: values.image.blob,
        originalFileName: values.image.originalFileName,
        mimeType: values.image.mimeType,
        width: values.image.width,
        height: values.image.height,
        fileSize: values.image.fileSize,
        memo: values.memo,
        createdAt: now,
        updatedAt: now,
      })
    }

    setFormMode(null)
    setEditing(null)
    setStorageError(null)
    await reload()
  }

  async function remove(image: GalleryImageRecord) {
    if (!window.confirm(GALLERY_DELETE_CONFIRM)) return

    try {
      await repository.remove(image.id)
      setDetail(null)
      setStorageError(null)
      await reload()
    } catch {
      setStorageError(GALLERY_SAVE_ERROR)
    }
  }

  return (
    <div className="gallery">
      <button
        type="button"
        className="action-button gallery-register"
        onClick={() => {
          setEditing(null)
          setFormMode('create')
        }}
      >
        이미지 등록
      </button>
      <div className="choice-group" role="group" aria-label="카테고리">
        {FILTERS.map((item) => (
          <button
            key={item.id}
            type="button"
            className={category === item.id ? 'choice is-selected' : 'choice'}
            aria-pressed={category === item.id}
            onClick={() => setCategory(item.id)}
          >
            {item.label}
          </button>
        ))}
      </div>
      <div className="gallery-tools">
        <label className="field gallery-search">
          <span className="field-label">이미지 이름</span>
          <input
            className="text-input"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </label>
        <label className="field gallery-sort">
          <span className="field-label">정렬</span>
          <select
            className="select-input"
            value={sort}
            onChange={(event) => setSort(event.target.value as GallerySort)}
          >
            <option value="newest">최신 등록순</option>
            <option value="oldest">오래된 등록순</option>
            <option value="name">이름순</option>
          </select>
        </label>
      </div>
      {ready ? (
        <p className="gallery-count">이미지 {visible.length}개</p>
      ) : null}
      {storageError ? (
        <p className="form-alert" role="alert">
          {storageError}
        </p>
      ) : null}
      {ready && !storageError && visible.length === 0 ? (
        <p className="gallery-empty">
          {filtering && hasImages ? GALLERY_NO_MATCH : GALLERY_EMPTY}
        </p>
      ) : null}
      <div className="gallery-grid">
        {visible.map((image) => (
          <GalleryCard key={image.id} image={image} onOpen={setDetail} />
        ))}
      </div>
      {formMode ? (
        <ImageFormDialog
          mode={formMode}
          image={editing}
          onClose={() => {
            setFormMode(null)
            setEditing(null)
          }}
          onSubmit={submit}
        />
      ) : null}
      {detail ? (
        <ImageDetailDialog
          image={detail}
          onClose={() => setDetail(null)}
          onEdit={(image) => {
            setDetail(null)
            setEditing(image)
            setFormMode('edit')
          }}
          onDelete={(image) => {
            void remove(image)
          }}
        />
      ) : null}
    </div>
  )
}

function GalleryCard({
  image,
  onOpen,
}: {
  image: GalleryImageRecord
  onOpen: (image: GalleryImageRecord) => void
}) {
  const url = useObjectUrl(image.imageBlob)
  const label = PROMPT_CATEGORY_LABELS[image.category]

  return (
    <button
      type="button"
      className="gallery-card"
      aria-label={`${image.name} ${label}`}
      onClick={() => onOpen(image)}
    >
      <span className="gallery-thumb">
        {url ? <img src={url} alt="" /> : null}
      </span>
      <span className="gallery-card-name">{image.name}</span>
      <span className="gallery-card-category">{label}</span>
    </button>
  )
}
