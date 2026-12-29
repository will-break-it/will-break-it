# Willi Wolff

Senior Software Engineer · Solution & Technical Architect · Founder

Berlin, Germany · German and English · contact@williwolff.com · [williwolff.com](https://williwolff.com/) · [LinkedIn](https://linkedin.com/in/wwolff) · [GitHub](https://github.com/will-break-it)

Other formats: [PDF](https://williwolff.com/willi-wolff-cv-en.pdf) · [JSON](https://williwolff.com/cv.json) · [Deutsch](https://williwolff.com/cv.de.md)

## Profile

Software architect and engineer with 10+ years in production systems, twice a founder. I design distributed, event-driven systems that must hold under load and attack, build them hands-on in TypeScript, Java and Rust and test them that way, from mainframe migrations for Target and Talanx to CIP-0164, the architecture standard for Cardano's throughput upgrade. I run workshops that turn into decisions, for Amazon, the Cardano Foundation and multi-vendor teams, and build LLM systems in production with Claude and MCP.

## Skills

- **Languages:** TypeScript, JavaScript, Java, Kotlin, Rust, Swift, Python, SQL, Haskell (Plutus), Cobol
- **Backend:** Node.js, NestJS, Spring Boot, Vert.x, Django, Ruby on Rails, REST, gRPC, server-sent events, microservices, background workers
- **Frontend & mobile:** React, Next.js, Angular, Astro, Tailwind CSS, React Native, iOS (Swift, SwiftUI), Android (Kotlin, Jetpack Compose), WebAssembly, web workers, offline-first
- **Data:** PostgreSQL (row-level security), Supabase, Redis, pgvector, Elasticsearch / ELK, Cloudflare KV, chain indexing
- **Cloud & DevOps:** AWS (EC2), Cloudflare Workers and Pages, Docker, Terraform, Ansible, GitHub Actions, CI/CD, Prometheus, Grafana, Linux
- **AI & LLM:** Claude API, Claude Code, MCP servers, Claude Skills, AI agents, structured output, embeddings, vector search, Whisper, prompt-injection-resistant design
- **Architecture:** System design, distributed systems, event-driven architecture, CQRS, event sourcing, API design, multi-tenant SaaS, mainframe modernisation, compilers, ADRs
- **Quality & security:** TDD, Jest, E2E test architecture, simulation, formal verification, spec-driven development, end-to-end encryption (AES-256-GCM), Secure Enclave, key management
- **Blockchain & P2P:** Cardano (eUTxO), Plutus smart contracts, wallets (CIP-30), consensus and peer-to-peer protocols, Byzantine fault tolerance, stake pools
- **Leadership:** Tech lead for teams of 4 to 16, including multi-vendor and offshore teams, workshops, stakeholder management, RFCs, Agile

## Experience

### Software Engineer & Architect – Ouroboros Leios

Input Output Global (IOG) · Contract · Oct 2026 – Present

- Taking the protocol I specified from specification to mainnet implementation.
- Built **txflow**, a test framework with its own DSL: specs rerun across node builds to check liveness, fairness and throughput under load. An LLM drafts them, Rust checks them; community testnet runs informed the mainnet release.

### Freelance Software Engineer & Architect

Self-employed, Berlin · as Pagebase 2024 – 2026 · 2024 – Present

- **Field service, renewable energy:** Merged PRs per month roughly tripled after the team adopted the Claude Code skills I co-wrote. Multi-tenant portal and offline app (Next.js, Supabase, PostgreSQL RLS); I own tenant isolation and E2E tests.
- **AI intake, M&A advisory firm:** Claude drafts HubSpot leads from emailed deal teasers.

### Technical Architect – Byzantine-resistant PubSub

Input Output Global (IOG) · Contract · Feb 2026 – Oct 2026

- Led 4 engineers and researchers through formal verification of SecureCyclon; built the prototype from the spec.

### Technical Architect – Ouroboros Leios

Input Output Global (IOG) · Contract · Nov 2024 – Feb 2026

- Led up to 12 researchers and engineers across three vendors and independent experts; authored CIP-0164, the public architecture spec implementation teams build against. Brought the vendors together in Edinburgh for a design workshop for the Cardano Foundation.
- Validated the protocol with large-scale network simulations on AWS EC2 instances I provisioned; monthly public demos (5k+ views each).

### Technical Architect – Lace Wallet

Input Output Global (IOG) · Contract · TypeScript, CQRS, AWS · Nov 2022 – Nov 2024

- Moved the backend to an event-driven design for Lace 1.0 (peak ~50k users): 45% lower latency, 60%+ lower infrastructure cost.
- Chain indexer on AWS: 2,000+ transactions/s, wallet sync under 1 s. Led a 7-person team of freelance engineers and one vendor that shipped Lace's first revenue feature.

### Solutions Architect

Input Output Global (IOG) · Contract · Enterprise partners incl. Amazon · Nov 2021 – Nov 2022

- Workshops for 100+ Amazon engineers and managers on ledger design and node provisioning; Amazon went on to support one-click cloud deployment of Cardano nodes.

### Founding Engineer

Mobility Data Lab, Berlin · Rust, Java, Vert.x · Feb 2020 – Nov 2021

- Over-the-air updates and a real-time ELK pipeline for Miles and Share Now; pilot with 20+ vehicles.

### Software Engineer → Lead Engineer

Deloitte Consulting · Austin, TX → Ulm · contractor from Feb 2019 · Sep 2016 – Nov 2019

- Migrated Cobol to Java (parser, AST, code generation) for Target and Talanx: 16M lines, €6M a year saved. Led up to 16 engineers: our own team plus two vendor teams, incl. an Indian vendor team I brought onto the parser for the proprietary ISA/IDM language.

### Co-Founder & CTO – CityXcape

CityXcape Inc., San Francisco · Swift, Angular, Django · Feb 2015 – Sep 2016

- Built the iOS app, web app and backend to App Store launch; raised ~€150k from angels.

## Own products

- **Dump it!:** AI notes with end-to-end encryption (Claude, pgvector, Whisper); 200+ users, 70% weekly retention.
- **AlwaysSandy:** beach volleyball network, React Native for web, iOS and Android; 170,000+ player profiles.
- **Drip Dropz:** NFT marketplace (React, TypeScript, Tailwind CSS, Plutus); 10k+ listings.
- **Berlin Pool:** Cardano stake pool (Terraform, Ansible, Docker); 2,000+ blocks, 99.9% uptime.

## Education

- **B.Sc. Computer Science** · DHBW Stuttgart · 2011 – 2014
- **M.A. International Business** · Hult Intl. Business School, San Francisco · 2014 – 2015

---

Last updated: 2026-12-29
