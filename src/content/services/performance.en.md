---
slug: backend-performance
title: "Faster backends and lower cloud costs"
seoTitle: "Freelance Backend Performance and Cost Optimisation"
description: "Find out why your API is slowing down or your cloud bill is growing. I measure the bottleneck, implement a change and compare the results under load."
lead: "Customers wait longer, yet the infrastructure bill keeps climbing. Give me one slow operation and a target. I’ll trace where the time and money go."
order: 8
updated: 2026-12-28
brief: backend_performance
related: [lace, experiments]
cta: "Discuss a bottleneck"
facts:
  stack: "Node.js, PostgreSQL, Redis, AWS, event sourcing"
---

## Start with one number

For a checkout, the useful number might be how long the slowest five per cent of customers wait. For an import, it could be the cost of processing a thousand records. We agree on the measure and reproduce a representative workload.

## A case where most requests did nothing

The [Lace wallet backend](@work/lace) kept asking for changes even when nothing had happened. I led a redesign that followed the chain once and sent updates to the wallets concerned. Latency fell by 45% and infrastructure costs by more than 60%.

That result came from changing the work the system did. In your case a single database query, a cache policy or a queue may be enough.

## A test you can run again

I deliver a baseline, a ranked list of bottlenecks and a first change tested against the same workload. You keep the test and the before-and-after measurements. If the evidence points to a larger change, we can [review the architecture](@service/architecture) before committing to it.
