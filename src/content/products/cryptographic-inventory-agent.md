---
title: Cryptographic Inventory Agent
category: agent
summary: An agent that scans your code, containers, certificates and public endpoints, then delivers a CycloneDX 1.6 cryptographic bill of materials and a plain-language summary of what needs to change.
priceNote: quoted after a scoping call
delivery: First inventory in 2 to 3 weeks
platforms:
  - GitHub
  - GitLab
  - Docker
  - CycloneDX 1.6
  - MCP
outcomes:
  - Every algorithm, key and certificate found, with where it lives
  - Quantum-vulnerable items flagged with a recommended replacement
  - Re-runs on a schedule so the inventory stays current
featured: true
order: 51
draft: false
seoTitle: "Cryptographic Inventory and CBOM Agent"
seoDescription: "An agent that builds your cryptographic inventory: scans code, certificates and endpoints, then delivers a CycloneDX 1.6 CBOM and a plain-English summary."
---

## What is a cryptographic inventory?

A cryptographic inventory lists every place your systems use encryption: the algorithms, keys, certificates and protocols, and where each one lives. It is the first step in any post-quantum migration. A CBOM (cryptographic bill of materials) is the same inventory in a standard, machine-readable format that auditors, insurers and security tools can read.

## What it does

You can't migrate what you can't find. This agent builds your cryptographic bill of materials (CBOM): a structured list of every algorithm, key, certificate and protocol your systems use. It combines proven open-source scanners with our own agent, which checks your live endpoints, reads the results and writes a summary your leadership can follow.

## What's included

- Read-only scans of source repositories, container images and configuration files
- Checks of your public websites and APIs for the key exchange and certificates they actually use
- A CBOM in the CycloneDX 1.6 standard, ready for auditors, insurers and security tools
- A plain-language report: what is vulnerable, where it is, and the standard that replaces it
- Optional scheduled re-scans, with changes flagged

## Good fit if

You run your own software or manage several systems, and nobody can say for sure which encryption they depend on. Scans run in your environment, and no code leaves your control.
