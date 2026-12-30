import { describe, expect, it } from "vitest";
import type {
  Milestone,
  MilestoneState,
  Project,
  ProjectStatus,
  Role,
} from "../contract/types";
import { actionLabel, milestoneActions, projectActions } from "./actions";
import { REVIEW_PERIOD } from "./reviewTime";

const submittedAt = 1_700_000_000n;
const deadline = submittedAt + REVIEW_PERIOD;

function project(status: ProjectStatus): Project {
  return {
    id: 1n,
    client: "0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266",
    freelancer: "0x70997970C51812dc3A010C7d01b50e0d17dc79C8",
    arbiter: "0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC",
    title: "Logo",
    status,
  };
}

function milestone(state: MilestoneState, id = 0): Milestone {
  return {
    id,
    amount: 10n ** 18n,
    state,
    submittedAt: state === "Pending" ? 0n : submittedAt,
  };
}

describe("projectActions", () => {
  it("lets the freelancer accept a new project", () => {
    expect(projectActions(project("Created"), [], "freelancer")).toEqual([
      { kind: "accept" },
    ]);
  });

  it("gives the freelancer nothing once the project is active", () => {
    expect(
      projectActions(project("Active"), [milestone("Pending")], "freelancer"),
    ).toEqual([]);
  });

  it.each([
    ["Created", ["Pending"]],
    ["Active", ["Paid", "Pending"]],
  ] as const)(
    "lets the client cancel a %s project with %j",
    (status, states) => {
      const milestones = states.map((state, id) => milestone(state, id));
      expect(projectActions(project(status), milestones, "client")).toEqual([
        { kind: "cancel" },
      ]);
    },
  );

  it.each([
    ["Active", ["Submitted"]],
    ["Active", ["Disputed"]],
    ["Completed", ["Paid"]],
    ["Cancelled", ["Cancelled"]],
  ] as const)(
    "gives the client nothing for a %s project with %j",
    (status, states) => {
      const milestones = states.map((state, id) => milestone(state, id));
      expect(projectActions(project(status), milestones, "client")).toEqual([]);
    },
  );

  it.each([["arbiter"], [null]] as const)(
    "gives %s no project actions",
    (role) => {
      expect(projectActions(project("Created"), [], role)).toEqual([]);
    },
  );
});

describe("milestoneActions", () => {
  it("lets the freelancer submit a pending milestone of an active project", () => {
    expect(
      milestoneActions(
        project("Active"),
        milestone("Pending", 1),
        "freelancer",
        submittedAt,
      ),
    ).toEqual([{ kind: "submit", milestoneId: 1 }]);
  });

  it("does not let the freelancer submit before accepting", () => {
    expect(
      milestoneActions(
        project("Created"),
        milestone("Pending"),
        "freelancer",
        submittedAt,
      ),
    ).toEqual([]);
  });

  it("lets the client approve or dispute during the review", () => {
    expect(
      milestoneActions(
        project("Active"),
        milestone("Submitted"),
        "client",
        deadline - 1n,
      ),
    ).toEqual([
      { kind: "approve", milestoneId: 0 },
      { kind: "dispute", milestoneId: 0 },
    ]);
  });

  it("only lets the client approve after the review", () => {
    expect(
      milestoneActions(
        project("Active"),
        milestone("Submitted"),
        "client",
        deadline,
      ),
    ).toEqual([{ kind: "approve", milestoneId: 0 }]);
  });

  it("lets the freelancer claim only after the review", () => {
    const submitted = milestone("Submitted");
    expect(
      milestoneActions(
        project("Active"),
        submitted,
        "freelancer",
        deadline - 1n,
      ),
    ).toEqual([]);
    expect(
      milestoneActions(project("Active"), submitted, "freelancer", deadline),
    ).toEqual([{ kind: "claim", milestoneId: 0 }]);
  });

  it("lets the arbiter pay a disputed milestone to either side", () => {
    expect(
      milestoneActions(
        project("Active"),
        milestone("Disputed"),
        "arbiter",
        deadline,
      ),
    ).toEqual([
      { kind: "resolve", milestoneId: 0, winner: "freelancer" },
      { kind: "resolve", milestoneId: 0, winner: "client" },
    ]);
  });

  it("gives the arbiter nothing for a milestone in review", () => {
    expect(
      milestoneActions(
        project("Active"),
        milestone("Submitted"),
        "arbiter",
        deadline,
      ),
    ).toEqual([]);
  });

  const roles: readonly (Role | null)[] = [
    "client",
    "freelancer",
    "arbiter",
    null,
  ];

  it.each(["Paid", "Resolved", "Cancelled"] as const)(
    "offers nothing for a %s milestone",
    (state) => {
      for (const role of roles) {
        expect(
          milestoneActions(project("Active"), milestone(state), role, deadline),
        ).toEqual([]);
      }
    },
  );

  it("offers nothing without a role", () => {
    for (const state of ["Pending", "Submitted", "Disputed"] as const) {
      expect(
        milestoneActions(project("Active"), milestone(state), null, deadline),
      ).toEqual([]);
    }
  });
});

describe("actionLabel", () => {
  it("numbers milestones from 1 for people", () => {
    expect(actionLabel({ kind: "approve", milestoneId: 1 })).toBe(
      "Approve milestone 2",
    );
  });

  it("names the winner of a resolve", () => {
    expect(
      actionLabel({ kind: "resolve", milestoneId: 0, winner: "client" }),
    ).toBe("Refund milestone 1 to the client");
  });
});
