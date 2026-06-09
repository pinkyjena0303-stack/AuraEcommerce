const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema(
  {
    customerName:  { type: String, required: true },
    address:       { type: String, required: true },
    mobile:        { type: String, required: true },
    paymentMethod: { type: String, default: 'cod', enum: ['cod', 'upi', 'card'] },
    items: [{
      productId: { type: String, required: true },
      name:      { type: String, required: true },
      price:     { type: Number, required: true },
      quantity:  { type: Number, required: true, min: 1 },
    }],
    total:  { type: Number, required: true },
    status: { type: String, default: 'pending', enum: ['pending', 'processing', 'shipped', 'delivered', 'cancelled'] },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

// Index for fetching orders by user
orderSchema.index({ userId: 1 });
// Index for order status filtering
orderSchema.index({ status: 1 });
// Compound: user's orders sorted by date
orderSchema.index({ userId: 1, createdAt: -1 });

module.exports = mongoose.model('Order', orderSchema);
