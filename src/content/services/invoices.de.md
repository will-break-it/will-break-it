---
slug: e-rechnung-power-automate
title: "E-Rechnungen mit Power Automate ins ERP übernehmen"
seoTitle: "E-Rechnung und Power Automate fürs ERP | Freelancer"
description: "Ich verbinde Ihren Rechnungseingang mit dem ERP. Power Automate leitet Abweichungen zur Prüfung weiter und zeigt, welche Rechnungen bereits übernommen wurden."
lead: "Die Rechnung kommt zweimal. Beim ersten Versuch hat das ERP die Daten übernommen, aber die Bestätigung fehlt. Beim zweiten Versuch schickt der Lieferant eine korrigierte Fassung. Was darf jetzt noch ins System?"
market: "Finanzteams und Buchhaltung"
prompt: "Welches ERP nutzen Sie und bei welcher Abweichung muss die Buchhaltung eingreifen? Bitte keine Rechnungsdaten senden."
order: 36
updated: 2026-12-28
brief: document_automation
related: ["deal-sourcing"]
cta: "Rechnungseingang prüfen"
facts:
  stack: "Microsoft 365, Power Automate, ERP APIs, XML"
---

## Was nach dem Import passiert

Bei einer strukturierten E-Rechnung lese ich die Rechnungsdaten direkt aus. Für den Abgleich brauche ich zusätzlich Ihre Regeln. Darf eine Rechnung mehrere Bestellungen betreffen? Wer prüft eine Position, wenn erst ein Teil der Ware geliefert wurde?

Ich verbinde den Eingang in Microsoft 365 über Power Automate mit der Schnittstelle Ihres ERP. Für die Buchhaltung trenne ich drei Fälle.

- **Bestätigung fehlt.** Vor einem erneuten Import frage ich den Status im ERP ab. Ist der Beleg dort nicht eindeutig zu finden, bleibt er zur Klärung stehen.
- **Betrag geändert.** Das Team sieht die Abweichung zur ersten Fassung und entscheidet, wie es mit beiden Belegen weitergeht.
- **Teillieferung.** Der Einkauf bekommt die offene Position zusammen mit Bestellung und Wareneingang zur Prüfung.

## Ein Test mit drei Belegen

Ich spiele diese Fälle mit erfundenen Rechnungen in Ihrer Testumgebung durch. Wir prüfen, ob eine Wiederholung einen zweiten Eintrag erzeugt und ob die Buchhaltung jede offene Entscheidung wiederfindet.

Für unstrukturierte Anhänge zeige ich Ihnen meine [Dokumentenerfassung mit Prüfschritt](@service/documents). Wenn mehrere Standorte beteiligt sind, lohnt sich auch das Beispiel zum [Abgleich von Lieferbelegen in Pflegeheimen](@service/care).
