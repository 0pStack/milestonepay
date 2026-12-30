import { ZeroAddress, getAddress, isAddress, parseEther } from "ethers";
import { formErrors } from "../content/projectCopy";
import type { NewProjectInput } from "../contract/types";

export interface NewProjectForm {
  readonly title: string;
  readonly freelancer: string;
  readonly arbiter: string;
  readonly amounts: readonly string[];
}

export type FieldKey =
  "title" | "freelancer" | "arbiter" | "milestones" | `amount-${number}`;

export type FieldErrors = Readonly<Partial<Record<FieldKey, string>>>;

export type Validation =
  | { readonly ok: true; readonly input: NewProjectInput }
  | { readonly ok: false; readonly errors: FieldErrors };

type Check = readonly [FieldKey, string | null];

const MAX_TITLE_BYTES = 100;
export const MAX_MILESTONES = 10;
const AMOUNT_PATTERN = /^\d+(\.\d+)?$/;

export function parseAmount(text: string): bigint | null {
  const normalised = text.trim().replace(",", ".");
  if (!AMOUNT_PATTERN.test(normalised)) {
    return null;
  }
  try {
    const wei = parseEther(normalised);
    return wei > 0n ? wei : null;
  } catch {
    return null;
  }
}

export function liveTotal(amounts: readonly string[]): bigint {
  return amounts.reduce((sum, text) => sum + (parseAmount(text) ?? 0n), 0n);
}

function toAddress(text: string): string | null {
  const trimmed = text.trim();
  if (!isAddress(trimmed)) {
    return null;
  }
  const address = getAddress(trimmed);
  return address === ZeroAddress ? null : address;
}

function titleError(title: string): string | null {
  if (title === "") {
    return formErrors.titleRequired;
  }
  return new TextEncoder().encode(title).length > MAX_TITLE_BYTES
    ? formErrors.titleTooLong
    : null;
}

function same(a: string | null, b: string | null): boolean {
  return a !== null && b !== null && a.toLowerCase() === b.toLowerCase();
}

function freelancerError(
  freelancer: string | null,
  account: string,
): string | null {
  if (freelancer === null) {
    return formErrors.address;
  }
  return same(freelancer, account) ? formErrors.freelancerIsYou : null;
}

function arbiterError(
  arbiter: string | null,
  freelancer: string | null,
  account: string,
): string | null {
  if (arbiter === null) {
    return formErrors.address;
  }
  if (same(arbiter, account)) {
    return formErrors.arbiterIsYou;
  }
  return same(arbiter, freelancer) ? formErrors.arbiterIsFreelancer : null;
}

export function validateNewProject(
  form: NewProjectForm,
  account: string,
): Validation {
  const title = form.title.trim();
  const freelancer = toAddress(form.freelancer);
  const arbiter = toAddress(form.arbiter);
  const amounts = form.amounts.map(parseAmount);
  const count = form.amounts.length;

  const checks: readonly Check[] = [
    ["title", titleError(title)],
    ["freelancer", freelancerError(freelancer, account)],
    ["arbiter", arbiterError(arbiter, freelancer, account)],
    [
      "milestones",
      count < 1 || count > MAX_MILESTONES ? formErrors.milestones : null,
    ],
    ...amounts.map((wei, index): Check => [
      `amount-${index}`,
      wei === null ? formErrors.amount : null,
    ]),
  ];

  const failed = checks.filter(
    (check): check is readonly [FieldKey, string] => check[1] !== null,
  );
  const valid = amounts.filter((wei): wei is bigint => wei !== null);

  if (failed.length > 0 || freelancer === null || arbiter === null) {
    return { ok: false, errors: Object.fromEntries(failed) };
  }
  return { ok: true, input: { title, freelancer, arbiter, amounts: valid } };
}
