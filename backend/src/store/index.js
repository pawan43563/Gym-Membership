const { FileStore } = require('./FileStore');
const JsonRepository = require('./JsonRepository');

const users = new JsonRepository(new FileStore('users.json'));
const plans = new JsonRepository(new FileStore('plans.json'));
const tiers = new JsonRepository(new FileStore('tiers.json'));
const subscriptions = new JsonRepository(new FileStore('subscriptions.json'));
const orders = new JsonRepository(new FileStore('orders.json'));

async function populateSubscription(subscription) {
  if (!subscription) return null;

  const [plan, tier] = await Promise.all([
    plans.findById(subscription.plan),
    tiers.findById(subscription.tier),
  ]);

  return {
    ...subscription,
    plan,
    tier,
    startDate: subscription.startDate,
    expiryDate: subscription.expiryDate,
  };
}

async function initDataStore() {
  await Promise.all([
    users.store.ensureFile(),
    plans.store.ensureFile(),
    tiers.store.ensureFile(),
    subscriptions.store.ensureFile(),
    orders.store.ensureFile(),
  ]);
}

module.exports = {
  users,
  plans,
  tiers,
  subscriptions,
  orders,
  populateSubscription,
  initDataStore,
};
