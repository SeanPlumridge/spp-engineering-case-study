[Engineering case study](../README.md) / Design system

# Carbon Signature on the bench and on the training floor

I design around two different interruptions. A coach may be halfway through comparing a squad when an athlete asks a question. An athlete may have only a few seconds to record a set before moving on. Both need to find their place again quickly.

The screens below are the Carbon Signature design references published for [SPP Coach](https://sportsperformanceplatform.com/coach/) and [SPP Player](https://sportsperformanceplatform.com/player/). They use separate fictional records. Open a screen to inspect it at full size.

## Coach · Keep the selection in context

[![Command Center with a list of six coaching priorities, the selected follow-up and a summary of team readiness.](../assets/command.webp)](../assets/command.webp)

The queue stays visible when a coach selects a follow-up. The highlighted row and detail heading repeat the task. If the conversation is interrupted, the coach can return to the same person and see what needs attention.

The readiness summary also keeps the denominator visible. **14 of 17** means three athletes have no entry. It says nothing about whether those three are ready to train.

## Player · Keep the target beside the action

<p align="center">
  <a href="../assets/myday.webp"><img src="../assets/myday.webp" alt="My Day with the next training session and a daily check-in." width="32%"></a>
  <a href="../assets/active.webp"><img src="../assets/active.webp" alt="Set one with a target, empty entry fields, coach cue and recording action." width="32%"></a>
  <a href="../assets/finish.webp"><img src="../assets/finish.webp" alt="Completion summary with recorded sets and an effort rating." width="32%"></a>
</p>

The first screen answers what is coming up. During training, the current set number, reps and load get the space. After submission, the count of recorded sets and the athlete’s effort rating become the main information.

## Shared conventions

| Choice | Coach | Player |
| --- | --- | --- |
| Selection | Highlighted queue row and detail pane | Numbered set selector and current set label |
| Primary action | Open the selected follow-up | Record the current set |
| Prescribed work | Edit a target in the [workout builder](../assets/workout.webp) | Keep the target visible above actual inputs |
| Missing information | Name the missing set in [session review](../assets/review.webp) | Leave unused fields empty |
| Visual emphasis | Gold directs attention to the next action | Gold marks the current choice and recording action |

## What I would check with people

- **Coach on a tablet.** Select a priority, put the tablet down and return. Can the coach identify the athlete and the next action without reopening the list?
- **Athlete between sets.** Record a different load with one hand. Can the athlete confirm the set number and original target before saving?
- **Coach reviewing a partial result.** Find the missing set without relying on colour alone. Can the coach distinguish a missing entry from an explicit zero?

These are usability questions. The references show the intended interactions, and the [public tests](testing.md) cover data behaviour. Neither supplies measured usability outcomes.
