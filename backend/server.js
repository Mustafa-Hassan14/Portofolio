const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');

const app = express();
const PORT = 5000;
const JWT_SECRET = 'your-secret-key-change-in-production';

app.use(cors());
app.use(bodyParser.json());

// In-memory data storage
let users = [];
let products = [];
let orders = [];
let reviews = [];

// Initialize sample products
const initializeProducts = () => {
  const categories = ['Electronics', 'Fashion', 'Home & Kitchen', 'Books', 'Sports', 'Beauty'];
  const sampleProducts = [
    { name: 'Wireless Headphones', category: 'Electronics', price: 79.99, image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500', description: 'High-quality wireless headphones with noise cancellation' },
    { name: 'Smart Watch', category: 'Electronics', price: 199.99, image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500', description: 'Feature-rich smartwatch with fitness tracking' },
    { name: 'Laptop Stand', category: 'Electronics', price: 49.99, image: 'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=500', description: 'Ergonomic aluminum laptop stand' },
    { name: 'Men\'s T-Shirt', category: 'Fashion', price: 24.99, image: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=500', description: 'Comfortable cotton t-shirt' },
    { name: 'Women\'s Dress', category: 'Fashion', price: 59.99, image: 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=500', description: 'Elegant summer dress' },
    { name: 'Running Shoes', category: 'Sports', price: 89.99, image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500', description: 'Lightweight running shoes' },
    { name: 'Coffee Maker', category: 'Home & Kitchen', price: 79.99, image: 'https://images.unsplash.com/photo-1517668808822-9ebb02f2a0e6?w=500', description: 'Programmable coffee maker' },
    { name: 'Blender', category: 'Home & Kitchen', price: 49.99, image: 'https://images.unsplash.com/photo-1585515320310-259814833e62?w=500', description: 'High-speed blender for smoothies' },
    { name: 'Fiction Book Set', category: 'Books', price: 34.99, image: 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=500', description: 'Bestselling fiction book collection' },
    { name: 'Yoga Mat', category: 'Sports', price: 29.99, image: 'https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?w=500', description: 'Non-slip yoga mat' },
    { name: 'Skincare Set', category: 'Beauty', price: 69.99, image: 'https://images.unsplash.com/photo-1556228578-0d85b1a4d571?w=500', description: 'Complete skincare routine set' },
    { name: 'Backpack', category: 'Fashion', price: 44.99, image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=500', description: 'Durable travel backpack' },
  ];

  products = sampleProducts.map((product, index) => ({
    id: uuidv4(),
    ...product,
    stock: Math.floor(Math.random() * 50) + 10,
    rating: (Math.random() * 2 + 3).toFixed(1),
    reviewCount: Math.floor(Math.random() * 200) + 10,
    featured: index < 4,
  }));
};

initializeProducts();

// Middleware to verify JWT token
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ message: 'Access token required' });
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ message: 'Invalid or expired token' });
    }
    req.user = user;
    next();
  });
};

// Auth Routes
app.post('/api/auth/register', async (req, res) => {
  try {
    const { email, password, name } = req.body;

    if (!email || !password || !name) {
      return res.status(400).json({ message: 'All fields are required' });
    }

    const existingUser = users.find(u => u.email === email);
    if (existingUser) {
      return res.status(400).json({ message: 'User already exists' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = {
      id: uuidv4(),
      email,
      password: hashedPassword,
      name,
      createdAt: new Date().toISOString(),
    };

    users.push(user);

    const token = jwt.sign({ id: user.id, email: user.email }, JWT_SECRET, { expiresIn: '7d' });

    res.status(201).json({
      token,
      user: { id: user.id, email: user.email, name: user.name },
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = users.find(u => u.email === email);
    if (!user) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    const isValidPassword = await bcrypt.compare(password, user.password);
    if (!isValidPassword) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    const token = jwt.sign({ id: user.id, email: user.email }, JWT_SECRET, { expiresIn: '7d' });

    res.json({
      token,
      user: { id: user.id, email: user.email, name: user.name },
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Product Routes
app.get('/api/products', (req, res) => {
  const { category, search, minPrice, maxPrice, sort } = req.query;
  let filteredProducts = [...products];

  if (category && category !== 'All') {
    filteredProducts = filteredProducts.filter(p => p.category === category);
  }

  if (search) {
    const searchLower = search.toLowerCase();
    filteredProducts = filteredProducts.filter(p =>
      p.name.toLowerCase().includes(searchLower) ||
      p.description.toLowerCase().includes(searchLower)
    );
  }

  if (minPrice) {
    filteredProducts = filteredProducts.filter(p => p.price >= parseFloat(minPrice));
  }

  if (maxPrice) {
    filteredProducts = filteredProducts.filter(p => p.price <= parseFloat(maxPrice));
  }

  if (sort === 'price-asc') {
    filteredProducts.sort((a, b) => a.price - b.price);
  } else if (sort === 'price-desc') {
    filteredProducts.sort((a, b) => b.price - a.price);
  } else if (sort === 'rating') {
    filteredProducts.sort((a, b) => b.rating - a.rating);
  }

  res.json(filteredProducts);
});

app.get('/api/products/featured', (req, res) => {
  const featuredProducts = products.filter(p => p.featured);
  res.json(featuredProducts);
});

app.get('/api/products/:id', (req, res) => {
  const product = products.find(p => p.id === req.params.id);
  if (!product) {
    return res.status(404).json({ message: 'Product not found' });
  }
  res.json(product);
});

app.get('/api/categories', (req, res) => {
  const categories = [...new Set(products.map(p => p.category))];
  res.json(categories);
});

// Review Routes
app.get('/api/products/:id/reviews', (req, res) => {
  const productReviews = reviews.filter(r => r.productId === req.params.id);
  res.json(productReviews);
});

app.post('/api/products/:id/reviews', authenticateToken, (req, res) => {
  const { rating, comment } = req.body;
  const product = products.find(p => p.id === req.params.id);

  if (!product) {
    return res.status(404).json({ message: 'Product not found' });
  }

  const review = {
    id: uuidv4(),
    productId: req.params.id,
    userId: req.user.id,
    userName: users.find(u => u.id === req.user.id)?.name || 'Anonymous',
    rating,
    comment,
    createdAt: new Date().toISOString(),
  };

  reviews.push(review);
  res.status(201).json(review);
});

// Order Routes
app.post('/api/orders', authenticateToken, (req, res) => {
  const { items, total, shippingAddress } = req.body;

  const order = {
    id: uuidv4(),
    userId: req.user.id,
    items,
    total,
    shippingAddress,
    status: 'pending',
    createdAt: new Date().toISOString(),
  };

  orders.push(order);
  res.status(201).json(order);
});

app.get('/api/orders', authenticateToken, (req, res) => {
  const userOrders = orders.filter(o => o.userId === req.user.id);
  res.json(userOrders);
});

app.get('/api/orders/:id', authenticateToken, (req, res) => {
  const order = orders.find(o => o.id === req.params.id && o.userId === req.user.id);
  if (!order) {
    return res.status(404).json({ message: 'Order not found' });
  }
  res.json(order);
});

// User Profile Routes
app.get('/api/user/profile', authenticateToken, (req, res) => {
  const user = users.find(u => u.id === req.user.id);
  if (!user) {
    return res.status(404).json({ message: 'User not found' });
  }
  res.json({ id: user.id, email: user.email, name: user.name });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
