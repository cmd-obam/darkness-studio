import { describe, expect, it } from 'vitest'
import {
  containsNameToken,
  promptCharacterCount,
  renderPromptTemplate,
} from '../features/prompt/renderPrompt.ts'

const sampleTemplate = `[{{name}}]을 그려줘.

중세 다크 판타지 2D 카드형 RPG 게임 다크니스(Darkness)에서 사용할 게임 카드 일러스트를 제작한다.`

describe('renderPromptTemplate', () => {
  it('replaces every name token and keeps the surrounding text', () => {
    expect(renderPromptTemplate(sampleTemplate, '고블린'))
      .toBe(`[고블린]을 그려줘.

중세 다크 판타지 2D 카드형 RPG 게임 다크니스(Darkness)에서 사용할 게임 카드 일러스트를 제작한다.`)
  })

  it('trims the name and replaces repeated tokens', () => {
    const template = '{{name}}\n\n**{{name}}**와 {{name}}'
    expect(renderPromptTemplate(template, '  goblin sword  ')).toBe(
      'goblin sword\n\n**goblin sword**와 goblin sword',
    )
  })

  it('keeps markdown, blank lines, and characters in the name', () => {
    const template = '# {{name}}\n\n- 항목\n- {{name}}'
    const rendered = renderPromptTemplate(template, 'a$b')
    expect(rendered).toBe('# a$b\n\n- 항목\n- a$b')
    expect(promptCharacterCount(rendered)).toBe([...rendered].length)
  })

  it('detects a missing name token', () => {
    expect(containsNameToken('이름 없음')).toBe(false)
    expect(containsNameToken('{{name}}')).toBe(true)
  })
})
