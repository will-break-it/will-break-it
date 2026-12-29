---
slug: sicherheitsreview-protokolle-smart-contracts
title: "Sicherheitsreview für Protokolle und Smart Contracts"
seoTitle: "Protokoll- und Smart-Contract-Review vom Freelancer"
description: "Ich prüfe Peer-to-Peer-Protokolle und eUTxO-Smart-Contracts vor dem Start. Sicherheitseigenschaften festhalten, Angriffe modellieren, die wichtigen testen."
lead: "Ihr Protokoll funktioniert, solange sich alle an die Regeln halten. Was passiert, wenn ein Peer lügt, ein Blockproduzent Transaktionen umsortiert oder ein Vertrag in unerwarteter Reihenfolge aufgerufen wird? Das prüfe ich mit Ihnen."
order: 6.5
updated: 2026-12-29
brief: security_review
related: [leios, experiments]
cta: "Protokoll prüfen lassen"
facts:
  stack: "Formale Verifikation, Agda, Haskell, Plutus, eUTxO, Simulation"
---

## Von den Eigenschaften ausgehen

Wir schreiben auf, was gelten muss: Ein Peer lässt sich nicht isolieren, eine Nachricht stammt vom angegebenen Publisher, ein Vertrag gibt Sicherheiten nie zu früh frei. Dann suchen wir den billigsten Weg, jede Eigenschaft zu brechen.

## So prüfe ich

Bei Protokollen lese ich Spezifikation und Implementierung nebeneinander und notiere, wo sie voneinander abweichen. Wo eine Eigenschaft heikel ist, prüfe ich sie formal oder in einer Simulation. Bei Smart Contracts verfolge ich jeden Validator durch die Transaktionen, die ihn ausgeben, auch durch die, die ein Angreifer bauen würde.

Angriffe über die Reihenfolge bekommen einen eigenen Durchgang. Kann jemand eine Transaktion im Mempool sehen und ihr zuvorkommen? Lohnt es sich, Daten zurückzuhalten oder zu verzögern?

## Wo ich das schon gemacht habe

Bei IOG habe ich ein Team aus Engineers und Forschern durch die formale Verifikation des Peer-Sampling-Protokolls SecureCyclon geführt und Front-Running und MEV bei [Ouroboros Leios](@work/leios) mit Mempool-Analysen und Simulationen untersucht. Davor habe ich die Plutus-Verträge für eine Plattform für besicherte Kredite (CDP) auf Cardano entworfen.

Sie erhalten priorisierte Befunde, jeweils mit der verletzten Eigenschaft, einem Weg zur Reproduktion und einem Korrekturvorschlag. Für wiederholbare Prüfungen nach der Korrektur siehe [Zuverlässigkeits- und Angriffstests](@service/reliability).
