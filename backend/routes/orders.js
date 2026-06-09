const express = require('express');
const router = express.Router();
const Order = require('../models/Order');
const authMiddleware = require('../middleware/auth');

// POST /api/orders — place an order
router.post('/', async (req, res) => {
  try {
    const { customerName, address, mobile, items, total, paymentMethod } = req.body;
    if (!customerName || !address || !mobile || !items?.length) {
      return res.status(400).json({ message: 'Missing required fields' });
    }
    let userId;
    const authHeader = req.headers.authorization;
    if (authHeader?.startsWith('Bearer ')) {
      try {
        const jwt = require('jsonwebtoken');
        const JWT_SECRET = process.env.JWT_SECRET || 'aura_ecommerce_secret_key_2024';
        const decoded = jwt.verify(authHeader.split(' ')[1], JWT_SECRET);
        userId = decoded.userId;
      } catch {}
    }
    const order = await Order.create({ customerName, address, mobile, items, total, paymentMethod, userId });
    res.status(201).json({ success: true, order });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// GET /api/orders — get logged-in user's orders (protected)
router.get('/', authMiddleware, async (req, res) => {
  try {
    const orders = await Order.find({ userId: req.user.userId }).sort({ createdAt: -1 });
    res.json(orders);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

module.exports = router;
