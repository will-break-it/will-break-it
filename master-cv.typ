// Willi Wolff – CV (English). German version: master-cv-de.typ; keep both in step.
// Aimed at software engineering and solution/technical architect roles, freelance or contract.
// Rules: no invented metrics; smaller freelance clients by industry, not by name;
// Target, Talanx, Amazon stay named. In Typst write \~ for a literal tilde. Design A (Dec 2026): one column, short.

#set document(title: "Willi Wolff – CV – Software Engineer & Solution Architect", author: "Willi Wolff", keywords: ("Software Engineer", "Senior Software Engineer", "Staff Engineer", "Solution Architect", "Solutions Architect", "Technical Architect", "Software Architect", "Founder", "CTO", "Full Stack", "Backend", "Distributed Systems", "Event-driven Architecture", "TypeScript", "Java", "Rust", "React", "Node.js", "PostgreSQL", "AWS", "AWS EC2", "Tailwind CSS", "AI", "LLM", "Claude", "MCP", "Berlin", "Remote"))
#set page(margin: (x: 1.6cm, y: 1.3cm))
#set text(font: ("Helvetica Neue", "Inter"), size: 9.4pt, fill: rgb("#1f2937"))
#set par(leading: 0.55em)
#set list(spacing: 0.5em)

#let accent = rgb("#0d9488")
#let muted = rgb("#6b7280")

#text(size: 22pt, weight: "bold")[Willi Wolff]
#v(-4pt)
#text(size: 10pt, fill: muted)[Senior Software Engineer · Solution & Technical Architect · Founder]
#v(-2pt)
#text(size: 8.8pt, fill: muted)[Berlin · remote or on-site · freelance / contract · German (native), English (fluent)] \
#text(size: 8.8pt, fill: accent)[#link("mailto:contact@williwolff.com")[contact\@williwolff.com] #h(10pt) #link("https://williwolff.com")[williwolff.com] #h(10pt) #link("https://linkedin.com/in/wwolff")[linkedin.com/in/wwolff] #h(10pt) #link("https://github.com/will-break-it")[github.com/will-break-it]]

#let section(title) = {
  v(10pt)
  text(size: 8.5pt, weight: "bold", fill: accent, tracking: 1.2pt)[#upper(title)]
  v(-4pt)
  line(length: 100%, stroke: 0.4pt + rgb("#d1d5db"))
  v(2pt)
}

#let exp(title, date, company, body) = {
  v(5pt)
  block(breakable: false)[
    #grid(columns: (1fr, auto), text(weight: "bold", size: 10pt)[#title], text(fill: muted, size: 8.8pt)[#date])
    #v(-5pt)
    #text(fill: muted, size: 8.8pt)[#company]
    #v(-3pt)
    #body
  ]
}

#let b(content) = {
  list(marker: text(fill: accent)[–], body-indent: 5pt, content)
}


// === CONTENT ===

#section("Profile")

Software architect and engineer with 10+ years in production systems, twice a founder. I design distributed, event-driven systems that must hold under load and attack, build them hands-on in TypeScript, Java and Rust and test them that way, from mainframe migrations for Target and Talanx to CIP-0164, the architecture standard for Cardano's throughput upgrade. I run workshops that turn into decisions, for Amazon, the Cardano Foundation and multi-vendor teams, and build LLM systems in production with Claude and MCP.

#section("Skills")

#grid(columns: (95pt, 1fr), row-gutter: 5pt, column-gutter: 6pt,
  [*Languages*], [TypeScript, JavaScript, Java, Kotlin, Rust, Swift, Python, SQL, Haskell (Plutus), Cobol],
  [*Backend*], [Node.js, NestJS, Spring Boot, Vert.x, Django, Ruby on Rails, REST, gRPC, server-sent events, microservices, background workers],
  [*Frontend & mobile*], [React, Next.js, Angular, Astro, Tailwind CSS, React Native, iOS (Swift, SwiftUI), Android (Kotlin, Jetpack Compose), WebAssembly, web workers, offline-first],
  [*Data*], [PostgreSQL (row-level security), Supabase, Redis, pgvector, Elasticsearch / ELK, Cloudflare KV, chain indexing],
  [*Cloud & DevOps*], [AWS (EC2), Cloudflare Workers and Pages, Docker, Terraform, Ansible, GitHub Actions, CI/CD, Prometheus, Grafana, Linux],
  [*AI & LLM*], [Claude API, Claude Code, MCP servers, Claude Skills, AI agents, structured output, embeddings, vector search, Whisper, prompt-injection-resistant design],
  [*Architecture*], [System design, distributed systems, event-driven architecture, CQRS, event sourcing, API design, multi-tenant SaaS, mainframe modernisation, compilers, ADRs],
  [*Quality & security*], [TDD, Jest, E2E test architecture, simulation, formal verification, spec-driven development, end-to-end encryption (AES-256-GCM), Secure Enclave, key management],
  [*Blockchain & P2P*], [Cardano (eUTxO), Plutus smart contracts, wallets (CIP-30), consensus and peer-to-peer protocols, Byzantine fault tolerance, stake pools],
  [*Leadership*], [Tech lead for teams of 4 to 16, including multi-vendor and offshore teams, workshops, stakeholder management, RFCs, Agile],
)

#section("Experience")

#exp("Software Engineer & Architect – Ouroboros Leios", "Oct 2026 – Present", [Input Output Global (IOG) · Contract])[
  #b[Taking the protocol I specified from specification to mainnet implementation.]
  #b[Built *txflow*, a test framework with its own DSL: specs rerun across node builds to check liveness, fairness and throughput under load. An LLM drafts them, Rust checks them; community testnet runs informed the mainnet release.]
]

#exp("Freelance Software Engineer & Architect", "2024 – Present", [Self-employed, Berlin · as Pagebase 2024 – 2026])[
  #b[*Field service, renewable energy:* Merged PRs per month roughly tripled after the team adopted the Claude Code skills I co-wrote. Multi-tenant portal and offline app (Next.js, Supabase, PostgreSQL RLS); I own tenant isolation and E2E tests.]
  #b[*AI intake, M&A advisory firm:* Claude drafts HubSpot leads from emailed deal teasers.]
]

#exp("Technical Architect – Byzantine-resistant PubSub", "Feb 2026 – Oct 2026", [Input Output Global (IOG) · Contract])[
  #b[Led 4 engineers and researchers through formal verification of SecureCyclon; built the prototype from the spec.]
]

#exp("Technical Architect – Ouroboros Leios", "Nov 2024 – Feb 2026", [Input Output Global (IOG) · Contract])[
  #b[Led up to 12 researchers and engineers across three vendors and independent experts; authored CIP-0164, the public architecture spec implementation teams build against. Brought the vendors together in Edinburgh for a design workshop for the Cardano Foundation.]
  #b[Validated the protocol with large-scale network simulations on AWS EC2 instances I provisioned; monthly public demos (5k+ views each).]
]

#exp("Technical Architect – Lace Wallet", "Nov 2022 – Nov 2024", [Input Output Global (IOG) · Contract · TypeScript, CQRS, AWS])[
  #b[Moved the backend to an event-driven design for Lace 1.0 (peak \~50k users): 45% lower latency, 60%+ lower infrastructure cost.]
  #b[Chain indexer on AWS: 2,000+ transactions/s, wallet sync under 1 s. Led a 7-person team of freelance engineers and one vendor that shipped Lace's first revenue feature.]
]

#exp("Solutions Architect", "Nov 2021 – Nov 2022", [Input Output Global (IOG) · Contract · Enterprise partners incl. Amazon])[
  #b[Workshops for 100+ Amazon engineers and managers on ledger design and node provisioning; Amazon went on to support one-click cloud deployment of Cardano nodes.]
]

#exp("Founding Engineer", "Feb 2020 – Nov 2021", [Mobility Data Lab, Berlin · Rust, Java, Vert.x])[
  #b[Over-the-air updates and a real-time ELK pipeline for Miles and Share Now; pilot with 20+ vehicles.]
]

#exp("Software Engineer → Lead Engineer", "Sep 2016 – Nov 2019", [Deloitte Consulting · Austin, TX → Ulm · contractor from Feb 2019])[
  #b[Migrated Cobol to Java (parser, AST, code generation) for Target and Talanx: 16M lines, €6M a year saved. Led up to 16 engineers: our own team plus two vendor teams, incl. an Indian vendor team I brought onto the parser for the proprietary ISA/IDM language.]
]

#exp("Co-Founder & CTO – CityXcape", "Feb 2015 – Sep 2016", [CityXcape Inc., San Francisco · Swift, Angular, Django])[
  #b[Built the iOS app, web app and backend to App Store launch; raised \~€150k from angels.]
]

#section("Own products")

#b[*Dump it!:* AI notes with end-to-end encryption (Claude, pgvector, Whisper); 200+ users, 70% weekly retention.]
#b[*AlwaysSandy:* beach volleyball network, React Native for web, iOS and Android; 170,000+ player profiles.]
#b[*Drip Dropz:* NFT marketplace (React, TypeScript, Tailwind CSS, Plutus); 10k+ listings.]
#b[*Berlin Pool:* Cardano stake pool (Terraform, Ansible, Docker); 2,000+ blocks, 99.9% uptime.]

#section("Education")

*B.Sc. Computer Science*, DHBW Stuttgart (2011–14) #h(14pt) *M.A. International Business*, Hult Intl. Business School, San Francisco (2014–15)
