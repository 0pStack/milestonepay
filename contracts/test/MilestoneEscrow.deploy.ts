import { expect } from "chai";
import { network } from "hardhat";
import MilestoneEscrowModule from "../ignition/modules/MilestoneEscrow.js";

const { ignition } = await network.create();

describe("MilestoneEscrowModule", function () {
  it("deploys an empty escrow", async function () {
    const { escrow } = await ignition.deploy(MilestoneEscrowModule);

    expect(await escrow.projectCount()).to.equal(0n);
    expect(await escrow.REVIEW_PERIOD()).to.equal(7n * 24n * 60n * 60n);
  });
});
