import { describe, expect, it } from 'vitest'
import { promptTemplates } from '../templates/index.ts'
import { PROMPT_CATEGORY_IDS } from '../types/prompt.ts'

describe('prompt templates', () => {
  it('keeps a separate list for each image category', () => {
    expect(Object.keys(promptTemplates).sort()).toEqual(
      [...PROMPT_CATEGORY_IDS].sort(),
    )
  })
})
