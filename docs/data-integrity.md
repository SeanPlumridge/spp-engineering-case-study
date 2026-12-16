[Engineering case study](../README.md) / Training records

# Preserving the target an athlete received

If a program contains a trap-bar deadlift every Monday, the exercise name alone cannot tell me which target to use. Even the same session can prescribe several sets with different loads. The comparison belongs to a particular set in a particular assignment.

## Three records with different lifetimes

| Concept | Question it answers | Lifetime in the example |
| --- | --- | --- |
| Draft | What should the next workout look like? | Editable and reusable |
| Assigned target | What did this athlete receive for this set? | Copied at assignment |
| Performed effort | What did the athlete record? | Absent until entered, then retained |

SPP separates prescription from performance. The [example](../examples/training.ts) demonstrates that rule in memory. Its field names and units describe the sample only.

## The shallow-copy trap

Copying a list of sets still leaves the nested target objects shared. Editing the draft through one reference could quietly change every assignment pointing at it. A TypeScript `readonly` annotation on the receiving side cannot stop a separate mutable reference.

The example copies the numeric values of each prescription into a new frozen object. It also copies the roster entry and each recorded effort. Each successful update returns a new session so earlier reads keep their original meaning.

[See how the snapshot is constructed](../examples/training.ts) · [Inspect the update path](../examples/session.ts)

## Read the report from the prescribed sets

Start with the assigned sets and match the recorded work to each one. Starting with the results would make a missing set disappear.

| Set | Target | Entry | What a review may conclude |
| --- | --- | --- | --- |
| A | 5 at 165 lb | 5 at 160 lb | Same reps, 5 lb below target |
| B | 5 at 165 lb | No entry | No comparison available |
| C | 5 at 165 lb | 0 reps at 165 lb | Zero reps recorded at the target load |

A recorded load describes the weight entered. An athlete reporting zero reps at that weight has supplied information, even though the set contributed no completed repetitions. The software cannot infer why.

## Precision and units

The demo uses integer hundredths of a pound. A target of 165.25 lb is 16,525 units. An entry of 165.5 lb is 16,550 units. Subtracting gives 25 units, or **+0.25 lb**. The arithmetic happens before the display format is applied.

This deliberately limited model accepts one unit. A system that accepts measurements in kilograms also needs to retain the source value and unit. Repeatedly converting back from a rounded display value would lose precision.

## Corrections are a separate problem

Changing Friday’s plan is ordinary programming. Correcting a mistaken entry from Monday requires a separate policy. The public example rejects overwrites. For a correction workflow I would want to preserve the earlier value, who corrected it, when and why, then identify any reviews that relied on the earlier value.

[Run the history and precision tests](testing.md) · [Read the decisions](engineering-decisions.md)
