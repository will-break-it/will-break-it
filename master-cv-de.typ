// Willi Wolff – Lebenslauf (Deutsch). Englische Fassung: master-cv.typ; beide gleich halten.
// Für Rollen in Softwareentwicklung und Solution-/Technical-Architektur, freiberuflich.
// Regeln: keine erfundenen Zahlen; kleinere Freelance-Kunden nach Branche, nicht namentlich;
// Target, Talanx, Amazon bleiben genannt. In Typst \~ für eine echte Tilde schreiben. Design A (Dez 2026): einspaltig, kurz.

#set document(title: "Willi Wolff – Lebenslauf – Software Engineer & Solution Architect", author: "Willi Wolff", keywords: ("Software Engineer", "Softwareentwickler", "Senior Software Engineer", "Solution Architect", "Solutions Architect", "Technical Architect", "Softwarearchitekt", "Gründer", "CTO", "Full Stack", "Backend", "Verteilte Systeme", "Eventgetriebene Architektur", "TypeScript", "Java", "Rust", "React", "Node.js", "PostgreSQL", "AWS", "AWS EC2", "Tailwind CSS", "KI", "LLM", "Claude", "MCP", "Berlin", "Remote"))
#set page(margin: (x: 1.6cm, y: 1.3cm))
#set text(font: ("Helvetica Neue", "Inter"), size: 9.4pt, fill: rgb("#1f2937"), lang: "de")
#set par(leading: 0.55em)
#set list(spacing: 0.5em)

#let accent = rgb("#0d9488")
#let muted = rgb("#6b7280")

#text(size: 22pt, weight: "bold")[Willi Wolff]
#v(-4pt)
#text(size: 10pt, fill: muted)[Senior Software Engineer · Solution & Technical Architect · Gründer]
#v(-2pt)
#text(size: 8.8pt, fill: muted)[Berlin · remote oder vor Ort · freiberuflich · Deutsch (Muttersprache), Englisch (fließend)] \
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


// === INHALT ===

#section("Profil")

Software-Architekt und Engineer mit über 10 Jahren Erfahrung mit Produktivsystemen, zweimal Gründer. Ich entwerfe verteilte, eventgetriebene Systeme, die unter Last und Angriffen halten müssen, baue sie selbst in TypeScript, Java und Rust und teste sie genau so, von Mainframe-Migrationen für Target und Talanx bis zu CIP-0164, dem Architekturstandard für Cardanos Durchsatz-Upgrade. Ich leite Workshops, die in Entscheidungen münden, für Amazon, die Cardano Foundation und Teams mehrerer Dienstleister, und baue LLM-Systeme in Produktion mit Claude und MCP.

#section("Kenntnisse")

#grid(columns: (106pt, 1fr), row-gutter: 5pt, column-gutter: 6pt,
  [*Sprachen*], [TypeScript, JavaScript, Java, Kotlin, Rust, Swift, Python, SQL, Haskell (Plutus), Cobol],
  [*Backend*], [Node.js, NestJS, Spring Boot, Vert.x, Django, Ruby on Rails, REST, gRPC, Server-Sent Events, Microservices, Background Worker],
  [*Frontend & Mobile*], [React, Next.js, Angular, Astro, Tailwind CSS, React Native, iOS (Swift, SwiftUI), Android (Kotlin, Jetpack Compose), WebAssembly, Web Worker, offline-first],
  [*Daten*], [PostgreSQL (Row-Level Security), Supabase, Redis, pgvector, Elasticsearch / ELK, Cloudflare KV, Chain-Indexing],
  [*Cloud & DevOps*], [AWS (EC2), Cloudflare Workers und Pages, Docker, Terraform, Ansible, GitHub Actions, CI/CD, Prometheus, Grafana, Linux],
  [*KI & LLM*], [Claude API, Claude Code, MCP-Server, Claude Skills, KI-Agenten, Structured Output, Embeddings, Vektorsuche, Whisper, Schutz vor Prompt Injection],
  [*Architektur*], [Systemdesign, verteilte Systeme, eventgetriebene Architektur, CQRS, Event Sourcing, API-Design, mandantenfähige SaaS, Mainframe-Modernisierung, Compilerbau, ADRs],
  [*Qualität & Sicherheit*], [TDD, Jest, E2E-Testarchitektur, Simulation, formale Verifikation, Spec-driven Development, Ende-zu-Ende-Verschlüsselung (AES-256-GCM), Secure Enclave, Key Management],
  [*Blockchain & P2P*], [Cardano (eUTxO), Plutus Smart Contracts, Wallets (CIP-30), Konsens- und Peer-to-Peer-Protokolle, byzantinische Fehlertoleranz, Stake Pools],
  [*Führung*], [Tech Lead für Teams von 4 bis 16, auch mit mehreren Dienstleistern und Offshore-Teams, Workshops, Stakeholder-Management, RFCs, Agile],
)

#section("Berufserfahrung")

#exp("Software Engineer & Architekt – Ouroboros Leios", "Okt 2026 – heute", [Input Output Global (IOG) · Auf Vertragsbasis])[
  #b[Bringe das Protokoll, das ich spezifiziert habe, von der Spezifikation zur Mainnet-Implementierung.]
  #b[*txflow* gebaut, ein Testframework mit eigener DSL: Specs prüfen auf jeder Node-Version Liveness, Fairness und Durchsatz unter Last. Ein LLM entwirft sie, Rust prüft sie; Testnet-Läufe der Community flossen ins Mainnet-Release.]
]

#exp("Freiberuflicher Software Engineer & Architekt", "2024 – heute", [Selbstständig, Berlin · als Pagebase 2024 – 2026])[
  #b[*Field Service, erneuerbare Energien:* Gemergte PRs pro Monat haben sich mit den Claude-Code-Skills, die ich mitentwickelt habe, ungefähr verdreifacht. Mandantenfähiges Portal mit Offline-App (Next.js, Supabase, PostgreSQL RLS); zuständig für Mandantentrennung und E2E-Tests.]
  #b[*KI-Eingang, M&A-Beratungshaus:* Claude erstellt HubSpot-Leads aus Deal-Teasern im Postfach.]
]

#exp("Technical Architect – Byzantine-resistentes PubSub", "Feb 2026 – Okt 2026", [Input Output Global (IOG) · Auf Vertragsbasis])[
  #b[4 Engineers und Forscher durch die formale Verifikation von SecureCyclon geführt; Prototyp aus der Spezifikation gebaut.]
]

#exp("Technical Architect – Ouroboros Leios", "Nov 2024 – Feb 2026", [Input Output Global (IOG) · Auf Vertragsbasis])[
  #b[Bis zu 12 Forscher und Engineers von drei Dienstleistern und unabhängige Experten geleitet; CIP-0164 verfasst, die öffentliche Architekturspezifikation, nach der die Implementierungsteams bauen. Die Dienstleister in Edinburgh zu einem Design-Workshop für die Cardano Foundation zusammengebracht.]
  #b[Protokoll mit großen Netzwerksimulationen auf selbst provisionierten AWS-EC2-Instanzen validiert; monatliche öffentliche Demos (je 5k+ Aufrufe).]
]

#exp("Technical Architect – Lace Wallet", "Nov 2022 – Nov 2024", [Input Output Global (IOG) · Auf Vertragsbasis · TypeScript, CQRS, AWS])[
  #b[Backend für Lace 1.0 eventgetrieben neu aufgebaut (Spitze \~50k Nutzer): 45~% weniger Latenz, über 60~% geringere Infrastrukturkosten.]
  #b[Chain-Indexer auf AWS: 2.000+ Transaktionen/s, Wallet-Sync unter 1 s. 7-köpfiges Team aus freiberuflichen Engineers und einem Dienstleister geführt, das Laces erste Einnahmequelle auslieferte.]
]

#exp("Solutions Architect", "Nov 2021 – Nov 2022", [Input Output Global (IOG) · Auf Vertragsbasis · Enterprise-Partner inkl. Amazon])[
  #b[Workshops für 100+ Amazon Engineers und Manager zu Ledger-Design und Node-Provisioning; danach unterstützte Amazon das Cloud-Deployment von Cardano-Knoten per Klick.]
]

#exp("Founding Engineer", "Feb 2020 – Nov 2021", [Mobility Data Lab, Berlin · Rust, Java, Vert.x])[
  #b[Over-the-Air-Updates und eine Echtzeit-ELK-Pipeline für Miles und Share Now; Pilot mit 20+ Fahrzeugen.]
]

#exp("Software Engineer → Lead Engineer", "Sep 2016 – Nov 2019", [Deloitte Consulting · Austin, TX → Ulm · ab Feb 2019 als Externer])[
  #b[Cobol nach Java migriert (Parser, AST, Codegenerierung) für Target und Talanx: 16~Mio. Zeilen, 6~Mio.~€ pro Jahr eingespart. Bis zu 16 Engineers geführt: eigenes Team plus zwei Dienstleister, darunter ein indisches Team, das ich für den Parser der proprietären Sprache ISA/IDM gewonnen habe.]
]

#exp("Mitgründer & CTO – CityXcape", "Feb 2015 – Sep 2016", [CityXcape Inc., San Francisco · Swift, Angular, Django])[
  #b[iOS-App, Web-App und Backend bis zum App-Store-Launch gebaut; \~150k € von Business Angels eingeworben.]
]

#section("Eigene Produkte")

#b[*Dump it!:* KI-Notizen mit Ende-zu-Ende-Verschlüsselung (Claude, pgvector, Whisper); 200+ Nutzer, 70~% wöchentliche Retention.]
#b[*AlwaysSandy:* Beachvolleyball-Netzwerk, React Native für Web, iOS und Android; 170.000+ Spielerprofile.]
#b[*Drip Dropz:* NFT-Marktplatz (React, TypeScript, Tailwind CSS, Plutus); 10k+ Angebote.]
#b[*Berlin Pool:* Cardano-Stake-Pool (Terraform, Ansible, Docker); 2.000+ Blöcke, 99,9~% Uptime.]

#section("Ausbildung")

*B.Sc. Informatik*, DHBW Stuttgart (2011–14) #h(14pt) *M.A. International Business*, Hult Intl. Business School, San Francisco (2014–15)
