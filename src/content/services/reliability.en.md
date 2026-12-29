---
slug: reliability-adversarial-testing
title: "Reliability and adversarial testing for distributed systems"
seoTitle: "Freelance Reliability and Adversarial Testing"
description: "Does your system still hold under load, conflicts and hostile traffic? I build tests you rerun on every release, with declared pass or fail expectations."
lead: "A release passed its unit tests, yet the network slowed down under real traffic. I write down the properties your users rely on and build tests that check them after every change."
order: 4.5
updated: 2026-12-29
brief: blockchain_distributed
related: [experiments, leios, lace]
cta: "Discuss a test suite"
facts:
  stack: "Rust, TypeScript, simulation, AWS EC2, declarative test specifications"
---

## Name the properties first

Which guarantees would hurt if they broke? Transactions keep making progress under load. No participant waits consistently longer than others. Conflicting requests resolve the same way every time. We write each one down as an expectation a run can pass or fail.

## Tests you can rerun on the next release

I describe each scenario as a specification, not a script tied to yesterday’s IDs. The same test then runs against a new build, a new configuration or another environment. Every run records the version, the schedule and the seed, so a colleague can repeat it months later.

Load is only half of it. I also test what a hostile participant could do: flood a queue with expensive work, withhold data or favour some traffic over other traffic.

## Where I’ve done this

At IOG I built [txflow](@work/experiments), a test framework for a public blockchain network that researchers and the community used to run their own experiments. On [Ouroboros Leios](@work/leios) I tested the protocol design in large network simulations on AWS before it was built. The [Lace](@work/lace) chain indexer was measured at more than 2,000 transactions per second.

You get the suite in your repository, a short guide to adding a scenario and the first report. If the results raise a design question, I can follow up with an [architecture review](@service/architecture).
