---
schemaVersion: 0.2.0
id: "0002"
title: New services read legacy data through a facade API only
status: accepted
date: 2026-11-05
deciders:
  - team:architecture
  - team:accounts
tags:
  - modernization
  - api
affects:
  - type: path
    pattern: new-services/**
provenance:
  authoredBy: human
---

# ADR-0002: New services read legacy data through a facade API only

## Context

Our legacy monolith still owns customer accounts. Two new services need to read those accounts, and each team has proposed connecting to the legacy database directly. That would copy the old table structure into every new service and add load to a database we are already struggling to maintain.

## Decision

New services read legacy data only through the facade API, never directly from the legacy database. The facade exposes versioned account endpoints, checks the caller's permissions, and masks sensitive fields. CI will block new dependencies from services to the legacy database client.

## Rejected Options

### Direct reads on the legacy DB

This was the fastest way to get the first service working. We rejected it because every schema change would affect multiple teams, and field-level access rules would have to be repeated in each service.

### Nightly CSV sync

Copying accounts into each service once a night would reduce load on the legacy database. We rejected it because customer support needs current account status. A suspended account could still look active for almost a full day.

## Consequences

- The legacy schema can change behind one stable contract.
- Access control, rate limits, and audit logs live in one place.
- Each read adds a network hop, and the facade becomes a critical dependency that we need to monitor.
- Existing monolith code can keep using its database until that code is retired.
