import { Interface } from "ethers";
import { describe, expect, it } from "vitest";
import { milestoneEscrowAbi } from "./abi";
import { projectIdFromLogs, toMilestones, toProject } from "./decode";

const client = "0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266";
const freelancer = "0x70997970C51812dc3A010C7d01b50e0d17dc79C8";
const arbiter = "0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC";
const escrowInterface = new Interface(milestoneEscrowAbi);
const escrowAddress = "0x5FbDB2315678afecb367f032d93F642f64180aa3";

describe("toProject", () => {
  it("turns the contract tuple into a Project", () => {
    expect(toProject(4n, [client, freelancer, arbiter, "Logo", 1n])).toEqual({
      id: 4n,
      client,
      freelancer,
      arbiter,
      title: "Logo",
      status: "Active",
    });
  });

  it("rejects an unknown status", () => {
    expect(() =>
      toProject(4n, [client, freelancer, arbiter, "Logo", 9n]),
    ).toThrow();
  });

  it("rejects a value that is not an address", () => {
    expect(() =>
      toProject(4n, ["nobody", freelancer, arbiter, "Logo", 1n]),
    ).toThrow();
  });

  it("rejects something that is not a tuple", () => {
    expect(() => toProject(4n, "Logo")).toThrow();
  });
});

describe("toMilestones", () => {
  it("numbers the milestones from 0", () => {
    expect(
      toMilestones([
        [10n, 2n, 1_700_000_000n],
        [20n, 0n, 0n],
      ]),
    ).toEqual([
      { id: 0, amount: 10n, state: "Paid", submittedAt: 1_700_000_000n },
      { id: 1, amount: 20n, state: "Pending", submittedAt: 0n },
    ]);
  });

  it("accepts an empty list", () => {
    expect(toMilestones([])).toEqual([]);
  });

  it("rejects an unknown state", () => {
    expect(() => toMilestones([[10n, 6n, 0n]])).toThrow();
  });
});

describe("projectIdFromLogs", () => {
  const created = escrowInterface.encodeEventLog("ProjectCreated", [
    7n,
    client,
    freelancer,
    arbiter,
    3n,
  ]);

  it("reads the id from the ProjectCreated event", () => {
    expect(
      projectIdFromLogs(
        [{ ...created, address: escrowAddress }],
        escrowAddress,
      ),
    ).toBe(7n);
  });

  it("ignores events from another contract", () => {
    expect(() =>
      projectIdFromLogs([{ ...created, address: arbiter }], escrowAddress),
    ).toThrow();
  });

  it("throws when there is no ProjectCreated event", () => {
    expect(() => projectIdFromLogs([], escrowAddress)).toThrow();
  });
});
