---
slug: saas-sicherheitsreview
title: "Sicherheitsreview für mandantenfähige Software"
seoTitle: "SaaS-Sicherheitsreview vom Freelancer"
description: "Ich prüfe Rechte, Mandantentrennung und Datenzugriffe Ihrer SaaS-Anwendung. Sie erhalten priorisierte Befunde und konkrete Vorschläge für Tests und Korrekturen."
lead: "Ein Kunde fragt, wer seine Daten sehen kann. Gilt die Antwort für die Webanwendung genauso wie für einen Hintergrundprozess oder einen Export? Das prüfe ich mit Ihrem Team."
order: 6
updated: 2026-12-29
brief: security_review
related: []
cta: "Sicherheitsreview anfragen"
facts:
  stack: "SaaS, PostgreSQL, Supabase, APIs, TypeScript"
---

## Ein Ablauf als Ausgangspunkt

Beschreiben Sie kurz die Funktion und die beteiligten Rollen. Bitte schicken Sie mit der Anfrage weder Zugangsdaten noch Kundendaten oder Quellcode. Umfang und Zugriff klären wir vor Beginn.

Mit Ihrem Produktteam kläre ich, wer was sehen darf. Dann prüfe ich Anwendungscode, Datenbankregeln, Hintergrundprozesse und Tests. Bei einer Außendienstplattform im Bereich erneuerbare Energien bin ich für die Mandantentrennung und die End-to-End-Tests verantwortlich.

## Beispiel aus einem Prüfbericht

Fiktives Beispiel aus einer Einsatzplanung.

- **Sollverhalten.** Ein Export enthält nur Aufträge der ausgewählten Organisation.
- **Offener Nachweis.** Die Anwendung prüft die Liste am Bildschirm mit einem automatisierten Test. Für den Export fehlt diese Prüfung.
- **Empfehlung.** Beide Wege sollen dieselbe Zugriffsregel verwenden. Vor Freigabe des Exports wird ein Test mit zwei fiktiven Organisationen ergänzt.
- **Verantwortung und Abnahme.** Das Backend-Team übernimmt die Änderung und zeigt bei der Übergabe den erfolgreichen Testlauf.

Ein fehlender Test allein belegt keinen Datenabfluss. Ich trenne bestätigte Fehler von offenen Fragen.

## Was Sie erhalten

Sie bekommen einen priorisierten Bericht und besprechen die Befunde mit mir und dem Entwicklungsteam. Wir legen fest, wer welche Änderung umsetzt und wie wir sie prüfen. Auf Wunsch übernehme ich die Umsetzung. Das Review umfasst Code und Architektur. Penetrationstests und Zertifizierungen sind ausgeschlossen.

Derzeit verantworte ich die Mandantentrennung und die End-to-End-Tests einer mandantenfähigen Field-Service-Plattform für eine Gruppe aus dem Bereich erneuerbare Energien, auf der sich mehrere Unternehmen ein Portal und eine Offline-App teilen.

Liegt bereits ein Prüfbericht vor, kann ich [Maßnahmen umsetzen und die Nachprüfung vorbereiten](@service/cybersecurity). Bei einem neuen Produkt plane ich mit Ihnen die [Mandantentrennung](@service/tenants).
