import { defaultPromptTemplates } from '../templates/index.ts'
import { PROMPT_CATEGORY_IDS, type PromptCategoryId } from '../types/prompt.ts'

export const PROMPT_TEMPLATE_STORAGE_KEY = 'darkness-studio.prompt-templates'

export type PromptOverrideMap = Partial<Record<PromptCategoryId, string>>

type StoredPromptTemplates = {
  version: 1
  overrides: PromptOverrideMap
}

function emptyStored(): StoredPromptTemplates {
  return { version: 1, overrides: {} }
}

function isCategoryId(value: string): value is PromptCategoryId {
  return (PROMPT_CATEGORY_IDS as readonly string[]).includes(value)
}

function sanitizeOverrides(value: unknown): PromptOverrideMap | null {
  if (!value || typeof value !== 'object') {
    return null
  }

  const record = value as Record<string, unknown>
  if (
    record.version !== 1 ||
    !record.overrides ||
    typeof record.overrides !== 'object'
  ) {
    return null
  }

  const overrides: PromptOverrideMap = {}
  for (const [key, body] of Object.entries(
    record.overrides as Record<string, unknown>,
  )) {
    if (isCategoryId(key) && typeof body === 'string') {
      overrides[key] = body
    }
  }

  return overrides
}

function persist(overrides: PromptOverrideMap): PromptOverrideMap {
  const stored: StoredPromptTemplates = { version: 1, overrides }
  localStorage.setItem(PROMPT_TEMPLATE_STORAGE_KEY, JSON.stringify(stored))
  return overrides
}

export function readPromptOverrides(): PromptOverrideMap {
  const raw = localStorage.getItem(PROMPT_TEMPLATE_STORAGE_KEY)
  if (raw === null) {
    return {}
  }

  try {
    const overrides = sanitizeOverrides(JSON.parse(raw) as unknown)
    if (!overrides) {
      return persist({})
    }

    const stored = JSON.parse(raw) as StoredPromptTemplates
    const storedCount = Object.keys(stored.overrides ?? {}).length
    if (storedCount !== Object.keys(overrides).length) {
      return persist(overrides)
    }

    return overrides
  } catch {
    return persist(emptyStored().overrides)
  }
}

export function writePromptOverride(
  categoryId: PromptCategoryId,
  body: string,
): PromptOverrideMap {
  return persist({ ...readPromptOverrides(), [categoryId]: body })
}

export function clearPromptOverride(
  categoryId: PromptCategoryId,
): PromptOverrideMap {
  const overrides = { ...readPromptOverrides() }
  delete overrides[categoryId]
  return persist(overrides)
}

export function resolvePromptTemplate(
  categoryId: PromptCategoryId,
  overrides: PromptOverrideMap,
): { body: string; source: 'default' | 'custom' } {
  if (Object.prototype.hasOwnProperty.call(overrides, categoryId)) {
    const custom = overrides[categoryId]
    if (typeof custom === 'string') {
      return { body: custom, source: 'custom' }
    }
  }

  return { body: defaultPromptTemplates[categoryId], source: 'default' }
}
