import { DutyDifficulty } from './DutyDifficulty'
import { DutyExpansion } from './DutyExpansion'
import { DutyType } from './DutyType'

type BelongsTo = {
    name: string
    entry?: number
}

export type PostMeta = {
    title: string
    type: DutyType
    expansion: DutyExpansion
    difficulty: DutyDifficulty
    belongsTo?: BelongsTo[]
    alias?: string[]
}
