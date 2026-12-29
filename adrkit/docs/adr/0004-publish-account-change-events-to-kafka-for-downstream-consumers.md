---
schemaVersion: 0.2.0
id: "0004"
title: Publish account change events to Kafka for downstream consumers
status: accepted
date: 2026-11-24
deciders:
  - team:architecture
  - team:platform
tags:
  - kafka
  - events
affects:
  - type: path
    pattern: facade/**
  - type: path
    pattern: new-services/accounts/**
provenance:
  authoredBy: human
---

# ADR-0004: Publish account change events to Kafka for downstream consumers

## Context

Notifications, audit logging, and account search all need to know when an account changes. Each one currently polls the facade API, which creates repeated traffic and still misses changes between polling intervals.

## Decision

The facade will publish account opened, updated, and closed events to the Kafka topic `accounts.changes`, using the account ID as the message key. Events include an event ID, a schema version, and a timestamp. They carry only the fields consumers need, without full personal records.

The adapter reads committed changes from the legacy change log and translates them into events so that changes made by the old application are included too.

## Rejected Options

- **Keep polling the facade API:** easy to maintain at first, but traffic grows with every consumer and updates remain delayed.
- **Synchronous calls to each consumer:** a slow notification service would slow down or fail the original account update.

## Consequences

- Consumers can process changes independently and replay a retained period after an outage.
- Consumers must handle duplicate events and plan for eventual consistency.
- The platform team takes on monitoring consumer lag, schema compatibility, and failed message handling.
- Services still use the facade API when they need the current state of an account.
