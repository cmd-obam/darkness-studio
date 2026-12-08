import { useState } from 'react'
import {
  PROMPT_CATEGORIES,
  findPromptCategory,
  type PromptCategoryId,
} from '../../types/prompt.ts'
import { buildTemporaryPrompt } from './buildTemporaryPrompt.ts'

const EMPTY_RESULT_MESSAGE =
  '제작 항목과 이름을 입력하면 프롬프트가 생성됩니다.'

export function PromptCreator() {
  const [categoryId, setCategoryId] = useState<PromptCategoryId>(
    PROMPT_CATEGORIES[0].id,
  )
  const [subject, setSubject] = useState('')
  const [result, setResult] = useState<string | null>(null)
  const category = findPromptCategory(categoryId)
  const canGenerate = subject.trim().length > 0

  function generate() {
    const name = subject.trim()
    if (!name) {
      return
    }

    setResult(buildTemporaryPrompt(name))
  }

  function selectCategory(nextId: PromptCategoryId) {
    if (nextId === categoryId) {
      return
    }

    setCategoryId(nextId)
    setResult(null)
  }

  function updateSubject(value: string) {
    setSubject(value)
    setResult(null)
  }

  return (
    <div className="creator">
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
          <button type="button" className="action-button" disabled>
            복사
          </button>
        </div>
        <div
          className={result ? 'prompt-output' : 'prompt-output is-empty'}
          aria-live="polite"
        >
          {result ?? EMPTY_RESULT_MESSAGE}
        </div>
      </section>
    </div>
  )
}
