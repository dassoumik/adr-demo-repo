// @adr 0002
// Fictional sample: read the customer through the facade API.
async function getOrder(orderId, accountId, facade) {
  const account = await facade.getAccount(accountId);
  return { orderId, accountStatus: account.status };
}

module.exports = { getOrder };
