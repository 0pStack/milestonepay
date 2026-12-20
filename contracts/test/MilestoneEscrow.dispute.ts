import { expect } from "chai";
import {
  ethers,
  networkHelpers,
  ONE_ETH,
  THREE_ETH,
  MilestoneState,
  submittedMilestoneFixture,
  disputedMilestoneFixture,
  rejectingFreelancerFixture,
  reentrantFixture,
  expectNestedApprovalWorks,
} from "./helpers/setup.js";

describe("MilestoneEscrow timeouts and disputes", function () {
  describe("claimAfterTimeout", function () {
    it("pays the freelancer exactly when the review period ends", async function () {
      const { escrow, freelancer, deadline } = await networkHelpers.loadFixture(
        submittedMilestoneFixture,
      );

      await networkHelpers.time.setNextBlockTimestamp(deadline);
      const claim = escrow.connect(freelancer).claimAfterTimeout(1n, 0n);

      await expect(claim).to.changeEtherBalances(
        ethers,
        [escrow, freelancer],
        [-ONE_ETH, ONE_ETH],
      );
      await expect(claim)
        .to.emit(escrow, "MilestonePaid")
        .withArgs(1n, 0n, ONE_ETH);
      expect(BigInt(await networkHelpers.time.latest())).to.equal(deadline);
      expect((await escrow.getMilestones(1n))[0].state).to.equal(
        MilestoneState.Paid,
      );
    });

    it("rejects a claim one second before the review period ends", async function () {
      const { escrow, freelancer, deadline } = await networkHelpers.loadFixture(
        submittedMilestoneFixture,
      );

      await networkHelpers.time.setNextBlockTimestamp(deadline - 1n);

      await expect(
        escrow.connect(freelancer).claimAfterTimeout(1n, 0n),
      ).to.be.revertedWithCustomError(escrow, "ReviewPeriodNotOver");
    });

    it("does not pay a milestone that was never submitted", async function () {
      const { escrow, freelancer, deadline } = await networkHelpers.loadFixture(
        submittedMilestoneFixture,
      );

      await networkHelpers.time.setNextBlockTimestamp(deadline);

      await expect(
        escrow.connect(freelancer).claimAfterTimeout(1n, 1n),
      ).to.be.revertedWithCustomError(escrow, "InvalidMilestoneState");
    });

    it("checks the milestone state before the time", async function () {
      const { escrow, client, freelancer } = await networkHelpers.loadFixture(
        submittedMilestoneFixture,
      );

      await escrow.connect(client).approveMilestone(1n, 0n);

      await expect(
        escrow.connect(freelancer).claimAfterTimeout(1n, 0n),
      ).to.be.revertedWithCustomError(escrow, "InvalidMilestoneState");
    });

    it("rejects a claim after the client approved", async function () {
      const { escrow, client, freelancer, deadline } =
        await networkHelpers.loadFixture(submittedMilestoneFixture);

      await escrow.connect(client).approveMilestone(1n, 0n);
      await networkHelpers.time.setNextBlockTimestamp(deadline);

      await expect(
        escrow.connect(freelancer).claimAfterTimeout(1n, 0n),
      ).to.be.revertedWithCustomError(escrow, "InvalidMilestoneState");
    });

    it("rejects an approval after a claim", async function () {
      const { escrow, client, freelancer, deadline } =
        await networkHelpers.loadFixture(submittedMilestoneFixture);

      await networkHelpers.time.setNextBlockTimestamp(deadline);
      await escrow.connect(freelancer).claimAfterTimeout(1n, 0n);

      await expect(
        escrow.connect(client).approveMilestone(1n, 0n),
      ).to.be.revertedWithCustomError(escrow, "InvalidMilestoneState");
    });

    it("rejects a second claim", async function () {
      const { escrow, freelancer, deadline } = await networkHelpers.loadFixture(
        submittedMilestoneFixture,
      );

      await networkHelpers.time.setNextBlockTimestamp(deadline);
      await escrow.connect(freelancer).claimAfterTimeout(1n, 0n);

      await expect(
        escrow.connect(freelancer).claimAfterTimeout(1n, 0n),
      ).to.be.revertedWithCustomError(escrow, "InvalidMilestoneState");
    });

    it("rejects anyone but the freelancer", async function () {
      const { escrow, client, arbiter, stranger, deadline } =
        await networkHelpers.loadFixture(submittedMilestoneFixture);

      await networkHelpers.time.increaseTo(deadline);

      await expect(
        escrow.connect(client).claimAfterTimeout(1n, 0n),
      ).to.be.revertedWithCustomError(escrow, "NotFreelancer");
      await expect(
        escrow.connect(arbiter).claimAfterTimeout(1n, 0n),
      ).to.be.revertedWithCustomError(escrow, "NotFreelancer");
      await expect(
        escrow.connect(stranger).claimAfterTimeout(1n, 0n),
      ).to.be.revertedWithCustomError(escrow, "NotFreelancer");
    });

    it("rejects unknown projects and milestones", async function () {
      const { escrow, freelancer, deadline } = await networkHelpers.loadFixture(
        submittedMilestoneFixture,
      );

      await networkHelpers.time.increaseTo(deadline);

      await expect(
        escrow.connect(freelancer).claimAfterTimeout(0n, 0n),
      ).to.be.revertedWithCustomError(escrow, "ProjectNotFound");
      await expect(
        escrow.connect(freelancer).claimAfterTimeout(2n, 0n),
      ).to.be.revertedWithCustomError(escrow, "ProjectNotFound");
      await expect(
        escrow.connect(freelancer).claimAfterTimeout(1n, 2n),
      ).to.be.revertedWithCustomError(escrow, "MilestoneNotFound");
    });

    it("reverts and keeps the milestone submitted when the payment fails", async function () {
      const { escrow, rejecting, deadline } = await networkHelpers.loadFixture(
        rejectingFreelancerFixture,
      );

      await networkHelpers.time.setNextBlockTimestamp(deadline);

      await expect(
        rejecting.claim(escrow, 1n, 0n),
      ).to.be.revertedWithCustomError(escrow, "TransferFailed");
      expect((await escrow.getMilestones(1n))[0].state).to.equal(
        MilestoneState.Submitted,
      );
    });

    it("blocks a reentrant call during the payment", async function () {
      const { escrow, attacker, deadline } =
        await networkHelpers.loadFixture(reentrantFixture);

      await expectNestedApprovalWorks(escrow, await attacker.getAddress());
      await networkHelpers.time.setNextBlockTimestamp(deadline);

      await expect(attacker.claim(1n, 0n)).to.be.revertedWithCustomError(
        escrow,
        "TransferFailed",
      );
    });
  });

  describe("openDispute", function () {
    it("lets the client dispute until the last second of the review period", async function () {
      const { escrow, client, deadline } = await networkHelpers.loadFixture(
        submittedMilestoneFixture,
      );

      await networkHelpers.time.setNextBlockTimestamp(deadline - 1n);

      await expect(escrow.connect(client).openDispute(1n, 0n))
        .to.emit(escrow, "DisputeOpened")
        .withArgs(1n, 0n);
      expect((await escrow.getMilestones(1n))[0].state).to.equal(
        MilestoneState.Disputed,
      );
      expect(await ethers.provider.getBalance(escrow)).to.equal(THREE_ETH);
    });

    it("rejects a dispute once the review period is over", async function () {
      const { escrow, client, deadline } = await networkHelpers.loadFixture(
        submittedMilestoneFixture,
      );

      await networkHelpers.time.setNextBlockTimestamp(deadline);

      await expect(
        escrow.connect(client).openDispute(1n, 0n),
      ).to.be.revertedWithCustomError(escrow, "ReviewPeriodOver");
    });

    it("checks the milestone state before the time", async function () {
      const { escrow, client } = await networkHelpers.loadFixture(
        submittedMilestoneFixture,
      );

      await expect(
        escrow.connect(client).openDispute(1n, 1n),
      ).to.be.revertedWithCustomError(escrow, "InvalidMilestoneState");
    });

    it("rejects a second dispute", async function () {
      const { escrow, client } = await networkHelpers.loadFixture(
        disputedMilestoneFixture,
      );

      await expect(
        escrow.connect(client).openDispute(1n, 0n),
      ).to.be.revertedWithCustomError(escrow, "InvalidMilestoneState");
    });

    it("rejects a dispute after the client approved", async function () {
      const { escrow, client } = await networkHelpers.loadFixture(
        submittedMilestoneFixture,
      );

      await escrow.connect(client).approveMilestone(1n, 0n);

      await expect(
        escrow.connect(client).openDispute(1n, 0n),
      ).to.be.revertedWithCustomError(escrow, "InvalidMilestoneState");
    });

    it("rejects anyone but the client", async function () {
      const { escrow, freelancer, arbiter, stranger } =
        await networkHelpers.loadFixture(submittedMilestoneFixture);

      await expect(
        escrow.connect(freelancer).openDispute(1n, 0n),
      ).to.be.revertedWithCustomError(escrow, "NotClient");
      await expect(
        escrow.connect(arbiter).openDispute(1n, 0n),
      ).to.be.revertedWithCustomError(escrow, "NotClient");
      await expect(
        escrow.connect(stranger).openDispute(1n, 0n),
      ).to.be.revertedWithCustomError(escrow, "NotClient");
    });

    it("rejects unknown projects and milestones", async function () {
      const { escrow, client } = await networkHelpers.loadFixture(
        submittedMilestoneFixture,
      );

      await expect(
        escrow.connect(client).openDispute(0n, 0n),
      ).to.be.revertedWithCustomError(escrow, "ProjectNotFound");
      await expect(
        escrow.connect(client).openDispute(2n, 0n),
      ).to.be.revertedWithCustomError(escrow, "ProjectNotFound");
      await expect(
        escrow.connect(client).openDispute(1n, 2n),
      ).to.be.revertedWithCustomError(escrow, "MilestoneNotFound");
    });

    it("freezes the milestone so neither side can take the money", async function () {
      const { escrow, client, freelancer, deadline } =
        await networkHelpers.loadFixture(disputedMilestoneFixture);

      await networkHelpers.time.increaseTo(deadline);

      await expect(
        escrow.connect(freelancer).claimAfterTimeout(1n, 0n),
      ).to.be.revertedWithCustomError(escrow, "InvalidMilestoneState");
      await expect(
        escrow.connect(client).approveMilestone(1n, 0n),
      ).to.be.revertedWithCustomError(escrow, "InvalidMilestoneState");
    });
  });

  describe("resolveDispute", function () {
    it("pays the freelancer when the arbiter rules for them", async function () {
      const { escrow, client, freelancer, arbiter } =
        await networkHelpers.loadFixture(disputedMilestoneFixture);

      const resolve = escrow
        .connect(arbiter)
        .resolveDispute(1n, 0n, freelancer.address);

      await expect(resolve).to.changeEtherBalances(
        ethers,
        [escrow, freelancer, client],
        [-ONE_ETH, ONE_ETH, 0n],
      );
      await expect(resolve)
        .to.emit(escrow, "DisputeResolved")
        .withArgs(1n, 0n, freelancer.address, ONE_ETH);
      expect((await escrow.getMilestones(1n))[0].state).to.equal(
        MilestoneState.Resolved,
      );
    });

    it("refunds the client when the arbiter rules for them", async function () {
      const { escrow, client, freelancer, arbiter } =
        await networkHelpers.loadFixture(disputedMilestoneFixture);

      const resolve = escrow
        .connect(arbiter)
        .resolveDispute(1n, 0n, client.address);

      await expect(resolve).to.changeEtherBalances(
        ethers,
        [escrow, client, freelancer],
        [-ONE_ETH, ONE_ETH, 0n],
      );
      await expect(resolve)
        .to.emit(escrow, "DisputeResolved")
        .withArgs(1n, 0n, client.address, ONE_ETH);
      expect((await escrow.getMilestones(1n))[0].state).to.equal(
        MilestoneState.Resolved,
      );
    });

    it("rejects a winner who is not the client or the freelancer", async function () {
      const { escrow, arbiter, stranger } = await networkHelpers.loadFixture(
        disputedMilestoneFixture,
      );

      await expect(
        escrow.connect(arbiter).resolveDispute(1n, 0n, arbiter.address),
      ).to.be.revertedWithCustomError(escrow, "InvalidWinner");
      await expect(
        escrow.connect(arbiter).resolveDispute(1n, 0n, stranger.address),
      ).to.be.revertedWithCustomError(escrow, "InvalidWinner");
      await expect(
        escrow.connect(arbiter).resolveDispute(1n, 0n, ethers.ZeroAddress),
      ).to.be.revertedWithCustomError(escrow, "InvalidWinner");
    });

    it("checks the milestone state before the winner", async function () {
      const { escrow, arbiter, stranger } = await networkHelpers.loadFixture(
        submittedMilestoneFixture,
      );

      await expect(
        escrow.connect(arbiter).resolveDispute(1n, 0n, stranger.address),
      ).to.be.revertedWithCustomError(escrow, "InvalidMilestoneState");
    });

    it("cannot pay a resolved milestone again", async function () {
      const { escrow, client, freelancer, arbiter, deadline } =
        await networkHelpers.loadFixture(disputedMilestoneFixture);

      await escrow.connect(arbiter).resolveDispute(1n, 0n, client.address);
      await networkHelpers.time.increaseTo(deadline);

      await expect(
        escrow.connect(arbiter).resolveDispute(1n, 0n, freelancer.address),
      ).to.be.revertedWithCustomError(escrow, "InvalidMilestoneState");
      await expect(
        escrow.connect(freelancer).claimAfterTimeout(1n, 0n),
      ).to.be.revertedWithCustomError(escrow, "InvalidMilestoneState");
      await expect(
        escrow.connect(client).approveMilestone(1n, 0n),
      ).to.be.revertedWithCustomError(escrow, "InvalidMilestoneState");
    });

    it("rejects anyone but the arbiter", async function () {
      const { escrow, client, freelancer, stranger } =
        await networkHelpers.loadFixture(disputedMilestoneFixture);

      await expect(
        escrow.connect(client).resolveDispute(1n, 0n, client.address),
      ).to.be.revertedWithCustomError(escrow, "NotArbiter");
      await expect(
        escrow.connect(freelancer).resolveDispute(1n, 0n, freelancer.address),
      ).to.be.revertedWithCustomError(escrow, "NotArbiter");
      await expect(
        escrow.connect(stranger).resolveDispute(1n, 0n, client.address),
      ).to.be.revertedWithCustomError(escrow, "NotArbiter");
    });

    it("rejects unknown projects and milestones", async function () {
      const { escrow, client, arbiter } = await networkHelpers.loadFixture(
        disputedMilestoneFixture,
      );

      await expect(
        escrow.connect(arbiter).resolveDispute(0n, 0n, client.address),
      ).to.be.revertedWithCustomError(escrow, "ProjectNotFound");
      await expect(
        escrow.connect(arbiter).resolveDispute(2n, 0n, client.address),
      ).to.be.revertedWithCustomError(escrow, "ProjectNotFound");
      await expect(
        escrow.connect(arbiter).resolveDispute(1n, 2n, client.address),
      ).to.be.revertedWithCustomError(escrow, "MilestoneNotFound");
    });

    it("lets the arbiter refund the client when the freelancer cannot receive ETH", async function () {
      const { escrow, client, arbiter, rejecting } =
        await networkHelpers.loadFixture(rejectingFreelancerFixture);

      await escrow.connect(client).openDispute(1n, 0n);

      await expect(
        escrow.connect(arbiter).resolveDispute(1n, 0n, rejecting),
      ).to.be.revertedWithCustomError(escrow, "TransferFailed");
      expect((await escrow.getMilestones(1n))[0].state).to.equal(
        MilestoneState.Disputed,
      );

      await expect(
        escrow.connect(arbiter).resolveDispute(1n, 0n, client.address),
      ).to.changeEtherBalances(ethers, [escrow, client], [-ONE_ETH, ONE_ETH]);
      expect((await escrow.getMilestones(1n))[0].state).to.equal(
        MilestoneState.Resolved,
      );
    });

    it("blocks a reentrant call during the payment", async function () {
      const { escrow, client, arbiter, attacker } =
        await networkHelpers.loadFixture(reentrantFixture);

      await escrow.connect(client).openDispute(1n, 0n);
      await expectNestedApprovalWorks(escrow, await attacker.getAddress());

      await expect(
        escrow.connect(arbiter).resolveDispute(1n, 0n, attacker),
      ).to.be.revertedWithCustomError(escrow, "TransferFailed");
    });
  });
});
