import { isAssignee, mayCoach, type Principal, type RosterEntry } from './access.ts'
import { copyEffort, snapshot, type Effort, type SetRecord, type Target } from './training.ts'

type Session = Readonly<{
  roster: RosterEntry
  state: 'assigned' | 'in-progress' | 'submitted'
  revision: number
  sets: readonly SetRecord[]
}>

type Change =
  | { kind: 'record'; setId: string; performed: Effort }
  | { kind: 'submit' }

// A single-process teaching model. One synchronous call owns each change.
export class TrainingLog {
  #sessions = new Map<string, Session>()

  assign(coach: Principal, id: string, roster: RosterEntry, targets: readonly Target[]): Session {
    if (!mayCoach(coach, roster)) throw new Error('Access denied')
    if (!id.trim() || this.#sessions.has(id)) throw new Error('Invalid assignment ID')
    const session: Session = Object.freeze({
      roster: Object.freeze({ ...roster }),
      state: 'assigned',
      revision: 0,
      sets: snapshot(targets),
    })
    this.#sessions.set(id, session)
    return session
  }

  read(actor: Principal, id: string): Session {
    const session = this.#sessions.get(id)
    if (!session || !(mayCoach(actor, session.roster) || isAssignee(actor, session.roster))) {
      throw new Error('Access denied')
    }
    return session
  }

  change(actor: Principal, id: string, expectedRevision: number, change: Change): Session {
    const current = this.read(actor, id)
    if (!isAssignee(actor, current.roster)) throw new Error('Access denied')
    if (expectedRevision !== current.revision) throw new Error('Stale revision')
    if (current.state === 'submitted') throw new Error('Already submitted')

    const updated = applyChange(current, change)
    const next = Object.freeze({ ...updated, revision: current.revision + 1 })
    this.#sessions.set(id, next)
    return next
  }
}

function applyChange(session: Session, change: Change): Session {
  switch (change.kind) {
    case 'record': {
      const target = session.sets.find(set => set.setId === change.setId)
      if (!target) throw new Error('Unknown set')
      if (target.performed !== null) throw new Error('Already recorded')
      const performed = copyEffort(change.performed)
      const sets = session.sets.map(set =>
        set === target ? Object.freeze({ ...target, performed }) : set
      )
      return { ...session, state: 'in-progress', sets: Object.freeze(sets) }
    }
    case 'submit':
      // The athlete can finish with gaps. The coach still needs to see them.
      if (session.state !== 'in-progress') throw new Error('No sets recorded')
      return { ...session, state: 'submitted' }
    default:
      throw new Error('Unknown change')
  }
}
