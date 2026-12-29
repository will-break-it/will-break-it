---
slug: mainframe-legacy-modernisation
title: "Mainframe and legacy modernisation"
seoTitle: "Freelance Architect: Legacy & Mainframe Migration"
description: "Freelance architect in Berlin for mainframe and legacy migration. Led the move of 16 million lines of mainframe code to Java for the German insurer Talanx."
lead: "Core systems on a mainframe or in a language nobody learns any more, moved to a current platform step by step. As lead engineer I ran the migration of 16 million lines of mainframe code to Java for the German insurer Talanx. It saves Talanx 6 million EUR a year in licence costs."
order: 25
updated: 2026-12-28
brief: migration_assessment
cta: "Request an assessment"
related: [deloitte, lace]
facts:
  stack: "Java, Cobol, parsers and code generation, Spring Boot, Vert.x, TypeScript, Node.js, NestJS, PostgreSQL, Redis, Docker, Terraform, AWS"
proof:
  - label: "Deloitte's application modernization platform"
    href: "https://www.deloitte.com/us/en/services/consulting/services/application-modernization-platform.html"
  - label: "Wallet indexing architecture, published as a CIP and a problem statement"
    href: "https://github.com/will-break-it/wallet-architecture"
---

## What does a mainframe migration cost?

Lines of code tell me little about the cost. I look at the interfaces other teams depend on, the overnight jobs, the test data we can compare and how long both systems must run in parallel. I separate the cost of the assessment, the implementation and the years of operation that follow.

For example, if we agree on 40 hours to assess one subsystem, my published rate gives a budget of **€2,800–€4,000 for that assessment alone**. The implementation estimate comes after we have tested the hardest assumption. The €6 million in the [insurance project](@work/deloitte) was an annual saving on licences.

## How long will it take?

I start with a single business process. We run the old and new implementations against the same inputs, count the differences and record the effort to resolve them. That gives us a basis for estimating comparable work. The release calendar and the time needed to validate a full business cycle can matter more than the speed of translation.

## What stays and what moves?

Consider a hypothetical insurance system. I would keep a stable external interface, translate a well-tested premium calculation to Java and replace an obsolete input screen. For the pilot I would choose the calculation and compare the results down to the cent. A rewrite makes more sense where the business rules themselves are changing.

To start, tell me the platform, the decision deadline and what would make a switch too risky. I’ll outline a first assessment and the evidence you would need to proceed.

## What I take on

- **An assessment first.** I read the system as it is and write down which parts can be translated by machine, which should be replaced and which should stay, with effort and risk for each.
- **Translation to Java by machine.** Parser, code generator and a runtime that keeps the old behaviour, so the business does not notice the change.
- **Replacement in steps.** One part after another moves to new services in Java or TypeScript while the system stays in production.
- **Proof that the new system does what the old one did.** End-to-end tests compare both before anything is switched over.
- **Technical lead** for your team and your suppliers until the new system is in production.

## How I work

I start with the system as it is: the code, the data and the incidents. Then I write one design that others can argue with, and build the riskiest part first. Old and new run side by side and are compared before anything is switched over.

## Where I have done this

- **Deloitte, for Talanx.** As lead engineer I ran the programmatic migration of 16 million lines of mainframe code to Java. It saves Talanx 6 million EUR a year in licence costs. I led up to 16 engineers: our own team plus two vendor teams.
- **Deloitte, for a US state pension fund and social security agency, and Target.** Mainframe-to-Java migrations with Cobol parsing, a custom runtime and end-to-end tests, including a second production go-live.
- **Lace wallet, IOG.** A younger system that had reached its limits. I led the re-architecture of the backend from polling to events: 45% lower latency and over 60% lower infrastructure cost, in production for the public Lace 1.0 launch.

The Deloitte work was in teams, as an employee and from February 2019 as a contractor. I name it because the same skills apply to contract work today.

## When I am a good fit

You run a core system that only a few people still understand. Its licences or its platform are running out, and a mistake would be expensive.
