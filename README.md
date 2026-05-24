# FirstClub Membership Program

A modular MERN-stack app for FirstClub's tiered membership program — subscription plans, configurable benefits, and activity-based tier progression.

**No external database required.** All data is persisted as JSON files in `backend/data/`.

## Architecture

```
backend/src/
├── constants/          # Domain enums (plan types, tiers, benefits, criteria)
├── store/              # File-based persistence (JSON on disk)
│   ├── FileStore.js    # Low-level read/write per collection file
│   ├── JsonRepository.js
│   └── index.js        # Repository instances + populate helpers
├── strategies/         # Strategy pattern for tier eligibility evaluation
├── services/           # Business logic layer
├── controllers/        # HTTP handlers
├── routes/             # Express routes
└── seed/               # Demo data seeder
```

Data files (auto-created on first run):

```
backend/data/
├── users.json
├── plans.json
├── tiers.json
├── subscriptions.json
└── orders.json
```

### Key Design Decisions

| Concern | Abstraction |
|---------|-------------|
| Persistence | **FileStore + JsonRepository** — swap for MongoDB/Postgres by replacing the store layer |
| Tier eligibility | **Strategy Pattern** — `OrderCountStrategy`, `MonthlyOrderValueStrategy`, `CohortStrategy` |
| Benefits | **BenefitResolver** — maps tier config to checkout-applicable perks |
| Subscriptions | **SubscriptionService** — subscribe, upgrade/downgrade tier, cancel, expiry tracking |

## Prerequisites

- Node.js 18+ only (no MongoDB, no Docker)

## Quick Start

```bash
# 1. Install backend dependencies
cd backend && npm install

# 2. Seed demo data (writes JSON files to backend/data/)
npm run seed

# 3. Start the API server
npm run dev
```

Server runs at **http://localhost:5001**

### Frontend demo

```bash
cd frontend && npm install && npm run dev
```

Open **http://localhost:3000**

## API Reference

### Health
```
GET /api/health
```

### Catalog
```
GET /api/membership/catalog
GET /api/membership/plans
GET /api/membership/tiers
```

### Subscribe & Manage
```
POST   /api/membership/subscribe          { userId, planId, tierId }
GET    /api/membership/status/:userId
GET    /api/membership/benefits/:userId?orderValue=600
PATCH  /api/membership/subscriptions/:id/upgrade    { tierId }
PATCH  /api/membership/subscriptions/:id/downgrade  { tierId }
DELETE /api/membership/subscriptions/:id
```

### Tier Evaluation
```
GET  /api/membership/tiers/evaluate/:userId
GET  /api/membership/tiers/recommendations/:userId
POST /api/membership/tiers/auto-evaluate/:userId
```

### Users & Orders (demo helpers)
```
POST /api/users              { name, email, cohort }
GET  /api/users
POST /api/users/orders       { userId, totalAmount }
```

## Extensibility

- **New benefit type**: Add to `BENEFIT_TYPES` and extend `BenefitResolver`
- **New tier criterion**: Implement `TierCriteriaStrategy` and register in `strategies/index.js`
- **Swap persistence**: Replace `store/` with a DB adapter — services stay unchanged
# Gym-Membership
