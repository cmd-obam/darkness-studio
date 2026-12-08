import type { PromptCategoryId } from '../types/prompt.ts'
import { characterPromptDefault } from './character.ts'
import { dungeonPromptDefault } from './dungeon.ts'
import { equipmentPromptDefault } from './equipment.ts'
import { etcPromptDefault } from './etc.ts'
import { fieldPromptDefault } from './field.ts'
import { monsterPromptDefault } from './monster.ts'
import { villagePromptDefault } from './village.ts'

export const defaultPromptTemplates: Record<PromptCategoryId, string> = {
  character: characterPromptDefault,
  monster: monsterPromptDefault,
  equipment: equipmentPromptDefault,
  village: villagePromptDefault,
  field: fieldPromptDefault,
  dungeon: dungeonPromptDefault,
  etc: etcPromptDefault,
}
