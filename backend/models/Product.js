const mongoose = require('mongoose');

const productSchema = new mongoose.Schema(
  {
    name:        { type: String, required: true, trim: true },
    price:       { type: Number, required: true, min: 0 },
    description: { type: String, required: true },
    image:       { type: String, required: true },
    category:    { type: String, required: true },
    rating:      { type: Number, default: 4.0, min: 1, max: 5 },
    reviews:     { type: Number, default: 0 },
  },
  { timestamps: true }
);

// Index for fast category filtering
productSchema.index({ category: 1 });
// Index for price sorting
productSchema.index({ price: 1 });
// Compound index for category + price (used in filter+sort queries)
productSchema.index({ category: 1, price: 1 });
// Full-text search index
productSchema.index({ name: 'text', description: 'text', category: 'text' });

module.exports = mongoose.model('Product', productSchema);
