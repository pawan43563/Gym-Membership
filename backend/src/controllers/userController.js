const { users, orders } = require('../store');
const asyncHandler = require('../middleware/asyncHandler');
const { v4: uuidv4 } = require('uuid');

exports.createUser = asyncHandler(async (req, res) => {
  const { name, email, cohort } = req.body;

  if (!name || !email) {
    return res.status(400).json({ success: false, message: 'name and email are required' });
  }

  const user = await users.create({ name, email, cohort: cohort || 'GENERAL', isActive: true });
  res.status(201).json({ success: true, data: user });
});

exports.getUsers = asyncHandler(async (req, res) => {
  const allUsers = await users.findAll(() => true, (a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  res.json({ success: true, data: allUsers });
});

exports.getUser = asyncHandler(async (req, res) => {
  const user = await users.findById(req.params.userId);
  if (!user) {
    return res.status(404).json({ success: false, message: 'User not found' });
  }
  res.json({ success: true, data: user });
});

exports.createOrder = asyncHandler(async (req, res) => {
  const { userId, totalAmount } = req.body;

  if (!userId || totalAmount == null) {
    return res.status(400).json({
      success: false,
      message: 'userId and totalAmount are required',
    });
  }

  const order = await orders.create({
    user: userId,
    orderNumber: `ORD-${uuidv4().slice(0, 8).toUpperCase()}`,
    totalAmount,
    status: 'DELIVERED',
    orderedAt: new Date().toISOString(),
  });

  res.status(201).json({ success: true, data: order });
});

exports.getUserOrders = asyncHandler(async (req, res) => {
  const userOrders = await orders.findAll(
    (o) => o.user === req.params.userId,
    (a, b) => new Date(b.orderedAt) - new Date(a.orderedAt)
  );
  res.json({ success: true, data: userOrders });
});
