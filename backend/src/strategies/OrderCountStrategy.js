const TierCriteriaStrategy = require('./TierCriteriaStrategy');
const { TIER_CRITERIA_TYPES } = require('../constants');

class OrderCountStrategy extends TierCriteriaStrategy {
  constructor() {
    super(TIER_CRITERIA_TYPES.ORDER_COUNT);
  }

  evaluate(criteria, context) {
    const required = criteria.minOrderCount ?? 0;
    return context.totalOrderCount >= required;
  }
}

module.exports = OrderCountStrategy;
