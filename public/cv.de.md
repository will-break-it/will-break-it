# Willi Wolff

Senior Software Engineer · Solution Architect · Technical Architect · Gründer

Berlin, Deutschland · Deutsch und Englisch · contact@williwolff.com · [williwolff.com](https://williwolff.com/) · [LinkedIn](https://linkedin.com/in/wwolff) · [GitHub](https://github.com/will-break-it)

Weitere Formate: [PDF](https://williwolff.com/willi-wolff-cv-de.pdf) · [JSON](https://williwolff.com/cv.de.json) · [English](https://williwolff.com/cv.md)

## Profil

Software Engineer und Solution Architect mit über 10 Jahren Erfahrung mit Produktivsystemen, zweimal Gründer. Ich entwerfe verteilte, eventgetriebene Systeme und baue sie selbst in TypeScript, Java und Rust: von Mainframe-Migrationen für Target, Walmart und einen deutschen Versicherer (16 Mio. Zeilen Cobol, 6 Mio. € pro Jahr eingespart) über das Lace-Wallet-Backend (45 % weniger Latenz, über 60 % geringere Infrastrukturkosten) bis zu CIP-0164, dem öffentlichen Architekturstandard für Cardanos Durchsatz-Upgrade. Heute arbeite ich an diesem Protokoll bei Input Output (IOG) und baue mit meinem Studio LLM-Systeme in Produktion (Claude, MCP-Server, Claude Skills). Ich liefere früh, benenne Risiken und bleibe, bis es läuft.

## Technische Kenntnisse

- **Sprachen:** TypeScript (Experte), JavaScript, Java, Kotlin, Rust, Swift, Python, SQL, Haskell (Plutus), Cobol
- **Backend & APIs:** Node.js, NestJS, Spring Boot, Vert.x, Django, Ruby on Rails, REST, gRPC, Server-Sent Events, Microservices, Background Worker
- **Frontend & Mobile:** React, Next.js, Angular, Astro, Tailwind CSS, React Native, iOS (Swift, SwiftUI), Android (Kotlin, Jetpack Compose), WebAssembly, Web Worker, Offline-first-Apps
- **Daten & Speicher:** PostgreSQL (Row-Level Security), Supabase, Redis, pgvector, Elasticsearch / ELK-Stack, Cloudflare KV, Chain-Indexing (Bloom-Filter)
- **Cloud & DevOps:** AWS (EC2-Provisionierung), Cloudflare Workers und Pages, Docker, Terraform, Ansible, GitHub Actions, CI/CD, Prometheus, Grafana, Linux, Node-Betrieb
- **KI & LLM:** LLM-Anwendungen in Produktion, Claude API, Claude Code, MCP-Server, Claude Skills, KI-Agenten, Structured Output mit Schema-Validierung, Embeddings und Vektorsuche, Whisper, Schutz vor Prompt Injection; Integration von Microsoft Graph und HubSpot
- **Architektur:** Lösungs- und technische Architektur, Systemdesign, verteilte Systeme, eventgetriebene Architektur, CQRS, Event Sourcing, API-Design, mandantenfähige SaaS, Legacy- und Mainframe-Modernisierung, Compilerbau (Parser, AST, Codegenerierung), Architecture Decision Records
- **Qualität & Sicherheit:** TDD, Jest, E2E-Testarchitektur, simulationsbasierte Validierung, formale Verifikation, spec-driven Development; Ende-zu-Ende-Verschlüsselung (Diffie-Hellman, AES-256-GCM), Secure Enclave, Key Management
- **Blockchain & P2P:** Cardano (eUTxO), Plutus Smart Contracts, Wallets (CIP-30), Konsens- und Peer-to-Peer-Protokolle, byzantinische Fehlertoleranz, Stake-Pool-Betrieb
- **Führung:** Tech Lead für Teams von 4 bis 20, Offshore-Koordination, Workshops und Enablement, Stakeholder-Management, RFCs und Spezifikationen, Agile

## Berufserfahrung

### Software Engineer & Architekt – Ouroboros Leios

Input Output Global (IOG) · Auf Vertragsbasis · Cardano-Blockchain-Protokoll · Okt 2026 – heute

- Zurück bei dem Durchsatz-Protokoll, das ich als Architekt spezifiziert habe (unten), jetzt auf dem Weg zur Mainnet-Implementierung.

### Freiberuflicher Software Engineer & Architekt

Selbstständig, Berlin · als Pagebase 2024 – 2026 · KI-Automatisierung, Web- und Mobile-Apps · TypeScript, Claude, Supabase, React Native · 2024 – heute

- **KI-Eingangsautomatisierung, Private-Equity-Firma:** Rund 24 Deal-Leads pro Monat wurden von Hand in HubSpot erfasst. Meine Pipeline liest das Postfach (Microsoft Graph), extrahiert mit Claude schemageprüfte Daten und legt HubSpot-Lead-Entwürfe zur Prüfung sowie Microsoft-Planner-Karten an; E-Mail-Inhalte gelten als Daten, nie als Anweisungen. Seit Sep 2026: 45 Leads aus 77 Mails und 25 Teasern; 3.819 Mails in 2.012 Gesprächen zu 726+ Planner-Karten verarbeitet.
- **Field-Service-Plattform, Unternehmensgruppe für erneuerbare Energien (Solar, Batteriespeicher):** Einer von 6 Entwicklern an einem mandantenfähigen Field-Service-Portal mit Offline-Techniker-App (Next.js, Supabase, PostgreSQL Row-Level Security). Zuständig für Mandantentrennung, Rollen und E2E-Testarchitektur (193 gemergte PRs seit Sep 2026). Claude-Code-Skills des Teams mitentwickelt; nach deren Einführung stieg die Zahl gemergter PRs pro Monat um das 3,5-Fache (98 im Sep, 346 im Okt). Dazu MCP-Server und Claude Skills für deren Batteriemanagement-Software.

### Technical Architect – Byzantine-resistentes PubSub

Input Output Global (IOG) · Auf Vertragsbasis · Peer-to-Peer-Netzwerke · Feb 2026 – Okt 2026

- Ein Peer-Sampling-Protokoll musste vor dem Weiterbau als sicher nachgewiesen sein. Ich habe 4 Engineers und Forscher durch die formale Verifikation des SecureCyclon-Stacks geführt und den Prototyp aus der Spezifikation gebaut (Spec-driven Development).

### Technical Architect – Ouroboros Leios

Input Output Global (IOG) · Auf Vertragsbasis · Protokolldesign, Simulation, technisches Schreiben · Nov 2024 – Feb 2026

- **Von Forschung zur Roadmap:** Offene Forschung ohne umsetzbaren Plan: Ich habe 8 Forscher und Engineers geleitet und CIP-0164 verfasst, die öffentliche Architekturspezifikation mit konkreten Parametern für die Implementierungsteams.
- **Risiko vor dem Mainnet:** Protokollverhalten mit großen Netzwerksimulationen auf AWS EC2 validiert, Architekturentscheidungen protokolliert und einen einwöchigen Vor-Ort-Workshop organisiert, der offene Forschungsfragen klärte. Technischer Ansprechpartner in monatlichen öffentlichen Demos (5k+ Aufrufe pro Session über 1,5 Jahre).

### Technical Architect – Lace Wallet

Input Output Global (IOG) · Auf Vertragsbasis · Fintech / Krypto-Wallet · TypeScript, CQRS, Event Sourcing, AWS · Nov 2022 – Nov 2024

- **Neuarchitektur:** Das Polling-Backend wurde mit jedem Nutzer langsamer und teurer; ich habe es eventgetrieben neu aufgebaut (CQRS, Event Sourcing) und zum öffentlichen Launch von Lace 1.0 live gebracht (~10k Nutzer zum Launch, Spitze ~50k): 45 % weniger Latenz, über 60 % geringere Infrastrukturkosten.
- **Indexer:** Chain-Indexer auf AWS gebaut (Bloom-Filter, Credential-basiertes Indexing): 2.000+ Transaktionen pro Sekunde Ingest, Wallet-Sync < 1 s.
- **Lieferung:** 7-köpfiges cross-funktionales Team (3 Frontend, 2 Backend, 1 QA, 1 PM) geführt, das das MetaDex-Swap-Feature ausgeliefert hat, Laces erste Einnahmequelle.

### Solutions Architect

Input Output Global (IOG) · Auf Vertragsbasis · Enterprise-Partner inkl. Amazon · Plutus, Haskell · Nov 2021 – Nov 2022

- Amazon beim Provisioning- und Deployment-Konzept für Cardano- und Midnight-Nodes unterstützt, Grundlage für geplante One-Click-Node-Deployments; 100+ Amazon Engineers zu eUTxO-Modell, Smart Contracts und dApp-Patterns geschult; kompletten Plutus-Smart-Contract-Stack für eine Collateralized-Debt-Position-Plattform entworfen.

### Senior Software Engineer

Mobility Data Lab, Berlin · Vernetzte Fahrzeuge / IoT · Rust (embedded), Java, Vert.x, ELK · Feb 2020 – Nov 2021

- Over-the-Air-Update-Pipeline gebaut (Rust embedded, Vert.x-Backend, Rollback) sowie eine Echtzeit-ELK-Datenpipeline für die Carsharing-Dienste Miles und Share Now; Pilot mit 20+ Fahrzeugen in Produktion gebracht.

### Software Engineer → Lead Engineer

Deloitte Consulting · Austin, TX → Ulm · Versicherung, Pensionskassen, Handel · Java, Cobol, Compilerbau · Sep 2016 – Nov 2019

- **Mainframe-Modernisierung:** Jahrzehntealte Cobol- und Legacy-DSL-Systeme verursachten hohe Lizenzkosten. Vor Ort bei Target, Walmart, einem deutschen Versicherer und einem US-Pensionsfonds habe ich programmatische Migrationen nach Java gebaut (Parser → AST → Codegenerierung, eigene Runtime, End-to-End-Tests): 16 Mio. Zeilen migriert, 6 Mio. € Lizenzkosten pro Jahr für den Versicherer eingespart.
- **Führung:** 2 produktive Go-lives (deutscher Versicherer, US-Pensionsträger); innerhalb von 24 Monaten zum Lead befördert; Team von 3 auf 20 Engineers aufgebaut, inkl. Offshore-Teams in Indien.

### Mitgründer & CTO – CityXcape

CityXcape Inc., San Francisco · Social-Discovery-App zum Entdecken von Städten · Swift, Angular, Django, Rails · Feb 2015 – Sep 2016

- Native iOS-App, erste Web-App (Angular) und Backend vom Konzept bis zum App-Store-Launch gebaut; ~150k € von Business Angels eingeworben; 2 bis 3 externe Entwickler geführt.

## Gründungsprojekte & eigene Produkte

- **Dump it!:** (iOS, Android, Web): KI-Notizen mit Ende-zu-Ende-Verschlüsselung; Claude für Intent-Erkennung, pgvector für semantische Suche, Whisper für Sprache; Event-sourced, offline-first. 200+ Nutzer, 70 % wöchentliche Retention.
- **AlwaysSandy:** Beachvolleyball-Netzwerk aus einer React-Native-Codebasis für Web, iOS und Android; 170.000+ Spielerprofile.
- **txflow.fun:** Ein LLM übersetzt Cardano-Transaktionsabläufe aus Alltagssprache in eine DSL-Spezifikation, die Rust/WebAssembly validiert, deterministisch auf Relays in 3 Regionen.
- **Drip Dropz:** NFT-Marktplatz auf Cardano (React, TypeScript, Tailwind CSS, Plutus): 10k+ Angebote, erster Umsatz nach 48 Stunden.
- **Berlin Pool:** Cardano-Stake-Pool (Terraform, Ansible, Docker): 2.000+ Mainnet-Blöcke, 99,9 % Uptime.

## Ausbildung

- **B.Sc. Informatik** · DHBW Stuttgart · 2011 – 2014
- **M.A. International Business** · Hult Intl. Business School, San Francisco · 2014 – 2015

---

Stand: 2026-12-18
