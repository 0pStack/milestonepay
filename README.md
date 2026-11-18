<div align="center">

# MilestonePay

**Milestone-based escrow for freelance design work, on Ethereum.**<br>
A client locks the payment for a job in a smart contract; each milestone is released to the freelancer on approval, after a 7-day review timeout, or by an arbiter's decision.

![visibility](https://img.shields.io/badge/repo-private-2563eb)
![status](https://img.shields.io/badge/status-planning-orange)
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

## Status

Planning (milestone M0). The plan is in [ROADMAP.md](ROADMAP.md); live state is on the
[board](https://github.com/users/0pStack/projects/9). Setup, architecture and the user manual land
here with M1-M4.
