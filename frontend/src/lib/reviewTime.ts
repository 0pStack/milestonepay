const MINUTE = 60n;
const HOUR = 60n * MINUTE;
const DAY = 24n * HOUR;

export const REVIEW_PERIOD = 7n * DAY;

function count(amount: bigint, unit: string): string {
  return `${amount} ${unit}${amount === 1n ? "" : "s"} left`;
}

export function isReviewOver(submittedAt: bigint, now: bigint): boolean {
  return submittedAt !== 0n && now >= submittedAt + REVIEW_PERIOD;
}

export function timeLeft(submittedAt: bigint, now: bigint): string | null {
  if (submittedAt === 0n) {
    return null;
  }
  if (isReviewOver(submittedAt, now)) {
    return "Review period over";
  }
  const left = submittedAt + REVIEW_PERIOD - now;
  if (left >= DAY) {
    return count(left / DAY, "day");
  }
  if (left >= HOUR) {
    return count(left / HOUR, "hour");
  }
  if (left >= MINUTE) {
    return count(left / MINUTE, "minute");
  }
  return "Less than a minute left";
}
