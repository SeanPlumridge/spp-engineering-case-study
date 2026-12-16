[Engineering case study](../README.md) / Decisions

# Four decisions behind the training record

The easiest way to see the trade-offs is to follow one set from the coach’s plan to a later review. The first three decisions explain SPP’s design. The final one is an experiment in the public example.

## 1. Which target belongs in a historical report?

A single editable workout is convenient. Change the template once and every screen immediately reflects the new target. That convenience becomes a reporting bug when a past session also reads the new value.

**Decision.** Preserve the target the athlete received alongside the identity of the assigned work. A future edit can then affect later work without changing the meaning of an old result.

**Cost.** The system must distinguish edits to future plans from corrections to an existing record. An immutable version reference and a copied snapshot can both preserve the original value. I chose a snapshot for the [small example](../examples/training.ts) because readers can inspect it without resolving a version graph.

## 2. How much should web and mobile share?

A shared screen would cut some layout work. It would also force the athlete to navigate controls meant for a coach comparing several people, or force the coach to review a squad one set at a time.

**Decision.** Keep assignment identity, permission rules and the meaning of a result consistent in the shared API. Give each client its own navigation and interaction design.

**Cost.** Two interfaces can drift. A useful check is to take the same missing result through both views. The athlete should see an empty entry and the coach should see an outstanding set. Neither screen has evidence that the athlete performed zero repetitions.

[Compare the interfaces](design-system.md)

## 3. Where does a coach’s authority end?

“Coach” tells me what someone does. It says little about which athletes they are responsible for. In a club with several squads, a second coach may have the same role and a different roster.

**Decision.** Evaluate the action in the context of the organization, the team or assignee, and the record being requested.

**Cost.** This makes scope part of every relevant read and write. The [access example](../examples/access.ts) uses a small role model and the [tests](../examples/session.test.ts) reuse team and athlete identifiers across organizations to catch missing checks.

## 4. What if two devices disagree?

In the example, one device records a set while another still displays the older session. Accepting the second device’s submission would let it close work the athlete hasn’t seen on that screen.

**Example decision.** Every accepted change advances a revision. Reject a stale change so the caller can refresh and decide whether to try again.

**Cost.** A harmless retry can also be rejected. This sample makes that conflict visible. A production design would also need to consider retry identity, reconnection, and atomic writes across processes.

[Follow the conflicting update](coach-player-workflow.md#two-devices-one-revision) · [Run the regression tests](testing.md)
