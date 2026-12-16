[Engineering case study](../README.md) / Organizations and permissions

# Who can act on a session?

A coach at one club may work with a single squad. An athlete on that squad should be able to enter their own results. Giving both people access to the same session raises two questions. Which record may each person open? What may each person do once it opens?

I put those decisions behind the API. Hiding a control is useful for guiding the person looking at the screen. The server still has to evaluate the request against the record and the person making it.

## Permission rules in the public example

The [policy functions](../examples/access.ts) use two roles. The [training log](../examples/session.ts) applies them to each operation.

| Person relative to the selected athlete | Assign work | Read session | Record or submit |
| --- | :---: | :---: | :---: |
| Coach of the assigned team in this organization | Yes | Yes | No |
| Coach of a different team | No | No | No |
| Assigned athlete | No | Yes | Yes |
| Teammate | No | No | No |
| Member of another organization | No | No | No |

A permitted write must also pass the [session state rules](coach-player-workflow.md) and match the current revision.

## How to read the boundary

1. **Start with trusted context.** The host supplies the actor’s identity, role and current scope. It resolves the roster entry from trusted membership information before assigning work.
2. **Check the resource.** Later reads and writes use the roster captured on the stored assignment. A write supplies the assignment ID, a revision and the requested change.
3. **Check the action.** The coach can inspect a result. Only the assignee can enter or submit work. A rejected change leaves the previous record intact.

The most useful negative test here uses a coach with the right team identifier in the wrong organization. A second test does the same for an athlete. They exercise the organization check independently of the local identifier.

## Scope of the demonstration

The code takes typed objects in a single process. It assumes the caller already authenticated the user, validated input and resolved membership. There is no HTTP endpoint, identity provider, session management or database in the example. It omits administrator roles and roster changes. Passing these tests checks only this small policy.

For the private application I keep development and test data separate. Public examples use fictional records and require no credentials or infrastructure.

[Read the policy](../examples/access.ts) · [Inspect the permission tests](../examples/session.test.ts)
