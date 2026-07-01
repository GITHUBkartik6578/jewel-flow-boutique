require('dotenv').config();
const express = require('express');
const cors = require('cors');
const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const { connectToDatabase } = require('./src/db');
const { orderStorage, userStorage, profileStorage, addressStorage } = require('./src/storage');

const app = express();
const PORT = process.env.PORT || 4000;

// Middleware
app.use(cors());
app.use(express.json());

// Connect to MongoDB Atlas
connectToDatabase().catch(err => console.error('Database connection error:', err));

// Razorpay instance (single declaration)
let razorpay = null;
if (process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET) {
  const Razorpay = require('razorpay');
  razorpay = new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET,
  });
} else {
  console.warn('Razorpay keys are not set in environment variables.');
}

// Helper: extract userId from Bearer token
function getUserIdFromToken(req) {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return null;
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key');
    return decoded.userId;
  } catch {
    return null;
  }
}

// Routes
const authRoutes = require('./routes/auth');
app.use('/api/auth', authRoutes);

const contactRoutes = require('./routes/contact');
app.use('/api/contact', contactRoutes);

// ─── PROFILE ROUTES ───────────────────────────────────────────────

// GET /api/profile  (token-based — used by AuthContext & CheckoutInfo & ProfileSetup)
app.get('/api/profile', async (req, res) => {
  try {
    const user_id = getUserIdFromToken(req);
    if (!user_id) return res.status(401).json({ success: false, message: 'Unauthorized' });

    const profile = await profileStorage.findOne({ user_id });
    if (!profile) return res.status(404).json({ success: false, message: 'Profile not found' });

    res.json({ success: true, ...profile, first_name: profile.first_name, last_name: profile.last_name, phone: profile.phone });
  } catch (error) {
    console.error('Error fetching profile:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch profile' });
  }
});

// GET /api/profile/:userId  (used by Account page)
app.get('/api/profile/:userId', async (req, res) => {
  try {
    const profile = await profileStorage.findOne({ user_id: req.params.userId });
    if (!profile) return res.status(404).json({ success: false, message: 'Profile not found' });
    res.json({ success: true, profile });
  } catch (error) {
    console.error('Error fetching profile:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch profile' });
  }
});

// POST /api/profile  (used by Account page — upsert with user_id in body)
app.post('/api/profile', async (req, res) => {
  try {
    const { user_id, first_name, last_name, phone, date_of_birth, avatar_url } = req.body;

    const resolvedUserId = user_id || getUserIdFromToken(req);
    if (!resolvedUserId) return res.status(401).json({ success: false, message: 'Unauthorized' });

    let profile = await profileStorage.findOne({ user_id: resolvedUserId });
    if (profile) {
      await profileStorage.updateOne({ user_id: resolvedUserId }, { first_name, last_name, phone, date_of_birth, avatar_url });
      profile = await profileStorage.findOne({ user_id: resolvedUserId });
    } else {
      profile = await profileStorage.create({ user_id: resolvedUserId, email: req.body.email, first_name, last_name, phone, date_of_birth, avatar_url });
      await profileStorage.save(profile);
    }
    res.json({ success: true, profile });
  } catch (error) {
    console.error('Error saving profile:', error);
    res.status(500).json({ success: false, message: 'Failed to save profile' });
  }
});

// PUT /api/profile  (used by ProfileSetup page — token-based upsert)
app.put('/api/profile', async (req, res) => {
  try {
    const user_id = getUserIdFromToken(req);
    if (!user_id) return res.status(401).json({ success: false, message: 'Unauthorized' });

    const { first_name, last_name, phone, date_of_birth, avatar_url } = req.body;
    let profile = await profileStorage.findOne({ user_id });
    if (profile) {
      await profileStorage.updateOne({ user_id }, { first_name, last_name, phone, date_of_birth, avatar_url });
      profile = await profileStorage.findOne({ user_id });
    } else {
      profile = await profileStorage.create({ user_id, first_name, last_name, phone, date_of_birth, avatar_url });
      await profileStorage.save(profile);
    }
    res.json({ success: true, profile });
  } catch (error) {
    console.error('Error updating profile:', error);
    res.status(500).json({ success: false, message: 'Failed to update profile' });
  }
});

// ─── ADDRESS ROUTES ───────────────────────────────────────────────

// GET /api/addresses/:userId
app.get('/api/addresses/:userId', async (req, res) => {
  try {
    const addresses = await addressStorage.find({ user_id: req.params.userId });
    res.json({ success: true, addresses });
  } catch (error) {
    console.error('Error fetching addresses:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch addresses' });
  }
});

// POST /api/addresses  (user_id must be in body or derived from token)
app.post('/api/addresses', async (req, res) => {
  try {
    const { user_id, type, is_default, first_name, last_name, company, address_line_1, address_line_2, city, state, postal_code, country, phone } = req.body;

    const resolvedUserId = user_id || getUserIdFromToken(req);
    if (!resolvedUserId) return res.status(401).json({ success: false, message: 'Unauthorized' });

    const address = await addressStorage.create({ user_id: resolvedUserId, type, is_default, first_name, last_name, company, address_line_1, address_line_2, city, state, postal_code, country, phone });
    await addressStorage.save(address);
    res.json({ success: true, address });
  } catch (error) {
    console.error('Error saving address:', error);
    res.status(500).json({ success: false, message: 'Failed to save address' });
  }
});

// PUT /api/addresses/:addressId
app.put('/api/addresses/:addressId', async (req, res) => {
  try {
    const { ObjectId } = require('mongodb');
    const objId = new ObjectId(req.params.addressId);
    const address = await addressStorage.findOne({ _id: objId });
    if (!address) return res.status(404).json({ success: false, message: 'Address not found' });

    const { type, is_default, first_name, last_name, company, address_line_1, address_line_2, city, state, postal_code, country, phone } = req.body;
    await addressStorage.updateOne({ _id: objId }, { type, is_default, first_name, last_name, company, address_line_1, address_line_2, city, state, postal_code, country, phone });
    const updatedAddress = await addressStorage.findOne({ _id: objId });
    res.json({ success: true, address: updatedAddress });
  } catch (error) {
    console.error('Error updating address:', error);
    res.status(500).json({ success: false, message: 'Failed to update address' });
  }
});

// DELETE /api/addresses/:addressId
app.delete('/api/addresses/:addressId', async (req, res) => {
  try {
    const { ObjectId } = require('mongodb');
    const objId = new ObjectId(req.params.addressId);
    const address = await addressStorage.findOne({ _id: objId });
    if (!address) return res.status(404).json({ success: false, message: 'Address not found' });
    await addressStorage.deleteOne({ _id: objId });
    res.json({ success: true, message: 'Address deleted successfully' });
  } catch (error) {
    console.error('Error deleting address:', error);
    res.status(500).json({ success: false, message: 'Failed to delete address' });
  }
});

// ─── ORDER ROUTES ─────────────────────────────────────────────────

// POST /api/orders
app.post('/api/orders', async (req, res) => {
  try {
    const { items, shipping_info, subtotal, delivery_charge, total, payment_method, payment_details } = req.body;

    const user_id = getUserIdFromToken(req);
    if (!user_id) return res.status(401).json({ success: false, message: 'No token provided' });

    // Create Razorpay order if payment method is online
    let razorpayOrder = null;
    if (payment_method !== 'Cash on Delivery') {
      if (!razorpay) return res.status(500).json({ success: false, message: 'Payment gateway not configured' });
      razorpayOrder = await razorpay.orders.create({
        amount: Math.round(total * 100), // Amount in paisa
        currency: 'INR',
        receipt: `receipt_${Date.now()}`,
        payment_capture: 1
      });
    }

    const order = await orderStorage.create({
      orderId: `ORD_${Date.now()}`,
      user_id,
      items,
      shipping_info,
      subtotal,
      delivery_charge,
      total,
      payment_method,
      razorpayOrderId: razorpayOrder ? razorpayOrder.id : null,
      status: payment_method === 'Cash on Delivery' ? 'confirmed' : 'pending',
      payment_status: payment_method === 'Cash on Delivery' ? 'pending' : 'awaiting',
      order_date: new Date()
    });
    await orderStorage.save(order);

    res.json({ success: true, order, razorpayOrder });
  } catch (error) {
    console.error('Error creating order:', error);
    res.status(500).json({ success: false, message: 'Failed to create order' });
  }
});

// POST /api/payment/verify
app.post('/api/payment/verify', async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;
    const sign = razorpay_order_id + '|' + razorpay_payment_id;
    const expectedSign = crypto.createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(sign.toString())
      .digest('hex');

    if (razorpay_signature === expectedSign) {
      await orderStorage.updateOne(
        { razorpayOrderId: razorpay_order_id },
        { payment_status: 'paid', razorpayPaymentId: razorpay_payment_id, status: 'confirmed' }
      );
      res.json({ success: true, message: 'Payment verified successfully' });
    } else {
      res.status(400).json({ success: false, message: 'Payment verification failed' });
    }
  } catch (error) {
    console.error('Error verifying payment:', error);
    res.status(500).json({ success: false, message: 'Payment verification error' });
  }
});

// GET /api/orders/:orderId
app.get('/api/orders/:orderId', async (req, res) => {
  try {
    const order = await orderStorage.findOne({ orderId: req.params.orderId });
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });
    res.json({ success: true, order });
  } catch (error) {
    console.error('Error fetching order:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch order' });
  }
});

// GET /api/user/orders/:userId
app.get('/api/user/orders/:userId', async (req, res) => {
  try {
    const orders = await orderStorage.sort({ user_id: req.params.userId }, { order_date: -1 });
    res.json({ success: true, orders });
  } catch (error) {
    console.error('Error fetching user orders:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch orders' });
  }
});

// DELETE /api/orders/:orderId
app.delete('/api/orders/:orderId', async (req, res) => {
  try {
    const order = await orderStorage.findOne({ orderId: req.params.orderId });
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });
    await orderStorage.deleteOne({ orderId: req.params.orderId });
    res.json({ success: true, message: 'Order deleted successfully' });
  } catch (error) {
    console.error('Error deleting order:', error);
    res.status(500).json({ success: false, message: 'Failed to delete order' });
  }
});


// ─── COUPON VALIDATION ───────────────────────────────────────────
const VALID_COUPONS = [
  { code: 'ARTLERY10', discount: 10, minOrder: 1000 },
  { code: 'NEWUSER20', discount: 20, minOrder: 2000 },
  { code: 'JEWEL15', discount: 15, minOrder: 1500 },
  { code: 'FESTIVE25', discount: 25, minOrder: 5000 },
  { code: 'SAVE5', discount: 5, minOrder: 500 },
];

app.post('/api/coupon/validate', (req, res) => {
  const { code, orderTotal } = req.body;
  const coupon = VALID_COUPONS.find(c => c.code === (code || '').toUpperCase().trim());
  if (!coupon) return res.status(404).json({ success: false, message: 'Invalid coupon code' });
  if (orderTotal < coupon.minOrder) return res.status(400).json({ success: false, message: `Minimum order ₹${coupon.minOrder} required` });
  const discount = Math.round((orderTotal * coupon.discount) / 100);
  res.json({ success: true, coupon, discount });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
