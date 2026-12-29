---
schemaVersion: 0.2.0
id: "0003"
title: Nightly batch sync for reporting
status: superseded
date: 2026-11-12
deciders:
  - team:architecture
  - team:reporting
tags:
  - reporting
  - batch
affects:
  - type: path
    pattern: reporting/**
supersededBy: "0005"
provenance:
  authoredBy: human
---

# ADR-0003: Nightly batch sync for reporting

## Context

The reporting team needs a combined view of account openings, closures, and profile updates. Running analytical queries against the legacy system slowed down customer requests during business hours.

We chose a separate reporting database loaded once a night. The original reports were daily summaries, so a one-day delay was acceptable for reporting even though operational services needed current account data.

## Decision

A scheduled job starts at 02:00 CT and exports account summaries through a paginated facade API endpoint into the reporting database. If the job fails, the previous day's data remains available and the operator reruns the export.

## Considered Options

- **Nightly export through the facade API:** simple to build with the scheduler we already operate.
- **Real-time event pipeline:** more current, but no event platform was available when reporting started.
- **Direct reporting queries:** rejected because they put analytical load on the legacy system.

## Consequences

- Reporting was available for the first release with little operational overhead.
- A failed export delays every report until someone reruns it.
- We will revisit this decision if the business needs reports during the day.
