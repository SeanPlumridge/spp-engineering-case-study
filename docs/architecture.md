[Engineering case study](../README.md) / Architecture

# Where the two clients meet

A coach might have an entire squad open on a tablet while an athlete records a single set on a phone. I want each client to suit the person using it. I also want one answer to what the athlete was assigned, who can see it and which results exist.

## Application boundaries

```mermaid
flowchart TD
    Coach["SPP Coach · React and Vite"] -->|"Plan and review"| API["Shared NestJS API"]
    Player["SPP Player · React Native and Expo"] -->|"Read and record"| API
    API --> Scope{"Organization and role allow this action?"}
    Scope -->|"No"| Deny["Deny access"]
    Scope -->|"Yes"| Training["Training rules"]
    Training --> Prisma["Prisma"]
    Prisma --> DB[("MySQL")]
```

This is a logical view of the main responsibilities. Verifying access can itself require a database lookup. The diagram omits deployment infrastructure and internal service boundaries.

| Responsibility | What belongs here | Example |
| --- | --- | --- |
| Coach web client | Planning, selection, comparison | Keep the exercise list visible while editing one target. |
| Player mobile client | Session navigation and input | Show the assigned load while the athlete types a different one. |
| NestJS API | Resolve the actor, scope the request and apply training rules | Decide whether this athlete may write to this assignment. |
| Prisma and MySQL | Represent relationships and retain training records | Preserve which target a performed set belongs to. |

## Trace a read back to its source

Suppose a coach opens Monday’s session after changing Friday’s plan.

1. **Select the session.** An exercise name such as “trap-bar deadlift” can appear several times during a week. The review needs the particular assignment and its sets.
2. **Resolve access.** The coach’s organization and team scope determine which athlete records are available. A selected team in the browser only describes what the coach is looking at.
3. **Recover the original target.** Compare the athlete’s recorded set with the prescription for that occurrence. Fetching the latest workout definition would give the wrong answer.
4. **Keep gaps visible.** Return every prescribed set, including those with no recorded effort. A report built from recorded efforts alone would lose that denominator.

The applications share these meanings. The mobile screen can present the next set while the desktop view compares an entire session.

## A small model you can inspect

The [public implementation](../examples/session.ts) replaces persistence with an in-memory map. It copies the target when assigning work, checks access on each operation and returns frozen values. Those are implementation choices for this example. The private database schema, API handlers and deployment configuration stay outside this repository.

[Compare the design alternatives](engineering-decisions.md) · [Trace the session](coach-player-workflow.md)
