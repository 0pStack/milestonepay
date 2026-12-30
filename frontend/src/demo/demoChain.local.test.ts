import { describe, expect, it } from "vitest";
import {
  REVIEW_SKIP_SECONDS,
  connectDemo,
  demoParties,
  demoProvider,
  skipReviewPeriod,
} from "./demoChain";

const rpcUrl: unknown = import.meta.env.VITE_LOCAL_RPC;

describe.skipIf(typeof rpcUrl !== "string")(
  "demo helpers on a local Hardhat node",
  () => {
    const provider = demoProvider(String(rpcUrl));

    it("signs as a different test account for each role", async () => {
      const parties = await demoParties(provider);
      const client = await connectDemo(provider, "client");
      const freelancer = await connectDemo(provider, "freelancer");
      const arbiter = await connectDemo(provider, "arbiter");
      expect(await client.getAddress()).toBe(parties.client);
      expect(await freelancer.getAddress()).toBe(parties.freelancer);
      expect(await arbiter.getAddress()).toBe(parties.arbiter);
      expect(new Set(Object.values(parties)).size).toBe(3);
    });

    it("moves the chain clock past the review period", async () => {
      const before = (await provider.getBlock("latest"))?.timestamp ?? 0;
      await skipReviewPeriod(provider);
      const after = (await provider.getBlock("latest"))?.timestamp ?? 0;
      expect(after - before).toBeGreaterThanOrEqual(REVIEW_SKIP_SECONDS);
    });
  },
);
