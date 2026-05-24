const {
  catalogService,
  subscriptionService,
  tierEvaluationService,
  benefitResolver,
} = require('../services');
const asyncHandler = require('../middleware/asyncHandler');

exports.getCatalog = asyncHandler(async (req, res) => {
  const catalog = await catalogService.getCatalog();
  res.json({ success: true, data: catalog });
});

exports.getPlans = asyncHandler(async (req, res) => {
  const plans = await catalogService.getPlans();
  res.json({ success: true, data: plans });
});

exports.getTiers = asyncHandler(async (req, res) => {
  const tiers = await catalogService.getTiers();
  res.json({ success: true, data: tiers });
});

exports.subscribe = asyncHandler(async (req, res) => {
  const { userId, planId, tierId } = req.body;

  if (!userId || !planId || !tierId) {
    return res.status(400).json({
      success: false,
      message: 'userId, planId, and tierId are required',
    });
  }

  const subscription = await subscriptionService.subscribe({ userId, planId, tierId });
  res.status(201).json({ success: true, data: subscription });
});

exports.getMembership = asyncHandler(async (req, res) => {
  const { userId } = req.params;
  const status = await subscriptionService.getMembershipStatus(userId);

  if (status.hasMembership) {
    const benefits = benefitResolver.resolve(status.subscription.tier);
    status.benefits = benefits;
  }

  res.json({ success: true, data: status });
});

exports.upgradeTier = asyncHandler(async (req, res) => {
  const { subscriptionId } = req.params;
  const { tierId } = req.body;

  if (!tierId) {
    return res.status(400).json({ success: false, message: 'tierId is required' });
  }

  const subscription = await subscriptionService.changeTier(subscriptionId, tierId, 'upgrade');
  res.json({ success: true, data: subscription });
});

exports.downgradeTier = asyncHandler(async (req, res) => {
  const { subscriptionId } = req.params;
  const { tierId } = req.body;

  if (!tierId) {
    return res.status(400).json({ success: false, message: 'tierId is required' });
  }

  const subscription = await subscriptionService.changeTier(subscriptionId, tierId, 'downgrade');
  res.json({ success: true, data: subscription });
});

exports.cancelSubscription = asyncHandler(async (req, res) => {
  const { subscriptionId } = req.params;
  const { reason } = req.body;

  const subscription = await subscriptionService.cancel(subscriptionId, reason);
  res.json({ success: true, data: subscription });
});

exports.evaluateTier = asyncHandler(async (req, res) => {
  const { userId } = req.params;
  const result = await tierEvaluationService.evaluateEligibleTier(userId);
  res.json({ success: true, data: result });
});

exports.getTierRecommendations = asyncHandler(async (req, res) => {
  const { userId } = req.params;
  const recommendations = await tierEvaluationService.getTierRecommendations(userId);
  res.json({ success: true, data: recommendations });
});

exports.autoEvaluateTier = asyncHandler(async (req, res) => {
  const { userId } = req.params;
  const result = await subscriptionService.autoEvaluateAndUpgradeTier(userId);
  res.json({ success: true, data: result });
});

exports.resolveBenefits = asyncHandler(async (req, res) => {
  const { userId } = req.params;
  const { orderValue } = req.query;

  const status = await subscriptionService.getMembershipStatus(userId);
  if (!status.hasMembership) {
    return res.status(404).json({ success: false, message: 'No active membership' });
  }

  const benefits = benefitResolver.resolve(status.subscription.tier, {
    orderValue: Number(orderValue) || 0,
  });

  res.json({ success: true, data: benefits });
});
