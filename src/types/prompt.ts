export const PROMPT_CATEGORIES = [
  {
    id: 'character',
    label: '캐릭터',
    placeholder: '예) 인간 검사',
  },
  {
    id: 'monster',
    label: '몬스터',
    placeholder: '예) 고블린',
  },
  {
    id: 'equipment',
    label: '장비',
    placeholder: '예) 레이피어',
  },
  {
    id: 'village',
    label: '마을',
    placeholder: '예) 눈 덮인 마을',
  },
  {
    id: 'field',
    label: '필드',
    placeholder: '예) 초원',
  },
  {
    id: 'dungeon',
    label: '던전',
    placeholder: '예) 버려진 지하 감옥',
  },
  {
    id: 'etc',
    label: '기타',
    placeholder: '제작할 대상의 이름을 입력하세요.',
  },
] as const

export type PromptCategoryId = (typeof PROMPT_CATEGORIES)[number]['id']

export const PROMPT_CATEGORY_IDS: readonly PromptCategoryId[] =
  PROMPT_CATEGORIES.map((category) => category.id)

export const PROMPT_CATEGORY_LABELS: Record<PromptCategoryId, string> =
  Object.fromEntries(
    PROMPT_CATEGORIES.map((category) => [category.id, category.label]),
  ) as Record<PromptCategoryId, string>

export interface PromptTemplate {
  id: string
  category: PromptCategoryId
  title: string
  body: string
}

export function findPromptCategory(id: PromptCategoryId) {
  return (
    PROMPT_CATEGORIES.find((category) => category.id === id) ??
    PROMPT_CATEGORIES[0]
  )
}

export function isPromptCategoryId(value: string): value is PromptCategoryId {
  return (PROMPT_CATEGORY_IDS as readonly string[]).includes(value)
}
