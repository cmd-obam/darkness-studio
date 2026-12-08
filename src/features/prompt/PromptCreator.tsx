import { useEffect, useRef, useState } from 'react'
import {
  clearPromptOverride,
  readPromptOverrides,
  resolvePromptTemplate,
  writePromptOverride,
  type PromptOverrideMap,
} from '../../services/promptTemplateStore.ts'
import {
  PROMPT_CATEGORIES,
  findPromptCategory,
  type PromptCategoryId,
} from '../../types/prompt.ts'
import { copyText } from '../../utils/copyText.ts'
import { PromptTemplateDialog } from './PromptTemplateDialog.tsx'
import {
  isPromptRegistered,
  promptCharacterCount,
  renderPromptTemplate,
} from './renderPrompt.ts'

const EMPTY_RESULT_MESSAGE =
  '제작 항목과 이름을 입력하면 프롬프트가 생성됩니다.'
const MISSING_TEMPLATE_MESSAGE = '프롬프트 원본을 등록해주세요.'
const COPY_RESET_MS = 2000

export function PromptCreator() {
  const [categoryId, setCategoryId] = useState<PromptCategoryId>(
    PROMPT_CATEGORIES[0].id,
  )
  const [subject, setSubject] = useState('')
  const [overrides, setOverrides] = useState<PromptOverrideMap>(() =>
    readPromptOverrides(),
  )
  const [result, setResult] = useState<string | null>(null)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [copyState, setCopyState] = useState<'idle' | 'done' | 'error'>('idle')
  const copyTimer = useRef<number | null>(null)
  const category = findPromptCategory(categoryId)
  const template = resolvePromptTemplate(categoryId, overrides)
  const registered = isPromptRegistered(template.body)
  const canGenerate = registered && subject.trim().length > 0

  useEffect(() => {
    return () => {
      if (copyTimer.current !== null) {
        window.clearTimeout(copyTimer.current)
      }
    }
  }, [])

  function clearCopyTimer() {
    if (copyTimer.current !== null) {
      window.clearTimeout(copyTimer.current)
      copyTimer.current = null
    }
  }

  function clearResult() {
    clearCopyTimer()
    setResult(null)
    setCopyState('idle')
  }

  function generate() {
    const name = subject.trim()
    const body = resolvePromptTemplate(categoryId, overrides).body
    if (!name || !isPromptRegistered(body)) {
      return
    }

    clearCopyTimer()
    setCopyState('idle')
    setResult(renderPromptTemplate(body, name))
  }

  function selectCategory(nextId: PromptCategoryId) {
    if (nextId === categoryId) {
      return
    }

    setCategoryId(nextId)
    clearResult()
  }

  function updateSubject(value: string) {
    setSubject(value)
    clearResult()
  }

  function scheduleCopyReset() {
    clearCopyTimer()
    copyTimer.current = window.setTimeout(() => {
      setCopyState('idle')
      copyTimer.current = null
    }, COPY_RESET_MS)
  }

  async function copyPrompt() {
    if (!result) {
      return
    }

    const copied = await copyText(result)
    setCopyState(copied ? 'done' : 'error')
    scheduleCopyReset()
  }

  function saveTemplate(id: PromptCategoryId, body: string) {
    setOverrides(writePromptOverride(id, body))
    if (id === categoryId) {
      clearResult()
    }
    setDialogOpen(false)
  }

  function restoreTemplate(id: PromptCategoryId) {
    setOverrides(clearPromptOverride(id))
    if (id === categoryId) {
      clearResult()
    }
  }

  const outputText =
    result ?? (registered ? EMPTY_RESULT_MESSAGE : MISSING_TEMPLATE_MESSAGE)

  return (
    <div className="creator">
      <button
        type="button"
        className="action-button"
        onClick={() => setDialogOpen(true)}
      >
        프롬프트 원본 설정
      </button>
      <div className="creator-categories" role="group" aria-label="제작 항목">
        {PROMPT_CATEGORIES.map((item) => {
          const selected = item.id === categoryId
          return (
            <button
              key={item.id}
              type="button"
              className={selected ? 'choice is-selected' : 'choice'}
              aria-pressed={selected}
              onClick={() => selectCategory(item.id)}
            >
              {item.label}
            </button>
          )
        })}
      </div>

      <form
        className="creator-form"
        onSubmit={(event) => {
          event.preventDefault()
          generate()
        }}
      >
        <label className="field" htmlFor="prompt-subject">
          <span className="field-label">제작 대상</span>
          <input
            id="prompt-subject"
            className="text-input"
            type="text"
            value={subject}
            placeholder={category.placeholder}
            onChange={(event) => updateSubject(event.target.value)}
            onKeyDown={(event) => {
              if (event.key !== 'Enter' || event.nativeEvent.isComposing) {
                return
              }

              event.preventDefault()
              generate()
            }}
          />
        </label>
        <button type="submit" className="action-button" disabled={!canGenerate}>
          프롬프트 생성
        </button>
      </form>

      <section className="prompt-result" aria-label="프롬프트 결과">
        <div className="prompt-result-bar">
          {result ? (
            <p className="prompt-meta">
              {`${category.label} · ${subject.trim()} · ${promptCharacterCount(result)}자`}
            </p>
          ) : null}
          <button
            type="button"
            className="action-button"
            disabled={!result}
            onClick={() => {
              void copyPrompt()
            }}
          >
            {copyState === 'done' ? '복사 완료' : '복사'}
          </button>
        </div>
        {copyState === 'error' ? (
          <p className="form-note" role="alert">
            복사에 실패했습니다.
          </p>
        ) : null}
        <div
          className={result ? 'prompt-output' : 'prompt-output is-empty'}
          aria-live="polite"
        >
          {outputText}
        </div>
      </section>
      {dialogOpen ? (
        <PromptTemplateDialog
          initialCategoryId={categoryId}
          overrides={overrides}
          onSave={saveTemplate}
          onRestore={restoreTemplate}
          onClose={() => setDialogOpen(false)}
        />
      ) : null}
    </div>
  )
}
