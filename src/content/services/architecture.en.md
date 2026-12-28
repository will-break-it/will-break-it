---
slug: software-architecture-review
title: "An independent software architecture review"
seoTitle: "Freelance Software Architect for Design Reviews"
description: "Get an independent review of a software decision before committing your team. I compare options, test the riskiest assumption and write down a plan."
lead: "You have two plausible designs and a release to ship. I work with the engineers who will maintain the system to find out which choice is easier to live with."
order: 5
updated: 2026-12-28
brief: architecture_review
related: [lace, leios]
cta: "Request a design review"
facts:
  stack: "TypeScript, Java, PostgreSQL, AWS, ADRs"
---

## Bring one decision

Should a growing service be split? Can a queue absorb the next peak? Do we need to replace a working system to onboard a new customer? Give me the question, a rough diagram and the constraint you cannot move.

## What happens in the review

I follow one real request through the system with your team. We look at the code, production measurements and what happens when a dependency is slow. I ask the people on call which parts they dread touching.

Then I pick the assumption most likely to change the decision. For a team considering an event stream, that might mean replaying a day’s anonymised traffic to see how quickly the new design catches up.

## What you take away

You get a short architecture decision record with the options, the evidence for my recommendation and the conditions that would change it. We agree on the first change, how to measure it and how to undo it. I can implement that first change with your team.

At [Lace](@work/lace), I led the move from repeated polling to events. For a decision involving several suppliers I can also [lead a technical workshop](@service/workshops).
