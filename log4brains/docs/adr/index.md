# Account Modernization

This fictional project records the decisions made while moving an account system from a legacy monolith to smaller services.

Every decision is a Markdown file in `docs/adr`, reviewed alongside the code. Browse the timeline to see what changed and why.

## Decision log

- [New services read legacy data through a facade API only](20261105-new-services-read-legacy-data-through-a-facade-api-only.md)
- [Nightly batch sync for reporting](20261112-nightly-batch-sync-for-reporting.md)
- [Publish account change events to Kafka for downstream consumers](20261124-publish-account-change-events-to-kafka-for-downstream-consumers.md)
- [Reporting reads from the event stream instead of nightly batch](20261217-reporting-reads-from-the-event-stream-instead-of-nightly-batch.md)
