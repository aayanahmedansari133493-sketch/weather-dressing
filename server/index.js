require('dotenv').config();
const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const { connectDB, seedProducts, User, Product, Order } = require('./db');

const app = express();
app.use(cors());
app.use(express.json());

// Initialize DB
connectDB().then(() => {
  seedProducts();
});

// API: Products
app.get('/api/products', async (req, res) => {
  try {
    const products = await Product.find({}, '-_id -__v').lean(); 
    // .lean() provides plain JS objects, -_id excludes the auto mongo _id to prevent overriding our string ids
    res.json(products);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to fetch products' });
  }
});

// API: Auth - Signup
app.post('/api/auth/signup', async (req, res) => {
  const { name, email, password } = req.body;
  
  if (!name || !email || !password) {
    return res.status(400).json({ error: 'All fields are required' });
  }

  try {
    const existing = await User.findOne({ email });
    if (existing) {
      return res.status(400).json({ error: 'An account with this email already exists.' });
    }

    const avatarColors = ["#7c3aed", "#2563eb", "#059669", "#d97706", "#dc2626", "#7c3aed"];
    const avatar = `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=${avatarColors[name.length % avatarColors.length].slice(1)}&color=fff&size=80&bold=true`;
    
    const salt = await bcrypt.genSalt(10);
    const hash = await bcrypt.hash(password, salt);

    const user = await User.create({
      name,
      email,
      password: hash,
      avatar,
    });

    res.status(201).json({ 
      user: { 
        id: user._id.toString(), 
        name: user.name, 
        email: user.email, 
        avatar: user.avatar 
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to create user' });
  }
});

// API: Auth - Login
app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required' });
  }

  try {
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const isValid = await bcrypt.compare(password, user.password);
    if (!isValid) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    res.json({ 
      user: { 
        id: user._id.toString(), 
        name: user.name, 
        email: user.email, 
        avatar: user.avatar 
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Login failed' });
  }
});

// API: Orders
app.post('/api/orders', async (req, res) => {
  const { userId, address, items, totalPrice } = req.body;

  if (!userId || !address || !items || !items.length) {
    return res.status(400).json({ error: 'Invalid order data' });
  }

  try {
    const orderItems = items.map(item => ({
      productId: item.id,
      quantity: item.qty || 1
    }));

    const order = await Order.create({
      userId,
      address,
      items: orderItems,
      totalPrice
    });

    res.status(201).json({ message: 'Order placed successfully', orderId: order._id });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to process order' });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Backend server running on http://localhost:${PORT}`);
});
