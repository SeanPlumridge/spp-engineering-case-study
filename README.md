![Sports Performance Platform engineering case study. Plans change. Records stay. Sean Plumridge, founder and developer.](assets/engineering.webp)

# Sports Performance Platform

I’m Sean Plumridge, founder and developer of **Sports Performance Platform (SPP)**. I’m building a web workspace for coaches, a mobile app for athletes and the API they share. When I review a session as a coach, I want to know **what I asked the athlete to do and what they actually recorded.**

[Run the TypeScript example](#run-the-example) · [Explore the architecture](docs/architecture.md) · [Visit SPP](https://sportsperformanceplatform.com/) · [My portfolio](https://seanplumridge.com/spp)

**In development** · Target launch Spring 2027 · Halifax, Nova Scotia

## How a 5 lb gap becomes 10 lb

On Monday, an athlete lifts 160 lb against a 165 lb target. On Friday, I raise the target to 170 lb. A report that uses the latest plan would now show Monday’s lift as 10 lb below target. It was only 5 lb below.

| Training log | Before edit | After edit |
| --- | ---: | ---: |
| Monday’s prescribed load | 165 lb | 165 lb |
| Monday’s recorded load | 160 lb | 160 lb |
| Monday’s difference | −5 lb | **−5 lb** |
| Friday’s planned load | 165 lb | **170 lb** |

I keep the prescription an athlete received separate from the result they record. That means a little more data to keep track of, but a coach can reconstruct the original comparison months later.

[Inspect the data model](docs/data-integrity.md) · [Try changing the target](https://seanplumridge.com/#engineering)

## Run the example

With **Node.js 24**, run these commands from the repository root. The demo and tests need no package installation, database or account.

```sh
node examples/demo.ts
node --test examples/session.test.ts
```

The [demo](examples/demo.ts) changes a draft and reads back both assignments. The [tests](examples/session.test.ts) also check what happens when a phone submits an older revision, a teammate requests the record or a set has no entry.

I wrote this model specifically for the case study. The commercial source stays private. [See which tests fail when I introduce four deliberate bugs](docs/testing.md#testing-the-tests).

## What each person needs to see

These Carbon Signature design references use fictional data from separate sessions. Select any screen for a closer look.

### SPP Player · Record the work

On the training floor, an athlete needs the next set, the target and a quick way to record a change. I put the target above the entry controls and keep the coach’s cue within reach.

<p align="center">
  <a href="assets/myday.webp"><img src="assets/myday.webp" width="32%" alt="My Day shows a planned 42-minute session with four exercises and nine sets."></a>
  <a href="assets/active.webp"><img src="assets/active.webp" width="32%" alt="Active training places the five-rep target above separate fields for actual reps and load."></a>
  <a href="assets/finish.webp"><img src="assets/finish.webp" width="32%" alt="Session summary shows nine of nine sets recorded and an effort rating of seven."></a>
</p>

[My Day](assets/myday.webp) · [Active training](assets/active.webp) · [Session summary](assets/finish.webp) · [Explore SPP Player](https://sportsperformanceplatform.com/player/)

### SPP Coach · Find the question worth asking

In this review, the athlete has recorded eight of nine sets. Look at the second set of rear-foot elevated split squats. Did the athlete skip it, or just forget to log it? The software can point me to the gap. The athlete can tell me why.

[![SPP Coach session review. Eight of nine sets have entries. The second set of split squats is missing.](assets/review.webp)](assets/review.webp)

[Command Center](assets/command.webp) · [Workout builder](assets/workout.webp) · [Explore SPP Coach](https://sportsperformanceplatform.com/coach/)

## Engineering notes

The Coach workspace uses **React, TypeScript and Vite**. Player uses **React Native and Expo**. Both use a **NestJS** API backed by **Prisma and MySQL**.

| Question | Engineering note |
| --- | --- |
| What belongs in the shared API? | [Architecture](docs/architecture.md) |
| What do the design choices cost? | [Engineering decisions](docs/engineering-decisions.md) |
| How does an assignment become a review? | [Coach and Player workflow](docs/coach-player-workflow.md) |
| What keeps a plan edit from changing history? | [Training records](docs/data-integrity.md) |
| Who may read a result or record a set? | [Organizations and permissions](docs/security.md) |
| Which behaviours can a reviewer reproduce? | [Tests and limitations](docs/testing.md) |
| Why do the same records look different on a phone and a desktop? | [Carbon Signature](docs/design-system.md) |

**Sean Plumridge** · Founder & Software Developer · [Portfolio](https://seanplumridge.com/) · [LinkedIn](https://www.linkedin.com/in/seanplumridge/) · [Case study updates](CHANGELOG.md)
