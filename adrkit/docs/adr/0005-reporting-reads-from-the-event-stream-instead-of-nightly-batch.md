---
schemaVersion: 0.2.0
id: "0005"
title: Reporting reads from the event stream instead of nightly batch
status: accepted
date: 2026-12-17
deciders:
  - team:architecture
  - team:reporting
tags:
  - reporting
  - kafka
affects:
  - type: path
    pattern: reporting/**
supersedes:
  - "0003"
relatesTo:
  - "0004"
provenance:
  authoredBy: agent-drafted
  agent:
    name: demo-coding-agent
  ratifiedBy: "@alex-architect"
review:
  decidedAt: 2026-12-29T06:04:55Z
---

# ADR-0005: Reporting reads from the event stream instead of nightly batch

## Context

Operations now uses account reports to follow closures and investigate unusual activity during the day. The nightly export leaves those reports up to 24 hours behind. Since we introduced Kafka, the same account changes are already available as events.

## Decision

The reporting service will consume `accounts.changes` and update the reporting database as each event arrives. We will load an initial snapshot, then run both pipelines in parallel for one week and compare account counts before retiring the nightly job.

## Rejected Options

- **Run the batch every hour:** this would improve freshness but keep repeating exports and scheduling work.
- **Query the facade API for every report:** this would bring transactional load back to the legacy system.

## Consequences

- Reports normally reflect changes within a few minutes.
- Reporting must ignore duplicate events and track consumer lag.
- We still retain the old nightly job during the parallel run so we can roll back if the counts differ.
