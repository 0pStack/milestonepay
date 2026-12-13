import { expect } from "chai";
import { network } from "hardhat";

const { ethers } = await network.create();

describe("MilestoneEscrow", function () {
  it("starts with no projects", async function () {
    const escrow = await ethers.deployContract("MilestoneEscrow");

    expect(await escrow.projectCount()).to.equal(0n);
  });

  it("creates a project", async function () {
    const [client, freelancer, arbiter] = await ethers.getSigners();
    const escrow = await ethers.deployContract("MilestoneEscrow");
    const amounts = [ethers.parseEther("1"), ethers.parseEther("2")];

    await escrow
      .connect(client)
      .createProject("Logo", freelancer.address, arbiter.address, amounts, {
        value: ethers.parseEther("3"),
      });

    expect(await escrow.projectCount()).to.equal(1n);
  });

  it("stores the milestones", async function () {
    const [client, freelancer, arbiter] = await ethers.getSigners();
    const escrow = await ethers.deployContract("MilestoneEscrow");
    const amounts = [ethers.parseEther("1"), ethers.parseEther("2")];

    await escrow
      .connect(client)
      .createProject("Logo", freelancer.address, arbiter.address, amounts, {
        value: ethers.parseEther("3"),
      });

    const stored = await escrow.getMilestones(1n);

    expect(stored.length).to.equal(2);
    expect(stored[0].amount).to.equal(ethers.parseEther("1"));
    expect(stored[1].amount).to.equal(ethers.parseEther("2"));
  });
});
