---
slug: e-invoice-power-automate
title: "Integrating e-invoices with your ERP using Power Automate"
seoTitle: "Power Automate E-Invoice Integration | Freelance Developer"
description: "I connect Microsoft 365 invoice intake to your ERP with Power Automate. Give finance a way to resolve missing confirmations, corrections and partial deliveries."
lead: "Your ERP accepted an invoice, but the confirmation never arrived. Before anyone can retry the import, the supplier sends a revised amount. Which version is now in the system?"
market: "Accounts payable teams"
prompt: "Which ERP do you use, and what makes your team stop an invoice for review? Please leave out actual invoice data."
order: 36
updated: 2026-12-28
brief: document_automation
related: ["deal-sourcing"]
cta: "Review invoice intake"
facts:
  stack: "Microsoft 365, Power Automate, ERP APIs, XML"
---

## What happens after the import?

I read the fields directly from a structured e-invoice. The next step depends on how you buy. Can one invoice cover two purchase orders? Who checks a line when only half the goods have arrived?

I use Power Automate to connect your Microsoft 365 inbox to your ERP’s API. I’d give accounts payable three distinct ways to resolve exceptions.

- **Missing confirmation.** Before retrying, the workflow checks the ERP for an existing record. An inconclusive result goes to a person for review.
- **Revised amount.** The reviewer sees what changed and decides how to handle the two versions.
- **Partial delivery.** Purchasing gets the disputed line alongside the order and the goods receipt.

## A pilot with three invoices

I’d replay each case with fictional invoices in your test environment. We check whether a retry creates a duplicate and whether the team can find every decision still waiting for someone.

For unstructured attachments, see my [document intake workflow](@service/documents). For a team matching receipts across multiple sites, see the [care home example](@service/care).
