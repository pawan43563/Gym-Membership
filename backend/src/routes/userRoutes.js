const express = require('express');
const userController = require('../controllers/userController');

const router = express.Router();

router.post('/', userController.createUser);
router.get('/', userController.getUsers);
router.get('/:userId', userController.getUser);
router.post('/orders', userController.createOrder);
router.get('/:userId/orders', userController.getUserOrders);

module.exports = router;
