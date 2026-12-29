---
slug: ki-agenten-automatisierung
title: "KI-Agenten und Automatisierung, die sich prüfen lassen"
seoTitle: "KI-Automatisierung und KI-Agenten | Freelancer Berlin"
description: "KI-Agenten und Integrationen für Entwicklungsteams und Fachabteilungen. Ich verbinde Sprachmodelle mit Ihren APIs, Testsystemen und Daten."
lead: "Ich verbinde KI-Agenten mit Ihren Werkzeugen. Aus einer Frage wird ein ausführbarer Test, aus einer E-Mail ein Entwurf im CRM. Ihr Team kann jeden Schritt prüfen."
order: 1
updated: 2026-12-29
brief: ai_automation
related: [experiments, deal-sourcing]
facts:
  stack: "TypeScript, Claude API, OpenRouter, MCP, Structured Outputs, Zod, pgvector, Whisper, Microsoft Graph, HubSpot API"
proof:
  - label: "txflow: ein Sprachmodell schreibt Spezifikationen, Rust-Code prüft sie"
    href: "https://txflow.fun"
  - label: "Der MCP-Server dieser Website, im Quellcode"
    href: "https://github.com/will-break-it/will-break-it/blob/main/functions/mcp.js"
---

## Vom Prototyp in den Alltag

Bei IOG habe ich ein [Werkzeug für wiederholbare Netzwerktests](@work/experiments) gebaut. Forscher konnten selbst Experimente formulieren. Der entscheidende Schritt war, ihnen eine Testspezifikation zu geben, die sie prüfen, bearbeiten und für die nächste Version wiederverwenden konnten.

Bei der [Dokumentenautomatisierung](@service/documents) gilt ein ähnliches Prinzip. Das Team sieht die Quelle und entscheidet, ob es die vorgeschlagenen Daten übernimmt.

## Was ich übernehme

- **Eingang von Dokumenten und E-Mails.** PDFs, Anhänge und Postfächer lesen und daraus strukturierte Datensätze in CRM, ERP oder Datenbank machen.
- **Agenten mit Werkzeugen.** Agenten, die Ihre APIs aufrufen, mit typisierten Ein- und Ausgaben und einer klaren Liste dessen, was sie dürfen und was nicht.
- **MCP-Server und Integrationen.** Ein bestehendes Produkt oder eine Datenquelle für Assistenten wie Claude und ChatGPT nutzbar machen.
- **Suche über eigene Inhalte.** Embeddings, Vektorsuche und Spracherkennung, wenn das Wiederfinden das eigentliche Problem ist.

## Wie ich es baue

Das Modell ist der einfache Teil. Die Arbeit steckt in allem darum herum.

1. **Typisierte Ausgaben.** Jede Modellantwort wird gegen ein Schema geprüft. Was nicht passt, wird verworfen und nicht geraten.
2. **Fremde Eingaben bleiben Daten.** Text aus einer E-Mail oder einem PDF wird nie als Anweisung befolgt.
3. **Ein Mensch entscheidet.** Die Pipeline bereitet vor, ein Mensch prüft, erst dann wird gespeichert oder gesendet.
4. **Gemessen statt vermutet.** Bevor das System live geht, zählen wir, wie viele Felder richtig waren und wie viele ein Mensch korrigieren musste.

Ich beginne mit einer ersten Version auf Ihren echten Dokumenten. So zeigen sich die Risiken, bevor das Budget verbraucht ist.

## Wo ich das gemacht habe

Für ein M&A-Haus habe ich eine Pipeline gebaut, die Deal-Teaser aus dem E-Mail-Eingang liest, mit Claude die Kennzahlen aus den PDFs zieht und HubSpot-Leads als Entwurf anlegt, die das Team prüft. Sie läuft seit September 2026 produktiv und hat bis Mitte Dezember aus 77 E-Mails und 25 Teasern 45 Leads vorbereitet.

Für die Field-Service-Plattform einer Unternehmensgruppe für erneuerbare Energien habe ich die Claude-Code-Skills mitentwickelt, mit denen das Team arbeitet. Danach hat sich die Zahl der gemergten Pull Requests pro Monat ungefähr verdreifacht.

In Dump it!, meiner eigenen Notiz-App, klassifizierte eine zweistufige Pipeline die Absicht mit Claude, durchsuchte Notizen mit pgvector und transkribierte Sprache mit Whisper. Für Hausnummer habe ich einen Import gebaut, der Kennzahlen einer Immobilienanzeige aus einem eingefügten Link in ein strukturiertes Modell überführt.

## Was es nicht ist

Ich verkaufe keine Plattform und kein Chatbot-Produkt. Sie bekommen Code in Ihrem Repository, der auf Ihrer Infrastruktur läuft und den Ihr Team lesen und ändern kann.

Wie das bei der Erfassung von Dokumenten aussieht, zeigen zwei Beispiele aus der [WEG-Verwaltung](@service/property) und der [Pflegeheimverwaltung](@service/care).
