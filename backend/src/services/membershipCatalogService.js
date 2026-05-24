const { plans, tiers } = require('../store');

class MembershipCatalogService {
  async getPlans() {
    return plans.findAll((p) => p.isActive !== false, (a, b) => a.price - b.price);
  }

  async getPlanById(planId) {
    const plan = await plans.findById(planId);
    if (!plan || plan.isActive === false) {
      const error = new Error('Membership plan not found');
      error.statusCode = 404;
      throw error;
    }
    return plan;
  }

  async getTiers() {
    return tiers.findAll((t) => t.isActive !== false, (a, b) => a.rank - b.rank);
  }

  async getTierById(tierId) {
    const tier = await tiers.findById(tierId);
    if (!tier || tier.isActive === false) {
      const error = new Error('Membership tier not found');
      error.statusCode = 404;
      throw error;
    }
    return tier;
  }

  async getCatalog() {
    const [planList, tierList] = await Promise.all([this.getPlans(), this.getTiers()]);
    return { plans: planList, tiers: tierList };
  }
}

module.exports = MembershipCatalogService;
