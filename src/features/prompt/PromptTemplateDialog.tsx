import { useCallback, useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import {
  resolvePromptTemplate,
  type PromptOverrideMap,
} from '../../services/promptTemplateStore.ts'
import { defaultPromptTemplates } from '../../templates/index.ts'
import {
  PROMPT_CATEGORIES,
  isPromptCategoryId,
  type PromptCategoryId,
} from '../../types/prompt.ts'
import { containsNameToken } from './renderPrompt.ts'

const DISCARD_MESSAGE = '변경사항을 폐기할까요?'
const RESTORE_MESSAGE = '기본 프롬프트로 복원할까요?'

export function PromptTemplateDialog({
  initialCategoryId,
  overrides,
  onSave,
  onRestore,
  onClose,
}: {
  initialCategoryId: PromptCategoryId
  overrides: PromptOverrideMap
  onSave: (categoryId: PromptCategoryId, body: string) => void
  onRestore: (categoryId: PromptCategoryId) => void
  onClose: () => void
}) {
  const [categoryId, setCategoryId] = useState(initialCategoryId)
  const [draft, setDraft] = useState(
    () => resolvePromptTemplate(initialCategoryId, overrides).body,
  )
  const savedBody = resolvePromptTemplate(categoryId, overrides).body
  const dirty = draft !== savedBody
  const missingName = !containsNameToken(draft)

  const requestClose = useCallback(() => {
    if (dirty && !window.confirm(DISCARD_MESSAGE)) {
      return
    }

    onClose()
  }, [dirty, onClose])

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        requestClose()
      }
    }

    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [requestClose])

  function changeCategory(nextValue: string) {
    if (!isPromptCategoryId(nextValue) || nextValue === categoryId) {
      return
    }

    if (dirty && !window.confirm(DISCARD_MESSAGE)) {
      return
    }

    setCategoryId(nextValue)
    setDraft(resolvePromptTemplate(nextValue, overrides).body)
  }

  function save() {
    if (!containsNameToken(draft)) {
      return
    }

    onSave(categoryId, draft)
  }

  function restore() {
    if (!window.confirm(RESTORE_MESSAGE)) {
      return
    }

    onRestore(categoryId)
    setDraft(defaultPromptTemplates[categoryId])
  }

  return createPortal(
    <div
      className="modal-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          requestClose()
        }
      }}
    >
      <div
        className="modal-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="prompt-template-title"
      >
        <h2 id="prompt-template-title">프롬프트 원본 설정</h2>
        <p className="form-note">
          {'{{name}}'} 위치에 제작 대상 이름이 들어갑니다.
        </p>
        <label className="field" htmlFor="prompt-template-category">
          <span className="field-label">카테고리</span>
          <select
            id="prompt-template-category"
            className="select-input"
            value={categoryId}
            onChange={(event) => changeCategory(event.target.value)}
          >
            {PROMPT_CATEGORIES.map((category) => (
              <option key={category.id} value={category.id}>
                {category.label}
              </option>
            ))}
          </select>
        </label>
        <label className="field" htmlFor="prompt-template-body">
          <span className="field-label">프롬프트 원본</span>
          <textarea
            id="prompt-template-body"
            className="prompt-source"
            value={draft}
            spellCheck={false}
            onChange={(event) => setDraft(event.target.value)}
          />
        </label>
        {missingName ? (
          <p className="form-note" role="alert">
            프롬프트에 {'{{name}}'} 변수가 있어야 저장할 수 있습니다.
          </p>
        ) : null}
        <div className="modal-actions">
          <button
            type="button"
            className="action-button"
            disabled={missingName}
            onClick={save}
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
          <button type="button" className="action-button" onClick={restore}>
            기본값 복원
          </button>
        </div>
      </div>
    </div>,
    document.body,
  )
}
