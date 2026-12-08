export const PROMPT_CATEGORY_IDS = [
  'character',
  'monster',
  'equipment',
  'village',
  'field',
  'dungeon',
  'misc',
] as const

export type PromptCategoryId = (typeof PROMPT_CATEGORY_IDS)[number]

export const PROMPT_CATEGORY_LABELS: Record<PromptCategoryId, string> = {
  character: '캐릭터',
  monster: '몬스터',
  equipment: '장비',
  village: '마을',
  field: '필드',
  dungeon: '던전',
  misc: '기타',
}

export interface PromptTemplate {
  id: string
  category: PromptCategoryId
  title: string
  body: string
}
