# Manual test on Sepolia

A test script for the live site, https://milestonepay-seven.vercel.app/, with the contract on
Sepolia. Run it once after the deploy and fill in the Result column. File every failure as a GitHub
issue with the `bug` label: the steps, what you expected, what happened, and the transaction hash.

## Setup

- Three MetaMask accounts, each used for one role: **A** is the client, **B** the freelancer and
  **C** the arbiter.
- Sepolia ETH on all three. A needs about 0.03 (deposits plus gas); B and C need about 0.01 each for
  gas. One faucet claim is enough if A sends some on to B and C.
- Small amounts keep the test cheap: 0.001, 0.002 and 0.003 ETH.
- Switch accounts in MetaMask between steps. The site follows the change on its own.

The review period is 7 days of real time on Sepolia. Submit milestone 3 in T11 early, so the claim
can be tested a week later.

## Project 1: the full flow

| ID | Account | Steps | Expected | Result |
|---|---|---|---|---|
| T1 | A | Open the site and click "Connect wallet". | The header shows A's address and "Sepolia testnet". | |
| T2 | A | Switch MetaMask to another network, then back with the page's button. | The page says "Wrong network" and its button switches MetaMask back to Sepolia. | |
| T3 | A | New project: freelancer B, arbiter A's own address. | "The arbiter must be another wallet than yours." No MetaMask window opens. | |
| T4 | A | Enter 0 as a milestone amount. | "Enter an amount in ETH above zero, for example 0.5." | |
| T5 | A | Title "Sepolia test 1", freelancer B, arbiter C, milestones 0.001, 0.002 and 0.003. Click "Create and deposit". | MetaMask asks for 0.006 ETH. After confirming, the project page shows "Waiting for the freelancer" and a total of 0.006 ETH. | |
| T6 | C | Open the project. | Role "Arbiter". No action buttons, only "Refresh". | |
| T7 | B | Open the project from "My projects" and click "Accept project". | Status "Active". "Submit milestone 1" appears. | |
| T8 | B | "Submit milestone 1". | Milestone 1 shows "In review". | |
| T9 | A | "Approve milestone 1". | "Approved and paid". B's balance goes up by 0.001 ETH. | |
| T10 | B, then A | B submits milestone 2; A clicks "Dispute milestone 2". | Milestone 2 shows "With the arbiter". A has no cancel button. | |
| T11 | C | "Pay milestone 2 to the freelancer". | "Resolved by the arbiter". B's balance goes up by 0.002 ETH. | |
| T12 | B | "Submit milestone 3". Note the date. | "In review". There is no claim button yet. | |
| T13 | B | 7 days after T12: "Claim milestone 3". | "Approved and paid". The project shows "Completed". | |

## Project 2: cancel and refund

| ID | Account | Steps | Expected | Result |
|---|---|---|---|---|
| T14 | A | Create "Sepolia test 2" with B and C, milestones 0.001 and 0.002. | "Waiting for the freelancer". | |
| T15 | B | "Accept project", then "Submit milestone 1". | Milestone 1 shows "In review". | |
| T16 | A | Look for "Cancel project and refund". | It is not shown while a milestone is in review. | |
| T17 | A | "Approve milestone 1", then "Cancel project and refund". | Status "Cancelled and refunded". Milestone 2 shows "Refunded" and A gets 0.002 ETH back. | |

## Errors and reloads

| ID | Account | Steps | Expected | Result |
|---|---|---|---|---|
| T18 | any | Click an action and reject it in MetaMask. | The status says "not done" and nothing changes. | |
| T19 | any | Reload a project page. | The same states come back, read from the contract. | |
| T20 | A, B, C | Open "My projects" with each account. | Each sees both test projects with their own role. | |
| T21 | any | Open the contract address on Etherscan. | The source is verified and the transactions from T5 to T17 are listed. | |
