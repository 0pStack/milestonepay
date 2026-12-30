# MilestonePay user manual

How to use [MilestonePay](https://milestonepay-seven.vercel.app/) as a client, a freelancer or an
arbiter. Every project has all three: the client pays, the freelancer does the work, and the arbiter
decides if they disagree. Each of them uses their own wallet.

The screenshots come from the local demo (`npm run demo`), so the corner says "Hardhat local". On
the live site it says "Sepolia testnet".

## Before you start

1. Install [MetaMask](https://metamask.io/) in your browser.
2. In MetaMask, turn on "Show test networks" and choose Sepolia.
3. Get some Sepolia ETH from a faucet. Every action costs a little gas, and the client also
   deposits the whole budget.
4. Open the site and click "Connect wallet". If MetaMask is on another network, the page says
   "Wrong network" and offers a button that switches to Sepolia.

The project page shows "Your role", worked out from the wallet you are connected with. Only the
buttons your role can use right now are shown.

## Client

### Create a project

1. Click "New project".
2. Fill in the project title, the freelancer's wallet and the arbiter's wallet. The arbiter decides
   disputes, so pick someone you both trust, not a second wallet of your own.
3. Enter each milestone's amount in ETH. "Add milestone" adds another, up to ten.
4. Check "Total to deposit", click "Create and deposit" and confirm in MetaMask. The whole total
   goes into the contract.

![The new project form with three milestones and a total of 3 ETH](images/01-client-new-project.png)

5. The project page opens with the status "Waiting for the freelancer".

![A new project waiting for the freelancer](images/02-client-project-created.png)

### Review a delivered milestone

When the freelancer submits a milestone, it shows "In review". You then have 7 days:

- "Approve milestone N" pays the freelancer at once.
- "Dispute milestone N" sends it to the arbiter. No ETH moves until the arbiter decides.

If you do neither within 7 days, the freelancer can claim the payment. You can still approve until
they do.

![A milestone in review, with the approve and dispute buttons](images/05-client-review.png)

### Cancel

"Cancel project and refund" sends back every milestone that is still "Locked" and ends the project.
It is not possible while a milestone is "In review" or "With the arbiter", so delivered work cannot
be taken back.

### My projects

"My projects" lists every project where your wallet is the client, the freelancer or the arbiter.

![My projects with one completed project](images/09-client-my-projects.png)

## Freelancer

1. Open the project from "My projects" or from the link the client sends.
2. Check the milestones, the total and the arbiter before you accept. The arbiter decides any
   dispute.
3. Click "Accept project".

![The accept button for the freelancer](images/03-freelancer-accept.png)

4. When a milestone is done, click "Submit milestone N". Hand over the work only after the submit
   is confirmed: until then, the client can still cancel.

![A submitted milestone in review](images/04-freelancer-submitted.png)

5. If the client neither approves nor disputes within 7 days, "Claim milestone N" appears.
   Claiming pays you.

![The claim button after the review period](images/07-freelancer-claim.png)

## Arbiter

When the client disputes a milestone, it shows "With the arbiter". Look at the delivered work and
choose one:

- "Pay milestone N to the freelancer", or
- "Refund milestone N to the client".

The milestone's amount goes to the one you choose.

![A disputed milestone with the arbiter's two buttons](images/06-arbiter-dispute.png)

## What the states mean

| Milestone | Meaning |
|---|---|
| Locked | In the contract, not delivered yet |
| In review | Delivered; the client has 7 days to approve or dispute |
| Approved and paid | Paid to the freelancer |
| With the arbiter | Disputed; waiting for the arbiter |
| Resolved by the arbiter | Paid to the side the arbiter chose |
| Refunded | Sent back to the client when the project was cancelled |

A project is "Waiting for the freelancer" until it is accepted, then "Active". It becomes
"Completed" when every milestone is paid or resolved, or "Cancelled and refunded".

![A completed project](images/08-project-completed.png)

## Transactions

Every action opens MetaMask. Under the button, the status goes from "confirm it in your wallet" to
"sent, waiting for the block" to "confirmed", with the transaction hash.

- "not done" means nothing changed, so you can try again.
- "sent, not confirmed yet" means the transaction may still go through. Click "Refresh", or check
  "My projects", before you try again, so nothing is paid twice.

## Known limits

- If the arbiter never decides, the disputed milestone's ETH stays in the contract, and the project
  can no longer be cancelled.
- Project data comes straight from the contract, so "My projects" gets slower as the number of
  projects grows.
