const TierCriteriaStrategy = require('./TierCriteriaStrategy');
const { TIER_CRITERIA_TYPES } = require('../constants');

class CohortStrategy extends TierCriteriaStrategy {
  constructor() {
    super(TIER_CRITERIA_TYPES.COHORT);
  }

  evaluate(criteria, context) {
    const allowedCohorts = criteria.cohorts || [];
    if (allowedCohorts.length === 0) return true;
    return allowedCohorts.includes(context.userCohort);
  }
}

module.exports = CohortStrategy;
