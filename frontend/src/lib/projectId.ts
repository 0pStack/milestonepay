const MAX_UINT256 = 2n ** 256n - 1n;
const DIGITS = /^[1-9][0-9]*$/;

export function parseProjectId(value: string | undefined): bigint | null {
  if (value === undefined || !DIGITS.test(value)) {
    return null;
  }
  const id = BigInt(value);
  return id <= MAX_UINT256 ? id : null;
}
