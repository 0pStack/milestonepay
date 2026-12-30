export type Register = "out" | "near" | "in" | "pulled" | "none";

export type Patch = "paid" | "review" | "locked" | "disputed" | "refunded";

interface HowStep {
  readonly name: string;
  readonly text: string;
  readonly state: string;
  readonly register: Register;
}

const samplePatches: readonly Patch[] = ["paid", "paid", "review", "locked"];

const howSteps: readonly [HowStep, ...HowStep[]] = [
  {
    name: "Lock",
    text: "The client creates a project with up to ten milestones and deposits the full amount. The ETH stays in the contract, not with either party.",
    state: "Locked",
    register: "out",
  },
  {
    name: "Deliver",
    text: "The freelancer accepts, does the work and sends it the usual way, for example as a Figma link. Marking the milestone as submitted starts a seven day review.",
    state: "In review, 6 days left",
    register: "near",
  },
  {
    name: "Approve",
    text: "When the client approves, the contract pays the freelancer in the same transaction. No invoice, no waiting for a bank.",
    state: "Approved and paid",
    register: "in",
  },
  {
    name: "If it stalls",
    text: "If the client does not answer within seven days, the freelancer can claim the payment. If the client disputes the work, the arbiter decides who gets the money.",
    state: "With the arbiter",
    register: "pulled",
  },
];

export const site = {
  name: "MilestonePay",
  description:
    "Milestone payments for freelance design work. The client locks the budget in a smart contract and each milestone is paid when it is approved.",
  url: "https://milestonepay-seven.vercel.app",
  repoUrl: "https://github.com/0pStack/milestonepay",
  nav: [
    { to: "/projects", label: "My projects" },
    { to: "/projects/new", label: "New project" },
  ],
  footer: {
    line: "Signed off, then paid.",
    note: "A degree project. It runs on a testnet with test ETH, so no real money moves.",
    sourceLabel: "Source on GitHub",
    colophon: "Set in Familjen Grotesk and IBM Plex Mono.",
  },
} as const;

export const home = {
  title: "MilestonePay | Pay freelancers per milestone",
  heading: ["Pay per milestone.", "Release on approval."],
  lead: "MilestonePay keeps a freelance budget in a smart contract. The client deposits it up front, the freelancer can check that it is there, and each milestone is paid the moment the client approves it.",
  primary: { to: "/projects/new", label: "Start a project" },
  secondary: { to: "/projects", label: "My projects" },
  sample: {
    caption:
      "Example: a packaging project in four milestones, two of them paid.",
    patches: samplePatches,
  },
  how: {
    heading: "How it works",
    card: {
      label: "Milestone 2",
      title: "Packaging artwork",
      amount: "0.80 ETH",
    },
    steps: howSteps,
  },
  roles: {
    heading: "Three roles, one contract",
    items: [
      {
        name: "Client",
        text: "Creates the project, deposits the budget and approves each milestone or opens a dispute. Can cancel and get back what has not been delivered.",
      },
      {
        name: "Freelancer",
        text: "Accepts the project, submits each milestone and claims the payment if the review time runs out.",
      },
      {
        name: "Arbiter",
        text: "Someone both sides trust. Steps in only when the client opens a dispute, and sends the milestone to the freelancer or back to the client.",
      },
    ],
  },
  rules: {
    heading: "The rules are in the code",
    items: [
      { value: "10", text: "milestones per project at most" },
      {
        value: "7",
        text: "days for the client to review a submitted milestone",
      },
      { value: "1", text: "transaction from approval to payment" },
      { value: "0", text: "fees taken by the contract" },
    ],
  },
} as const;

export const pages = {
  projects: {
    title: "My projects | MilestonePay",
    description:
      "Every MilestonePay project where your wallet is the client, the freelancer or the arbiter, with its status and total amount.",
    heading: "My projects",
    lead: "Every project where your wallet is the client, the freelancer or the arbiter.",
    emptyHeading: "No wallet connected",
    emptyText: "Connect a wallet to load your projects from the contract.",
  },
  newProject: {
    title: "New project | MilestonePay",
    description:
      "Start a MilestonePay project: add the freelancer and the arbiter, split the budget into up to ten milestones and check the total before you sign.",
    heading: "New project",
    lead: "Add the freelancer and the arbiter, split the budget into up to ten milestones and check the total before you sign.",
    emptyHeading: "No wallet connected",
    emptyText: "Connect a wallet to start a project.",
  },
  details: {
    description:
      "The milestones of a MilestonePay project, their amounts and states, and the actions your role can take right now.",
    lead: "Milestones, amounts and the actions your role can take right now.",
    back: { to: "/projects", label: "My projects" },
    emptyHeading: "No wallet connected",
    emptyText: "Connect a wallet to load this project from the contract.",
  },
  error: {
    title: "Something went wrong | MilestonePay",
    description: "MilestonePay could not show this page.",
    code: "Misprint",
    heading: "This sheet did not print",
    text: "Something went wrong while showing this page. Reload it, or go back to the start.",
    backLabel: "Back to the start",
  },
  notFound: {
    title: "Page not found | MilestonePay",
    description: "This MilestonePay page does not exist.",
    code: "404",
    heading: "Out of register",
    text: "This page never made it to print. Check the address, or go back to the start.",
    backLabel: "Back to the start",
  },
} as const;

export const walletCopy = {
  connect: "Connect wallet",
  waiting: "Waiting for wallet",
  install: "Get MetaMask",
  installUrl: "https://metamask.io/download/",
  unavailableHeading: "No wallet found",
  unavailableText:
    "MilestonePay needs a browser wallet such as MetaMask to sign transactions.",
  wrongNetworkHeading: "Wrong network",
  wrongNetworkText: "Your wallet is on a network MilestonePay does not use.",
  switchTo: "Switch to",
  notDeployedHeading: "Not on this network yet",
  notDeployedText: "The contract is not deployed on this network yet.",
  readyHeading: "Wallet connected",
  readyText: "Your wallet is connected and on the right network.",
  unsupportedNetwork: "Unsupported network",
  notDeployed: "Not deployed yet",
} as const;
