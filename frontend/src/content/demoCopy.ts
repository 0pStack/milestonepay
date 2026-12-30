export const demoCopy = {
  navLabel: "Demo",
  title: "Demo",
  description:
    "Run a whole MilestonePay project from one browser on a local test chain.",
  heading: ["Demo on a", "local chain"],
  lead: "Run a whole project from one browser. The local Hardhat node holds three test accounts and signs for them, so you switch role with one click instead of switching accounts in MetaMask.",
  localOnly:
    "This page only exists when the app runs on your own computer with npm run demo. The live site uses MetaMask on Sepolia.",
  rolesHeading: "Pick a role",
  roles: {
    client: "Act as the client",
    freelancer: "Act as the freelancer",
    arbiter: "Act as the arbiter",
  },
  roleNames: {
    client: "Client",
    freelancer: "Freelancer",
    arbiter: "Arbiter",
  },
  current: "Acting as the",
  barLabel: "Demo mode",
  barNote: "Local test account, signed by the Hardhat node, not MetaMask.",
  sampleHeading: "Start with a sample project",
  sampleText:
    "Creates a project as the client, with the other two test accounts as freelancer and arbiter and three milestones of 0.5, 1 and 1.5 ETH.",
  sampleAction: "Create the sample project",
  sampleNeedsClient: "Act as the client to create it.",
  sampleTitle: "Brand identity for Studio Nordform",
  sampleAmounts: ["0.5", "1", "1.5"],
  skipHeading: "Skip the review period",
  skipText:
    "Skip 7 days, in the demo bar at the top of every page, moves the chain clock forward 7 days. Then the freelancer can claim a submitted milestone that the client never reviewed.",
  skipAction: "Skip 7 days",
  skipped: "The chain clock moved forward 7 days.",
  leave: "Leave the demo",
  scriptHeading: "A demo in six steps",
  script: [
    "Act as the client and create the sample project.",
    "Act as the freelancer. Accept the project and submit milestone 1.",
    "Act as the client and approve milestone 1. The freelancer is paid at once.",
    "As the freelancer, submit milestone 2. As the client, open a dispute about it.",
    "Act as the arbiter and pay milestone 2 to the freelancer, or refund it to the client.",
    "As the freelancer, submit milestone 3, skip 7 days and claim it. The project is completed.",
  ],
  noChain:
    "No local chain answers at 127.0.0.1:8545. Start it with npm run demo in the milestonepay folder.",
  wrongChain: "The chain at 127.0.0.1:8545 is not a local Hardhat chain.",
  noAccounts: "The local chain did not return its three test accounts.",
  skipFailed:
    "The chain clock could not be moved. Check that the local chain is still running.",
} as const;
