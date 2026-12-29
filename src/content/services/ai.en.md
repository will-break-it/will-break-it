---
slug: ai-agents-automation
title: "AI agents and automation, built to be checked"
seoTitle: "Freelance AI Automation and AI Agent Developer, Berlin"
description: "I integrate AI agents with your APIs, testing tools and business systems. See how teams use language models to run experiments and process documents."
lead: "I connect AI agents to the tools your team uses. A question becomes a repeatable test. An email becomes a CRM draft. Your team can inspect what happens in between."
order: 1
updated: 2026-12-29
brief: ai_automation
related: [experiments, deal-sourcing]
facts:
  stack: "TypeScript, Claude API, OpenRouter, MCP, structured outputs, Zod, pgvector, Whisper, Microsoft Graph, HubSpot API"
proof:
  - label: "txflow, a language model writing specs that Rust code verifies"
    href: "https://txflow.fun"
  - label: "This site's own MCP server, the source code"
    href: "https://github.com/will-break-it/will-break-it/blob/main/functions/mcp.js"
---

## Getting people to use it

At IOG I built a [tool for repeatable network tests](@work/experiments). Researchers could write their own experiments. What mattered was giving them a specification they could check, edit and run again on the next release.

I use a similar approach in [document automation](@service/documents). The team can see the source and decide whether to accept the proposed record.

## What I take on

- **Document and email intake.** Reading PDFs, attachments and inboxes, and turning them into structured records in a CRM, an ERP or a database.
- **Agents with tools.** Agents that call your APIs, with typed inputs and outputs and a clear list of what they may and may not do.
- **MCP servers and integrations.** Making an existing product or data source usable by assistants such as Claude and ChatGPT.
- **Search over your own content.** Embeddings, vector search and speech-to-text, where retrieval is the real problem.

## How I build it

The model is the easy part. The work is in everything around it.

1. **Typed outputs.** Every model answer is parsed against a schema. What does not fit is rejected, not guessed.
2. **Untrusted input stays data.** Text from an email or a PDF is never followed as an instruction.
3. **A person decides.** The pipeline drafts, a person reviews, and only then is anything saved or sent.
4. **Measured, not assumed.** Before it goes live, we count how many fields were right and how many a person had to correct.

I start with a rough version on your real documents. That shows where the risks are before the budget is spent.

## Where I have done this

For an M&A advisory firm I built a pipeline that reads deal teasers arriving by email, extracts the key figures from the PDFs with Claude and drafts HubSpot leads for the team to review. It has run in production since September 2026; by mid-December it had turned 77 emails and 25 teasers into 45 drafted leads.

For the field-service platform of a renewable energy group I co-wrote the Claude Code skills its developers work with. Merged pull requests per month roughly tripled after the team adopted them.

In Dump it!, my own note-taking app, a two-phase pipeline classified intent with Claude, searched notes with pgvector and transcribed speech with Whisper. For Hausnummer I built a listing import that extracts property figures from a pasted link into a structured model.

## What it is not

I do not sell a platform or a chatbot product. You get code in your repository, running on your infrastructure, that your team can read and change.

For a shared inbox, see how I would [group duplicate repair requests for a property manager](@service/property) or [reconcile delivery notes and invoices in a care home](@service/care).
