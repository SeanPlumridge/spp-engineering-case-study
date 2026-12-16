[Engineering case study](../README.md) / Testing

# What you can verify

The [training log](../examples/session.ts) is an independent TypeScript example written for this repository. The checks use fictional data in a fresh in-memory log for each test.

## Run locally

Use Node.js 24 from the repository root. The demo and tests use built-in Node modules.

```sh
node examples/demo.ts
node --test examples/session.test.ts
```

The demo prints both assignments after the coach edits the draft.

```text
monday · submitted
  deadlift-1 · target 165 lb · recorded 160 lb · difference -5 lb
  deadlift-2 · target 165 lb · unrecorded
friday · assigned
  deadlift-1 · target 170 lb · unrecorded
  deadlift-2 · target 170 lb · unrecorded
```

Monday’s second set and Friday’s sets all have no result. The session state changes how to interpret that fact. Monday has a gap worth asking about. Friday is still ahead.

## What the tests exercise

| Area | Cases | Failure the tests catch |
| --- | ---: | --- |
| Assignment history | 2 | Editing the draft or changing the original roster object changes existing work. |
| Results and precision | 4 | A gap becomes zero, a partial set is misplaced, fractional loads drift or a returned value changes. |
| Revisions and lifecycle | 3 | A stale device submits, a set is overwritten or a closed session changes. |
| Validation | 2 | A duplicate identifier or invalid number leaves a partial write. |
| Access | 6 | Another organization, a different team, a teammate or the wrong role can act on the record. |
| **Total** | **17** | [Inspect the test cases](../examples/session.test.ts) |

## Strict type checking

Node runs the TypeScript files directly. Static analysis is a separate step. From the repository root, install the locked development tools and run the compiler.

```sh
cd examples
npm ci --ignore-scripts --no-audit --no-fund
npm run typecheck
npm test
npm run demo
```

The [GitHub Actions workflow](../.github/workflows/examples.yml) runs the same checks on pushes to `main` and on pull requests. The checks require read access to the repository and no application credentials.

## Try one change

In [the demo](../examples/demo.ts), change Friday’s draft load from `17_000` to `17_050`. Friday should read 170.5 lb. Monday should still read 165 lb prescribed, 160 lb recorded and a difference of −5 lb.

## Testing the tests

I ran four small mutation checks in disposable copies of the example. Each run introduced a single fault into the working model and ran the same suite from scratch.

| Deliberate fault | Failing tests | What they caught |
| --- | ---: | --- |
| Retain the draft object instead of copying and validating its values | 3 | Past targets could change and an invalid target could enter the log. |
| Ignore the expected revision | 1 | A stale device could close a newer session. |
| Omit the organization check from both role predicates | 2 | Matching local IDs could grant access across clubs. |
| Treat zero reps as a missing value | 1 | The review lost a recorded effort. |

To reproduce the first result in a disposable copy, open [training.ts](../examples/training.ts). In `snapshot`, replace `prescribed: copyEffort(prescribed)` with `prescribed` and run `node --test examples/session.test.ts` from the repository root. Now run the demo. Monday’s target will incorrectly read 170 lb, and the shortfall will have doubled. Restore the copy operation and all 17 tests should pass again.

These counts describe four specific experiments. They do not measure overall code coverage.

## Limits

The tests exercise the public model. They do not run the private NestJS API, Prisma migrations, MySQL transactions, mobile app or web client. The revision test simulates two callers in one process. Proving that concurrent database writes behave the same way would require an integration test against the persistence layer.
