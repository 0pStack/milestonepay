import { JsonRpcProvider, parseEther } from "ethers";
import { describe, expect, it } from "vitest";
import { getDeployment } from "./deployments";
import { contractErrorMessages, walletMessages } from "./errors";
import {
  acceptProject,
  approveMilestone,
  cancelProject,
  claimAfterTimeout,
  connectEscrow,
  createProject,
  getChainTime,
  getMilestones,
  getMyProjects,
  getProject,
  openDispute,
  resolveDispute,
  submitMilestone,
} from "./escrowService";

const rpcUrl: unknown = import.meta.env.VITE_LOCAL_RPC;
const address = getDeployment(31337)?.address ?? "";

describe.skipIf(typeof rpcUrl !== "string")(
  "escrowService on a local Hardhat node",
  () => {
    const provider = new JsonRpcProvider(String(rpcUrl));

    async function connectAs(index: number) {
      return connectEscrow(await provider.getSigner(index), 31337, address);
    }

    async function addressOf(index: number): Promise<string> {
      return (await provider.getSigner(index)).getAddress();
    }

    async function newProject(amounts: readonly bigint[]): Promise<bigint> {
      const client = await connectAs(0);
      const id = await createProject(client, {
        title: "Logo redesign",
        freelancer: await addressOf(1),
        arbiter: await addressOf(2),
        amounts,
      });
      if (id === null) {
        throw new Error("The ProjectCreated event was missing");
      }
      return id;
    }

    it("runs a project from create to completed", async () => {
      const [client, freelancer, arbiter] = await Promise.all([
        connectAs(0),
        connectAs(1),
        connectAs(2),
      ]);
      const id = await newProject([
        parseEther("1"),
        parseEther("2"),
        parseEther("3"),
      ]);
      expect((await getProject(client, id)).status).toBe("Created");

      await acceptProject(freelancer, id);
      await submitMilestone(freelancer, id, 0);
      await approveMilestone(client, id, 0);
      await submitMilestone(freelancer, id, 1);
      await openDispute(client, id, 1);
      const freelancerAddress = (await getProject(client, id)).freelancer;
      await resolveDispute(arbiter, id, 1, freelancerAddress);
      await submitMilestone(freelancer, id, 2);
      await provider.send("evm_increaseTime", [7 * 24 * 60 * 60]);
      await provider.send("evm_mine", []);
      await claimAfterTimeout(freelancer, id, 2);

      expect((await getMilestones(client, id)).map((m) => m.state)).toEqual([
        "Paid",
        "Resolved",
        "Paid",
      ]);
      expect((await getProject(client, id)).status).toBe("Completed");
      expect(await getChainTime(provider)).toBeGreaterThan(0n);
    });

    it("turns real reverts into readable messages", async () => {
      const [client, freelancer, stranger] = await Promise.all([
        connectAs(0),
        connectAs(1),
        connectAs(3),
      ]);
      const id = await newProject([parseEther("1")]);
      await acceptProject(freelancer, id);
      await submitMilestone(freelancer, id, 0);

      await expect(approveMilestone(stranger, id, 0)).rejects.toThrow(
        contractErrorMessages.NotClient,
      );
      await expect(claimAfterTimeout(freelancer, id, 0)).rejects.toThrow(
        contractErrorMessages.ReviewPeriodNotOver,
      );
      await expect(cancelProject(client, id)).rejects.toThrow(
        contractErrorMessages.MilestoneInReview,
      );
    });

    it("cancels a project and lists projects by role", async () => {
      const client = await connectAs(0);
      const id = await newProject([parseEther("1")]);
      const sent: string[] = [];
      const receipt = await cancelProject(client, id, (hash) =>
        sent.push(hash),
      );
      expect(sent).toEqual([receipt.hash]);
      expect((await getProject(client, id)).status).toBe("Cancelled");

      const freelancerAddress = await addressOf(1);
      const strangerAddress = await addressOf(3);
      const mine = await getMyProjects(client, freelancerAddress);
      expect(mine.map((project) => project.id)).toContain(id);
      expect(await getMyProjects(client, strangerAddress)).toEqual([]);
    });

    it("refuses to send ETH to an address without the contract", async () => {
      const signer = await provider.getSigner(0);
      const empty = connectEscrow(signer, 31337, await addressOf(5));
      const before = await provider.getBalance(signer.address);
      await expect(
        createProject(empty, {
          title: "Lost",
          freelancer: await addressOf(1),
          arbiter: await addressOf(2),
          amounts: [parseEther("1")],
        }),
      ).rejects.toThrow(walletMessages.noContract);
      expect(await provider.getBalance(signer.address)).toBe(before);
    });
  },
);
