import { useEffect } from 'react'
import { createPortal } from 'react-dom'
import { PROMPT_CATEGORY_LABELS } from '../../types/prompt.ts'
import type { GalleryImageRecord } from '../../types/gallery.ts'
import { downloadBlob } from './downloadImage.ts'
import {
  formatDateTime,
  formatFileSize,
  formatMimeType,
  formatResolution,
} from './formatImageInfo.ts'
import { useObjectUrl } from './useObjectUrl.ts'

export function ImageDetailDialog({
  image,
  onClose,
  onEdit,
  onDelete,
}: {
  image: GalleryImageRecord
  onClose: () => void
  onEdit: (image: GalleryImageRecord) => void
  onDelete: (image: GalleryImageRecord) => void
}) {
  const previewUrl = useObjectUrl(image.imageBlob)

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') onClose()
    }

    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [onClose])

  return createPortal(
    <div
      className="modal-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <div
        className="modal-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="gallery-detail-title"
      >
        <h2 id="gallery-detail-title">{image.name}</h2>
        <div className="gallery-detail-image">
          {previewUrl ? <img src={previewUrl} alt={image.name} /> : null}
        </div>
        <dl className="gallery-meta">
          <div>
            <dt>카테고리</dt>
            <dd>{PROMPT_CATEGORY_LABELS[image.category]}</dd>
          </div>
          <div>
            <dt>이미지 해상도</dt>
            <dd>{formatResolution(image.width, image.height)}</dd>
          </div>
          <div>
            <dt>파일 형식</dt>
            <dd>{formatMimeType(image.mimeType)}</dd>
          </div>
          <div>
            <dt>파일 용량</dt>
            <dd>{formatFileSize(image.fileSize)}</dd>
          </div>
          <div>
            <dt>원본 파일명</dt>
            <dd>{image.originalFileName}</dd>
          </div>
          <div>
            <dt>등록 날짜</dt>
            <dd>{formatDateTime(image.createdAt)}</dd>
          </div>
          <div>
            <dt>최종 수정 날짜</dt>
            <dd>{formatDateTime(image.updatedAt)}</dd>
          </div>
          <div>
            <dt>메모</dt>
            <dd>{image.memo || '없음'}</dd>
          </div>
        </dl>
        <div className="modal-actions">
          <button
            type="button"
            className="action-button"
            onClick={() =>
              downloadBlob(image.imageBlob, image.originalFileName)
            }
          >
            다운로드
          </button>
          <button
            type="button"
            className="action-button"
            onClick={() => onEdit(image)}
          >
            수정
          </button>
          <button
            type="button"
            className="action-button"
            onClick={() => onDelete(image)}
          >
            삭제
          </button>
          <button type="button" className="action-button" onClick={onClose}>
            닫기
          </button>
        </div>
      </div>
    </div>,
    document.body,
  )
}
