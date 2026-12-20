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

## Now (2026-12-20)

Stage B, M1. #10-#13 are merged; #14 (timeout and disputes) is in progress, then #15. About four
days behind sprint 1. Plan to the 30 Dec hand-in:

- 20-21 Dec: finish the contract logic (#14, #15).
- 22-24 Dec: frontend base (#18, #19, #20) against a local Hardhat chain; Sepolia deploy (#17) and the #16 gap check on 24 Dec.
- 25-27 Dec: screens (#21, #22, #24, #23, #26).
- 28 Dec: Vitest and a full manual test on Sepolia (#25).
- 28-30 Dec: README and NatSpec (#27), report and Pecha Kucha (#28).

Secrets for #17 load through the Hardhat keystore (decided on #17).

## Open decisions

None yet. New questions get the `decision` label and show up in the **Decisions** view.

## How the board works

- **Every issue** has a Roadmap phase (and from it a Stage), an Area (plan, contracts, frontend, ci, docs), a Work package and a Priority; story points from the project plan are in each issue body. Status runs Todo → Current phase → In Progress → Done.
- **Recommended order** is one sequence for the whole board: by milestone, then priority. New issues slot into their group with a decimal (for example 12.01), so existing numbers never move.
- **Views:** *Roadmap* (epics by stage), *Backlog* (tasks grouped by stage, in recommended order), *Next 10* (the top of the queue), *Now* (in progress), *Decisions* (label `decision`), *By area* and *Needs triage* (issues without a Roadmap phase).
