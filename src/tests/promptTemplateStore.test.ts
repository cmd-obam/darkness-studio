import { beforeEach, describe, expect, it } from 'vitest'
import {
  PROMPT_TEMPLATE_STORAGE_KEY,
  clearPromptOverride,
  readPromptOverrides,
  resolvePromptTemplate,
  writePromptOverride,
} from '../services/promptTemplateStore.ts'

describe('prompt template storage', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('stores each category independently under the studio key', () => {
    writePromptOverride('monster', '몬스터 {{name}}')
    writePromptOverride('character', '캐릭터 {{name}}')

    expect(PROMPT_TEMPLATE_STORAGE_KEY).toBe('darkness-studio.prompt-templates')
    expect(localStorage.getItem(PROMPT_TEMPLATE_STORAGE_KEY)).toContain(
      '몬스터 {{name}}',
    )
    expect(readPromptOverrides()).toEqual({
      monster: '몬스터 {{name}}',
      character: '캐릭터 {{name}}',
    })
    expect(resolvePromptTemplate('monster', readPromptOverrides())).toEqual({
      body: '몬스터 {{name}}',
      source: 'custom',
    })
    expect(resolvePromptTemplate('equipment', readPromptOverrides())).toEqual({
      body: '',
      source: 'default',
    })
  })

  it('removes one custom template when that category is restored', () => {
    writePromptOverride('field', '필드 {{name}}')
    writePromptOverride('village', '마을 {{name}}')

    expect(clearPromptOverride('field')).toEqual({ village: '마을 {{name}}' })
    expect(resolvePromptTemplate('field', readPromptOverrides()).source).toBe(
      'default',
    )
  })

  it('recovers when stored data is corrupt or partially invalid', () => {
    localStorage.setItem(PROMPT_TEMPLATE_STORAGE_KEY, '{not json')
    expect(readPromptOverrides()).toEqual({})
    expect(
      JSON.parse(localStorage.getItem(PROMPT_TEMPLATE_STORAGE_KEY) ?? ''),
    ).toEqual({
      version: 1,
      overrides: {},
    })

    localStorage.setItem(
      PROMPT_TEMPLATE_STORAGE_KEY,
      JSON.stringify({
        version: 1,
        overrides: {
          dungeon: '던전 {{name}}',
          removed: '버리기',
          village: 12,
        },
      }),
    )

    expect(readPromptOverrides()).toEqual({ dungeon: '던전 {{name}}' })
    expect(
      JSON.parse(localStorage.getItem(PROMPT_TEMPLATE_STORAGE_KEY) ?? ''),
    ).toEqual({
      version: 1,
      overrides: { dungeon: '던전 {{name}}' },
    })
  })
})
