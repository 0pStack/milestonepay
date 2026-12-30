import { Interface, makeError } from "ethers";
import { describe, expect, it } from "vitest";
import { milestoneEscrowAbi } from "./abi";
import {
  TransactionPendingError,
  contractErrorMessages,
  errorMessage,
  describeError,
  walletMessages,
} from "./errors";

const escrowInterface = new Interface(milestoneEscrowAbi);

function callException(data: string | null, name?: string): Error {
  return makeError("execution reverted", "CALL_EXCEPTION", {
    action: "estimateGas",
    data,
    reason: null,
    transaction: { to: null, data: "0x" },
    invocation: null,
    revert: name ? { signature: `${name}()`, name, args: [] } : null,
  });
}

describe("describeError", () => {
  it("explains a rejected wallet request from ethers", () => {
    const error = makeError("user rejected action", "ACTION_REJECTED", {
      action: "sendTransaction",
      reason: "rejected",
    });
    expect(describeError(error)).toBe(walletMessages.rejected);
  });

  it("explains a rejected request straight from MetaMask", () => {
    expect(describeError({ code: 4001, message: "User rejected" })).toBe(
      walletMessages.rejected,
    );
  });

  it("explains a chain MetaMask does not know", () => {
    expect(describeError({ code: 4902, message: "Unrecognized chain" })).toBe(
      walletMessages.unknownChain,
    );
  });

  it("uses the decoded custom error", () => {
    expect(describeError(callException("0x", "NotClient"))).toBe(
      contractErrorMessages.NotClient,
    );
  });

  it("decodes the revert data when ethers did not", () => {
    const data = escrowInterface.encodeErrorResult("ReviewPeriodNotOver");
    expect(describeError(callException(data))).toBe(
      contractErrorMessages.ReviewPeriodNotOver,
    );
  });

  it.each([["0x"], ["0x12345678"], [null]])(
    "falls back when the revert data is %s",
    (data) => {
      expect(describeError(callException(data))).toBe(walletMessages.refused);
    },
  );

  it("falls back when the revert data is malformed", () => {
    expect(describeError(callException("0x08c379a0deadbeef"))).toBe(
      walletMessages.refused,
    );
  });

  it("explains a call to an address without a contract", () => {
    const error = makeError("could not decode result data", "BAD_DATA", {
      value: "0x",
    });
    expect(describeError(error)).toBe(walletMessages.noContract);
  });

  it("keeps the message of a transaction that is not confirmed", () => {
    expect(describeError(new TransactionPendingError("0xabc", null))).toBe(
      walletMessages.notConfirmed,
    );
  });

  it("explains missing funds", () => {
    const error = makeError("insufficient funds", "INSUFFICIENT_FUNDS", {
      transaction: { to: null, data: "0x" },
    });
    expect(describeError(error)).toBe(walletMessages.funds);
  });

  it("explains a network change", () => {
    const error = makeError("network changed", "NETWORK_ERROR", {
      event: "changed",
    });
    expect(describeError(error)).toBe(walletMessages.network);
  });

  it.each([[new Error("boom")], ["boom"], [undefined]])(
    "gives the generic message for %s",
    (error) => {
      expect(describeError(error)).toBe(walletMessages.generic);
    },
  );
});

describe("errorMessage", () => {
  it("shows the message the service already made readable", () => {
    expect(errorMessage(new Error(walletMessages.funds))).toBe(
      walletMessages.funds,
    );
  });

  it("falls back for values that are not errors", () => {
    expect(errorMessage("boom")).toBe(walletMessages.generic);
  });
});
