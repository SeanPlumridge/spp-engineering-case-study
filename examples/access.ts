// In this example the host supplies verified identities and roster memberships.
// A client must never be allowed to choose its own Principal or RosterEntry.
export type Principal =
  | { role: 'coach'; orgId: string; teamIds: readonly string[] }
  | { role: 'athlete'; orgId: string; athleteId: string }

export type RosterEntry = Readonly<{
  orgId: string
  teamId: string
  athleteId: string
}>

export function mayCoach(actor: Principal, entry: RosterEntry): boolean {
  return actor.role === 'coach' &&
    actor.orgId === entry.orgId &&
    actor.teamIds.includes(entry.teamId)
}

export function isAssignee(actor: Principal, entry: RosterEntry): boolean {
  return actor.role === 'athlete' &&
    actor.orgId === entry.orgId &&
    actor.athleteId === entry.athleteId
}
