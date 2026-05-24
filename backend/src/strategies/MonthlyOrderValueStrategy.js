const TierCriteriaStrategy = require('./TierCriteriaStrategy');
const { TIER_CRITERIA_TYPES } = require('../constants');

class MonthlyOrderValueStrategy extends TierCriteriaStrategy {
  constructor() {
    super(TIER_CRITERIA_TYPES.MONTHLY_ORDER_VALUE);
  }

  evaluate(criteria, context) {
    const required = criteria.minMonthlyOrderValue ?? 0;
    return context.monthlyOrderValue >= required;
  }
}

module.exports = MonthlyOrderValueStrategy;
