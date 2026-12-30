import { describe, expect, it } from "vitest";
import { demoCopy } from "../content/demoCopy";
import { connectDemo, demoProvider } from "./demoChain";

describe("connectDemo", () => {
  it("explains how to start the chain when nothing answers", async () => {
    const provider = demoProvider("http://127.0.0.1:9");
    await expect(connectDemo(provider, "client")).rejects.toThrow(
      demoCopy.noChain,
    );
  });
});
