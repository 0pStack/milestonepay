# MilestonePay design system

The design plan for the frontend. Every screen in #18 to #26 follows it.

## Brief

- **Subject:** MilestonePay, a milestone escrow dApp on the Sepolia testnet.
- **Audience:** Studio Nordform (a fictional design agency in Stockholm that does brand
  identity, packaging and web design) and the freelancers it hires. A trusted arbiter is the
  third role.
- **Job of the site:** explain in under 3 seconds what the product does, then get the visitor
  to start a project or open their projects. The app pages must make the contract state
  obvious: who can act, what is locked, what is paid.
- **Constraints:** Vite, React 19, TypeScript strict and React Router, as in the project plan.
  The student must be able to explain every line, so the motion is CSS first.
- **Assumptions:** Studio Nordform is fictional, as the project plan says. No testimonials,
  client logos or usage numbers. Every number on the site is a rule of the contract.

## Concepts considered

|                  | A. Proof sign-off (material)                                                                                                                    | B. Ten slots (formal)                                                                       | C. Sea marks (place)                                                                                    |
| ---------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| Idea             | Every milestone is a printer's proof. Work waits out of register and snaps into register when the client signs it off and the money is released | Every layout is a ruler of ten slots, one per possible milestone, and money fills the slots | Milestones are channel markers in the Stockholm archipelago and the payment sails from marker to marker |
| Anchor           | Studio Nordform does packaging and identity, where "approved for print" on a proof is the real sign-off ritual                                  | the contract allows at most ten milestones                                                  | the agency is in Stockholm                                                                              |
| Signature        | cyan, magenta and yellow plates slide into register                                                                                             | the deposit drops into its slots                                                            | a route draws from marker to marker                                                                     |
| Score (O/F/Fe/P) | 4 / 5 / 5 / 2                                                                                                                                   | 3 / 4 / 4 / 3                                                                               | 3 / 2 / 3 / 3                                                                                           |

**Pick A.** It comes from the audience's own approval ritual, it maps one to one onto the
contract's states, and it can be built with transforms and CSS alone. From B we keep one detail:
the progress strip has exactly one patch per milestone.

## Concept card

```
Idea:        A milestone is a proof. It prints out of register while it waits, and comes into
             register when it is approved and paid.
Metaphor:    print production: proofs, colour plates, registration marks, the colour bar, the slug.
Signature:   the colour plates (cyan, magenta, yellow) under a piece of type or a milestone slide
             into register when the state moves to Paid. On Home it plays in "How it works".
Emotion:     the calm of a signed-off proof. Nothing moves until it is agreed.
Motion verb: register. Plates slide into alignment and lock.
Screenshot:  the hero headline with its plates fanned out at the edges, next to a colour bar of
             four milestones, two of them solid black.
```

## Concept to interface

The offset of the plates is data, not decoration. It is the same rule everywhere.

| Contract state            | Plates                                              | Label (copy)               |
| ------------------------- | --------------------------------------------------- | -------------------------- |
| Milestone Pending         | offset 6 px                                         | Locked                     |
| Milestone Submitted       | offset 3 px, slow drift while the 7-day review runs | In review, 6 days left     |
| Milestone Paid            | in register, solid key                              | Approved and paid          |
| Milestone Disputed        | magenta plate pulled out sideways                   | With the arbiter           |
| Milestone Resolved        | in register                                         | Resolved by the arbiter    |
| Milestone Cancelled       | no plates, muted key                                | Refunded                   |
| Project Created           | offset 6 px                                         | Waiting for the freelancer |
| Project Active            | per milestone                                       | Active                     |
| Project Completed         | in register                                         | Completed                  |
| Project Cancelled         | no plates                                           | Cancelled                  |
| Transaction pending (#26) | plates drift                                        | Waiting for the network    |
| Transaction confirmed     | plates lock                                         | Confirmed                  |
| Transaction failed        | plates stop out of register, magenta text           | the readable error         |

- **Colour bar:** the progress strip of a project. One patch per milestone, in order. Paid and
  Resolved patches are solid key, Submitted is a 50% tint, Pending a 20% tint, Disputed
  magenta, Cancelled empty with a hairline.
- **Register mark:** the logo, the favicon and the bullet of the current page in the nav.
- **Slug:** the strip at the bottom of every page, as on a printed sheet. It carries real
  information: the network, the contract address (after #17) and the page.
- **Header wallet states (#19):** "Connect wallet" as an outline button; wrong network as a
  magenta strip under the header with "Switch to Sepolia"; connected as the short address in
  mono plus "Sepolia".

## System

### Palette

| Role           | Hex                    | Use                                         | Contrast on paper |
| -------------- | ---------------------- | ------------------------------------------- | ----------------- |
| paper (ground) | `#FFFFFF`              | every background                            |                   |
| key (ink)      | `#141414`              | text, solid patches, curtain                | 18.4:1            |
| muted          | `#5C5C5C`              | secondary text                              | 6.7:1             |
| line           | `rgb(20 20 20 / 0.14)` | hairlines, used rarely                      |                   |
| accent         | `#D6006F`              | focus ring, disputes, errors, wrong network | 5.1:1             |
| plate cyan     | `#00A0E0`              | decorative plates only                      |                   |
| plate magenta  | `#E5007D`              | decorative plates only                      |                   |
| plate yellow   | `#FFD200`              | decorative plates only                      |                   |

The plates are never text. They sit behind real text with `mix-blend-mode: multiply` and
`aria-hidden="true"`, so contrast is always key on paper.

### Type

- **Familjen Grotesk** (Google Fonts, OFL, variable 400 to 700) for everything. It is a
  Scandinavian grotesk with an odd g and y, so the site does not read as a template.
- **IBM Plex Mono** (Google Fonts, OFL, 400 and 500) only for on-chain data: addresses, ETH
  amounts, transaction hashes and timers. Never for labels.
- Scale: `--t-mega clamp(3.25rem, 1rem + 9.6vw, 10.5rem)`, `--t-xl`, `--t-l`, `--t-m`,
  `--t-body` 16 to 18 px, `--t-s` 14 px, `--t-xs` 12 px.
- Display: weight 600, line height 0.92, tracking -0.045em at mega and -0.03em at xl, optical
  left indent -0.05em.
- Numbers in tabular figures.

### Grid and rhythm

- 12 columns on desktop, 4 on phones, gutter `clamp(1rem, 0.6rem + 1.6vw, 2.5rem)`, outer
  margin equals the gutter.
- Text hangs from three lines: column 1, column 5 and column 9.
- Section spacing moods: tight (8u), normal (16u), airy (28u), full viewport. No two sections
  in a row use the same one.

### Shape

Radius 0 everywhere. Paper is cut square, and the round shapes are the register marks.

### Motion language

- One ease: `cubic-bezier(0.16, 1, 0.3, 1)` (`--ease`). Hovers 0.3 to 0.45 s, registers 0.7
  to 0.9 s, page transitions 0.45 s.
- **Primary buttons:** at rest the plates sit 3 px out of register around the button. On hover
  and focus they slide into register, the way a proof is signed off. `:active` presses to 97%.
- **Nav links:** an underline draws; the current page keeps its underline and a register mark.
- **Inline links:** underline at rest.
- **Page transition:** React Router `viewTransition`. The old sheet slides up and out, the new
  one feeds in from below. CSS only.
- **Idle:** the hero plates drift by at most 1.5 px on a slow loop while the hero is on screen,
  as if the press were running. Nothing else moves at rest.
- **Reduced motion:** no transitions and no drift. Plates are shown in register, so every
  frame is calm and complete.
- No GSAP, Lenis, WebGL, loader or custom cursor. The app does not need them, and every line
  has to be explained at the oral exam.

## Composition plan (Home)

```
Hero (poster)
+------------------------------------------------------------+
| (+) MilestonePay                     My projects  New project |
|                                                              |
| Pay per milestone.                                           |
| Release on approval.          <- mega, plates fanned out     |
|                                                              |
|            short explanation (col 5 to 10)    [Start a project] [My projects] |
| colour bar of a sample project (4 patches)  Sepolia testnet  |
+------------------------------------------------------------+

How it works (sticky narrative)
+----------------------+-------------------------------------+
| sticky proof card    | 1 Lock      (chapter text)          |
| state changes with   | 2 Deliver                           |
| the active chapter   | 3 Approve   <- plates register here |
|                      | 4 If no answer / if disputed        |
+----------------------+-------------------------------------+

Roles (index list)
+------------------------------------------------------------+
| Client       creates the project, deposits, approves        |
| Freelancer   accepts, submits, claims after 7 days          |
| Arbiter      decides disputes                               |
+------------------------------------------------------------+

Rules (data)
| 10 milestones at most | 7 days of review | 0 fees | 1 network |

Footer (finale)
| register mark, wordmark at xl, links, colophon, slug line   |
```

App pages (My projects, New project, Project details) use one sheet layout: page title at xl
on column 1, the content sheet from column 1 to 12, and the slug at the bottom. The 404 is a
proof that never comes into register.

## Genericness test

A generic model asked for an escrow dApp lands on dark mode, a purple gradient, glass cards
and a shield icon. Changed here: white paper instead of dark, colour plates instead of a
gradient, square sheets instead of glass cards, a register mark instead of a shield, and
three roles as an index list instead of three equal feature cards.

## Accepted misses (decided, not forgotten)

- **Client-rendered SPA:** the audit reads the HTML the server sends, which only has the
  shell. Titles and descriptions are set per page by `usePageMeta` after load. Prerendering is
  not worth the time for a wallet-gated dApp.
- **A missing URL returns HTTP 200:** Vercel serves `index.html` for every path so the router
  can run. The 404 page adds `<meta name="robots" content="noindex">` so search engines drop it.
- **Canonical and og:image** need the production URL, so they are added in the deploy step.
- **Content score:** Studio Nordform is fictional, so there are no case studies or real
  imagery. The content is the contract's own rules, stated plainly.
- **Idle motion** is limited to the hero. The app pages stay still at rest; their hovers
  carry the life.
- **How it works on a phone:** the sticky proof card is dropped below 768 px. Each step's own
  heading carries the plates in that step's register, and its state is printed under the text.
  The card sat over the top third of the screen, so it lagged one step behind what was read.
- **Four steps, not five:** the sequence ends on "With the arbiter" because a dispute is the
  exception path. The paid state is step 3, in register.
