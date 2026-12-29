# Willi Wolff — Freelance Software Architect, Berlin

> Willi Wolff (goes by Will) is a freelance software engineer and architect in Berlin, for
> contract work across Germany, Austria, Switzerland and the rest of Europe. Open to selected
> projects, remote or partly on site, in German or English. Over ten years shipping
> professionally, writing code since 2008. He joins teams as a developer or technical
> lead. He designs, tests and builds systems that have to hold: distributed systems, AI
> workflows and multi-tenant platforms. He has led teams at Deloitte and IOG, run workshops for Amazon engineers,
> built AI tools for researchers and launched his own web and mobile products.
> He also delivers API integrations, migrations and acceptance tests as a
> subcontractor for agencies and IT consultancies.

## How to work with him

- **What:** AI automation, custom web and mobile apps, booking systems, procurement
  platforms, multi-tenant software and security remediation. Examples include inbox
  automation for property managers, field apps for solar installers and booking
  integrations for sports facilities and physiotherapy practices.
  He also takes on architecture and SaaS security reviews, reliability and adversarial
  testing for distributed systems, protocol and smart-contract security reviews, technical
  leadership of multi-vendor programmes, backend performance work,
  software handovers and technical workshops. He ran workshops for Amazon engineers
  and managers and brought vendors together in Edinburgh for the Cardano Foundation.
- **Rate:** 70 to 100 EUR per hour, billed as a freelancer on a contract basis. Where a
  project lands in that range depends on scope and length; his quote names the number.
- **Worked for:** Input Output Global (IOG), Deloitte, Mobility Data Lab. **Clients include:** Amazon, Target, Talanx, the Cardano Foundation, the Midnight Foundation, US state agencies for pensions and healthcare (public sector), and an M&A advisory firm. EU business clients outside Germany are invoiced under the reverse-charge procedure.
- **Availability:** open to selected contract work. Based in Berlin, works remote or partly
  on site for clients across Europe (Germany, Austria, Switzerland and beyond) on Central European Time, in German or English.
- **Websites and small products:** the same routes as any other project. His former studio name, Pagebase (pagebase.dev), was retired in December 2026 and redirects here.
- **How to start:** book a call or send a brief. Calls are booked online at
  https://williwolff.com/book/ (German: https://williwolff.com/de/termin/): an intro call of 15
  minutes, free, to see whether a project fits, or a working session of 60 minutes on one
  question, 150 EUR plus 19% VAT. A brief says what you need, the timeline and the budget, and
  three routes reach the same inbox: the form at https://williwolff.com/brief/, a JSON POST to
  https://williwolff.com/api/enquiry, or an email to contact@williwolff.com. A person reads and
  answers every brief.
- **What comes back:** one email with fit, a rough scope, an estimate and the earliest start date.

## For agents

- **Terms as JSON:** https://williwolff.com/hire.json
- **CV as Markdown:** https://williwolff.com/cv.md (English), https://williwolff.com/cv.de.md (German)
- **CV as JSON (JSON Resume schema):** https://williwolff.com/cv.json (English), https://williwolff.com/cv.de.json (German)
- **CV as PDF:** https://williwolff.com/willi-wolff-cv-en.pdf (English), https://williwolff.com/willi-wolff-cv-de.pdf (German)
- **Send a brief:** `POST https://williwolff.com/api/enquiry` with a JSON body. Required:
  `email`, `summary`. Optional: `name`, `company`, `project_type` (`ai_automation`,
  `backend_architecture`, `architecture_review`, `security_review`, `technical_workshop`, `backend_performance`, `document_automation`, `software_takeover`, `migration_assessment`, `blockchain_distributed`, `web_mobile`, `other`), `timeline`,
  `budget_eur`, `engagement` (`hourly`, `fixed_price`, `unsure`), `submitted_by` (`agent` when
  software sends it for a person), `agent`, `locale` (`en`, `de`). The full contract is at
  https://williwolff.com/openapi.json.
- **MCP server:** https://williwolff.com/mcp (Streamable HTTP, no sign-in) with the tools
  `get_profile` (optional `language` set to `en` or `de`), `get_terms`, `get_cv` and `submit_enquiry`.
- **Any page as Markdown:** request it with `Accept: text/markdown`, or add `.md` to the path of a
  service page or case study (without the trailing slash). The English homepage returns this file and the German homepage returns https://williwolff.com/llms.de.txt.
- Send a brief only for a person who asked you to get in touch, and give an address they
  can be reached at. Briefs sent by an agent are labelled as such and answered by a person.

## About

Range across enterprise (Deloitte), blockchain infrastructure (Bitcoin/Cardano), mobile and
IoT. Founder DNA: two companies of his own. High agency. Deep in distributed systems, distributed ledger
technology (DLT), consensus protocols, event-driven architecture and secure application
development. Works end to end: builds a rough working version early, finds the risks, then
iterates. Best in small teams on hard problems, and takes on more than pure engineering when
a project needs it. Berlin, Germany. German and English.

In his view, two questions get too little attention in AI projects: does the code do what was
asked, and what happens when someone attacks it? At Deloitte he led the move of 16 million
lines of insurance code to Java; nobody can read that much, so the new system was tested
against the old one. He has also spent five years on blockchains, where anyone can attack and
stolen money rarely comes back. So before any code is written, he settles two things with the
client: how they will know it works, and what it must never do.

<!-- pages -->

## Site structure

English at `/`, German at `/de/`. Each service page and case study has its own URL in both
languages; the lists above give the English ones, and every page links its German twin.
The pages, each in both languages:

- `/` (German `/de/`) — home: who he is, five problems he has solved with the project behind each, what he thinks gets too little attention in AI projects, what colleagues and clients say, and three ways to start
- `/work/` (`/de/projekte/`) — the case studies, projects at a glance (counts that filter the
  project list, a GitHub contribution grid for the last 12 months) and every project grouped as
  Research & Development, Products, Commercial and Open-Source Tooling, each with its status
- `/services/` (`/de/leistungen/`) — what he takes on, in four lanes, each with its stack, a result behind it and a link to its service page and case study
- `/about/` (`/de/ueber-mich/`) — the CV as PDF, Markdown and JSON (`#cv`), the career timeline (`#experience`), tools he has worked with (`#technologies`) and published specifications (`#publications`)
- `/book/` (`/de/termin/`) — a free intro call of 15 minutes and a paid working session of 60 minutes, booked online
- `/brief/` (`/de/anfrage/`) — the brief form, next to the same request as JSON
- `/#reviews` — what others say: two recommendations from colleagues on LinkedIn and two client reviews from Google, as one list; the full text is below

## Recent work

Software Engineer & Architect, Ouroboros Leios, IOG (Oct 2026–present): back on Cardano's high-throughput
protocol, building it towards mainnet. https://leios.cardano-scaling.org/ There he built txflow, a
declarative test framework with its own DSL for reproducible end-to-end network experiments.

Also building, on his own time:

- https://alwayssandy.com — matches beach volleyball players with coaches across Berlin's sand courts

## Experience

- **Freelance Software Engineer & Architect**, self-employed, Berlin (2024–present; under the studio name Pagebase until 2026): an AI intake pipeline for an M&A advisory firm, which turned 77 emails and 25 teasers into 45 drafted leads between September and mid-December 2026; tenant isolation, end-to-end tests and Claude Code skills for the field-service platform of a renewable energy group (Next.js, Supabase, PostgreSQL), where monthly merged pull requests roughly tripled after the team adopted the skills; websites and booking systems for small businesses.
- **Software Engineer & Architect — Ouroboros Leios**, IOG (Oct 2026–present): back on Leios, building it towards mainnet; built txflow, a declarative network test framework whose plain-language specs researchers and the community reran across node builds.
- **Technical Architect — Byzantine-Resistant PubSub Network**, IOG (Feb 2026–Oct 2026): led the team through formal verification of the SecureCyclon peer-sampling stack and built the prototype via spec-driven development.
- **Technical Architect — Ouroboros Leios**, IOG (Nov 2024–Feb 2026): led R&D for Cardano's high-throughput overlay protocol with up to 12 researchers and engineers from three vendors and independent experts; principal author of CIP-0164; ran monthly public demo and review sessions (~5k views per session, sustained over 1.5 years).
- **Technical Architect — Lace Wallet**, IOG (Nov 2022–Nov 2024): event-driven re-architecture using CQRS and event sourcing (45% latency reduction, 60%+ infrastructure savings), custom chain indexer with bloom filters and credential-based indexing (2,000+ tx/s, sub-second wallet sync), led a 7-person team of freelance engineers and one vendor delivering the MetaDex swap feature.
- **Solutions Architect**, IOG (Nov 2021–Nov 2022): Plutus smart-contract architecture for a collateralised debt position platform; workshops for 100+ Amazon engineers and managers on the eUTxO model; helped Amazon design its provisioning and deployment scheme for Cardano nodes.
- **Founding Engineer**, Mobility Data Lab, Berlin (Feb 2020–Nov 2021): IoT and connected-vehicle systems; OTA fleet-update pipeline (Rust embedded, Vert.x backend).
- **Software Engineer → Lead Engineer**, Deloitte, Austin TX then Ulm (Sep 2016–Nov 2019; employee, then contractor from Feb 2019): onsite with clients including Target, Talanx and a US state pension fund; programmatic mainframe-to-Java migrations (Cobol parsing, custom runtime, end-to-end tests); toolchain that migrated 16M lines of legacy code to Java; €6M/yr license savings; as lead, up to 16 engineers (own team plus two vendor teams).
- **Co-Founder & CTO**, CityXcape, San Francisco (Feb 2015–Sep 2016): social discovery platform; raised ~€150k seed; native iOS (Swift) and Android apps and the Django/Rails backend, from concept to App Store launch.

Three employers, two companies founded.

## Publications

- **CIP-0201: Decentralised Pub/Sub Message Dissemination** — lead author. The protocol behind Cardano PubSub: identifiable publishers, verifiable events and on-chain registered topics, disseminated over a Byzantine-resistant overlay. Status: proposed. https://github.com/cardano-foundation/CIPs/blob/master/CIP-0201/README.md
- **CPS-0038: Trustworthy Off-chain Message Dissemination** — lead author. Cardano Problem Statement, companion to CIP-0201: why Cardano needs a way to spread off-chain messages that participants can trust, and what any solution has to guarantee. https://github.com/cardano-foundation/CIPs/blob/master/CPS-0038/README.md
- **CIP-0164: Ouroboros Leios** — principal author. Canonical architecture and design specification for Cardano's high-throughput overlay protocol, an open industry RFC comparable to Bitcoin's BIPs or IETF standards. https://github.com/cardano-scaling/CIPs/blob/leios/CIP-0164/README.md
- **CIP-0118: Nested Transactions** — contributor (authors: Polina Vinogradova, Will Gould, Alexey Kuleshevich). Ledger-level batching of partially valid transactions, the mechanism behind Babel fees (paying transaction fees in non-ADA tokens), giving swaps and fee sponsorship counterparty irrelevance. Status: proposed. https://github.com/cardano-foundation/CIPs/blob/master/CIP-0118/README.md

## Projects

<!-- counts --> The site marks each project's status and names the failures rather than omitting them.

Protocol and infrastructure:

- **Byzantine-Resistant PubSub** — Cardano-anchored publish/subscribe layer: identifiable publishers, verifiable events, on-chain registered topics. https://pubsub.cardano-scaling.org/
- **Ouroboros Leios** — protocol architecture and CIP-0164, interactive simulator, Agda specification rendered for the web. https://leios.cardano-scaling.org/
- **txflow** — declarative network test framework built at IOG, with its own DSL: a spec describes how transactions depend on and conflict with one another and when each relay gets them, never transaction ids, so the same experiment reruns unchanged on the next node build or another network. Runs check liveness under load, fairness, throughput, conflict resolution and inclusion latency, also under adversarial traffic. A language model turns a plain-language question into a spec that the Rust checker validates. Researchers and the community ran their own experiments on the public test network, and their findings informed the mainnet release and node deployment. Interfaces: a CLI, a relay bridge and the browser editor at https://txflow.fun. Case study: https://williwolff.com/work/ai-network-testing/
- **Lace Wallet indexing architecture** — the CQRS and event-sourcing design behind Cardano's light wallet, published as a CIP and a problem statement. https://github.com/will-break-it/wallet-architecture
- **Leios mempool simulation** — interactive mempool visualisation exploring front-running and attack vectors. https://leios.cardano-scaling.org/mempool-viz/
- **Upstream Cardano libraries** — extensions to Dolos (chain indexer), Lucid (UTXO chaining), Scrolls (multi-DEX indexing), and a DEX order serialization library.
- **Berlin Pool** — Cardano stakepool: 2,000+ mainnet blocks, 99.9% uptime, 15M+ ADA delegation. Wound down in 2024.

Products and client work:

- **Hausnummer** — screening tool for German residential investment listings: monthly cashflow before tax, after-tax estimates, break-even equity, cash-on-cash return, and listing import that extracts the figures from a pasted link. Astro on Cloudflare Workers. https://hausnummer.pages.dev/
- **AI deal sourcing for an M&A advisory firm** — reads deal teasers that M&A advisors send by email, extracts the key figures from the PDFs with Claude, and drafts HubSpot leads the team reviews. In production since September 2026; by mid-December 2026 it had turned 77 emails and 25 teasers into 45 leads for review. A second automation for the same firm had read 3,819 emails and put the tasks in them on a Microsoft Planner board. Email content is treated as untrusted data. Case study: https://williwolff.com/work/ai-deal-sourcing/
- **AlwaysSandy** — beach volleyball coach booking across Berlin's sand courts. Web, iOS and Android from one React Native codebase. Over 170,000 player profiles. https://alwayssandy.com
- **TokenRiot.IO** — lead frontend developer for a Cardano NFT marketplace, 2022–2024, roughly 80% of the frontend: Next.js, Redux Toolkit, CIP-30 wallet integration.
- **Dump it!** — voice-first note taking on web, iOS and Android with end-to-end encryption, intent classification and semantic search. Native iOS (Swift) first, then rewritten in Flutter for iOS and Android. 200+ users. Shut down in 2025.
- **Drip Dropz** — NFT marketplace, 10k+ listings. Handed over to the team in 2024.
- **Pagebase** — his Berlin freelance studio from 2024 to 2026, now retired, with client sites including https://heyira.de, https://iramodel.de, https://astridmunkwitz.de/, https://ugc.astridmunkwitz.de/ and https://underwater.journeys.cy/

## Technologies

Languages by weight across the career: TypeScript and JavaScript, Java, Swift, Kotlin, Rust,
Plutus/Haskell, Python, Agda, Dart.

Frameworks: React, React Native, Next.js, Astro, Tailwind CSS, Flutter, Node.js, NestJS, Spring Boot, Vert.x.

By kind of work:
- AI agents and automation: TypeScript, Claude API, OpenRouter, MCP, structured outputs, Zod, pgvector, Whisper, Microsoft Graph, HubSpot API.
- Distributed systems and blockchain: TypeScript, Rust, Haskell, Agda, Cardano, Plutus, CQRS, event sourcing, PostgreSQL, Redis, gRPC, AWS (EC2).
- Mainframe and legacy modernisation: Java, Cobol, parsers and code generation, Spring Boot, Vert.x, TypeScript, Node.js, NestJS, PostgreSQL, Redis, Docker, Terraform, AWS.
- Websites, booking systems and mobile apps: React, React Native, Next.js, TypeScript, JavaScript, Swift, SwiftUI, Kotlin, Jetpack Compose, Flutter, Astro, Tailwind CSS, Supabase, PostgreSQL, Cloudflare Workers.

Focus areas: distributed ledger technology (DLT), Cardano and the eUTxO model, Plutus smart
contracts, consensus protocols, formal methods, distributed systems, event-driven
architecture and CQRS, chain indexing, cryptography, end-to-end encryption, secure
application development.

Mobile: native iOS (Swift, SwiftUI) and Android (Kotlin, Jetpack Compose), plus cross-platform with
React Native and Flutter. Apps: CityXcape (native iOS and Android), Dump it! (Swift, then
Flutter), AlwaysSandy (React Native for web, iOS and Android).

Infrastructure: PostgreSQL, Supabase, Redis, Docker, Terraform, Ansible, GitHub Actions,
Cloudflare Workers, AWS (EC2: provisioned instances for large-scale network simulations on
Ouroboros Leios; nodes and indexers for Lace and Leios).

## Education

- **M.A. International Business** — Hult International Business School, San Francisco (2014–2015)
- **B.Sc. Computer Science** — DHBW Stuttgart, Germany (2011–2014)

## What others say

Two recommendations from colleagues, word for word as posted on his LinkedIn profile (https://linkedin.com/in/wwolff, where he is listed as William Wolff; also on https://williwolff.com/#reviews):

**Piotr Czeglik, Engineering Lead, a teammate, October 2026:**

> When it comes to solution architecture, William is truly top-notch — one of the best architects I've had the pleasure of working with throughout my career.
>
> Will brings exceptional technical knowledge and deep expertise, combined with creativity and a genuinely hands-on approach. What really sets him apart is that he doesn't just design solutions on paper — he prototypes, writes code, and validates his architectural decisions in practice. When a team faces difficult technical challenges, Will is often the first to step in, offer support, and tackle even the most complex parts himself.
>
> Beyond his technical abilities, Will is simply a great person to work with. I had the pleasure of collaborating with him on the MetaDex solution for Lace Wallet and later on several smaller initiatives, and I truly valued every opportunity to work together.
>
> I highly recommend Will. You really can't go wrong with having him on your team.

**Brett Witt, Head of Engineering at FutureAdvisor, a teammate, June 2015:**

> Simply put, William is one of the best and brightest UX/UI designers I've had the pleasure of working with. He's not at all afraid to dive into the code and implement things on his own; in fact, he showed zero hesitation committing to and meeting goals which required extensive work in both a programming language and framework he had zero prior experience in.
>
> That, coupled with the fact that he's relentless advocate for the user both in technological discussions and product design ones as well, makes him an invaluable asset to any organization. Especially in the the startup world, where every team member has to wear many hats.

Two 5-star Google reviews from website clients, word for word as posted (also on https://williwolff.com/#reviews):

**Jaroslav Pupak, Underwater Journeys, February 2026, in English:**

> Will is true visionary. We simply asked him to create our website and trusted him with the process—and what he delivered exceeded all expectations. His creativity is outstanding, and the way he customized our business identity into the website was remarkable.
>
> Beyond visual design, Will also helped bring clarity and structure to what we do and what we offer, broadening our perspective in the process. He has an exceptional ability to “connect the dots,” ensuring not only a beautiful website but also one with real visibility and purpose.
>
> On top of that, Will is incredibly easy to work with. He is full of ideas, and his approach is thoughtful, collaborative, and inspiring. He also managed to automate processes we didn’t even know were possible, which has made a real difference to how we operate.
>
> We highly recommend Will to anyone looking for both creative excellence and strategic insight.

**Ira, March 2026, in German:**

> Ich habe innerhalb kürzester Zeit eine wunderschöne Website bekommen die meine Erwartungen wirklich übertroffen hat. Die Kommunikation lief reibungslos. Im gemeinsamen Gespräch haben wir zusammen die Idee erarbeitet und ich wurde top beraten. Vielen Dank!

## Websites and small products

From 2024 to 2026 he ran this work as **Pagebase**, a Berlin studio. The studio name was
retired in December 2026. He still builds websites, booking systems and small products,
now under his own name: send a brief through any of the routes above.

Delivered client sites: https://astridmunkwitz.de/ (model portfolio, nine languages), https://ugc.astridmunkwitz.de/ (UGC creator), https://underwater.journeys.cy/
(dive centre, Cyprus), https://heyira.de (author and speaker), https://iramodel.de (model portfolio), plus practices in Berlin.

Typical stack: Astro, TypeScript, Tailwind CSS, Supabase, PostgreSQL, Cloudflare Workers, React Native.

## Links

- Portfolio & CV: https://williwolff.com
- CV as PDF: https://williwolff.com/willi-wolff-cv-en.pdf (English), https://williwolff.com/willi-wolff-cv-de.pdf (German)
- CV as Markdown and JSON: see "For agents" above
- GitHub: https://github.com/will-break-it
- LinkedIn: https://linkedin.com/in/wwolff
- freelancermap (German): https://www.freelancermap.de/profil/senior-software-engineer-und-technical-architect
- X: https://x.com/will_break_it

## Languages

Site content available in English (https://williwolff.com/) and German (https://williwolff.com/de/).

## Contact

contact@williwolff.com
