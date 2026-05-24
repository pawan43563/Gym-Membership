const { users, plans, tiers, orders, subscriptions } = require('../store');
const {
  PLAN_TYPES,
  TIER_NAMES,
  BENEFIT_TYPES,
  TIER_CRITERIA_TYPES,
} = require('../constants');

const seedPlans = [
  {
    name: 'Monthly Membership',
    type: PLAN_TYPES.MONTHLY,
    price: 299,
    currency: 'INR',
    description: 'Flexible monthly plan with full tier benefits',
    isActive: true,
  },
  {
    name: 'Quarterly Membership',
    type: PLAN_TYPES.QUARTERLY,
    price: 799,
    currency: 'INR',
    description: 'Save 11% with quarterly billing',
    isActive: true,
  },
  {
    name: 'Yearly Membership',
    type: PLAN_TYPES.YEARLY,
    price: 2499,
    currency: 'INR',
    description: 'Best value — save 30% annually',
    isActive: true,
  },
];

const seedTiers = [
  {
    name: TIER_NAMES.SILVER,
    displayName: 'Silver',
    rank: 1,
    description: 'Entry tier for new members',
    isActive: true,
    eligibilityCriteria: [{ type: TIER_CRITERIA_TYPES.ORDER_COUNT, minOrderCount: 0 }],
    benefits: [
      {
        type: BENEFIT_TYPES.FREE_DELIVERY,
        label: 'Free delivery on orders above ₹499',
        config: { minOrderValue: 499 },
        isActive: true,
      },
      {
        type: BENEFIT_TYPES.EXTRA_DISCOUNT,
        label: '5% extra discount on groceries',
        config: { discountPercent: 5, eligibleCategories: ['groceries'] },
        isActive: true,
      },
      {
        type: BENEFIT_TYPES.EXCLUSIVE_DEALS,
        label: 'Access to member-only deals',
        isActive: true,
      },
    ],
  },
  {
    name: TIER_NAMES.GOLD,
    displayName: 'Gold',
    rank: 2,
    description: 'For active shoppers with consistent orders',
    isActive: true,
    eligibilityCriteria: [
      { type: TIER_CRITERIA_TYPES.ORDER_COUNT, minOrderCount: 5 },
      { type: TIER_CRITERIA_TYPES.MONTHLY_ORDER_VALUE, minMonthlyOrderValue: 3000 },
    ],
    benefits: [
      {
        type: BENEFIT_TYPES.FREE_DELIVERY,
        label: 'Free delivery on all orders',
        config: { minOrderValue: 0 },
        isActive: true,
      },
      {
        type: BENEFIT_TYPES.EXTRA_DISCOUNT,
        label: '10% extra discount on selected categories',
        config: { discountPercent: 10, eligibleCategories: ['groceries', 'personal-care'] },
        isActive: true,
      },
      {
        type: BENEFIT_TYPES.EARLY_ACCESS,
        label: 'Early access to flash sales',
        isActive: true,
      },
      {
        type: BENEFIT_TYPES.EXCLUSIVE_COUPONS,
        label: 'Monthly exclusive coupons',
        config: { couponCodes: ['GOLD10', 'GOLDFREESHIP'] },
        isActive: true,
      },
    ],
  },
  {
    name: TIER_NAMES.PLATINUM,
    displayName: 'Platinum',
    rank: 3,
    description: 'Premium tier with maximum perks',
    isActive: true,
    eligibilityCriteria: [
      { type: TIER_CRITERIA_TYPES.ORDER_COUNT, minOrderCount: 15 },
      { type: TIER_CRITERIA_TYPES.MONTHLY_ORDER_VALUE, minMonthlyOrderValue: 10000 },
      { type: TIER_CRITERIA_TYPES.COHORT, cohorts: ['VIP', 'PLATINUM_INVITE'] },
    ],
    benefits: [
      {
        type: BENEFIT_TYPES.FREE_DELIVERY,
        label: 'Unlimited free delivery',
        config: { minOrderValue: 0 },
        isActive: true,
      },
      {
        type: BENEFIT_TYPES.EXTRA_DISCOUNT,
        label: '15% extra discount on all categories',
        config: { discountPercent: 15, eligibleCategories: ['all'] },
        isActive: true,
      },
      {
        type: BENEFIT_TYPES.FASTER_DELIVERY,
        label: 'Priority 2-hour delivery',
        config: { deliverySpeedHours: 2 },
        isActive: true,
      },
      {
        type: BENEFIT_TYPES.PRIORITY_SUPPORT,
        label: '24/7 priority customer support',
        isActive: true,
      },
      {
        type: BENEFIT_TYPES.EARLY_ACCESS,
        label: 'First access to new product launches',
        isActive: true,
      },
      {
        type: BENEFIT_TYPES.EXCLUSIVE_COUPONS,
        label: 'Premium coupon bundle',
        config: { couponCodes: ['PLATINUM15', 'PLATINUMVIP', 'PLATFREEDEL'] },
        isActive: true,
      },
    ],
  },
];

const seedUsers = [
  { name: 'Alice Sharma', email: 'alice@firstclub.com', cohort: 'GENERAL', isActive: true },
  { name: 'Bob VIP', email: 'bob@firstclub.com', cohort: 'VIP', isActive: true },
  { name: 'Carol Premium', email: 'carol@firstclub.com', cohort: 'PLATINUM_INVITE', isActive: true },
];

async function seed() {
  console.log('Clearing existing data files...');
  await Promise.all([
    plans.deleteAll(),
    tiers.deleteAll(),
    users.deleteAll(),
    orders.deleteAll(),
    subscriptions.deleteAll(),
  ]);

  console.log('Seeding plans...');
  const planRecords = await plans.insertMany(seedPlans);

  console.log('Seeding tiers...');
  const tierRecords = await tiers.insertMany(seedTiers);

  console.log('Seeding users...');
  const userRecords = await users.insertMany(seedUsers);

  console.log('Seeding sample orders...');
  const [alice, bob] = userRecords;
  const now = new Date().toISOString();
  const aliceOrders = Array.from({ length: 6 }, (_, i) => ({
    user: alice._id,
    orderNumber: `ORD-ALICE-${i + 1}`,
    totalAmount: 800 + i * 200,
    status: 'DELIVERED',
    orderedAt: now,
  }));
  const bobOrders = Array.from({ length: 18 }, (_, i) => ({
    user: bob._id,
    orderNumber: `ORD-BOB-${i + 1}`,
    totalAmount: 1200 + i * 150,
    status: 'DELIVERED',
    orderedAt: now,
  }));
  await orders.insertMany([...aliceOrders, ...bobOrders]);

  console.log('\n✅ Seed complete! Data written to backend/data/\n');
  console.log('Plans:', planRecords.map((p) => `${p.name} (₹${p.price}) — ${p._id}`).join('\n'));
  console.log('\nTiers:', tierRecords.map((t) => `${t.displayName} — ${t._id}`).join('\n'));
  console.log('\nUsers:', userRecords.map((u) => `${u.name} (${u.cohort}) — ${u._id}`).join('\n'));
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
