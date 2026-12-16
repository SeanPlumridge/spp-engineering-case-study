[Engineering case study](../README.md) / Workflow

# From a workout draft to a coaching decision

When I plan a workout, the order, load and rest are instructions. Once an athlete reports a set, I have a second piece of information. Keeping both lets me ask a better question at our next session.

## Coach prepares the work

The Carbon workout builder has a movement library on the left, the ordered workout in the middle and the selected prescription on the right. In this example the coach is editing a trap-bar deadlift. The other exercises stay in view so the coach can judge the change in context.

[![SPP Coach workout builder with four exercises, nine prescribed sets and controls to review publication.](../assets/workout.webp)](../assets/workout.webp)

Saving a draft and making work available to an athlete are separate decisions. The [public demo](../examples/demo.ts) starts at the handoff and simplifies publication and assignment into one operation.

## Follow Monday’s assignment

This diagram follows the TypeScript example. The screens on this page are independent design references with fictional data.

```mermaid
sequenceDiagram
    participant C as Coach
    participant L as Training log
    participant P as Player
    C->>L: Assign two sets at 165 lb
    P->>L: Open Monday
    L-->>P: Two targets, revision 0
    P->>L: Record 5 reps at 160 lb for set 1
    L-->>P: Revision 1
    P->>L: Submit revision 1
    L-->>P: Submitted, revision 2
    C->>L: Assign Friday at 170 lb
    C->>L: Review Monday
    L-->>C: Set 1 was 5 lb under target, set 2 unrecorded
```

The athlete can submit with a gap in this example. A rule that required an entry for every set would make the totals look tidy, but might encourage a guessed value. Accepting a partial record leaves the coach with a specific follow-up.

## Player records one set

[My Day](../assets/myday.webp) gives the athlete an overview before training. [Active training](../assets/active.webp) brings the current prescription, actual reps and load together. The [completion summary](../assets/finish.webp) lets the athlete check what was recorded.

The example handles two actions. Recording moves an assignment into progress. Submitting closes it for further entries. Reading a session for review leaves its state untouched.

| Starting state | Athlete action | Result in the example |
| --- | --- | --- |
| Assigned | Record a prescribed set | In progress |
| Assigned | Submit with no entries | Reject |
| In progress | Record a different set | In progress, next revision |
| In progress | Submit | Submitted, gaps preserved |
| Submitted | Record or submit again | Reject |

## Two devices, one revision

A phone and a tablet open revision 0. The phone records the first set. The tablet still has revision 0 when it tries to submit. The [training log](../examples/session.ts) rejects that submission before changing the record. The tablet can read revision 1 and show the athlete what changed before trying again.

The revision describes edits to this assignment. It is independent of the workout template a coach might edit later.

## Coach reviews the gap

Open the [Coach review](../assets/review.webp) and look for the missing split squat. The useful next step is to ask the athlete what happened. A lower load, an unlogged set and an intentionally changed exercise can lead to very different coaching decisions.

[Inspect the data rules](data-integrity.md) · [Compare design references](design-system.md)
