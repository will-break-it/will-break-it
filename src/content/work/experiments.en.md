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
related: [ai, distributed, workshops]
facts:
  role: "Design and implementation at Input Output Global"
  period: "2026"
  stack: "Rust, YAML, DSL, LLM"
  result: "Researchers ran their own repeatable tests across network builds"
---

## The problem with yesterday’s test

At Input Output Global we needed to compare network behaviour across node builds. A script tied to transaction IDs from the last run was little help once the network changed. And every new question put another script on an engineer’s desk.

## Keep the question, replace the IDs

I built a small language for describing an experiment in YAML. A test describes how transactions depend on one another. The runner resolves those references afresh on each network. We could keep the same scenario under version control and rerun it after a change.

A language model turns a question into a draft specification. Rust code checks the specification before the runner accepts it. The specification stays visible, so a researcher can see what the model understood and change it.

## What we measured

We measured how long transactions waited for inclusion, how the network resolved conflicts, how much work it processed and whether some participants consistently waited longer than others, also under adversarial traffic. The same test could run against different node versions under comparable load.

For example, do transactions from one region wait longer than others as load rises? We could compare runs through relays in Frankfurt, Virginia and Tokyo, then use the same specification to check the next node build.

## Who used it

Researchers and community members ran their own experiments on the public test network. Their findings helped inform the mainnet release and node deployment.

For teams building a tool like this, my first question is always the same. What should a colleague be able to repeat six months from now?
