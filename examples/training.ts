// Example only. All weights enter this model in integer hundredths of a pound.
export type Effort = Readonly<{ reps: number; hundredthsLb: number }>
export type Target = Readonly<{ setId: string; prescribed: Effort }>
export type SetRecord = Target & Readonly<{ performed: Effort | null }>

export function copyEffort({ reps, hundredthsLb }: Effort): Effort {
  if (!Number.isSafeInteger(reps) || reps < 0 ||
      !Number.isSafeInteger(hundredthsLb) || hundredthsLb < 0) {
    throw new RangeError('Expected non-negative whole reps and hundredths of a pound')
  }
  return Object.freeze({ reps, hundredthsLb })
}

export function snapshot(targets: readonly Target[]): readonly SetRecord[] {
  if (targets.length === 0) throw new RangeError('Empty assignment')
  const ids = new Set<string>()
  return Object.freeze(targets.map(({ setId, prescribed }) => {
    if (!setId.trim() || ids.has(setId)) throw new RangeError('Invalid set ID')
    ids.add(setId)
    if (prescribed.reps === 0) throw new RangeError('A target needs at least one rep')
    return Object.freeze({ setId, prescribed: copyEffort(prescribed), performed: null })
  }))
}

export function compare(set: SetRecord) {
  const { prescribed, performed } = set
  if (performed === null) return { status: 'unrecorded' } as const
  return {
    status: 'recorded',
    performed,
    repDelta: performed.reps - prescribed.reps,
    loadDeltaHundredthsLb: performed.hundredthsLb - prescribed.hundredthsLb,
  } as const
}
