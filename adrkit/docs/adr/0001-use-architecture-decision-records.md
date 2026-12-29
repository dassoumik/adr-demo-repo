---
schemaVersion: 0.2.0
id: "0001"
title: Use Architecture Decision Records
status: accepted
date: 2026-11-02
deciders:
  - team:architecture
tags:
  - documentation
affects:
  - type: path
    pattern: docs/adr/**
provenance:
  authoredBy: human
---

# ADR-0001: Use Architecture Decision Records

## Context

As we split the monolith into services, new engineers kept asking why certain boundaries existed. The answers were scattered across chat threads and meeting notes.

## Decision

We will record each architecture decision as a Markdown file in docs/adr and review it in the same pull request as the code.

## Rejected Options

- **Keep decisions in a separate wiki:** the wiki drifted away from the code and was rarely opened during reviews.
- **Do nothing:** teams would continue to repeat debates about choices we had already made.

## Consequences

Every decision has a visible history. Authors need to keep the files current, and a changed decision gets a new record that replaces the old one.
