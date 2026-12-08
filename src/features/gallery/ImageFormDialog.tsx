import { useCallback, useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { PROMPT_CATEGORIES, type PromptCategoryId } from '../../types/prompt.ts'
import type {
  GalleryFormValues,
  GalleryImageFile,
  GalleryImageRecord,
} from '../../types/gallery.ts'
import {
  formatFileSize,
  formatMimeType,
  formatResolution,
} from './formatImageInfo.ts'
import {
  GALLERY_SAVE_ERROR,
  GALLERY_UNREADABLE_FILE,
  GALLERY_UNSUPPORTED_FILE,
} from './messages.ts'
import { ImageFileError, readImageFile } from './readImageFile.ts'
import { useObjectUrl } from './useObjectUrl.ts'

export function ImageFormDialog({
  mode,
  image,
  onClose,
  onSubmit,
}: {
  mode: 'create' | 'edit'
  image: GalleryImageRecord | null
  onClose: () => void
  onSubmit: (values: GalleryFormValues) => Promise<void>
}) {
  const [name, setName] = useState(image?.name ?? '')
  const [category, setCategory] = useState<PromptCategoryId>(
    image?.category ?? PROMPT_CATEGORIES[0].id,
  )
  const [memo, setMemo] = useState(image?.memo ?? '')
  const [selected, setSelected] = useState<GalleryImageFile | null>(null)
  const [fileError, setFileError] = useState<string | null>(null)
  const [saveError, setSaveError] = useState<string | null>(null)
  const [reading, setReading] = useState(false)
  const [saving, setSaving] = useState(false)
  const previewBlob =
    selected?.blob ?? (fileError ? null : (image?.imageBlob ?? null))
  const previewUrl = useObjectUrl(previewBlob)
  const nameReady = name.trim().length > 0
  const fileReady = mode === 'edit' ? fileError === null : selected !== null
  const canSave = nameReady && fileReady && !reading && !saving

  const requestClose = useCallback(() => {
    if (saving) return
    onClose()
  }, [onClose, saving])

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        requestClose()
      }
    }

    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [requestClose])

  async function changeFile(file: File | null) {
    setSaveError(null)
    setSelected(null)
    setFileError(null)
    if (!file) return

    setReading(true)
    try {
      setSelected(await readImageFile(file))
    } catch (error) {
      setFileError(
        error instanceof ImageFileError && error.reason === 'unsupported'
          ? GALLERY_UNSUPPORTED_FILE
          : GALLERY_UNREADABLE_FILE,
      )
    } finally {
      setReading(false)
    }
  }

  async function save() {
    if (!canSave) return

    setSaving(true)
    setSaveError(null)
    try {
      await onSubmit({
        name: name.trim(),
        category,
        memo,
        image: selected,
      })
    } catch {
      setSaveError(GALLERY_SAVE_ERROR)
      setSaving(false)
    }
  }

  return createPortal(
    <div
      className="modal-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) requestClose()
      }}
    >
      <div
        className="modal-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="gallery-form-title"
      >
        <h2 id="gallery-form-title">
          {mode === 'create' ? '이미지 등록' : '이미지 수정'}
        </h2>
        <label className="field">
          <span className="field-label">이미지 이름</span>
          <input
            className="text-input"
            value={name}
            onChange={(event) => setName(event.target.value)}
          />
        </label>
        <label className="field">
          <span className="field-label">카테고리</span>
          <select
            className="select-input"
            value={category}
            onChange={(event) =>
              setCategory(event.target.value as PromptCategoryId)
            }
          >
            {PROMPT_CATEGORIES.map((item) => (
              <option key={item.id} value={item.id}>
                {item.label}
              </option>
            ))}
          </select>
        </label>
        <label className="field">
          <span className="field-label">이미지 파일</span>
          <input
            className="file-input"
            type="file"
            accept=".png,.jpg,.jpeg,.webp,image/png,image/jpeg,image/webp"
            onChange={(event) => {
              void changeFile(event.target.files?.[0] ?? null)
            }}
          />
        </label>
        {previewUrl ? (
          <div className="gallery-preview">
            <img src={previewUrl} alt="" />
          </div>
        ) : null}
        {selected ? (
          <p className="form-note">
            {formatResolution(selected.width, selected.height)} ·{' '}
            {formatMimeType(selected.mimeType)} ·{' '}
            {formatFileSize(selected.fileSize)} · {selected.originalFileName}
          </p>
        ) : null}
        {fileError ? (
          <p className="form-alert" role="alert">
            {fileError}
          </p>
        ) : null}
        <label className="field">
          <span className="field-label">메모</span>
          <textarea
            className="gallery-memo"
            value={memo}
            onChange={(event) => setMemo(event.target.value)}
          />
        </label>
        {saveError ? (
          <p className="form-alert" role="alert">
            {saveError}
          </p>
        ) : null}
        <div className="modal-actions">
          <button
            type="button"
            className="action-button"
            disabled={!canSave}
            onClick={() => {
              void save()
            }}
          >
            저장
          </button>
          <button
            type="button"
            className="action-button"
            onClick={requestClose}
          >
            취소
          </button>
        </div>
      </div>
    </div>,
    document.body,
  )
}
