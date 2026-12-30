<div align="center">

# MilestonePay

**Milestone-based escrow for freelance design work, on Ethereum.**<br>
A client locks the payment for a job in a smart contract; each milestone is released to the freelancer on approval, after a 7-day review timeout, or by an arbiter's decision.

**Live site: [milestonepay-seven.vercel.app](https://milestonepay-seven.vercel.app/)**<br>
**Contract on Sepolia: [`0xd5f47C81d306E2E4D0A5f32FE9537c7470Fa1Ae7`](https://sepolia.etherscan.io/address/0xd5f47C81d306E2E4D0A5f32FE9537c7470Fa1Ae7#code)** (source verified on Etherscan)

[![CI](https://github.com/0pStack/milestonepay/actions/workflows/ci.yml/badge.svg)](https://github.com/0pStack/milestonepay/actions/workflows/ci.yml)
![visibility](https://img.shields.io/badge/repo-public-2563eb)
![status](https://img.shields.io/badge/status-in%20development-orange)
![version](https://img.shields.io/badge/version-0.1.0-2563eb)
![network](https://img.shields.io/badge/network-Sepolia%20testnet-2563eb)
![degree project](https://img.shields.io/badge/degree%20project-Medieinstitutet%20BCU25D-2563eb)

[![issues](https://img.shields.io/badge/issues-backlog-2563eb?logo=github)](https://github.com/0pStack/milestonepay/issues)
[![board](https://img.shields.io/badge/board-%40MilestonePay-2563eb?logo=github)](https://github.com/users/0pStack/projects/9)
[![roadmap](https://img.shields.io/badge/view-roadmap%20by%20stage-2563eb?logo=github)](https://github.com/users/0pStack/projects/9/views/2)
[![backlog](https://img.shields.io/badge/view-backlog-2563eb?logo=github)](https://github.com/users/0pStack/projects/9/views/1)
[![contracts](https://img.shields.io/badge/track-contracts-0E5A8A)](https://github.com/0pStack/milestonepay/issues?q=is%3Aopen+label%3Acontracts)
[![frontend](https://img.shields.io/badge/track-frontend-8A4BAF)](https://github.com/0pStack/milestonepay/issues?q=is%3Aopen+label%3Afrontend)
[![tests](https://img.shields.io/badge/track-tests-1d76db)](https://github.com/0pStack/milestonepay/issues?q=is%3Aopen+label%3Atests)
[![decisions](https://img.shields.io/badge/open-decisions-fbca04)](https://github.com/0pStack/milestonepay/issues?q=is%3Aopen+label%3Adecision)
[![security](https://img.shields.io/badge/open-security-b60205)](https://github.com/0pStack/milestonepay/issues?q=is%3Aopen+label%3Asecurity)

![Solidity](https://img.shields.io/badge/Solidity-0.8-363636?logo=solidity&logoColor=white)
![Hardhat](https://img.shields.io/badge/Hardhat-TypeScript-FFF100?logo=hardhat&logoColor=black)
![OpenZeppelin](https://img.shields.io/badge/OpenZeppelin-Contracts-4E5EE4?logo=openzeppelin&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-646CFF?logo=vite&logoColor=white)
![ethers](https://img.shields.io/badge/ethers.js-v6-2535A0?logo=ethereum&logoColor=white)
![Vitest](https://img.shields.io/badge/tested_with-Vitest-6E9F18?logo=vitest&logoColor=white)

[Roadmap](ROADMAP.md) · [Issues](https://github.com/0pStack/milestonepay/issues) · [Board](https://github.com/users/0pStack/projects/9)

</div>

---

<div align="center">
  <img alt="MILESTONEPAY wordmark in animated ASCII" src=".github/assets/milestonepay.svg" width="600">
</div>

## Overview

MilestonePay is built for Studio Nordform, a fictional Stockholm design agency that hires freelancers.
The agency deposits the full payment for a job, split into milestones. The freelancer marks a milestone
as delivered; the agency approves it and that part is paid out at once. If the agency stays silent for
seven days the freelancer can claim it, and if the agency disputes a delivery, a neutral arbiter chosen
at the start decides who gets the funds.

How to use it as a client, a freelancer or an arbiter, with screenshots: [docs/manual.md](docs/manual.md).
The manual test on Sepolia follows [docs/sepolia-test.md](docs/sepolia-test.md).

## Architecture

There is no backend and no database. The React app in the browser talks to one contract on
Sepolia through MetaMask, and the contract is the only place where projects and money live.

```
Browser: React app (Vercel)  ──  MetaMask signs  ──►  MilestoneEscrow (Sepolia)
        reads state ◄──────────────────────────────  getProject, getMilestones, projectCount
```

- **`contracts/`:** `contracts/MilestoneEscrow.sol` (Solidity 0.8.39 with OpenZeppelin
  `ReentrancyGuardTransient`, NatSpec on every public function), 100 tests in `test/`, the Ignition
  deploy module in `ignition/modules/`, and `scripts/export-abi.ts`, which writes the ABI the
  frontend uses.
- **`frontend/`:** React 19, Vite, TypeScript and React Router, with ethers v6.
  - `src/wallet/` connects MetaMask and checks the network.
  - `src/contract/` is the service layer: the ABI, the address per chain, one function per contract
    call, and readable error messages.
  - `src/pages/` and `src/project/` hold the screens.
  - `src/lib/` holds the logic that has unit tests, such as which buttons a role sees and the
    review countdown.
  - `src/demo/` is the local demo mode. It only exists in development builds.
- **Data flow:** each page reads straight from the contract. Each action is one transaction that
  the user signs in MetaMask, and the page reloads the project once the transaction is confirmed.
  "My projects" reads `projectCount` and every project, then keeps those where the wallet is the
  client, the freelancer or the arbiter.

## Status

| Part | State |
|------|-------|
| Smart contract, `contracts/` | Done: create, accept, submit, approve, claim after the review period, dispute, resolve and cancel with refund. 100 tests, 100% line coverage. Ignition deploy module. |
| Frontend, `frontend/` | Works end to end on a local Hardhat chain: home page, MetaMask connection with a network check, a new project form, a project page with the actions each role can take (accept, submit, approve, dispute, claim, resolve, cancel), My projects, a transaction status, and a local demo mode (`npm run demo`). 140 unit tests. |
| Frontend hosting | Live on Vercel at [milestonepay-seven.vercel.app](https://milestonepay-seven.vercel.app/), built from `main`, and connected to the Sepolia contract. |
| Sepolia deploy | Done on 30 Dec 2026 with Ignition. The address and the Etherscan link are at the top of this page. |

The plan is in [ROADMAP.md](ROADMAP.md); live state is on the
[board](https://github.com/users/0pStack/projects/9).

## Run it locally

Needs Node.js 24.

Smart contract tests:

```
cd contracts
npm ci
npm test
```

Line coverage: `npm run coverage`.

Frontend:

```
cd frontend
npm ci
npm run dev
```

Then open http://localhost:5173. Unit tests: `npm test`.

### Demo with one command

After `npm ci` in both `contracts` and `frontend`, run this in the `milestonepay` folder:

```
npm run demo
```

It starts a local Hardhat chain, deploys the contract to
`0x5FbDB2315678afecb367f032d93F642f64180aa3` (the address the frontend expects) and opens the
**Demo** page. There you act as the client, the freelancer or the arbiter with one click: the
local node holds three test accounts and signs for them, so MetaMask is not needed. A demo bar on
every page switches role and can skip 7 days, so the timeout claim can be shown too. Press Ctrl+C
in the terminal to stop everything.

The Demo page and the demo bar only exist in development builds. The production build has no demo
code and uses MetaMask on Sepolia.

### Use MetaMask on the local chain

1. In `contracts`, start a local chain: `npx hardhat node`. Leave it running.
2. In a second terminal in `contracts`, deploy:
   `npx hardhat ignition deploy ignition/modules/MilestoneEscrow.ts --network localhost --reset`.
3. In MetaMask, add the network `http://127.0.0.1:8545` with chain id 31337, and import one of
   the test accounts that `hardhat node` prints. Never send real funds to these accounts.
4. Start the frontend with `npm run dev` and connect the wallet.

After a restart of `hardhat node`, clear the activity data of the test accounts in MetaMask, or
MetaMask uses old nonces.

With the local chain running, `VITE_LOCAL_RPC=http://127.0.0.1:8545 npx vitest run --no-file-parallelism src/contract src/demo`
in `frontend` runs the integration tests: the whole project lifecycle, real reverts through the
contract service, and the demo helpers.

### Deploy to Sepolia

Secrets go in the encrypted Hardhat keystore, never in a file in the repo. Use a test-only wallet.

```
cd contracts
npx hardhat keystore set SEPOLIA_RPC_URL
npx hardhat keystore set SEPOLIA_PRIVATE_KEY
npx hardhat keystore set ETHERSCAN_API_KEY
npm run deploy:sepolia
```

`deploy:sepolia` builds with the optimizer (the `production` profile), deploys with Ignition and
verifies the source on Etherscan, Blockscout and Sourcify. Ignition records the deployment in
`ignition/deployments/chain-11155111`, which is committed. If the address is printed but
verification fails, do not deploy again: run `npm run deploy:sepolia` once more, which resumes the
recorded deployment and only retries verification, or run
`npx hardhat verify --network sepolia <address>`.

After a change to the contract, `npm run export-abi` in `contracts` writes the ABI the frontend
uses to `frontend/src/contract/abi.ts`.
