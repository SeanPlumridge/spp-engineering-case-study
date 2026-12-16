import assert from 'node:assert/strict'
import { test } from 'node:test'
import type { Principal } from './access.ts'
import { TrainingLog } from './session.ts'
import { compare, type Target } from './training.ts'

const coach = { role: 'coach', orgId: 'club', teamIds: ['squad'] } as const
const athlete = { role: 'athlete', orgId: 'club', athleteId: 'a1' } as const
const record = {
  kind: 'record', setId: 'first', performed: { reps: 5, hundredthsLb: 16_000 },
} as const
const submit = { kind: 'submit' } as const

function fixture() {
  const log = new TrainingLog()
  const roster = { orgId: 'club', teamId: 'squad', athleteId: 'a1' }
  const draft = { reps: 5, hundredthsLb: 16_500 }
  const targets = ['first', 'second'].map(setId => ({ setId, prescribed: draft }))
  const assigned = log.assign(coach, 'mon', roster, targets)
  return { log, roster, draft, targets, assigned }
}

test('a new target cannot change the comparison for a submitted set', () => {
  const { log, roster, draft, targets } = fixture()
  log.change(athlete, 'mon', 0, record)
  log.change(athlete, 'mon', 1, submit)
  draft.hundredthsLb = 17_000
  const friday = log.assign(coach, 'fri', roster, targets)
  const monday = log.read(coach, 'mon')
  assert.equal(friday.sets[0]?.prescribed.hundredthsLb, 17_000)
  assert.equal(monday.sets[0]?.prescribed.hundredthsLb, 16_500)
  assert.deepEqual(compare(monday.sets[0]!), {
    status: 'recorded', performed: record.performed, loadDeltaHundredthsLb: -500, repDelta: 0,
  })
})

test('the target is fixed at assignment, even before anyone starts', () => {
  const { log, draft, roster } = fixture()
  draft.reps = 12
  roster.athleteId = 'a2'
  const original = log.read(athlete, 'mon')
  assert.equal(original.sets[0]?.prescribed.reps, 5)
  assert.equal(original.roster.athleteId, 'a1')
})

test('submitting a partial session preserves the gap and identifies the exact set', () => {
  const { log, assigned } = fixture()
  const inProgress = log.change(athlete, 'mon', 0, { ...record, setId: 'second' })
  const submitted = log.change(athlete, 'mon', 1, submit)
  assert.deepEqual([assigned.state, inProgress.state, submitted.state],
    ['assigned', 'in-progress', 'submitted'])
  assert.deepEqual(compare(submitted.sets[0]!), { status: 'unrecorded' })
  assert.equal(submitted.sets[1]?.performed?.reps, 5)
  assert.equal(assigned.sets[1]?.performed, null)
  assert.equal(log.read(coach, 'mon'), submitted)
})

test('an explicit zero is a measurement, including zero external load', () => {
  const { log } = fixture()
  const performed = { reps: 0, hundredthsLb: 0 }
  const session = log.change(athlete, 'mon', 0, { ...record, performed })
  assert.deepEqual(compare(session.sets[0]!), {
    status: 'recorded', performed, repDelta: -5, loadDeltaHundredthsLb: -16_500,
  })
})

test('half pounds and hundredths survive the comparison without rounding', () => {
  const { log, roster } = fixture()
  log.assign(coach, 'fri', roster, [{ setId: 'first', prescribed: { reps: 5, hundredthsLb: 16_525 } }])
  const performed = { reps: 6, hundredthsLb: 16_550 }
  const session = log.change(athlete, 'fri', 0, { ...record, performed })
  assert.deepEqual(compare(session.sets[0]!), {
    status: 'recorded', performed, repDelta: 1, loadDeltaHundredthsLb: 25,
  })
})

test('neither a caller nor a later read can mutate a recorded result', () => {
  const { log } = fixture()
  const input = { reps: 5, hundredthsLb: 16_000 }
  const saved = log.change(athlete, 'mon', 0, { ...record, performed: input })
  input.reps = 9
  assert.equal(saved.sets[0]?.performed?.reps, 5)
  assert.equal(Reflect.set(saved.sets[0]!.performed!, 'reps', 9), false)
  assert.equal(Reflect.set(saved.sets, '0', null), false)
  assert.equal(Reflect.set(saved, 'revision', 0), false)
  assert.equal(log.read(coach, 'mon').sets[0]?.performed?.reps, 5)
})

test('a second device must refresh before submitting over a newer record', () => {
  const { log } = fixture()
  const oldView = log.read(athlete, 'mon')
  const newView = log.change(athlete, 'mon', oldView.revision, record)
  assert.throws(() => log.change(athlete, 'mon', oldView.revision, submit), /Stale revision/)
  assert.equal(log.read(coach, 'mon'), newView)
  assert.equal(log.change(athlete, 'mon', newView.revision, submit).revision, 2)
})

test('a submitted session rejects extra results and repeated submission', () => {
  const { log } = fixture()
  log.change(athlete, 'mon', 0, record)
  const saved = log.change(athlete, 'mon', 1, submit)
  assert.throws(() => log.change(athlete, 'mon', 2, { ...record, setId: 'second' }), /Already submitted/)
  assert.throws(() => log.change(athlete, 'mon', 2, submit), /Already submitted/)
  assert.equal(log.read(coach, 'mon'), saved)
})

test('a result cannot overwrite another set or be recorded twice', () => {
  const { log } = fixture()
  assert.throws(() => log.change(athlete, 'mon', 0, submit), /No sets recorded/)
  assert.throws(() => log.change(athlete, 'mon', 0, { ...record, setId: 'other' }), /Unknown set/)
  const saved = log.change(athlete, 'mon', 0, record)
  assert.throws(() => log.change(athlete, 'mon', 1, record), /Already recorded/)
  assert.equal(log.read(coach, 'mon'), saved)
})

test('bad assignment data never replaces an existing session', () => {
  const { log, roster, targets, assigned } = fixture()
  const first = targets[0]!
  const invalid: Target[][] = [
    [], [first, first], [{ ...first, setId: '  ' }],
    [{ ...first, prescribed: { reps: 0, hundredthsLb: 100 } }],
    [{ ...first, prescribed: { reps: 5, hundredthsLb: -1 } }],
  ]
  for (const bad of invalid) assert.throws(() => log.assign(coach, 'fri', roster, bad), RangeError)
  assert.throws(() => log.assign(coach, 'mon', roster, targets), /Invalid assignment ID/)
  assert.throws(() => log.read(coach, 'fri'), /Access denied/)
  assert.equal(log.read(coach, 'mon'), assigned)
})

test('invalid efforts leave the revision and records intact', () => {
  const { log, assigned } = fixture()
  for (const [reps, hundredthsLb] of [[-1, 500], [2.5, 0], [1, -1], [1, 11.1],
    [NaN, 10], [1, Infinity], [1, 2 ** 53]] as const) {
    const bad = { ...record, performed: { reps, hundredthsLb } }
    assert.throws(() => log.change(athlete, 'mon', 0, bad), RangeError)
  }
  assert.equal(log.read(coach, 'mon'), assigned)
})

const outsiders: Record<string, Principal> = {
  'coach with the same team ID at another club': { ...coach, orgId: 'other' },
  'coach of a different squad': { ...coach, teamIds: ['different'] },
  'athlete with the same ID at another club': { ...athlete, orgId: 'other' },
  'teammate': { ...athlete, athleteId: 'a2' },
}
for (const [person, actor] of Object.entries(outsiders)) {
  test(`${person} cannot assign, read, record or submit`, () => {
    const { log, roster, targets, assigned } = fixture()
    assert.throws(() => log.assign(actor, 'fri', roster, targets), /Access denied/)
    assert.throws(() => log.read(actor, 'mon'), /Access denied/)
    assert.throws(() => log.change(actor, 'mon', 0, record), /Access denied/)
    assert.throws(() => log.change(actor, 'mon', 99, submit), /Access denied/)
    assert.equal(log.read(coach, 'mon'), assigned)
  })
}

test('a coach can review but cannot submit for an athlete or record a set', () => {
  const { log, assigned } = fixture()
  assert.equal(log.read(coach, 'mon'), assigned)
  assert.throws(() => log.change(coach, 'mon', 0, record), /Access denied/)
  assert.throws(() => log.change(coach, 'mon', 0, submit), /Access denied/)
})

test('an athlete can open the assignment but cannot prescribe another one', () => {
  const { log, roster, targets, assigned } = fixture()
  assert.equal(log.read(athlete, 'mon'), assigned)
  assert.throws(() => log.assign(athlete, 'fri', roster, targets), /Access denied/)
})
