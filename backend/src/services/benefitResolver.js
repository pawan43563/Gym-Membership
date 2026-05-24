const { BENEFIT_TYPES } = require('../constants');

/**
 * Resolves applicable benefits for a user based on their current tier.
 * Extensible: add new benefit types with a resolver gap.
 */
class BenefitResolver {
  resolve(tier, orderContext = {}) {
    if (!tier?.benefits) return [];

    return tier.benefits
      .filter((b) => b.isActive)
      .map((benefit) => this.applyBenefit(benefit, orderContext));
  }

  applyBenefit(benefit, orderContext) {
    const base = {
      type: benefit.type,
      label: benefit.label,
      applicable: true,
      details: {},
    };

    switch (benefit.type) {
      case BENEFIT_TYPES.FREE_DELIVERY:
        base.details = {
          minOrderValue: benefit.config?.minOrderValue ?? 0,
          freeDelivery: (orderContext.orderValue ?? 0) >= (benefit.config?.minOrderValue ?? 0),
        };
        break;

      case BENEFIT_TYPES.EXTRA_DISCOUNT:
        base.details = {
          discountPercent: benefit.config?.discountPercent ?? 0,
          eligibleCategories: benefit.config?.eligibleCategories ?? [],
        };
        break;

      case BENEFIT_TYPES.FASTER_DELIVERY:
        base.details = {
          deliverySpeedHours: benefit.config?.deliverySpeedHours ?? 24,
        };
        break;

      case BENEFIT_TYPES.EXCLUSIVE_COUPONS:
        base.details = {
          couponCodes: benefit.config?.couponCodes ?? [],
        };
        break;

      default:
        base.details = { enabled: true };
    }

    return base;
  }
}

module.exports = BenefitResolver;
