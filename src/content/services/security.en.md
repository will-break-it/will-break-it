---
slug: saas-security-review
title: "SaaS security review and tenant isolation"
seoTitle: "Freelance SaaS Security and Tenant Isolation Review"
description: "I review permissions, tenant isolation and data access in your SaaS product. Get prioritised findings, practical fixes and regression tests for your team."
lead: "A customer asks who can see their records. Can your team give the same answer for the web app, a background job and an export? I review that boundary with you."
order: 6
updated: 2026-12-29
brief: security_review
related: []
cta: "Request a security review"
facts:
  stack: "SaaS, PostgreSQL, Supabase, APIs, TypeScript"
---

## Choose one customer workflow

Start with a description of the feature and the roles involved. Please leave credentials, customer records and source code out of the brief. We agree on scope and access before work begins.

I review the intended permissions with your product lead, then follow them through application code, database policies, background processing and tests. On a field-service platform for a renewable energy group, my responsibilities include keeping tenants separate and maintaining end-to-end tests.

## A sample report entry

Fictional example from a scheduling app.

- **Expected behaviour.** An export contains only jobs belonging to the selected organisation.
- **Evidence gap.** The application has a test for the on-screen list. The export has no equivalent check.
- **Recommendation.** Make the same permission rule apply to both paths. Add an automated test using two fictional organisations before releasing the export.
- **Owner and verification.** The backend team owns the change and demonstrates the passing test at handover.

A missing test alone does not establish a data leak. I distinguish confirmed issues from questions that still need evidence.

## What the engagement covers

You receive a prioritised report, a walkthrough with engineering and a plan for fixing and verifying the agreed items. I can stay to implement the fixes. This is a scoped code and architecture review. Penetration testing and compliance certification are outside its scope.

I currently own tenant isolation and the end-to-end tests on a multi-tenant field-service platform for a renewable energy group, where several companies share one portal and offline app.

If you already have a report, I can [implement the agreed changes and document the retest](@service/cybersecurity). For a new product I can [design tenant isolation with you](@service/tenants).
