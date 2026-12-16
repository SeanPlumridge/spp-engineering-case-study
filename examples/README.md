[Engineering case study](../README.md) / TypeScript example

# A training log in memory

Run these commands from this directory using Node.js 24. No service, package installation or login is needed.

```sh
node demo.ts
node --test session.test.ts
```

Start with [demo.ts](demo.ts). A coach assigns two sets, an athlete records one, and the coach updates the draft for Friday. Monday’s target stays at 165 lb. Try changing Friday’s value to `17_050` for 170.5 lb.

| File | What to inspect |
| --- | --- |
| [training.ts](training.ts) | Copy numeric targets, retain missing entries and compare a result with its original target. |
| [access.ts](access.ts) | Match a trusted actor to a roster entry and an action. |
| [session.ts](session.ts) | Assign work, read a session and apply a change at an expected revision. |
| [session.test.ts](session.test.ts) | Exercise the rules with Node’s built-in test runner. |

This example is independent of the commercial source. It assumes trusted identity and roster data and discards all sessions when the process exits.

[Expected output, type checking and limits](../docs/testing.md)
