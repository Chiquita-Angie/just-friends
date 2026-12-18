// Route pesanan pelanggan di bawah /api/orders.
const express = require('express');
const rateLimit = require('express-rate-limit');
const { wrap } = require('../middleware');
const { createOrder, getOrderByToken } = require('../controllers/order.controller');

const router = express.Router();

// Batasi 20 pesanan per 10 menit per IP untuk mencegah spam.
const orderLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  limit: 20,
  standardHeaders: true,
  legacyHeaders: false,
});

router.post('/', orderLimiter, wrap(createOrder));
router.get('/:publicToken', wrap(getOrderByToken));

module.exports = router;
