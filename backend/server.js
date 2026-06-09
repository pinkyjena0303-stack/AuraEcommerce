const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const app = express();

// Middleware
app.use(cors({ origin: '*' }));
app.use(express.json());

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/products', require('./routes/products'));
app.use('/api/cart', require('./routes/cart'));
app.use('/api/orders', require('./routes/orders'));

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'AuraEcommerce API is running' });
});

// Connect to MongoDB
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/aura_ecommerce';

mongoose
  .connect(MONGO_URI)
  .then(() => {
    console.log('Connected to MongoDB');
    // Seed products if empty
    seedProducts();
  })
  .catch((err) => {
    console.error('MongoDB connection error:', err.message);
    console.log('Starting server without DB (demo mode)...');
  });

async function seedProducts() {
  const Product = require('./models/Product');
  const count = await Product.countDocuments();
  if (count === 0) {
    const products = [
      {
        name: 'Smartphone Pro X',
        price: 15999,
        category: 'Electronics',
        description: 'A powerful smartphone with 5G connectivity, 108MP camera, and 5000mAh battery. Perfect for photography enthusiasts and power users.',
        image: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=400&h=300&fit=crop'
      },
      {
        name: 'UltraBook Laptop',
        price: 59999,
        category: 'Computers',
        description: 'Sleek and powerful laptop with Intel i7 processor, 16GB RAM, 512GB SSD. Ideal for professionals and developers.',
        image: 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=400&h=300&fit=crop'
      },
      {
        name: 'Wireless Headphones',
        price: 2999,
        category: 'Accessories',
        description: 'Premium wireless headphones with active noise cancellation, 30-hour battery life, and Hi-Fi audio quality.',
        image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400&h=300&fit=crop'
      },
      {
        name: 'Smart Watch Elite',
        price: 4999,
        category: 'Wearables',
        description: 'Advanced smartwatch with health tracking, GPS, AMOLED display, and 7-day battery. Your fitness companion.',
        image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400&h=300&fit=crop'
      },
      {
        name: 'Bluetooth Speaker',
        price: 1999,
        category: 'Accessories',
        description: 'Portable waterproof Bluetooth speaker with 360° surround sound, 12-hour playtime, and built-in mic.',
        image: 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=400&h=300&fit=crop'
      },
      {
        name: 'Gaming Tablet',
        price: 24999,
        category: 'Electronics',
        description: '10.5" gaming tablet with 120Hz display, Snapdragon 870, 8GB RAM. Dominate every game with lag-free performance.',
        image: 'https://images.unsplash.com/photo-1561154464-82e9adf32764?w=400&h=300&fit=crop'
      }
    ];
    await Product.insertMany(products);
    console.log('Sample products seeded successfully');
  }
}

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`AuraEcommerce server running on port ${PORT}`);
});

// Serve Angular frontend (production build)
const path = require('path');
const fs = require('fs');
const distPath = path.join(__dirname, '../frontend/dist/aura-ecommerce/browser');
if (fs.existsSync(distPath)) {
  app.use(express.static(distPath));
  app.get('*', (req, res) => {
    res.sendFile(path.join(distPath, 'index.html'));
  });
}
