import { describe, expect, it } from 'vitest'
import { defaultPromptTemplates } from '../templates/index.ts'
import { PROMPT_CATEGORY_IDS } from '../types/prompt.ts'

describe('default prompt templates', () => {
  it('keeps a separate default for each image category', () => {
    expect(Object.keys(defaultPromptTemplates).sort()).toEqual(
      [...PROMPT_CATEGORY_IDS].sort(),
    )
  })

  it('ships without invented default prompt text', () => {
    expect(
      Object.values(defaultPromptTemplates).every((body) => body === ''),
    ).toBe(true)
  })
})
