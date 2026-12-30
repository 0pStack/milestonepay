import {
  JsonRpcProvider,
  Network,
  TransactionReceipt,
  makeError,
} from "ethers";
import { describe, expect, it } from "vitest";
import { TransactionPendingError, walletMessages } from "./errors";
import { confirmTransaction, sendFailure } from "./escrowService";

const provider = new JsonRpcProvider(undefined, Network.from(31337), {
  staticNetwork: true,
});

function receipt(status: number): TransactionReceipt {
  return new TransactionReceipt(
    {
      to: null,
      from: "0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266",
      contractAddress: null,
      hash: `0x${"1".repeat(64)}`,
      index: 0,
      blockHash: `0x${"2".repeat(64)}`,
      blockNumber: 1,
      logsBloom: "0x",
      logs: [],
      gasUsed: 0n,
      cumulativeGasUsed: 0n,
      gasPrice: 0n,
      type: 2,
      status,
      root: null,
    },
    provider,
  );
}

function sent(wait: () => Promise<TransactionReceipt | null>) {
  return { hash: "0xabc", wait };
}

describe("confirmTransaction", () => {
  it("returns the receipt of a confirmed transaction", async () => {
    const mined = receipt(1);
    await expect(confirmTransaction(sent(async () => mined))).resolves.toBe(
      mined,
    );
  });

  it("returns the new receipt when the wallet sped the transaction up", async () => {
    const replacement = receipt(1);
    const wait = () =>
      Promise.reject({
        code: "TRANSACTION_REPLACED",
        reason: "repriced",
        cancelled: false,
        receipt: replacement,
      });
    await expect(confirmTransaction(sent(wait))).resolves.toBe(replacement);
  });

  it("reports a sped-up transaction that reverted", async () => {
    const wait = () =>
      Promise.reject({
        code: "TRANSACTION_REPLACED",
        reason: "repriced",
        cancelled: false,
        receipt: receipt(0),
      });
    await expect(confirmTransaction(sent(wait))).rejects.toThrow(
      walletMessages.refused,
    );
  });

  it("says so when the transaction was cancelled in the wallet", async () => {
    const wait = () =>
      Promise.reject({
        code: "TRANSACTION_REPLACED",
        reason: "cancelled",
        cancelled: true,
        receipt: receipt(1),
      });
    await expect(confirmTransaction(sent(wait))).rejects.toThrow(
      walletMessages.replaced,
    );
  });

  it("reports a transaction that reverted on chain", async () => {
    const reverted = makeError("transaction reverted", "CALL_EXCEPTION", {
      action: "sendTransaction",
      data: null,
      reason: null,
      transaction: { to: null, data: "0x" },
      invocation: null,
      revert: null,
    });
    await expect(
      confirmTransaction(sent(() => Promise.reject(reverted))),
    ).rejects.toThrow(walletMessages.refused);
  });

  it.each([
    ["a timeout", () => Promise.reject(makeError("timeout", "TIMEOUT", {}))],
    ["no receipt", async () => null],
  ])("never says try again after %s", async (_, wait) => {
    const result = confirmTransaction(sent(wait));
    await expect(result).rejects.toBeInstanceOf(TransactionPendingError);
    await expect(result).rejects.toHaveProperty("hash", "0xabc");
  });
});

describe("sendFailure", () => {
  it("keeps the hash when the wallet already sent the transaction", () => {
    const error = makeError("network changed", "NETWORK_ERROR", {
      event: "changed",
      info: { sendTransactionHash: "0xdef" },
    });
    const failure = sendFailure(error);
    expect(failure).toBeInstanceOf(TransactionPendingError);
    expect(failure).toHaveProperty("hash", "0xdef");
  });

  it("explains a request that never left the wallet", () => {
    const error = makeError("user rejected", "ACTION_REJECTED", {
      action: "sendTransaction",
      reason: "rejected",
    });
    const failure = sendFailure(error);
    expect(failure).not.toBeInstanceOf(TransactionPendingError);
    expect(failure.message).toBe(walletMessages.rejected);
  });
});
