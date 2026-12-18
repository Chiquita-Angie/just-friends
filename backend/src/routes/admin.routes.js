// Route dashboard admin di bawah /api/admin.
// Semua route, kecuali /login, wajib membawa token admin (lihat `adminOnlyRoute`).
const express = require('express');
const rateLimit = require('express-rate-limit');
const { wrap, fail, auth, adminOnly } = require('../middleware');
const authController = require('../controllers/auth.controller');
const admin = require('../controllers/admin.controller');

const router = express.Router();

// Rangkaian middleware: cek token dulu, lalu pastikan role-nya admin.
const adminOnlyRoute = [auth, adminOnly];

// Maksimal 8 percobaan login per 15 menit per IP, untuk menahan tebak-tebakan password.
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 8,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) =>
    fail(
      res,
      429,
      'Terlalu banyak percobaan login. Tunggu 15 menit sebelum mencoba kembali. ' +
        'Pastikan akun admin sudah dibuat melalui npm run admin:create.',
    ),
});

// Autentikasi
router.post('/login', loginLimiter, wrap(authController.login));
router.get('/me', adminOnlyRoute, authController.me);
router.post('/logout', adminOnlyRoute, authController.logout);

// Pesanan (fitur pesanan ganda ada di duplicate.routes.js, dipasang di server.js)
router.get('/orders', adminOnlyRoute, wrap(admin.listOrders));
router.patch('/orders/:id', adminOnlyRoute, wrap(admin.updateOrder));

// Ringkasan & laporan
router.get('/summary', adminOnlyRoute, wrap(admin.getSummary));
router.get('/reports/monthly', adminOnlyRoute, wrap(admin.getMonthlyReport));

// Menu / produk
router.get('/products', adminOnlyRoute, wrap(admin.listProducts));
router.patch('/products/:id', adminOnlyRoute, wrap(admin.updateProduct));

// Stan & pengaturan toko
router.put('/booth', adminOnlyRoute, wrap(admin.updateBooth));
router.put('/settings', adminOnlyRoute, wrap(admin.updateSettings));

// Jadwal stan
router.get('/schedules', adminOnlyRoute, wrap(admin.listSchedules));
router.post('/schedules', adminOnlyRoute, wrap(admin.createSchedule));
router.delete('/schedules/:id', adminOnlyRoute, wrap(admin.deleteSchedule));

module.exports = router;
