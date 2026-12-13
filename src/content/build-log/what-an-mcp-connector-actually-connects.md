---
title: What an MCP connector actually connects
summary: "A plain explanation of Model Context Protocol connectors, what they expose to an AI assistant, and why least-privilege scopes matter before the first prompt."
pubDate: 2026-12-10
seoTitle: What an MCP connector connects
seoDescription: "How MCP connectors bridge AI assistants to CRMs, calendars and internal APIs, with least-privilege scopes and audit logs by default."
---

## The short answer

An MCP (Model Context Protocol) connector is a small, controlled bridge. On one side sits an AI assistant. On the other sit the systems that hold your real work: a CRM, calendar, document store or internal API. The connector exposes only the actions you approve.

It is not a second chatbot. It is not a full dump of your database into a prompt. It is a tool surface the model can call, with arguments, under rules you set.

## What usually gets connected

Typical first connectors for small businesses and firms:

- Read and write selected CRM records (contacts, deals, notes)
- Create calendar events inside defined calendars
- Fetch documents from a named folder or matter
- Post a summary to Slack or email after a human approves the draft

Every action should name the system, the object type and whether it is read-only or write.

## Guardrails that ship with our builds

1. **Least privilege.** The connector’s credentials can only do the listed actions.
2. **Human approval** for writes that change client data, money or scheduling.
3. **Logs** of what was called, with enough detail to review later.
4. **Your accounts.** Keys and OAuth apps live under your control.

## Good fit if

You already pay for the systems of record, and the missing piece is a safe way for Claude, ChatGPT or a custom agent to use them. Browse the [MCP connector listing](/marketplace/mcp-connector/) or [start a scoping call](/contact/).
