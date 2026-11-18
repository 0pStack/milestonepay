# Roadmap

This repository holds MilestonePay, a milestone-based escrow dApp (Solidity contract on Sepolia and a
React frontend) built as a degree project at Medieinstitutet for a fictional design agency and its
freelancers.

This file is the plan; **live state is on the [board](https://github.com/users/0pStack/projects/9)**,
so nothing here counts issues or quotes versions.

## Stages

The milestones below group into stages. The board's **Stage** field shows them; the milestone
stays the detail.

| Stage | Milestones | When |
|---|---|---|
| A Plan | M0 | now |
| B Contract | M1 | next |
| C dApp | M2, M3 | next |
| D Hand-in | M4 | later |

A stage is done when the exit tests of all its milestones pass.

## Milestones

A milestone is complete when its exit tests pass, not on a date. Each milestone is an epic issue;
its sub-issues are the work.

| Milestone | Epic | What it delivers | Done when (exit tests) |
|---|---|---|---|
| M0 · Plan approved | [#1](https://github.com/0pStack/milestonepay/issues/1) | Approved project plan and a ready backlog | Plan submitted on ItsLearning; written approval from the tutors |
| M1 · Escrow contract on Sepolia | [#2](https://github.com/0pStack/milestonepay/issues/2) | `MilestoneEscrow.sol` enforcing every escrow rule | All functions implemented; tests pass in CI with > 90 % coverage; verified on Etherscan |
| M2 · Core flow | [#3](https://github.com/0pStack/milestonepay/issues/3) | React dApp for the client/freelancer flow | Create → accept → submit → approve works on Sepolia via the UI; role/state-based actions; Vercel auto-deploy |
| M3 · Disputes and hardening | [#4](https://github.com/0pStack/milestonepay/issues/4) | Dispute and timeout flows, bug-free build | Dispute and timeout work via the UI; clear tx feedback; manual test run with zero open bugs |
| M4 · Submission | [#5](https://github.com/0pStack/milestonepay/issues/5) | Everything handed in | README and user manual done; report and Pecha Kucha uploaded; GitHub link submitted |

No implementation starts before M0 is closed (tutor approval).

## Now (2026-11-18)

Finishing the project plan (#6) for submission. After that: the board's **Backlog** view, top
down, sorted by milestone, then priority, then recommended order.

## Open decisions

None yet. New questions get the `decision` label and show up in the **Decisions** view.

## How the board works

- **Every issue** has a Roadmap phase (and from it a Stage), an Area (plan, contracts, frontend, ci, docs), a Work package and a Priority; story points from the project plan are in each issue body. Status runs Todo → Current phase → In Progress → Done.
- **Recommended order** is one sequence for the whole board: by milestone, then priority. New issues slot into their group with a decimal (for example 12.01), so existing numbers never move.
- **Views:** *Roadmap* (epics by stage), *Backlog* (tasks grouped by stage, in recommended order), *Next 10* (the top of the queue), *Now* (in progress), *Decisions* (label `decision`), *By area* and *Needs triage* (issues without a Roadmap phase).
