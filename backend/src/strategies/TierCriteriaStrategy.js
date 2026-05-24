/**
 * Strategy interface for tier eligibility evaluation.
 * Each concrete strategy checks one criterion type against user metrics.
 */
class TierCriteriaStrategy {
  constructor(criteriaType) {
    this.criteriaType = criteriaType;
  }

  // eslint-disable-next-line no-unused-vars
  evaluate(criteria, context) {
    throw new Error('evaluate() must be implemented by subclass');
  }

  getType() {
    return this.criteriaType;
  }
}

module.exports = TierCriteriaStrategy;
