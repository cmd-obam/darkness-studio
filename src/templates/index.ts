import type { PromptCategoryId, PromptTemplate } from '../types/prompt.ts'
import { characterTemplates } from './character.ts'
import { dungeonTemplates } from './dungeon.ts'
import { equipmentTemplates } from './equipment.ts'
import { fieldTemplates } from './field.ts'
import { miscTemplates } from './misc.ts'
import { monsterTemplates } from './monster.ts'
import { villageTemplates } from './village.ts'

export const promptTemplates: Record<
  PromptCategoryId,
  readonly PromptTemplate[]
> = {
  character: characterTemplates,
  monster: monsterTemplates,
  equipment: equipmentTemplates,
  village: villageTemplates,
  field: fieldTemplates,
  dungeon: dungeonTemplates,
  misc: miscTemplates,
}
