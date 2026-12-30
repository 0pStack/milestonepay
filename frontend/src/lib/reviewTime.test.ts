import { describe, expect, it } from "vitest";
import { REVIEW_PERIOD, isReviewOver, timeLeft } from "./reviewTime";

const submittedAt = 1_700_000_000n;
const deadline = submittedAt + REVIEW_PERIOD;
const HOUR = 60n * 60n;

describe("timeLeft", () => {
  it("gives null before the milestone is submitted", () => {
    expect(timeLeft(0n, submittedAt)).toBe(null);
  });

  it.each([
    [submittedAt, "7 days left"],
    [deadline - 24n * HOUR, "1 day left"],
    [deadline - 24n * HOUR + 1n, "23 hours left"],
    [deadline - HOUR, "1 hour left"],
    [deadline - 120n, "2 minutes left"],
    [deadline - 1n, "Less than a minute left"],
    [deadline, "Review period over"],
    [deadline + HOUR, "Review period over"],
  ])("at %s says %s", (now, expected) => {
    expect(timeLeft(submittedAt, now)).toBe(expected);
  });
});

describe("isReviewOver", () => {
  it("is false one second before the deadline", () => {
    expect(isReviewOver(submittedAt, deadline - 1n)).toBe(false);
  });

  it("is false for a milestone that was never submitted", () => {
    expect(isReviewOver(0n, deadline)).toBe(false);
  });

  it("is true at the deadline, like the contract", () => {
    expect(isReviewOver(submittedAt, deadline)).toBe(true);
  });
});
