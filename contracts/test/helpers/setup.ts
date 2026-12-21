import { network } from "hardhat";
import type { MilestoneEscrow } from "../../types/ethers-contracts/index.js";

export const { ethers, networkHelpers } = await network.create();

export const ONE_ETH = ethers.parseEther("1");
export const TWO_ETH = ethers.parseEther("2");
export const THREE_ETH = ethers.parseEther("3");
export const REVIEW_PERIOD = 7n * 24n * 60n * 60n;

export const ProjectStatus = {
  Created: 0n,
  Active: 1n,
  Completed: 2n,
  Cancelled: 3n,
} as const;
export const MilestoneState = {
  Pending: 0n,
  Submitted: 1n,
  Paid: 2n,
  Disputed: 3n,
  Resolved: 4n,
  Cancelled: 5n,
} as const;

async function reviewDeadline(escrow: MilestoneEscrow) {
  return (await escrow.getMilestones(1n))[0].submittedAt + REVIEW_PERIOD;
}

export async function deployEscrowFixture() {
  const [client, freelancer, arbiter, stranger] = await ethers.getSigners();
  const escrow = await ethers.deployContract("MilestoneEscrow");
  return { escrow, client, freelancer, arbiter, stranger };
}

export async function createProjectFixture() {
  const deployed = await deployEscrowFixture();
  const { escrow, client, freelancer, arbiter } = deployed;
  await escrow
    .connect(client)
    .createProject(
      "Logo",
      freelancer.address,
      arbiter.address,
      [ONE_ETH, TWO_ETH],
      { value: THREE_ETH },
    );
  return deployed;
}

export async function acceptedProjectFixture() {
  const deployed = await createProjectFixture();
  await deployed.escrow.connect(deployed.freelancer).acceptProject(1n);
  return deployed;
}

export async function submittedMilestoneFixture() {
  const deployed = await acceptedProjectFixture();
  const { escrow, freelancer } = deployed;
  await escrow.connect(freelancer).submitMilestone(1n, 0n);
  const deadline = await reviewDeadline(escrow);
  return { ...deployed, deadline };
}

export async function paidMilestoneFixture() {
  const submitted = await submittedMilestoneFixture();
  await submitted.escrow.connect(submitted.client).approveMilestone(1n, 0n);
  return submitted;
}

export async function bothSubmittedFixture() {
  const submitted = await submittedMilestoneFixture();
  await submitted.escrow.connect(submitted.freelancer).submitMilestone(1n, 1n);
  return submitted;
}

export async function completedProjectFixture() {
  const submitted = await bothSubmittedFixture();
  const { escrow, client } = submitted;
  await escrow.connect(client).approveMilestone(1n, 0n);
  await escrow.connect(client).approveMilestone(1n, 1n);
  return submitted;
}

export async function disputedMilestoneFixture() {
  const submitted = await submittedMilestoneFixture();
  await submitted.escrow.connect(submitted.client).openDispute(1n, 0n);
  return submitted;
}

export async function rejectingFreelancerFixture() {
  const deployed = await deployEscrowFixture();
  const { escrow, client, arbiter } = deployed;
  const rejecting = await ethers.deployContract("RejectingFreelancer");
  await escrow
    .connect(client)
    .createProject("Logo", rejecting, arbiter.address, [ONE_ETH], {
      value: ONE_ETH,
    });
  await rejecting.accept(escrow, 1n);
  await rejecting.submit(escrow, 1n, 0n);
  const deadline = await reviewDeadline(escrow);
  return { ...deployed, rejecting, deadline };
}

export async function reentrantFixture() {
  const deployed = await deployEscrowFixture();
  const { escrow, client, freelancer, arbiter } = deployed;
  const attacker = await ethers.deployContract("ReentrantReceiver", [escrow]);
  await escrow
    .connect(client)
    .createProject("Logo", attacker, arbiter.address, [ONE_ETH], {
      value: ONE_ETH,
    });
  await attacker.createProject(freelancer.address, arbiter.address, [ONE_ETH], {
    value: ONE_ETH,
  });
  await attacker.accept(1n);
  await attacker.submit(1n, 0n);
  await escrow.connect(freelancer).acceptProject(2n);
  await escrow.connect(freelancer).submitMilestone(2n, 0n);
  const deadline = await reviewDeadline(escrow);
  return { ...deployed, attacker, deadline };
}

export async function reentrantClientFixture() {
  const deployed = await deployEscrowFixture();
  const { escrow, freelancer, arbiter } = deployed;
  const attacker = await ethers.deployContract("ReentrantReceiver", [escrow]);
  await attacker.createProject(freelancer.address, arbiter.address, [ONE_ETH], {
    value: ONE_ETH,
  });
  await attacker.createProject(freelancer.address, arbiter.address, [ONE_ETH], {
    value: ONE_ETH,
  });
  await escrow.connect(freelancer).acceptProject(2n);
  await escrow.connect(freelancer).submitMilestone(2n, 0n);
  return { ...deployed, attacker };
}

export async function expectNestedApprovalWorks(
  escrow: MilestoneEscrow,
  attackerAddress: string,
) {
  await ethers.provider.call({
    from: attackerAddress,
    to: await escrow.getAddress(),
    data: escrow.interface.encodeFunctionData("approveMilestone", [2n, 0n]),
  });
}
