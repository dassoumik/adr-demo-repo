// Fictional sample: consume account changes for reporting.
async function startReporting(consumer, store) {
  await consumer.subscribe({ topic: 'accounts.changes' });
  await consumer.run({
    eachMessage: async ({ message }) => {
      await store.applyOnce(JSON.parse(message.value.toString()));
    },
  });
}

module.exports = { startReporting };
