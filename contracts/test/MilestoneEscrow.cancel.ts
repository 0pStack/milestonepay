import { expect } from "chai";
import {
  ethers,
  networkHelpers,
  TWO_ETH,
  THREE_ETH,
  ProjectStatus,
  MilestoneState,
  createProjectFixture,
  acceptedProjectFixture,
  submittedMilestoneFixture,
  paidMilestoneFixture,
  bothSubmittedFixture,
  completedProjectFixture,
  disputedMilestoneFixture,
  reentrantClientFixture,
  expectNestedApprovalWorks,
} from "./helpers/setup.js";

describe("MilestoneEscrow cancel and completion", function () {
  describe("cancelProject", function () {
    it("refunds everything when the project is not accepted yet", async function () {
      const { escrow, client } =
        await networkHelpers.loadFixture(createProjectFixture);

      const cancel = escrow.connect(client).cancelProject(1n);

      await expect(cancel).to.changeEtherBalances(
        ethers,
        [escrow, client],
        [-THREE_ETH, THREE_ETH],
      );
      await expect(cancel)
        .to.emit(escrow, "ProjectCancelled")
        .withArgs(1n, THREE_ETH);
      expect((await escrow.getProject(1n)).status).to.equal(
        ProjectStatus.Cancelled,
      );
      const milestones = await escrow.getMilestones(1n);
      expect(milestones[0].state).to.equal(MilestoneState.Cancelled);
      expect(milestones[1].state).to.equal(MilestoneState.Cancelled);
    });

    it("refunds everything when no milestone is submitted yet", async function () {
      const { escrow, client } = await networkHelpers.loadFixture(
        acceptedProjectFixture,
      );

      const cancel = escrow.connect(client).cancelProject(1n);

      await expect(cancel).to.changeEtherBalances(
        ethers,
        [escrow, client],
        [-THREE_ETH, THREE_ETH],
      );
      await expect(cancel)
        .to.emit(escrow, "ProjectCancelled")
        .withArgs(1n, THREE_ETH);
      expect((await escrow.getProject(1n)).status).to.equal(
        ProjectStatus.Cancelled,
      );
    });

    it("refunds only the pending milestones of its own project", async function () {
      const { escrow, client, freelancer, arbiter, stranger } =
        await networkHelpers.loadFixture(paidMilestoneFixture);

      await escrow
        .connect(stranger)
        .createProject(
          "Website",
          freelancer.address,
          arbiter.address,
          [THREE_ETH],
          { value: THREE_ETH },
        );
      const cancel = escrow.connect(client).cancelProject(1n);

      await expect(cancel).to.changeEtherBalances(
        ethers,
        [escrow, client, freelancer],
        [-TWO_ETH, TWO_ETH, 0n],
      );
      await expect(cancel)
        .to.emit(escrow, "ProjectCancelled")
        .withArgs(1n, TWO_ETH);
      expect(await ethers.provider.getBalance(escrow)).to.equal(THREE_ETH);
      const milestones = await escrow.getMilestones(1n);
      expect(milestones[0].state).to.equal(MilestoneState.Paid);
      expect(milestones[1].state).to.equal(MilestoneState.Cancelled);
    });

    it("refunds the pending milestone after a resolved dispute", async function () {
      const { escrow, client, freelancer, arbiter } =
        await networkHelpers.loadFixture(disputedMilestoneFixture);

      await escrow.connect(arbiter).resolveDispute(1n, 0n, freelancer.address);

      await expect(
        escrow.connect(client).cancelProject(1n),
      ).to.changeEtherBalances(ethers, [escrow, client], [-TWO_ETH, TWO_ETH]);
      const milestones = await escrow.getMilestones(1n);
      expect(milestones[0].state).to.equal(MilestoneState.Resolved);
      expect(milestones[1].state).to.equal(MilestoneState.Cancelled);
    });

    it("rejects a cancel while a milestone is waiting for review", async function () {
      const { escrow, client, freelancer } = await networkHelpers.loadFixture(
        acceptedProjectFixture,
      );

      await escrow.connect(freelancer).submitMilestone(1n, 1n);

      await expect(
        escrow.connect(client).cancelProject(1n),
      ).to.be.revertedWithCustomError(escrow, "MilestoneInReview");
    });

    it("rejects a cancel while a milestone is in dispute", async function () {
      const { escrow, client } = await networkHelpers.loadFixture(
        disputedMilestoneFixture,
      );

      await expect(
        escrow.connect(client).cancelProject(1n),
      ).to.be.revertedWithCustomError(escrow, "MilestoneInReview");
    });

    it("rejects a project that is already cancelled", async function () {
      const { escrow, client } =
        await networkHelpers.loadFixture(createProjectFixture);

      await escrow.connect(client).cancelProject(1n);

      await expect(
        escrow.connect(client).cancelProject(1n),
      ).to.be.revertedWithCustomError(escrow, "InvalidProjectStatus");
    });

    it("rejects a project that is completed", async function () {
      const { escrow, client } = await networkHelpers.loadFixture(
        completedProjectFixture,
      );

      await expect(
        escrow.connect(client).cancelProject(1n),
      ).to.be.revertedWithCustomError(escrow, "InvalidProjectStatus");
    });

    it("rejects anyone but the client", async function () {
      const { escrow, freelancer, arbiter, stranger } =
        await networkHelpers.loadFixture(createProjectFixture);

      await expect(
        escrow.connect(freelancer).cancelProject(1n),
      ).to.be.revertedWithCustomError(escrow, "NotClient");
      await expect(
        escrow.connect(arbiter).cancelProject(1n),
      ).to.be.revertedWithCustomError(escrow, "NotClient");
      await expect(
        escrow.connect(stranger).cancelProject(1n),
      ).to.be.revertedWithCustomError(escrow, "NotClient");
    });

    it("checks the caller before the project status", async function () {
      const { escrow, client, stranger } =
        await networkHelpers.loadFixture(createProjectFixture);

      await escrow.connect(client).cancelProject(1n);

      await expect(
        escrow.connect(stranger).cancelProject(1n),
      ).to.be.revertedWithCustomError(escrow, "NotClient");
    });

    it("rejects an unknown project", async function () {
      const { escrow, client } =
        await networkHelpers.loadFixture(createProjectFixture);

      await expect(
        escrow.connect(client).cancelProject(0n),
      ).to.be.revertedWithCustomError(escrow, "ProjectNotFound");
      await expect(
        escrow.connect(client).cancelProject(2n),
      ).to.be.revertedWithCustomError(escrow, "ProjectNotFound");
    });

    it("stops the freelancer from accepting a cancelled project", async function () {
      const { escrow, client, freelancer } =
        await networkHelpers.loadFixture(createProjectFixture);

      await escrow.connect(client).cancelProject(1n);

      await expect(
        escrow.connect(freelancer).acceptProject(1n),
      ).to.be.revertedWithCustomError(escrow, "InvalidProjectStatus");
    });

    it("stops the freelancer from submitting after a cancel", async function () {
      const { escrow, client, freelancer } = await networkHelpers.loadFixture(
        acceptedProjectFixture,
      );

      await escrow.connect(client).cancelProject(1n);

      await expect(
        escrow.connect(freelancer).submitMilestone(1n, 0n),
      ).to.be.revertedWithCustomError(escrow, "InvalidProjectStatus");
    });

    it("blocks a reentrant call during the refund", async function () {
      const { escrow, attacker } = await networkHelpers.loadFixture(
        reentrantClientFixture,
      );

      await expectNestedApprovalWorks(escrow, await attacker.getAddress());

      await expect(attacker.cancel(1n)).to.be.revertedWithCustomError(
        escrow,
        "TransferFailed",
      );
    });
  });

  describe("automatic completion", function () {
    it("completes the project after the last approval", async function () {
      const { escrow, client } =
        await networkHelpers.loadFixture(bothSubmittedFixture);

      await escrow.connect(client).approveMilestone(1n, 0n);
      const tx = await escrow.connect(client).approveMilestone(1n, 1n);
      const receipt = await tx.wait();
      const events = receipt?.logs.map(
        (log) => escrow.interface.parseLog(log)?.name,
      );

      expect(events).to.deep.equal(["MilestonePaid", "ProjectCompleted"]);
      expect((await escrow.getProject(1n)).status).to.equal(
        ProjectStatus.Completed,
      );
    });

    it("completes the project after the last claim", async function () {
      const { escrow, client, freelancer, deadline } =
        await networkHelpers.loadFixture(bothSubmittedFixture);

      await escrow.connect(client).approveMilestone(1n, 1n);
      await networkHelpers.time.setNextBlockTimestamp(deadline);

      await expect(escrow.connect(freelancer).claimAfterTimeout(1n, 0n))
        .to.emit(escrow, "ProjectCompleted")
        .withArgs(1n);
      expect((await escrow.getProject(1n)).status).to.equal(
        ProjectStatus.Completed,
      );
    });

    it("completes the project after the last dispute is resolved", async function () {
      const { escrow, client, freelancer, arbiter } =
        await networkHelpers.loadFixture(bothSubmittedFixture);

      await escrow.connect(client).approveMilestone(1n, 1n);
      await escrow.connect(client).openDispute(1n, 0n);

      await expect(
        escrow.connect(arbiter).resolveDispute(1n, 0n, freelancer.address),
      )
        .to.emit(escrow, "ProjectCompleted")
        .withArgs(1n);
      expect((await escrow.getProject(1n)).status).to.equal(
        ProjectStatus.Completed,
      );
    });

    it("completes the project when the client wins every dispute", async function () {
      const { escrow, client, arbiter } =
        await networkHelpers.loadFixture(bothSubmittedFixture);

      await escrow.connect(client).openDispute(1n, 0n);
      await escrow.connect(client).openDispute(1n, 1n);
      await escrow.connect(arbiter).resolveDispute(1n, 0n, client.address);

      await expect(
        escrow.connect(arbiter).resolveDispute(1n, 1n, client.address),
      ).to.changeEtherBalances(ethers, [client], [TWO_ETH]);
      expect((await escrow.getProject(1n)).status).to.equal(
        ProjectStatus.Completed,
      );
    });

    it("stays active while a milestone is pending", async function () {
      const { escrow, client } = await networkHelpers.loadFixture(
        submittedMilestoneFixture,
      );

      await expect(escrow.connect(client).approveMilestone(1n, 0n)).not.to.emit(
        escrow,
        "ProjectCompleted",
      );
      expect((await escrow.getProject(1n)).status).to.equal(
        ProjectStatus.Active,
      );
    });

    it("stays active while a milestone is waiting for review", async function () {
      const { escrow, client } =
        await networkHelpers.loadFixture(bothSubmittedFixture);

      await expect(escrow.connect(client).approveMilestone(1n, 1n)).not.to.emit(
        escrow,
        "ProjectCompleted",
      );
      expect((await escrow.getProject(1n)).status).to.equal(
        ProjectStatus.Active,
      );
    });

    it("stays active while a milestone is in dispute", async function () {
      const { escrow, client } =
        await networkHelpers.loadFixture(bothSubmittedFixture);

      await escrow.connect(client).openDispute(1n, 1n);

      await expect(escrow.connect(client).approveMilestone(1n, 0n)).not.to.emit(
        escrow,
        "ProjectCompleted",
      );
      expect((await escrow.getProject(1n)).status).to.equal(
        ProjectStatus.Active,
      );
    });

    it("stops new submissions on a completed project", async function () {
      const { escrow, freelancer } = await networkHelpers.loadFixture(
        completedProjectFixture,
      );

      await expect(
        escrow.connect(freelancer).submitMilestone(1n, 0n),
      ).to.be.revertedWithCustomError(escrow, "InvalidProjectStatus");
    });
  });
});
