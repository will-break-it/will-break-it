---
slug: zuverlaessigkeit-angriffstests
title: "Zuverlässigkeits- und Angriffstests für verteilte Systeme"
seoTitle: "Last- und Angriffstests vom Freelancer"
description: "Hält Ihr System unter Last, Konflikten und feindlichem Verkehr? Ich baue Tests, die Sie bei jedem Release wiederholen, mit klaren Erwartungen an jeden Lauf."
lead: "Ein Release hat alle Unit-Tests bestanden, und trotzdem wurde das Netz unter echtem Verkehr langsam. Ich halte fest, worauf sich Ihre Nutzer verlassen, und baue Tests, die das nach jeder Änderung prüfen."
order: 4.5
updated: 2026-12-29
brief: blockchain_distributed
related: [experiments, leios, lace]
cta: "Testsuite besprechen"
facts:
  stack: "Rust, TypeScript, Simulation, AWS EC2, deklarative Testspezifikationen"
---

## Zuerst die Eigenschaften benennen

Welche Zusage darf nicht brechen? Transaktionen kommen auch unter Last voran. Kein Teilnehmer wartet regelmäßig länger als andere. Widersprüchliche Anfragen werden jedes Mal gleich aufgelöst. Jede dieser Zusagen schreiben wir als Erwartung auf, die ein Lauf erfüllt oder verfehlt.

## Tests, die beim nächsten Release wieder laufen

Ich beschreibe jedes Szenario als Spezifikation, nicht als Skript mit den IDs von gestern. Derselbe Test läuft dann gegen einen neuen Build, eine neue Konfiguration oder eine andere Umgebung. Jeder Lauf hält Version, Zeitplan und Seed fest, damit ein Kollege ihn Monate später wiederholen kann.

Last ist nur die Hälfte. Ich teste auch, was ein feindlicher Teilnehmer tun könnte: eine Warteschlange mit teurer Arbeit fluten, Daten zurückhalten oder bestimmten Verkehr bevorzugen.

## Wo ich das schon gemacht habe

Bei IOG habe ich [txflow](@work/experiments) gebaut, ein Testframework für ein öffentliches Blockchain-Netzwerk, mit dem Forscher und Community eigene Experimente gefahren haben. Bei [Ouroboros Leios](@work/leios) habe ich den Protokollentwurf in großen Netzwerksimulationen auf AWS geprüft, bevor er gebaut wurde. Der Chain-Indexer von [Lace](@work/lace) verarbeitet nachweislich mehr als 2.000 Transaktionen pro Sekunde.

Sie bekommen die Testsuite in Ihrem Repository, eine kurze Anleitung für neue Szenarien und den ersten Bericht. Wirft das Ergebnis eine Entwurfsfrage auf, folgt auf Wunsch ein [Architektur-Review](@service/architecture).
