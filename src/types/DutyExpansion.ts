const DutyExpansions = ['arr', 'hw', 'sb', 'shb', 'ew', 'dt'] as const

export type DutyExpansion = (typeof DutyExpansions)[number]
