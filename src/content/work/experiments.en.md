---
slug: ai-network-testing
title: "From a question to a repeatable network test"
seoTitle: "AI-assisted network testing across releases"
description: "How I built txflow at IOG: AI turns a plain-language question into a checked, versioned test spec that researchers can read, change and rerun on every build."
lead: "If two nodes disagree, how long does it take them to converge? I built a framework where a researcher asks a question like that in plain words. AI turns it into a checked, versioned specification they can read and change, and the same test reruns on the next release."
order: 0
published: 2026-12-28
updated: 2026-12-29
brief: ai_automation
related: [reliability, ai, distributed]
facts:
  role: "Design and implementation at Input Output Global"
  period: "2026"
  stack: "Rust, YAML, DSL, LLM"
  result: "Researchers ran their own repeatable tests across network builds"
---

## The problem with yesterday’s test

A public blockchain network is critical infrastructure: people move value over it and expect it to keep working under heavy load and when some participants misbehave. At Input Output Global we needed to show that a new node build still had the properties users rely on. A script tied to transaction IDs from the last run was little help once the network changed. And every new question put another script on an engineer’s desk.

## Keep the question, replace the IDs

I built txflow, a test framework with its own small language for describing an experiment in YAML. A test describes how transactions depend on and conflict with one another, and which relay receives each one when. It names no transaction IDs: the runner resolves the references afresh on each network. We could keep the same scenario under version control and rerun it after every change.

A language model turns a question into a draft specification. Rust code checks the specification before the runner accepts it. The specification stays visible, so a researcher can see what the model understood and change it. A command-line tool, a relay bridge and a browser editor at [txflow.fun](https://txflow.fun) all work from the same specification.

## What it checks

- **Progress under load.** Do legitimate transactions keep landing in blocks while competing traffic fills the network?
- **Fairness.** Does a transaction submitted by a local client get ahead of one relayed by a peer? Do some transactions wait behind others at the head of the queue? Do transactions from one region wait longer as load rises?
- **Throughput and inclusion latency.** How much work the network processes, and how many slots a transaction waits before inclusion.
- **Conflict resolution.** Double spends and competing chains resolve the same way every time, and never with both halves of a conflict in one block.
- **Adversarial behaviour.** Scenarios for front-running, transactions withheld or passed on selectively, and relays acting together against honest traffic.

Runs went through relays in Frankfurt, Virginia and Tokyo. An experiment can declare its expectations, such as an inclusion bound in slots, and every run reports each one as pass or fail. Each run also records the node version, the network, the schedule, the seed and the tool version, so a colleague can repeat it months later.

## Who used it

Researchers and community members ran their own experiments on the public test network. Their findings helped inform the mainnet release and node deployment.

## What this means for your system

If your users rely on a system the way they rely on a payment network, you need more than a load test before each release. You need a suite of scenarios you rerun on every release to prove that the properties you care about still hold. My first question is always the same: what should a colleague be able to repeat six months from now? See [reliability and adversarial testing](@service/reliability) for how I would start.
