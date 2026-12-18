// Willi Wolff – CV (English). German version: master-cv-de.typ; keep both in step.
// Aimed at software engineering and solution/technical architect roles, permanent or contract.
// Rules: no invented metrics; smaller freelance clients by industry, not by name;
// Target, Walmart, Amazon stay named. In Typst write \~ for a literal tilde.

#set document(title: "Willi Wolff – CV – Software Engineer & Solution Architect", author: "Willi Wolff", keywords: ("Software Engineer", "Senior Software Engineer", "Staff Engineer", "Solution Architect", "Solutions Architect", "Technical Architect", "Software Architect", "Founder", "CTO", "Full Stack", "Backend", "Distributed Systems", "Event-driven Architecture", "TypeScript", "Java", "Rust", "React", "Node.js", "PostgreSQL", "AWS", "AWS EC2", "Tailwind CSS", "AI", "LLM", "Claude", "MCP", "Berlin", "Remote"))
#set page(margin: (x: 1.3cm, top: 0.8cm, bottom: 0.7cm))
#set text(font: ("Helvetica Neue", "Inter"), size: 8.9pt, fill: rgb("#1f2937"))
#set par(justify: true, leading: 0.5em)

#let accent = rgb("#0d9488")
#let muted = rgb("#6b7280")

#align(center)[
  #text(size: 22pt, weight: "bold", tracking: 0.5pt)[WILLI WOLFF]
  #v(2pt)
  #text(size: 10pt, fill: muted)[Senior Software Engineer · Solution Architect · Technical Architect · Founder]
  #v(4pt)
  #text(size: 9pt, fill: muted)[Berlin, Germany · remote or on-site (Berlin, Munich, Europe) · permanent or contract · German (native), English (fluent)]
  #v(2pt)
  #link("mailto:contact@williwolff.com")[#text(size: 9pt, fill: accent)[contact\@williwolff.com]] #h(6pt) #link("https://williwolff.com")[#text(size: 9pt, fill: accent)[williwolff.com]] #h(6pt) #link("https://linkedin.com/in/wwolff")[#text(size: 9pt, fill: accent)[linkedin.com/in/wwolff]] #h(6pt) #link("https://github.com/will-break-it")[#text(size: 9pt, fill: accent)[github.com/will-break-it]]
]

#let section(title) = {
  v(5pt)
  line(length: 100%, stroke: 0.3pt + rgb("#e5e7eb"))
  v(4pt)
  text(size: 9pt, weight: "bold", fill: accent, tracking: 1pt)[#upper(title)]
  v(3pt)
}

#let exp(title, date, company, body) = {
  v(3pt)
  grid(columns: (1fr, auto), text(weight: "bold", size: 10pt)[#title], text(fill: muted, size: 9pt)[#date])
  text(size: 9pt, fill: muted, style: "italic")[#company]
  v(2pt)
  body
}

#let b(content) = {
  list(marker: text(fill: accent)[•], indent: 0pt, body-indent: 6pt, spacing: 0.5em, content)
}


// === CONTENT ===

#section("Profile")

Software engineer and solution architect with 10+ years of building production systems, and twice a founder. I design distributed, event-driven systems and build them hands-on in TypeScript, Java and Rust: from mainframe migrations for Target, Walmart and a German insurer (16M lines of Cobol, €6M per year saved) to the Lace wallet backend (45% lower latency, 60%+ lower infrastructure cost) and CIP-0164, the public architecture standard for Cardano's throughput upgrade. Today I am engineer and architect on that protocol at Input Output (IOG) and, through my own studio, build LLM systems in production with Claude, MCP servers and Claude Skills. I ship a first version early, surface the risks and stay until it runs.

#section("Technical skills")

#grid(columns: (92pt, 1fr), column-gutter: 4pt, row-gutter: 4pt,
  [*Languages*], [TypeScript (expert), JavaScript, Java, Kotlin, Rust, Swift, Python, SQL, Haskell (Plutus), Cobol (migration)],
  [*Backend & APIs*], [Node.js, NestJS, Spring Boot, Vert.x, Django, Ruby on Rails, REST, gRPC, server-sent events, microservices, background workers],
  [*Frontend & mobile*], [React, Next.js, Angular, Astro, Tailwind CSS, React Native, iOS (Swift, SwiftUI), Android (Kotlin, Jetpack Compose), WebAssembly, web workers, offline-first apps],
  [*Data & storage*], [PostgreSQL (row-level security), Supabase, Redis, pgvector, Elasticsearch / ELK stack, Cloudflare KV, chain indexing (bloom filters)],
  [*Cloud & DevOps*], [AWS (EC2 provisioning), Cloudflare Workers and Pages, Docker, Terraform, Ansible, GitHub Actions, CI/CD, Prometheus, Grafana, Linux, node operations],
  [*AI & LLM*], [LLM applications in production, Claude API, Claude Code, MCP servers, Claude Skills, AI agents, structured output with schema validation, embeddings and vector search, Whisper, prompt-injection-safe design; Microsoft Graph and HubSpot integration],
  [*Architecture*], [Solution and technical architecture, system design, distributed systems, event-driven architecture, CQRS, event sourcing, API design, multi-tenant SaaS, legacy and mainframe modernisation, compilers (parser, AST, code generation), architecture decision records],
  [*Quality & security*], [TDD, Jest, E2E test architecture, simulation-based validation, formal verification, spec-driven development; end-to-end encryption (Diffie-Hellman, AES-256-GCM), Secure Enclave, key management],
  [*Blockchain & P2P*], [Cardano (eUTxO), Plutus smart contracts, wallets (CIP-30), consensus and peer-to-peer protocols, Byzantine fault tolerance, stake pool operations],
  [*Leadership*], [Tech lead for teams of 4 to 20, offshore coordination, workshops and enablement, stakeholder management, RFCs and specifications, Agile],
)

#section("Experience")

#exp("Software Engineer & Architect – Ouroboros Leios", "Oct 2026 – Present", [Input Output Global (IOG) · Contract · Cardano blockchain protocol])[
  #b[Back on the throughput protocol I specified as architect (below), taking it from specification towards mainnet implementation.]
]

#exp("Freelance Software Engineer & Architect", "2024 – Present", [Self-employed, Berlin · as Pagebase 2024 – 2026 · AI automation, web and mobile apps · TypeScript, Claude, Supabase])[
  #b[*AI intake automation, private equity firm:* About 24 deal leads a month were typed into HubSpot by hand. I built a pipeline that reads the mailbox (Microsoft Graph), has Claude extract structured data checked against a schema, and writes HubSpot lead drafts for human review and cards on a Microsoft Planner board; email content is treated as data, never as instructions. Since Sep 2026: 45 leads from 77 emails and 25 teasers; 3,819 emails in 2,012 conversations triaged into 726+ Planner cards.]
  #b[*Field service platform, renewable energy group (solar, battery storage):* One of 6 developers on a multi-tenant field service portal and offline technician app (Next.js, Supabase, PostgreSQL row-level security). I own tenant isolation, role checks and the E2E test architecture (193 merged PRs since Sep 2026). Co-authored the team's Claude Code skills; after the team adopted them, merged PRs per month rose 3.5x (98 in Sep, 346 in Oct). Also built MCP servers and Claude Skills for the group's battery-management software (TypeScript, Rust).]
]

#exp("Technical Architect – Byzantine-resistant PubSub", "Feb 2026 – Oct 2026", [Input Output Global (IOG) · Contract · Peer-to-peer networking])[
  #b[A published peer-sampling protocol had to be proven safe before anything was built on it. I led 4 engineers and researchers through formal verification of the SecureCyclon stack and built the prototype from the specification (spec-driven development).]
]

#exp("Technical Architect – Ouroboros Leios", "Nov 2024 – Feb 2026", [Input Output Global (IOG) · Contract · Protocol design, simulation, technical writing])[
  #b[*Research to roadmap:* Open research had no implementable plan. I led 8 researchers and engineers and authored CIP-0164, the public architecture specification with concrete parameters that implementation teams now build against.]
  #b[*Risk before mainnet:* Validated protocol behaviour with large-scale network simulations on AWS EC2 instances I provisioned, kept a decision log of architectural choices and ran a week-long on-site workshop that closed open research questions. Technical point of contact in monthly public demos (5k+ views per session over 1.5 years).]
]

#exp("Technical Architect – Lace Wallet", "Nov 2022 – Nov 2024", [Input Output Global (IOG) · Contract · Fintech / crypto wallet · TypeScript, CQRS, event sourcing, AWS])[
  #b[*Re-architecture:* The polling backend got slower and costlier with every user. I moved it to an event-driven design (CQRS, event sourcing) and took it live for the public Lace 1.0 launch (\~10k users at launch, peak \~50k): 45% lower latency, 60%+ lower infrastructure cost.]
  #b[*Indexer:* Built a chain indexer on AWS (bloom filters, credential-based indexing): 2,000+ transactions per second ingest, wallet sync in under 1 second.]
  #b[*Delivery:* Led a 7-person cross-functional team (3 frontend, 2 backend, 1 QA, 1 PM) that shipped the MetaDex swap feature, Lace's first revenue stream; my sync and transaction libraries became the standard across teams.]
]

#exp("Solutions Architect", "Nov 2021 – Nov 2022", [Input Output Global (IOG) · Contract · Enterprise partners incl. Amazon · Plutus, Haskell])[
  #b[Helped Amazon design its provisioning and deployment scheme for Cardano and Midnight nodes, groundwork for its planned one-click node deployments; trained 100+ Amazon engineers on the eUTxO model, smart contracts and dApp patterns; designed a complete Plutus smart-contract stack for a collateralised debt position platform.]
]

#exp("Senior Software Engineer", "Feb 2020 – Nov 2021", [Mobility Data Lab, Berlin · Connected vehicles / IoT · Rust (embedded), Java, Vert.x, ELK])[
  #b[Built the over-the-air update pipeline (Rust embedded, Vert.x backend, rollback) and a real-time ELK data pipeline for the car-sharing services Miles and Share Now; launched the pilot in production with 20+ vehicles.]
]

#exp("Software Engineer → Lead Engineer", "Sep 2016 – Nov 2019", [Deloitte Consulting · Austin, TX → Ulm, Germany · Insurance, pensions, retail · Java, Cobol, compilers])[
  #b[*Mainframe modernisation:* Decades-old Cobol and legacy-DSL systems cost high licence fees. On-site with Target, Walmart, a German insurer and a US state pension fund, I built programmatic migrations to Java (parser → AST → code generation, custom runtime, end-to-end tests): 16M lines migrated, €6M per year in licence costs saved for the insurer.]
  #b[*Leadership:* 2 production go-lives (German insurer, US pension agency); promoted to lead within 24 months; grew the team from 3 to 20 engineers, incl. offshore teams in India.]
]

#exp("Co-Founder & CTO – CityXcape", "Feb 2015 – Sep 2016", [CityXcape Inc., San Francisco · Social discovery app for exploring cities · Swift, Angular, Django, Rails])[
  #b[Built the native iOS app, the first web app (Angular) and the backend from concept to App Store launch; raised \~€150k from angel investors; led 2 to 3 contract developers.]
]

#section("Founder projects & own products")

#b[*Dump it!* (iOS, Android, web): AI note-taking with end-to-end encryption; Claude for intent, pgvector for semantic search, Whisper for speech; event-sourced, offline-first. 200+ users, 70% weekly retention.]
#b[*AlwaysSandy:* Beach volleyball network, one React Native codebase for web, iOS and Android; 170,000+ player profiles. *txflow.fun:* an LLM turns plain-language Cardano transaction flows into a DSL spec that Rust/WebAssembly validates, run deterministically on relays in 3 regions.]
#b[*Drip Dropz:* NFT marketplace on Cardano (React, TypeScript, Tailwind CSS, Plutus): 10k+ listings, first revenue within 48 hours. *Berlin Pool:* Cardano stake pool (Terraform, Ansible, Docker): 2,000+ mainnet blocks, 99.9% uptime.]

#section("Education")

*B.Sc. Computer Science*, DHBW Stuttgart (2011–14) · *M.A. International Business*, Hult Intl. Business School, San Francisco (2014–15)
