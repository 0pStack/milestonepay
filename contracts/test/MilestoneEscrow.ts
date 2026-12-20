import { expect } from "chai";
import { network } from "hardhat";

const { ethers, networkHelpers } = await network.create();

const ONE_ETH = ethers.parseEther("1");
const TWO_ETH = ethers.parseEther("2");
const THREE_ETH = ethers.parseEther("3");

const ProjectStatus = { Created: 0n, Active: 1n } as const;
const MilestoneState = { Pending: 0n, Submitted: 1n, Paid: 2n } as const;

describe("MilestoneEscrow", function () {
  async function deployEscrowFixture() {
    const [client, freelancer, arbiter, stranger] = await ethers.getSigners();
    const escrow = await ethers.deployContract("MilestoneEscrow");
    return { escrow, client, freelancer, arbiter, stranger };
  }

  async function createProjectFixture() {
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

  async function acceptedProjectFixture() {
    const deployed = await createProjectFixture();
    await deployed.escrow.connect(deployed.freelancer).acceptProject(1n);
    return deployed;
  }

  async function submittedMilestoneFixture() {
    const deployed = await acceptedProjectFixture();
    await deployed.escrow.connect(deployed.freelancer).submitMilestone(1n, 0n);
    return deployed;
  }

  describe("createProject", function () {
    it("starts with no projects", async function () {
      const { escrow } = await networkHelpers.loadFixture(deployEscrowFixture);

      expect(await escrow.projectCount()).to.equal(0n);
    });

    it("creates a project", async function () {
      const { escrow } = await networkHelpers.loadFixture(createProjectFixture);

      expect(await escrow.projectCount()).to.equal(1n);
    });

    it("stores the project", async function () {
      const { escrow, client, freelancer, arbiter } =
        await networkHelpers.loadFixture(createProjectFixture);

      const project = await escrow.getProject(1n);

      expect(project.client).to.equal(client.address);
      expect(project.freelancer).to.equal(freelancer.address);
      expect(project.arbiter).to.equal(arbiter.address);
      expect(project.title).to.equal("Logo");
      expect(project.status).to.equal(ProjectStatus.Created);
    });

    it("stores the milestones", async function () {
      const { escrow } = await networkHelpers.loadFixture(createProjectFixture);

      const stored = await escrow.getMilestones(1n);

      expect(stored.length).to.equal(2);
      expect(stored[0].amount).to.equal(ONE_ETH);
      expect(stored[1].amount).to.equal(TWO_ETH);
      expect(stored[0].state).to.equal(MilestoneState.Pending);
      expect(stored[1].state).to.equal(MilestoneState.Pending);
      expect(stored[0].submittedAt).to.equal(0n);
      expect(stored[1].submittedAt).to.equal(0n);
    });

    it("gives a second project its own id and storage", async function () {
      const { escrow, client, freelancer, arbiter } =
        await networkHelpers.loadFixture(createProjectFixture);

      await escrow
        .connect(client)
        .createProject(
          "Website",
          freelancer.address,
          arbiter.address,
          [TWO_ETH],
          { value: TWO_ETH },
        );

      expect(await escrow.projectCount()).to.equal(2n);
      expect((await escrow.getProject(2n)).title).to.equal("Website");
      expect((await escrow.getMilestones(2n)).length).to.equal(1);
      expect((await escrow.getProject(1n)).title).to.equal("Logo");
      expect((await escrow.getMilestones(1n)).length).to.equal(2);
    });

    it("moves the ETH from the client into the contract", async function () {
      const { escrow, client, freelancer, arbiter } =
        await networkHelpers.loadFixture(deployEscrowFixture);

      await expect(
        escrow
          .connect(client)
          .createProject(
            "Logo",
            freelancer.address,
            arbiter.address,
            [ONE_ETH, TWO_ETH],
            { value: THREE_ETH },
          ),
      ).to.changeEtherBalances(
        ethers,
        [client, escrow],
        [-THREE_ETH, THREE_ETH],
      );
    });

    it("emits ProjectCreated", async function () {
      const { escrow, client, freelancer, arbiter } =
        await networkHelpers.loadFixture(deployEscrowFixture);

      await expect(
        escrow
          .connect(client)
          .createProject(
            "Logo",
            freelancer.address,
            arbiter.address,
            [ONE_ETH, TWO_ETH],
            { value: THREE_ETH },
          ),
      )
        .to.emit(escrow, "ProjectCreated")
        .withArgs(
          1n,
          client.address,
          freelancer.address,
          arbiter.address,
          THREE_ETH,
        );
    });

    it("accepts the maximum of ten milestones", async function () {
      const { escrow, client, freelancer, arbiter } =
        await networkHelpers.loadFixture(deployEscrowFixture);
      const amounts = Array.from({ length: 10 }, () => ONE_ETH);

      await escrow
        .connect(client)
        .createProject("Logo", freelancer.address, arbiter.address, amounts, {
          value: ethers.parseEther("10"),
        });

      expect((await escrow.getMilestones(1n)).length).to.equal(10);
    });

    it("rejects a zero freelancer address", async function () {
      const { escrow, client, arbiter } =
        await networkHelpers.loadFixture(deployEscrowFixture);

      await expect(
        escrow
          .connect(client)
          .createProject(
            "Logo",
            ethers.ZeroAddress,
            arbiter.address,
            [ONE_ETH],
            { value: ONE_ETH },
          ),
      ).to.be.revertedWithCustomError(escrow, "ZeroAddress");
    });

    it("rejects a zero arbiter address", async function () {
      const { escrow, client, freelancer } =
        await networkHelpers.loadFixture(deployEscrowFixture);

      await expect(
        escrow
          .connect(client)
          .createProject(
            "Logo",
            freelancer.address,
            ethers.ZeroAddress,
            [ONE_ETH],
            { value: ONE_ETH },
          ),
      ).to.be.revertedWithCustomError(escrow, "ZeroAddress");
    });

    it("rejects the client as freelancer", async function () {
      const { escrow, client, arbiter } =
        await networkHelpers.loadFixture(deployEscrowFixture);

      await expect(
        escrow
          .connect(client)
          .createProject("Logo", client.address, arbiter.address, [ONE_ETH], {
            value: ONE_ETH,
          }),
      ).to.be.revertedWithCustomError(escrow, "DuplicateAddress");
    });

    it("rejects the client as arbiter", async function () {
      const { escrow, client, freelancer } =
        await networkHelpers.loadFixture(deployEscrowFixture);

      await expect(
        escrow
          .connect(client)
          .createProject(
            "Logo",
            freelancer.address,
            client.address,
            [ONE_ETH],
            { value: ONE_ETH },
          ),
      ).to.be.revertedWithCustomError(escrow, "DuplicateAddress");
    });

    it("rejects the freelancer as arbiter", async function () {
      const { escrow, client, freelancer } =
        await networkHelpers.loadFixture(deployEscrowFixture);

      await expect(
        escrow
          .connect(client)
          .createProject(
            "Logo",
            freelancer.address,
            freelancer.address,
            [ONE_ETH],
            { value: ONE_ETH },
          ),
      ).to.be.revertedWithCustomError(escrow, "DuplicateAddress");
    });

    it("accepts a title at the length limit", async function () {
      const { escrow, client, freelancer, arbiter } =
        await networkHelpers.loadFixture(deployEscrowFixture);
      const title = "a".repeat(100);

      await escrow
        .connect(client)
        .createProject(title, freelancer.address, arbiter.address, [ONE_ETH], {
          value: ONE_ETH,
        });

      expect((await escrow.getProject(1n)).title).to.equal(title);
    });

    it("rejects a title over the length limit", async function () {
      const { escrow, client, freelancer, arbiter } =
        await networkHelpers.loadFixture(deployEscrowFixture);

      await expect(
        escrow
          .connect(client)
          .createProject(
            "a".repeat(101),
            freelancer.address,
            arbiter.address,
            [ONE_ETH],
            { value: ONE_ETH },
          ),
      ).to.be.revertedWithCustomError(escrow, "TitleTooLong");
    });

    it("counts the title limit in bytes, not characters", async function () {
      const { escrow, client, freelancer, arbiter } =
        await networkHelpers.loadFixture(deployEscrowFixture);

      await expect(
        escrow
          .connect(client)
          .createProject(
            "ö".repeat(51),
            freelancer.address,
            arbiter.address,
            [ONE_ETH],
            { value: ONE_ETH },
          ),
      ).to.be.revertedWithCustomError(escrow, "TitleTooLong");
    });

    it("rejects a project without milestones", async function () {
      const { escrow, client, freelancer, arbiter } =
        await networkHelpers.loadFixture(deployEscrowFixture);

      await expect(
        escrow
          .connect(client)
          .createProject("Logo", freelancer.address, arbiter.address, []),
      ).to.be.revertedWithCustomError(escrow, "InvalidMilestoneCount");
    });

    it("rejects more than ten milestones", async function () {
      const { escrow, client, freelancer, arbiter } =
        await networkHelpers.loadFixture(deployEscrowFixture);
      const amounts = Array.from({ length: 11 }, () => ONE_ETH);

      await expect(
        escrow
          .connect(client)
          .createProject("Logo", freelancer.address, arbiter.address, amounts, {
            value: ethers.parseEther("11"),
          }),
      ).to.be.revertedWithCustomError(escrow, "InvalidMilestoneCount");
    });

    it("rejects a zero milestone amount", async function () {
      const { escrow, client, freelancer, arbiter } =
        await networkHelpers.loadFixture(deployEscrowFixture);

      await expect(
        escrow
          .connect(client)
          .createProject(
            "Logo",
            freelancer.address,
            arbiter.address,
            [ONE_ETH, 0n],
            { value: ONE_ETH },
          ),
      ).to.be.revertedWithCustomError(escrow, "ZeroAmount");
    });

    it("rejects too little ETH", async function () {
      const { escrow, client, freelancer, arbiter } =
        await networkHelpers.loadFixture(deployEscrowFixture);

      await expect(
        escrow
          .connect(client)
          .createProject(
            "Logo",
            freelancer.address,
            arbiter.address,
            [ONE_ETH, TWO_ETH],
            { value: TWO_ETH },
          ),
      ).to.be.revertedWithCustomError(escrow, "IncorrectPayment");
    });

    it("rejects too much ETH", async function () {
      const { escrow, client, freelancer, arbiter } =
        await networkHelpers.loadFixture(deployEscrowFixture);

      await expect(
        escrow
          .connect(client)
          .createProject(
            "Logo",
            freelancer.address,
            arbiter.address,
            [ONE_ETH, TWO_ETH],
            { value: ethers.parseEther("4") },
          ),
      ).to.be.revertedWithCustomError(escrow, "IncorrectPayment");
    });

    it("checks the addresses before the title", async function () {
      const { escrow, client, arbiter } =
        await networkHelpers.loadFixture(deployEscrowFixture);

      await expect(
        escrow
          .connect(client)
          .createProject(
            "a".repeat(101),
            ethers.ZeroAddress,
            arbiter.address,
            [ONE_ETH],
            { value: ONE_ETH },
          ),
      ).to.be.revertedWithCustomError(escrow, "ZeroAddress");
    });

    it("checks the amounts before the payment", async function () {
      const { escrow, client, freelancer, arbiter } =
        await networkHelpers.loadFixture(deployEscrowFixture);

      await expect(
        escrow
          .connect(client)
          .createProject(
            "Logo",
            freelancer.address,
            arbiter.address,
            [ONE_ETH, 0n],
            { value: TWO_ETH },
          ),
      ).to.be.revertedWithCustomError(escrow, "ZeroAmount");
    });
  });

  describe("getProject and getMilestones", function () {
    it("reject project id 0", async function () {
      const { escrow } = await networkHelpers.loadFixture(createProjectFixture);

      await expect(escrow.getProject(0n)).to.be.revertedWithCustomError(
        escrow,
        "ProjectNotFound",
      );
      await expect(escrow.getMilestones(0n)).to.be.revertedWithCustomError(
        escrow,
        "ProjectNotFound",
      );
    });

    it("reject a project id that does not exist yet", async function () {
      const { escrow } = await networkHelpers.loadFixture(createProjectFixture);

      await expect(escrow.getProject(2n)).to.be.revertedWithCustomError(
        escrow,
        "ProjectNotFound",
      );
      await expect(escrow.getMilestones(2n)).to.be.revertedWithCustomError(
        escrow,
        "ProjectNotFound",
      );
    });
  });

  describe("acceptProject", function () {
    it("lets the freelancer accept the project", async function () {
      const { escrow, freelancer } =
        await networkHelpers.loadFixture(createProjectFixture);

      await expect(escrow.connect(freelancer).acceptProject(1n))
        .to.emit(escrow, "ProjectAccepted")
        .withArgs(1n);

      expect((await escrow.getProject(1n)).status).to.equal(
        ProjectStatus.Active,
      );
    });

    it("rejects anyone but the freelancer", async function () {
      const { escrow, client, arbiter, stranger } =
        await networkHelpers.loadFixture(createProjectFixture);

      await expect(
        escrow.connect(client).acceptProject(1n),
      ).to.be.revertedWithCustomError(escrow, "NotFreelancer");
      await expect(
        escrow.connect(arbiter).acceptProject(1n),
      ).to.be.revertedWithCustomError(escrow, "NotFreelancer");
      await expect(
        escrow.connect(stranger).acceptProject(1n),
      ).to.be.revertedWithCustomError(escrow, "NotFreelancer");
    });

    it("rejects a project that is already accepted", async function () {
      const { escrow, freelancer } =
        await networkHelpers.loadFixture(createProjectFixture);

      await escrow.connect(freelancer).acceptProject(1n);

      await expect(
        escrow.connect(freelancer).acceptProject(1n),
      ).to.be.revertedWithCustomError(escrow, "InvalidProjectStatus");
    });

    it("rejects an unknown project", async function () {
      const { escrow, freelancer } =
        await networkHelpers.loadFixture(createProjectFixture);

      await expect(
        escrow.connect(freelancer).acceptProject(2n),
      ).to.be.revertedWithCustomError(escrow, "ProjectNotFound");
      await expect(
        escrow.connect(freelancer).acceptProject(0n),
      ).to.be.revertedWithCustomError(escrow, "ProjectNotFound");
    });
  });

  describe("submitMilestone", function () {
    it("lets the freelancer submit a milestone", async function () {
      const { escrow, freelancer } = await networkHelpers.loadFixture(
        acceptedProjectFixture,
      );

      await expect(escrow.connect(freelancer).submitMilestone(1n, 0n))
        .to.emit(escrow, "MilestoneSubmitted")
        .withArgs(1n, 0n);

      const [first, second] = await escrow.getMilestones(1n);
      expect(first.state).to.equal(MilestoneState.Submitted);
      expect(first.submittedAt).to.equal(
        BigInt(await networkHelpers.time.latest()),
      );
      expect(second.state).to.equal(MilestoneState.Pending);
    });

    it("lets the freelancer submit milestones in any order", async function () {
      const { escrow, freelancer } = await networkHelpers.loadFixture(
        acceptedProjectFixture,
      );

      await escrow.connect(freelancer).submitMilestone(1n, 1n);

      const [first, second] = await escrow.getMilestones(1n);
      expect(first.state).to.equal(MilestoneState.Pending);
      expect(second.state).to.equal(MilestoneState.Submitted);
    });

    it("rejects anyone but the freelancer", async function () {
      const { escrow, client, arbiter, stranger } =
        await networkHelpers.loadFixture(acceptedProjectFixture);

      await expect(
        escrow.connect(client).submitMilestone(1n, 0n),
      ).to.be.revertedWithCustomError(escrow, "NotFreelancer");
      await expect(
        escrow.connect(arbiter).submitMilestone(1n, 0n),
      ).to.be.revertedWithCustomError(escrow, "NotFreelancer");
      await expect(
        escrow.connect(stranger).submitMilestone(1n, 0n),
      ).to.be.revertedWithCustomError(escrow, "NotFreelancer");
    });

    it("checks the caller before the project status", async function () {
      const { escrow, client } =
        await networkHelpers.loadFixture(createProjectFixture);

      await expect(
        escrow.connect(client).submitMilestone(1n, 0n),
      ).to.be.revertedWithCustomError(escrow, "NotFreelancer");
    });

    it("rejects a project that is not accepted yet", async function () {
      const { escrow, freelancer } =
        await networkHelpers.loadFixture(createProjectFixture);

      await expect(
        escrow.connect(freelancer).submitMilestone(1n, 0n),
      ).to.be.revertedWithCustomError(escrow, "InvalidProjectStatus");
    });

    it("rejects a milestone that is already submitted", async function () {
      const { escrow, freelancer } = await networkHelpers.loadFixture(
        submittedMilestoneFixture,
      );

      await expect(
        escrow.connect(freelancer).submitMilestone(1n, 0n),
      ).to.be.revertedWithCustomError(escrow, "InvalidMilestoneState");
    });

    it("rejects a milestone that is already paid", async function () {
      const { escrow, client, freelancer } = await networkHelpers.loadFixture(
        submittedMilestoneFixture,
      );

      await escrow.connect(client).approveMilestone(1n, 0n);

      await expect(
        escrow.connect(freelancer).submitMilestone(1n, 0n),
      ).to.be.revertedWithCustomError(escrow, "InvalidMilestoneState");
    });

    it("rejects an unknown milestone", async function () {
      const { escrow, freelancer } = await networkHelpers.loadFixture(
        acceptedProjectFixture,
      );

      await expect(
        escrow.connect(freelancer).submitMilestone(1n, 2n),
      ).to.be.revertedWithCustomError(escrow, "MilestoneNotFound");
    });

    it("rejects an unknown project", async function () {
      const { escrow, freelancer } = await networkHelpers.loadFixture(
        acceptedProjectFixture,
      );

      await expect(
        escrow.connect(freelancer).submitMilestone(2n, 0n),
      ).to.be.revertedWithCustomError(escrow, "ProjectNotFound");
      await expect(
        escrow.connect(freelancer).submitMilestone(0n, 0n),
      ).to.be.revertedWithCustomError(escrow, "ProjectNotFound");
    });
  });

  describe("approveMilestone", function () {
    it("sends the milestone amount to the freelancer", async function () {
      const { escrow, client, freelancer } = await networkHelpers.loadFixture(
        submittedMilestoneFixture,
      );

      await expect(
        escrow.connect(client).approveMilestone(1n, 0n),
      ).to.changeEtherBalances(
        ethers,
        [escrow, freelancer],
        [-ONE_ETH, ONE_ETH],
      );
    });

    it("marks the milestone as paid and emits MilestonePaid", async function () {
      const { escrow, client } = await networkHelpers.loadFixture(
        submittedMilestoneFixture,
      );

      await expect(escrow.connect(client).approveMilestone(1n, 0n))
        .to.emit(escrow, "MilestonePaid")
        .withArgs(1n, 0n, ONE_ETH);

      const [first, second] = await escrow.getMilestones(1n);
      expect(first.state).to.equal(MilestoneState.Paid);
      expect(second.state).to.equal(MilestoneState.Pending);
    });

    it("pays out every milestone and leaves the project active", async function () {
      const { escrow, client, freelancer } = await networkHelpers.loadFixture(
        submittedMilestoneFixture,
      );

      await escrow.connect(freelancer).submitMilestone(1n, 1n);

      await expect(
        escrow.connect(client).approveMilestone(1n, 0n),
      ).to.changeEtherBalances(ethers, [freelancer], [ONE_ETH]);
      await expect(
        escrow.connect(client).approveMilestone(1n, 1n),
      ).to.changeEtherBalances(ethers, [freelancer], [TWO_ETH]);

      expect(await ethers.provider.getBalance(escrow)).to.equal(0n);
      expect((await escrow.getProject(1n)).status).to.equal(
        ProjectStatus.Active,
      );
    });

    it("cannot pay the same milestone twice", async function () {
      const { escrow, client } = await networkHelpers.loadFixture(
        submittedMilestoneFixture,
      );

      await escrow.connect(client).approveMilestone(1n, 0n);

      await expect(
        escrow.connect(client).approveMilestone(1n, 0n),
      ).to.be.revertedWithCustomError(escrow, "InvalidMilestoneState");
    });

    it("rejects a milestone that is not submitted", async function () {
      const { escrow, client } = await networkHelpers.loadFixture(
        submittedMilestoneFixture,
      );

      await expect(
        escrow.connect(client).approveMilestone(1n, 1n),
      ).to.be.revertedWithCustomError(escrow, "InvalidMilestoneState");
    });

    it("rejects anyone but the client", async function () {
      const { escrow, freelancer, arbiter, stranger } =
        await networkHelpers.loadFixture(submittedMilestoneFixture);

      await expect(
        escrow.connect(freelancer).approveMilestone(1n, 0n),
      ).to.be.revertedWithCustomError(escrow, "NotClient");
      await expect(
        escrow.connect(arbiter).approveMilestone(1n, 0n),
      ).to.be.revertedWithCustomError(escrow, "NotClient");
      await expect(
        escrow.connect(stranger).approveMilestone(1n, 0n),
      ).to.be.revertedWithCustomError(escrow, "NotClient");
    });

    it("checks the caller before the milestone state", async function () {
      const { escrow, stranger } = await networkHelpers.loadFixture(
        submittedMilestoneFixture,
      );

      await expect(
        escrow.connect(stranger).approveMilestone(1n, 1n),
      ).to.be.revertedWithCustomError(escrow, "NotClient");
    });

    it("rejects an unknown milestone", async function () {
      const { escrow, client } = await networkHelpers.loadFixture(
        submittedMilestoneFixture,
      );

      await expect(
        escrow.connect(client).approveMilestone(1n, 2n),
      ).to.be.revertedWithCustomError(escrow, "MilestoneNotFound");
    });

    it("rejects an unknown project", async function () {
      const { escrow, client } = await networkHelpers.loadFixture(
        submittedMilestoneFixture,
      );

      await expect(
        escrow.connect(client).approveMilestone(2n, 0n),
      ).to.be.revertedWithCustomError(escrow, "ProjectNotFound");
      await expect(
        escrow.connect(client).approveMilestone(0n, 0n),
      ).to.be.revertedWithCustomError(escrow, "ProjectNotFound");
    });

    it("reverts and keeps the milestone submitted when the payment fails", async function () {
      const { escrow, client, arbiter } =
        await networkHelpers.loadFixture(deployEscrowFixture);
      const rejecting = await ethers.deployContract("RejectingFreelancer");

      await escrow
        .connect(client)
        .createProject("Logo", rejecting, arbiter.address, [ONE_ETH], {
          value: ONE_ETH,
        });
      await rejecting.accept(escrow, 1n);
      await rejecting.submit(escrow, 1n, 0n);

      await expect(
        escrow.connect(client).approveMilestone(1n, 0n),
      ).to.be.revertedWithCustomError(escrow, "TransferFailed");
      expect((await escrow.getMilestones(1n))[0].state).to.equal(
        MilestoneState.Submitted,
      );
    });

    it("blocks a reentrant call during the payment", async function () {
      const { escrow, client, freelancer, arbiter } =
        await networkHelpers.loadFixture(deployEscrowFixture);
      const attacker = await ethers.deployContract("ReentrantReceiver", [
        escrow,
      ]);

      await escrow
        .connect(client)
        .createProject("Logo", attacker, arbiter.address, [ONE_ETH], {
          value: ONE_ETH,
        });
      await attacker.createProject(
        freelancer.address,
        arbiter.address,
        [ONE_ETH],
        {
          value: ONE_ETH,
        },
      );
      await attacker.accept(1n);
      await attacker.submit(1n, 0n);
      await escrow.connect(freelancer).acceptProject(2n);
      await escrow.connect(freelancer).submitMilestone(2n, 0n);

      await ethers.provider.call({
        from: await attacker.getAddress(),
        to: await escrow.getAddress(),
        data: escrow.interface.encodeFunctionData("approveMilestone", [2n, 0n]),
      });

      await expect(
        escrow.connect(client).approveMilestone(1n, 0n),
      ).to.be.revertedWithCustomError(escrow, "TransferFailed");
    });
  });
});
