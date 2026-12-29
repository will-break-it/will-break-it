---
slug: ki-netzwerktests
title: "Von der Frage zum wiederholbaren Netzwerktest"
seoTitle: "Netzwerktests mit KI über mehrere Releases hinweg"
description: "Wie ich bei IOG txflow gebaut habe: KI macht aus einer Frage eine geprüfte, versionierte Testspezifikation, die Forscher lesen, ändern und erneut ausführen."
lead: "Wenn sich zwei Knoten widersprechen, wie lange dauert es, bis sie sich einig sind? Ich habe ein Framework gebaut, in dem Forscher so eine Frage in eigenen Worten stellen. KI übersetzt sie in eine geprüfte, versionierte Spezifikation, die sie lesen und ändern können, und derselbe Test läuft beim nächsten Release erneut."
order: 0
published: 2026-12-28
updated: 2026-12-29
brief: ai_automation
related: [reliability, ai, distributed]
facts:
  role: "Konzeption und Entwicklung bei Input Output Global"
  period: "2026"
  stack: "Rust, YAML, DSL, LLM"
  result: "Forscher wiederholen eigene Tests mit verschiedenen Knotenversionen"
---

## Warum der Test von gestern nicht mehr lief

Ein öffentliches Blockchain-Netzwerk ist kritische Infrastruktur: Menschen bewegen darüber Werte und erwarten, dass es unter hoher Last und auch dann funktioniert, wenn sich einzelne Teilnehmer falsch verhalten. Bei Input Output Global mussten wir zeigen, dass ein neuer Node-Build die Eigenschaften behält, auf die sich die Nutzer verlassen. Sobald ein Skript die Transaktions-IDs aus dem letzten Lauf enthielt, war es im nächsten Netz kaum noch zu gebrauchen. Für jede neue Frage musste jemand ein Skript schreiben.

## Die Frage bleibt, die IDs ändern sich

Ich habe txflow gebaut, ein Testframework mit einer eigenen kleinen Sprache auf YAML-Basis. Darin steht, welche Transaktion von welcher abhängt oder ihr widerspricht und welches Relay sie wann bekommt. Transaktions-IDs kommen nicht vor: Bei jedem Lauf löst das Testsystem die Verweise neu auf. So konnten wir dasselbe Szenario versionieren und nach jeder Änderung erneut ausführen.

Ein Sprachmodell übersetzt die Frage in einen ersten Entwurf. Rust-Code prüft die Spezifikation vor dem Lauf. Wer das Experiment entwirft, sieht, wie das Modell die Frage verstanden hat, und kann den Entwurf ändern. Ein Kommandozeilenwerkzeug, eine Relay-Bridge und ein Editor im Browser unter [txflow.fun](https://txflow.fun) arbeiten mit derselben Spezifikation.

## Was es prüft

- **Fortschritt unter Last.** Landen legitime Transaktionen weiter in Blöcken, während konkurrierender Verkehr das Netz füllt?
- **Fairness.** Kommt eine Transaktion von einem lokalen Client vor einer, die ein Peer weiterleitet? Warten manche Transaktionen vorn in der Warteschlange hinter anderen? Warten Transaktionen aus einer Region bei steigender Last länger?
- **Durchsatz und Wartezeit.** Wie viel Arbeit das Netz verarbeitet und wie viele Slots eine Transaktion bis zur Aufnahme in einen Block wartet.
- **Auflösung von Konflikten.** Double Spends und konkurrierende Ketten werden jedes Mal gleich aufgelöst, und nie landen beide Hälften eines Konflikts im selben Block.
- **Feindliches Verhalten.** Szenarien für Front-Running, zurückgehaltene oder nur selektiv weitergegebene Transaktionen und Relays, die gemeinsam gegen ehrlichen Verkehr arbeiten.

Die Läufe gingen über Relays in Frankfurt, Virginia und Tokio. Ein Experiment kann seine Erwartungen festlegen, etwa eine Obergrenze in Slots bis zur Aufnahme, und jeder Lauf meldet jede davon als bestanden oder nicht bestanden. Jeder Lauf hält außerdem Node-Version, Netzwerk, Zeitplan, Seed und Werkzeugversion fest, damit ein Kollege ihn Monate später wiederholen kann.

## Wer damit gearbeitet hat

Forscher und Mitglieder der Community führten eigene Experimente im öffentlichen Testnetz durch. Ihre Ergebnisse flossen in die Freigabe für das Hauptnetz und die Bereitstellung der Knoten ein.

## Was das für Ihr System bedeutet

Wenn sich Ihre Nutzer auf ein System verlassen wie auf ein Zahlungsnetz, reicht ein Lasttest vor dem Release nicht. Sie brauchen eine Reihe von Szenarien, die Sie bei jedem Release wiederholen, um zu zeigen, dass die Eigenschaften, auf die es ankommt, weiter halten. Meine erste Frage ist immer dieselbe: Welches Experiment soll ein Kollege in einem halben Jahr wiederholen können? Wie ich anfangen würde, steht unter [Zuverlässigkeits- und Angriffstests](@service/reliability).
