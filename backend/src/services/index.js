const { UserMetricsService, TierEvaluationService } = require('./tierEvaluationService');
const MembershipCatalogService = require('./membershipCatalogService');
const SubscriptionService = require('./subscriptionService');
const BenefitResolver = require('./benefitResolver');

const userMetricsService = new UserMetricsService();
const tierEvaluationService = new TierEvaluationService(userMetricsService);
const catalogService = new MembershipCatalogService();
const subscriptionService = new SubscriptionService(catalogService, tierEvaluationService);
const benefitResolver = new BenefitResolver();

module.exports = {
  userMetricsService,
  tierEvaluationService,
  catalogService,
  subscriptionService,
  benefitResolver,
};
