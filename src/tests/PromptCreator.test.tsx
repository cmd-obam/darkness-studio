import { fireEvent, render, screen } from '@testing-library/react'
import { act } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { promptCharacterCount } from '../features/prompt/renderPrompt.ts'
import { PromptCreator } from '../features/prompt/PromptCreator.tsx'
import {
  PROMPT_TEMPLATE_STORAGE_KEY,
  readPromptOverrides,
  writePromptOverride,
} from '../services/promptTemplateStore.ts'
import { PROMPT_CATEGORIES } from '../types/prompt.ts'

const monsterTemplate = `[{{name}}]을 그려줘.

중세 다크 판타지 2D 카드형 RPG 게임 다크니스(Darkness)에서 사용할 게임 카드 일러스트를 제작한다.`

const renderedMonster = `[고블린]을 그려줘.

중세 다크 판타지 2D 카드형 RPG 게임 다크니스(Darkness)에서 사용할 게임 카드 일러스트를 제작한다.`

function outputText() {
  return document.querySelector('.prompt-output')?.textContent
}

afterEach(() => {
  vi.useRealTimers()
  vi.restoreAllMocks()
  Reflect.deleteProperty(document, 'execCommand')
})

describe('PromptCreator', () => {
  it('shows the creator form and asks for a template', () => {
    render(<PromptCreator />)

    expect(screen.getByRole('button', { name: '캐릭터' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
    expect(screen.getByRole('textbox', { name: '제작 대상' })).toHaveAttribute(
      'placeholder',
      '예) 인간 검사',
    )
    expect(screen.getByRole('button', { name: '프롬프트 생성' })).toBeDisabled()
    expect(screen.getByRole('button', { name: '복사' })).toBeDisabled()
    expect(
      screen.getByText('프롬프트 원본을 등록해주세요.'),
    ).toBeInTheDocument()
  })

  it('changes the placeholder for each category and keeps a single selection', () => {
    render(<PromptCreator />)

    for (const category of PROMPT_CATEGORIES) {
      fireEvent.click(screen.getByRole('button', { name: category.label }))
      expect(
        screen.getByRole('button', { name: category.label }),
      ).toHaveAttribute('aria-pressed', 'true')
      expect(
        screen.getByRole('textbox', { name: '제작 대상' }),
      ).toHaveAttribute('placeholder', category.placeholder)
    }

    const selected = screen
      .getAllByRole('button')
      .filter((button) => button.getAttribute('aria-pressed') === 'true')
    expect(selected).toHaveLength(1)
    expect(selected[0]).toHaveAccessibleName('기타')
    expect(
      PROMPT_CATEGORIES.find((category) => category.label === '기타')?.id,
    ).toBe('etc')
  })

  it('does not generate from a blank name or a missing template', () => {
    writePromptOverride('character', monsterTemplate)
    render(<PromptCreator />)
    const input = screen.getByRole('textbox', { name: '제작 대상' })
    const generate = screen.getByRole('button', { name: '프롬프트 생성' })

    fireEvent.change(input, { target: { value: '   ' } })
    expect(generate).toBeDisabled()
    fireEvent.keyDown(input, { key: 'Enter' })
    expect(outputText()).toBe(
      '제작 항목과 이름을 입력하면 프롬프트가 생성됩니다.',
    )

    fireEvent.click(screen.getByRole('button', { name: '몬스터' }))
    fireEvent.change(input, { target: { value: '고블린' } })
    expect(generate).toBeDisabled()
    fireEvent.keyDown(input, { key: 'Enter' })
    expect(outputText()).toBe('프롬프트 원본을 등록해주세요.')
  })

  it('fills every name token for Korean and English names', () => {
    writePromptOverride('monster', '{{name}}\n\n{{name}}')
    render(<PromptCreator />)
    const input = screen.getByRole('textbox', { name: '제작 대상' })

    fireEvent.click(screen.getByRole('button', { name: '몬스터' }))
    fireEvent.change(input, { target: { value: '  고블린  ' } })
    fireEvent.click(screen.getByRole('button', { name: '프롬프트 생성' }))
    expect(outputText()).toBe('고블린\n\n고블린')
    expect(screen.getByText('몬스터 · 고블린 · 8자')).toBeInTheDocument()

    fireEvent.change(input, { target: { value: 'goblin sword' } })
    expect(outputText()).toBe(
      '제작 항목과 이름을 입력하면 프롬프트가 생성됩니다.',
    )
    fireEvent.click(screen.getByRole('button', { name: '프롬프트 생성' }))
    expect(outputText()).toBe('goblin sword\n\ngoblin sword')
  })

  it('generates on Enter and ignores an Enter during composition', () => {
    writePromptOverride('monster', monsterTemplate)
    render(<PromptCreator />)
    const input = screen.getByRole('textbox', { name: '제작 대상' })

    fireEvent.click(screen.getByRole('button', { name: '몬스터' }))
    fireEvent.change(input, { target: { value: '고블린' } })
    fireEvent.keyDown(input, { key: 'Enter', isComposing: true })
    expect(outputText()).toBe(
      '제작 항목과 이름을 입력하면 프롬프트가 생성됩니다.',
    )

    fireEvent.keyDown(input, { key: 'Enter' })
    expect(outputText()).toBe(renderedMonster)
    expect(screen.getByRole('button', { name: '복사' })).toBeEnabled()
  })

  it('clears the result when the subject or category changes', () => {
    writePromptOverride('monster', '[{{name}}]')
    writePromptOverride('equipment', '[{{name}}]')
    render(<PromptCreator />)
    const input = screen.getByRole('textbox', { name: '제작 대상' })

    fireEvent.click(screen.getByRole('button', { name: '몬스터' }))
    fireEvent.change(input, { target: { value: '고블린' } })
    fireEvent.click(screen.getByRole('button', { name: '프롬프트 생성' }))
    fireEvent.change(input, { target: { value: '오크' } })
    expect(outputText()).toBe(
      '제작 항목과 이름을 입력하면 프롬프트가 생성됩니다.',
    )

    fireEvent.click(screen.getByRole('button', { name: '프롬프트 생성' }))
    fireEvent.click(screen.getByRole('button', { name: '장비' }))
    expect(outputText()).toBe(
      '제작 항목과 이름을 입력하면 프롬프트가 생성됩니다.',
    )
  })

  it('saves, restores, and discards template edits', () => {
    const confirm = vi.spyOn(window, 'confirm')
    render(<PromptCreator />)

    fireEvent.click(screen.getByRole('button', { name: '프롬프트 원본 설정' }))
    const source = screen.getByRole('textbox', { name: '프롬프트 원본' })
    expect(source).toHaveValue('')
    expect(screen.getByRole('button', { name: '저장' })).toBeDisabled()
    expect(screen.getByRole('alert')).toHaveTextContent('{{name}}')

    fireEvent.change(source, { target: { value: monsterTemplate } })
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: '저장' }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(readPromptOverrides().character).toBe(monsterTemplate)

    fireEvent.change(screen.getByRole('textbox', { name: '제작 대상' }), {
      target: { value: '고블린' },
    })
    fireEvent.click(screen.getByRole('button', { name: '프롬프트 생성' }))
    expect(outputText()).toBe(renderedMonster)
    expect(
      screen.getByText(
        `캐릭터 · 고블린 · ${promptCharacterCount(renderedMonster)}자`,
      ),
    ).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: '프롬프트 원본 설정' }))
    fireEvent.change(screen.getByRole('combobox', { name: '카테고리' }), {
      target: { value: 'monster' },
    })
    fireEvent.change(screen.getByRole('textbox', { name: '프롬프트 원본' }), {
      target: { value: '몬스터 {{name}} {{name}}' },
    })
    fireEvent.click(screen.getByRole('button', { name: '저장' }))
    expect(readPromptOverrides()).toEqual({
      character: monsterTemplate,
      monster: '몬스터 {{name}} {{name}}',
    })

    fireEvent.click(screen.getByRole('button', { name: '프롬프트 원본 설정' }))
    confirm.mockReturnValueOnce(false)
    fireEvent.change(screen.getByRole('textbox', { name: '프롬프트 원본' }), {
      target: { value: '{{name}} 수정중' },
    })
    fireEvent.click(screen.getByRole('button', { name: '취소' }))
    expect(screen.getByRole('dialog')).toBeInTheDocument()
    confirm.mockReturnValueOnce(true)
    fireEvent.click(screen.getByRole('button', { name: '취소' }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(readPromptOverrides().character).toBe(monsterTemplate)

    fireEvent.click(screen.getByRole('button', { name: '프롬프트 원본 설정' }))
    confirm.mockReturnValueOnce(true)
    fireEvent.click(screen.getByRole('button', { name: '기본값 복원' }))
    expect(screen.getByRole('textbox', { name: '프롬프트 원본' })).toHaveValue(
      '',
    )
    expect(readPromptOverrides().character).toBeUndefined()
    expect(readPromptOverrides().monster).toBe('몬스터 {{name}} {{name}}')
  })

  it('asks before discarding edits when the dialog closes', () => {
    const confirm = vi.spyOn(window, 'confirm').mockReturnValue(false)
    render(<PromptCreator />)
    fireEvent.click(screen.getByRole('button', { name: '프롬프트 원본 설정' }))
    fireEvent.change(screen.getByRole('textbox', { name: '프롬프트 원본' }), {
      target: { value: '{{name}}' },
    })

    fireEvent.keyDown(document, { key: 'Escape' })
    expect(confirm).toHaveBeenCalledWith('변경사항을 폐기할까요?')
    expect(screen.getByRole('dialog')).toBeInTheDocument()

    confirm.mockReturnValueOnce(false)
    fireEvent.mouseDown(document.querySelector('.modal-backdrop') as Element)
    expect(screen.getByRole('dialog')).toBeInTheDocument()
  })

  it('keeps saved templates after the creator is opened again', () => {
    const longTemplate = `${'긴 문단\n\n'.repeat(30)}{{name}}`
    writePromptOverride('dungeon', longTemplate)
    const first = render(<PromptCreator />)
    fireEvent.click(screen.getByRole('button', { name: '던전' }))
    fireEvent.change(screen.getByRole('textbox', { name: '제작 대상' }), {
      target: { value: '지하 감옥' },
    })
    fireEvent.click(screen.getByRole('button', { name: '프롬프트 생성' }))
    const generated = outputText()
    expect(generated).toBe(longTemplate.replaceAll('{{name}}', '지하 감옥'))
    first.unmount()

    render(<PromptCreator />)
    fireEvent.click(screen.getByRole('button', { name: '던전' }))
    fireEvent.change(screen.getByRole('textbox', { name: '제작 대상' }), {
      target: { value: '지하 감옥' },
    })
    fireEvent.click(screen.getByRole('button', { name: '프롬프트 생성' }))
    expect(outputText()).toBe(generated)
  })

  it('copies the full prompt and reports success or failure', async () => {
    vi.useFakeTimers()
    writePromptOverride('monster', monsterTemplate)
    const writeText = vi.fn().mockResolvedValue(undefined)
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText },
    })
    render(<PromptCreator />)
    fireEvent.click(screen.getByRole('button', { name: '몬스터' }))
    fireEvent.change(screen.getByRole('textbox', { name: '제작 대상' }), {
      target: { value: '고블린' },
    })
    fireEvent.click(screen.getByRole('button', { name: '프롬프트 생성' }))

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: '복사' }))
      await Promise.resolve()
    })

    expect(writeText).toHaveBeenCalledWith(renderedMonster)
    expect(
      screen.getByRole('button', { name: '복사 완료' }),
    ).toBeInTheDocument()

    act(() => {
      vi.advanceTimersByTime(2000)
    })
    expect(screen.getByRole('button', { name: '복사' })).toBeInTheDocument()

    writeText.mockRejectedValue(new Error('denied'))
    Object.defineProperty(document, 'execCommand', {
      configurable: true,
      writable: true,
      value: () => false,
    })
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: '복사' }))
      await Promise.resolve()
    })
    expect(screen.getByRole('alert')).toHaveTextContent('복사에 실패했습니다.')
    expect(screen.getByRole('button', { name: '복사' })).toBeEnabled()
  })

  it('recovers when saved template data is damaged', () => {
    localStorage.setItem(PROMPT_TEMPLATE_STORAGE_KEY, '{broken')
    render(<PromptCreator />)

    expect(
      screen.getByText('프롬프트 원본을 등록해주세요.'),
    ).toBeInTheDocument()
    expect(readPromptOverrides()).toEqual({})
  })
})
