const { users, subscriptions, populateSubscription } = require('../store');
const {
  PLAN_DURATION_MONTHS,
  SUBSCRIPTION_STATUS,
  TIER_RANK,
} = require('../constants');

class SubscriptionService {
  constructor(catalogService, tierEvaluationService) {
    this.catalogService = catalogService;
    this.tierEvaluationService = tierEvaluationService;
  }

  addMonths(date, months) {
    const result = new Date(date);
    result.setMonth(result.getMonth() + months);
    return result;
  }

  async getActiveSubscription(userId) {
    const now = new Date();
    const active = await subscriptions.findAll(
      (s) =>
        s.user === userId &&
        s.status === SUBSCRIPTION_STATUS.ACTIVE &&
        new Date(s.expiryDate) > now,
      (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
    );

    if (active.length === 0) return null;
    return populateSubscription(active[0]);
  }

  async subscribe({ userId, planId, tierId }) {
    const user = await users.findById(userId);
    if (!user) {
      const error = new Error('User not found');
      error.statusCode = 404;
      throw error;
    }

    const existing = await this.getActiveSubscription(userId);
    if (existing) {
      const error = new Error('User already has an active subscription');
      error.statusCode = 409;
      throw error;
    }

    const [plan, tier] = await Promise.all([
      this.catalogService.getPlanById(planId),
      this.catalogService.getTierById(tierId),
    ]);

    const startDate = new Date();
    const durationMonths = PLAN_DURATION_MONTHS[plan.type];
    const expiryDate = this.addMonths(startDate, durationMonths);

    const subscription = await subscriptions.create({
      user: userId,
      plan: plan._id,
      tier: tier._id,
      status: SUBSCRIPTION_STATUS.ACTIVE,
      startDate: startDate.toISOString(),
      expiryDate: expiryDate.toISOString(),
      priceAtPurchase: plan.price,
      autoRenew: true,
      tierHistory: [{ tier: tier._id, reason: 'Initial subscription', changedAt: new Date().toISOString() }],
    });

    return populateSubscription(subscription);
  }

  async changeTier(subscriptionId, newTierId, direction) {
    const subscription = await subscriptions.findById(subscriptionId);
    if (!subscription) {
      const error = new Error('Subscription not found');
      error.statusCode = 404;
      throw error;
    }

    if (subscription.status !== SUBSCRIPTION_STATUS.ACTIVE) {
      const error = new Error('Cannot change tier on inactive subscription');
      error.statusCode = 400;
      throw error;
    }

    const [currentTier, newTier] = await Promise.all([
      this.catalogService.getTierById(subscription.tier),
      this.catalogService.getTierById(newTierId),
    ]);

    const currentRank = TIER_RANK[currentTier.name];
    const newRank = TIER_RANK[newTier.name];

    if (direction === 'upgrade' && newRank <= currentRank) {
      const error = new Error('Target tier must be higher than current tier');
      error.statusCode = 400;
      throw error;
    }

    if (direction === 'downgrade' && newRank >= currentRank) {
      const error = new Error('Target tier must be lower than current tier');
      error.statusCode = 400;
      throw error;
    }

    const tierHistory = [
      ...(subscription.tierHistory || []),
      { tier: newTier._id, reason: `Tier ${direction}`, changedAt: new Date().toISOString() },
    ];

    const updated = await subscriptions.update(subscriptionId, {
      tier: newTier._id,
      tierHistory,
    });

    return populateSubscription(updated);
  }

  async cancel(subscriptionId, reason = 'User requested cancellation') {
    const subscription = await subscriptions.findById(subscriptionId);
    if (!subscription) {
      const error = new Error('Subscription not found');
      error.statusCode = 404;
      throw error;
    }

    if (subscription.status === SUBSCRIPTION_STATUS.CANCELLED) {
      const error = new Error('Subscription is already cancelled');
      error.statusCode = 400;
      throw error;
    }

    const updated = await subscriptions.update(subscriptionId, {
      status: SUBSCRIPTION_STATUS.CANCELLED,
      cancelledAt: new Date().toISOString(),
      cancelReason: reason,
      autoRenew: false,
    });

    return populateSubscription(updated);
  }

  async getMembershipStatus(userId) {
    const subscription = await this.getActiveSubscription(userId);
    if (!subscription) {
      return { hasMembership: false, subscription: null };
    }

    const daysRemaining = Math.ceil(
      (new Date(subscription.expiryDate) - new Date()) / (1000 * 60 * 60 * 24)
    );

    return {
      hasMembership: true,
      subscription,
      daysRemaining: Math.max(daysRemaining, 0),
      isExpired: daysRemaining <= 0,
    };
  }

  async autoEvaluateAndUpgradeTier(userId) {
    const subscription = await this.getActiveSubscription(userId);
    if (!subscription) {
      const error = new Error('No active subscription found');
      error.statusCode = 404;
      throw error;
    }

    const { tier: eligibleTier } = await this.tierEvaluationService.evaluateEligibleTier(userId);
    const currentTier = await this.catalogService.getTierById(subscription.tier._id || subscription.tier);

    const currentRank = TIER_RANK[currentTier.name];
    const eligibleRank = TIER_RANK[eligibleTier.name];

    if (eligibleRank === currentRank) {
      return { subscription, changed: false, message: 'Tier unchanged' };
    }

    const tierHistory = [
      ...(subscription.tierHistory || []),
      {
        tier: eligibleTier._id,
        reason: eligibleRank > currentRank ? 'Auto-upgrade based on activity' : 'Auto-downgrade based on activity',
        changedAt: new Date().toISOString(),
      },
    ];

    const updated = await subscriptions.update(subscription._id, {
      tier: eligibleTier._id,
      tierHistory,
    });

    const populated = await populateSubscription(updated);

    return {
      subscription: populated,
      changed: true,
      message: eligibleRank > currentRank ? 'Tier upgraded' : 'Tier downgraded',
      previousTier: currentTier.name,
      newTier: eligibleTier.name,
    };
  }
}

module.exports = SubscriptionService;
