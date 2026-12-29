# Reporting reads from the event stream instead of nightly batch

- Status: accepted
- Deciders: Architecture team, Reporting team
- Date: 2026-12-17
- Tags: reporting, kafka, events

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

## Links

- Supersedes [20261112-nightly-batch-sync-for-reporting](20261112-nightly-batch-sync-for-reporting.md)
- Builds on [20261124-publish-account-change-events-to-kafka-for-downstream-consumers](20261124-publish-account-change-events-to-kafka-for-downstream-consumers.md)
