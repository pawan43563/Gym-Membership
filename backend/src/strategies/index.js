const OrderCountStrategy = require('./OrderCountStrategy');
const MonthlyOrderValueStrategy = require('./MonthlyOrderValueStrategy');
const CohortStrategy = require('./CohortStrategy');

/**
 * Registry mapping criteria types to strategy instances.
 * New criteria types can be added by registering a strategy here.
 */
class TierCriteriaStrategyRegistry {
  constructor() {
    this.strategies = new Map();
    this.register(new OrderCountStrategy());
    this.register(new MonthlyOrderValueStrategy());
    this.register(new CohortStrategy());
  }

  register(strategy) {
    this.strategies.set(strategy.getType(), strategy);
  }

  get(type) {
    const strategy = this.strategies.get(type);
    if (!strategy) {
      throw new Error(`No strategy registered for criteria type: ${type}`);
    }
    return strategy;
  }
}

module.exports = new TierCriteriaStrategyRegistry();
