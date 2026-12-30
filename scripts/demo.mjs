import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { setTimeout as delay } from "node:timers/promises";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const contracts = join(root, "contracts");
const frontend = join(root, "frontend");
const hardhat = join(
  contracts,
  "node_modules",
  "hardhat",
  "dist",
  "src",
  "cli.js",
);
const vite = join(frontend, "node_modules", "vite", "bin", "vite.js");
const RPC_URL = "http://127.0.0.1:8545";
const CONTRACT = "0x5FbDB2315678afecb367f032d93F642f64180aa3";
const options = process.argv.slice(2);
const openBrowser = !options.includes("--no-open");
const viteOptions = options.filter((option) => option !== "--no-open");

const running = [];
let stopping = false;

function stopAll() {
  stopping = true;
  for (const child of running) {
    if (child.exitCode === null && child.signalCode === null) {
      child.kill();
    }
  }
}

function fail(message, details = "") {
  console.error(`\n${message}`);
  if (details.trim() !== "") {
    console.error(`\n${details.trim()}`);
  }
  stopAll();
  process.exit(1);
}

async function rpc(method, params = []) {
  const response = await fetch(RPC_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params }),
    signal: AbortSignal.timeout(3000),
  });
  const body = await response.json();
  if (body.error) {
    throw new Error(body.error.message);
  }
  return body.result;
}

async function chainAnswers() {
  try {
    await rpc("eth_chainId");
    return true;
  } catch {
    return false;
  }
}

function start(args, cwd, stdio) {
  const child = spawn(process.execPath, args, { cwd, stdio });
  running.push(child);
  let output = "";
  const keep = (chunk) => {
    output = (output + chunk).slice(-4000);
  };
  child.stdout?.on("data", keep);
  child.stderr?.on("data", keep);
  const exited = new Promise((resolve) => {
    child.on("error", (error) => {
      keep(`${error.message}\n`);
      resolve(-1);
    });
    child.on("close", (code, signal) => resolve(code ?? signal));
  });
  return { exited, output: () => output };
}

function stopWhenItEnds(proc, label, hint = "") {
  void proc.exited.then(async (code) => {
    await delay(300);
    if (stopping) {
      return;
    }
    if (code === 0) {
      console.log(`\n${label} stopped. Stopping the rest.`);
      stopAll();
      process.exit(0);
    }
    fail(
      `${label} stopped unexpectedly (exit: ${code}).${hint}`,
      proc.output(),
    );
  });
}

async function main() {
  if (!existsSync(hardhat)) {
    fail("Run npm install in the contracts folder first.");
  }
  if (!existsSync(vite)) {
    fail("Run npm install in the frontend folder first.");
  }
  if (await chainAnswers()) {
    fail(
      "Port 8545 is already in use, probably by another local chain. Stop it with Ctrl+C in its terminal, then run npm run demo again. If it has no terminal, find its process id with `netstat -ano | findstr :8545` (Windows) or `lsof -i :8545` (macOS, Linux) and end that process.",
    );
  }

  console.log("1/3 Starting the local chain");
  const node = start([hardhat, "node"], contracts, ["ignore", "pipe", "pipe"]);
  stopWhenItEnds(node, "The local chain");
  const deadline = Date.now() + 90_000;
  while (!(await chainAnswers())) {
    if (Date.now() > deadline) {
      fail("The local chain did not start within 90 seconds.", node.output());
    }
    await delay(500);
  }

  console.log("2/3 Deploying MilestoneEscrow");
  const deploy = start(
    [
      hardhat,
      "ignition",
      "deploy",
      "ignition/modules/MilestoneEscrow.ts",
      "--network",
      "localhost",
      "--reset",
    ],
    contracts,
    ["ignore", "pipe", "pipe"],
  );
  if ((await deploy.exited) !== 0) {
    fail("The deploy failed.", deploy.output());
  }
  if ((await rpc("eth_getCode", [CONTRACT, "latest"])) === "0x") {
    fail(
      `The contract did not land at ${CONTRACT}, the address the frontend expects.`,
      deploy.output(),
    );
  }
  console.log(`    MilestoneEscrow is at ${CONTRACT}`);

  console.log("3/3 Starting the site");
  console.log(
    openBrowser
      ? "    Your browser opens the demo page. Press Ctrl+C here to stop everything.\n"
      : "    Open the demo page at the address below. Press Ctrl+C here to stop everything.\n",
  );
  const site = start(
    openBrowser
      ? [vite, "--open", "/demo", ...viteOptions]
      : [vite, ...viteOptions],
    frontend,
    "inherit",
  );
  stopWhenItEnds(
    site,
    "The site",
    " If Vite says another dev process is running, stop npm run dev in the frontend folder first.",
  );
}

for (const signal of ["SIGINT", "SIGTERM", "SIGHUP", "SIGBREAK"]) {
  process.on(signal, () => {
    stopAll();
    process.exit(0);
  });
}
process.on("exit", stopAll);

main().catch((error) => {
  fail("The demo could not start.", String(error?.stack ?? error));
});
