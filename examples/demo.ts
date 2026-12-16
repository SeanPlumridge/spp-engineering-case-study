import type { Principal } from './access.ts'
import { TrainingLog } from './session.ts'
import { compare } from './training.ts'

const log = new TrainingLog()
const coach: Principal = { role: 'coach', orgId: 'harbour', teamIds: ['sprint'] }
const athlete: Principal = { role: 'athlete', orgId: 'harbour', athleteId: 'a1' }
const roster = { orgId: 'harbour', teamId: 'sprint', athleteId: 'a1' }
const draft = { reps: 5, hundredthsLb: 16_500 }
const sets = ['deadlift-1', 'deadlift-2'].map(setId => ({ setId, prescribed: draft }))

log.assign(coach, 'monday', roster, sets)
const monday = log.read(athlete, 'monday')
const progress = log.change(athlete, 'monday', monday.revision, {
  kind: 'record', setId: 'deadlift-1', performed: { reps: 5, hundredthsLb: 16_000 },
})
log.change(athlete, 'monday', progress.revision, { kind: 'submit' })

// Reuse the same draft. Only the next assignment should see the higher target.
draft.hundredthsLb = 17_000
log.assign(coach, 'friday', roster, sets)

for (const day of ['monday', 'friday']) {
  const session = log.read(coach, day)
  console.log(day, '·', session.state)
  for (const set of session.sets) {
    const result = compare(set)
    const target = set.prescribed.hundredthsLb / 100
    const detail = result.status === 'recorded'
      ? `recorded ${result.performed.hundredthsLb / 100} lb · difference ${result.loadDeltaHundredthsLb / 100} lb`
      : result.status
    console.log(`  ${set.setId} · target ${target} lb · ${detail}`)
  }
}
