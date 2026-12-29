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
related: [ai, distributed, workshops]
facts:
  role: "Konzeption und Entwicklung bei Input Output Global"
  period: "2026"
  stack: "Rust, YAML, DSL, LLM"
  result: "Forscher wiederholen eigene Tests mit verschiedenen Knotenversionen"
---

## Warum der Test von gestern nicht mehr lief

Bei Input Output Global wollten wir das Verhalten verschiedener Knotenversionen vergleichen. Sobald ein Skript die Transaktions-IDs aus dem letzten Lauf enthielt, war es im nächsten Netz kaum noch zu gebrauchen. Für jede neue Frage musste jemand ein Skript schreiben.

## Die Frage bleibt, die IDs ändern sich

Ich habe eine kleine Sprache auf YAML-Basis entwickelt, mit der sich ein Experiment beschreiben lässt. Darin steht, welche Transaktion von welcher anderen abhängt. Bei jedem Lauf löst das Testsystem die Verweise neu auf. So konnten wir dasselbe Szenario versionieren und nach einer Änderung erneut ausführen.

Ein Sprachmodell übersetzt die Frage in einen ersten Entwurf. Rust-Code prüft die Spezifikation vor dem Lauf. Wer das Experiment entwirft, sieht, wie das Modell die Frage verstanden hat, und kann den Entwurf ändern.

## Was wir gemessen haben

Wie lange wartet eine Transaktion auf die Aufnahme in einen Block? Wie löst das Netz Konflikte? Welchen Durchsatz erreicht es und warten bestimmte Teilnehmer regelmäßig länger, auch unter feindlichem Verkehr? Mit demselben Test konnten wir die Versionen unter vergleichbarer Last prüfen.

Ein Beispiel für eine Frage aus der Praxis wäre „Warten Transaktionen aus einer Region bei steigender Last länger als die anderen?“ Dazu lassen sich Testläufe über Relays in Frankfurt, Virginia und Tokio vergleichen. Bei der nächsten Knotenversion bleibt die Versuchsbeschreibung gleich.

## Wer damit gearbeitet hat

Forscher und Mitglieder der Community führten eigene Experimente im öffentlichen Testnetz durch. Ihre Ergebnisse flossen in die Freigabe für das Hauptnetz und die Bereitstellung der Knoten ein.

Wenn ein Team ein ähnliches Werkzeug braucht, frage ich zuerst, welches Experiment ein Kollege in einem halben Jahr wiederholen können soll.
