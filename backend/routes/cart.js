const express = require('express');
const router = express.Router();
const Product = require('../models/Product');

// In-memory cart store keyed by session (simple demo approach)
// In production: use Redis or user-based MongoDB cart
const carts = new Map();

function getSessionId(req) {
  return req.headers['x-session-id'] || 'default';
}

function getCart(sessionId) {
  if (!carts.has(sessionId)) carts.set(sessionId, []);
  return carts.get(sessionId);
}

// GET /api/cart - get cart items
router.get('/', (req, res) => {
  const sessionId = getSessionId(req);
  const cart = getCart(sessionId);
  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  res.json({ items: cart, total, count: cart.reduce((s, i) => s + i.quantity, 0) });
});

// POST /api/cart - add item to cart
router.post('/', async (req, res) => {
  try {
    const { productId, quantity = 1 } = req.body;
    if (!productId) return res.status(400).json({ message: 'productId is required' });

    const product = await Product.findById(productId);
    if (!product) return res.status(404).json({ message: 'Product not found' });

    const sessionId = getSessionId(req);
    const cart = getCart(sessionId);

    const existing = cart.find((i) => i.productId === productId);
    if (existing) {
      existing.quantity += quantity;
    } else {
      cart.push({
        productId,
        name: product.name,
        price: product.price,
        image: product.image,
        category: product.category,
        quantity,
      });
    }

    const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
    res.json({ items: cart, total, message: `${product.name} added to cart` });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// PUT /api/cart/:productId - update quantity
router.put('/:productId', (req, res) => {
  const sessionId = getSessionId(req);
  const cart = getCart(sessionId);
  const { quantity } = req.body;

  const item = cart.find((i) => i.productId === req.params.productId);
  if (!item) return res.status(404).json({ message: 'Item not in cart' });

  if (quantity <= 0) {
    const idx = cart.indexOf(item);
    cart.splice(idx, 1);
  } else {
    item.quantity = quantity;
  }

  const total = cart.reduce((sum, i) => sum + i.price * i.quantity, 0);
  res.json({ items: cart, total });
});

// DELETE /api/cart/:productId - remove item
router.delete('/:productId', (req, res) => {
  const sessionId = getSessionId(req);
  const cart = getCart(sessionId);
  const idx = cart.findIndex((i) => i.productId === req.params.productId);
  if (idx === -1) return res.status(404).json({ message: 'Item not in cart' });
  cart.splice(idx, 1);
  const total = cart.reduce((sum, i) => sum + i.price * i.quantity, 0);
  res.json({ items: cart, total, message: 'Item removed' });
});

// DELETE /api/cart - clear cart
router.delete('/', (req, res) => {
  const sessionId = getSessionId(req);
  carts.set(sessionId, []);
  res.json({ items: [], total: 0, message: 'Cart cleared' });
});

module.exports = router;
