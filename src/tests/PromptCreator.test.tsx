import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { PromptCreator } from '../features/prompt/PromptCreator.tsx'
import { PROMPT_CATEGORIES } from '../types/prompt.ts'

function renderCreator() {
  render(<PromptCreator />)
}

describe('PromptCreator', () => {
  it('shows the creator form with character selected', () => {
    renderCreator()

    expect(screen.getByRole('button', { name: '캐릭터' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
    expect(screen.getByRole('button', { name: '몬스터' })).toHaveAttribute(
      'aria-pressed',
      'false',
    )
    expect(screen.getByRole('textbox', { name: '제작 대상' })).toHaveAttribute(
      'placeholder',
      '예) 인간 검사',
    )
    expect(screen.getByRole('button', { name: '프롬프트 생성' })).toBeDisabled()
    expect(screen.getByRole('button', { name: '복사' })).toBeDisabled()
    expect(
      screen.getByText('제작 항목과 이름을 입력하면 프롬프트가 생성됩니다.'),
    ).toBeInTheDocument()
  })

  it('changes the placeholder for each category and keeps a single selection', () => {
    renderCreator()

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
  })

  it('keeps the generate button disabled for a blank subject', () => {
    renderCreator()
    const input = screen.getByRole('textbox', { name: '제작 대상' })
    const generate = screen.getByRole('button', { name: '프롬프트 생성' })

    fireEvent.change(input, { target: { value: '   ' } })
    expect(generate).toBeDisabled()

    fireEvent.keyDown(input, { key: 'Enter' })
    expect(
      screen.getByText('제작 항목과 이름을 입력하면 프롬프트가 생성됩니다.'),
    ).toBeInTheDocument()
  })

  it('builds a temporary prompt in Korean and English', () => {
    renderCreator()
    const input = screen.getByRole('textbox', { name: '제작 대상' })

    fireEvent.click(screen.getByRole('button', { name: '몬스터' }))
    fireEvent.change(input, { target: { value: '  고블린  ' } })
    fireEvent.click(screen.getByRole('button', { name: '프롬프트 생성' }))

    expect(screen.getByText('[고블린]을 그려줘.')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: '복사' })).toBeDisabled()

    fireEvent.change(input, { target: { value: 'goblin sword' } })
    fireEvent.click(screen.getByRole('button', { name: '프롬프트 생성' }))
    expect(screen.getByText('[goblin sword]을 그려줘.')).toBeInTheDocument()
  })

  it('builds a temporary prompt when Enter is pressed', () => {
    renderCreator()
    const input = screen.getByRole('textbox', { name: '제작 대상' })

    fireEvent.change(input, { target: { value: '고블린' } })
    fireEvent.keyDown(input, { key: 'Enter' })

    expect(screen.getByText('[고블린]을 그려줘.')).toBeInTheDocument()
  })

  it('clears the result when the subject or category changes', () => {
    renderCreator()
    const input = screen.getByRole('textbox', { name: '제작 대상' })
    const emptyMessage = '제작 항목과 이름을 입력하면 프롬프트가 생성됩니다.'

    fireEvent.change(input, { target: { value: '고블린' } })
    fireEvent.click(screen.getByRole('button', { name: '프롬프트 생성' }))
    fireEvent.change(input, { target: { value: '오크' } })

    expect(screen.queryByText('[고블린]을 그려줘.')).not.toBeInTheDocument()
    expect(screen.getByText(emptyMessage)).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: '프롬프트 생성' }))
    expect(screen.getByText('[오크]을 그려줘.')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: '장비' }))
    expect(screen.queryByText('[오크]을 그려줘.')).not.toBeInTheDocument()
    expect(screen.getByText(emptyMessage)).toBeInTheDocument()
  })
})
