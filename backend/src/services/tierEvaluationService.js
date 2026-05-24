const { users, orders, tiers } = require('../store');
const strategyRegistry = require('../strategies');

/**
 * Builds user metrics context used by tier evaluation strategies.
 */
class UserMetricsService {
  async buildContext(userId) {
    const user = await users.findById(userId);
    if (!user) {
      const error = new Error('User not found');
      error.statusCode = 404;
      throw error;
    }

    const now = new Date();
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

    const userOrders = await orders.findAll(
      (o) => o.user === userId && o.status !== 'CANCELLED'
    );

    const totalOrderCount = userOrders.length;
    const monthlyOrderValue = userOrders
      .filter((o) => new Date(o.orderedAt) >= monthStart)
      .reduce((sum, o) => sum + o.totalAmount, 0);

    return {
      userId,
      userCohort: user.cohort,
      totalOrderCount,
      monthlyOrderValue,
    };
  }
}

/**
 * Evaluates which tier a user qualifies for based on configurable criteria.
 * Uses strategy pattern — each criterion type has its own evaluator.
 */
class TierEvaluationService {
  constructor(userMetricsService) {
    this.userMetricsService = userMetricsService;
  }

  isTierEligible(tier, context) {
    const criteria = tier.eligibilityCriteria || [];
    if (criteria.length === 0) return true;

    return criteria.every((criterion) => {
      const strategy = strategyRegistry.get(criterion.type);
      return strategy.evaluate(criterion, context);
    });
  }

  async evaluateEligibleTier(userId) {
    const context = await this.userMetricsService.buildContext(userId);
    const tierList = await tiers.findAll(
      (t) => t.isActive !== false,
      (a, b) => b.rank - a.rank
    );

    for (const tier of tierList) {
      if (this.isTierEligible(tier, context)) {
        return { tier, context };
      }
    }

    const fallback = tierList[tierList.length - 1];
    return { tier: fallback, context };
  }

  async getTierRecommendations(userId) {
    const context = await this.userMetricsService.buildContext(userId);
    const tierList = await tiers.findAll(
      (t) => t.isActive !== false,
      (a, b) => a.rank - b.rank
    );

    return tierList.map((tier) => ({
      tier,
      eligible: this.isTierEligible(tier, context),
      criteria: tier.eligibilityCriteria,
    }));
  }
}

module.exports = {
  UserMetricsService,
  TierEvaluationService,
};
