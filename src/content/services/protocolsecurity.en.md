---
slug: protocol-smart-contract-security-review
title: "Protocol and smart-contract security review"
seoTitle: "Freelance Protocol and Smart Contract Security"
description: "Review a peer-to-peer protocol or eUTxO smart contracts before launch. I check the security properties, model the attacks and test the ones that matter."
lead: "Your protocol works when everyone behaves. What happens when a peer lies, a block producer reorders transactions or a contract is called in an order nobody planned? I review that with you."
order: 6.5
updated: 2026-12-29
brief: security_review
related: [leios, experiments]
cta: "Request a protocol review"
facts:
  stack: "Formal verification, Agda, Haskell, Plutus, eUTxO, simulation"
---

## Start from the properties

We write down what must hold: a peer cannot be isolated, a message comes from the publisher it names, a contract never releases collateral early. Then we look for the cheapest way to break each one.

## How I review

For protocols I read the specification and the implementation side by side and note where they differ. Where a property is subtle, I check it formally or in a simulation. For smart contracts I follow each validator through the transactions that spend it, including the ones an attacker would build.

Ordering attacks get their own pass. Can someone see a transaction in the mempool and get ahead of it? Does it pay to withhold or delay data?

## Where I’ve done this

At IOG I took a team of engineers and researchers through the formal verification of the SecureCyclon peer-sampling protocol stack, and I investigated front-running and MEV on [Ouroboros Leios](@work/leios) through mempool analysis and simulation. Earlier I designed the Plutus contract stack for a collateralised debt position platform on Cardano.

You get prioritised findings, each with the property it breaks, a way to reproduce it and a proposed fix. For repeatable checks after the fix, see [reliability and adversarial testing](@service/reliability).
