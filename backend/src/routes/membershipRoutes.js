const express = require('express');
const membershipController = require('../controllers/membershipController');

const router = express.Router();

router.get('/catalog', membershipController.getCatalog);
router.get('/plans', membershipController.getPlans);
router.get('/tiers', membershipController.getTiers);
router.post('/subscribe', membershipController.subscribe);
router.get('/status/:userId', membershipController.getMembership);
router.get('/benefits/:userId', membershipController.resolveBenefits);
router.patch('/subscriptions/:subscriptionId/upgrade', membershipController.upgradeTier);
router.patch('/subscriptions/:subscriptionId/downgrade', membershipController.downgradeTier);
router.delete('/subscriptions/:subscriptionId', membershipController.cancelSubscription);
router.get('/tiers/evaluate/:userId', membershipController.evaluateTier);
router.get('/tiers/recommendations/:userId', membershipController.getTierRecommendations);
router.post('/tiers/auto-evaluate/:userId', membershipController.autoEvaluateTier);

module.exports = router;
