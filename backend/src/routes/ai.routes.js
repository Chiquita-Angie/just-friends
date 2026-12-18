// Route rekomendasi AI di bawah /api/ai (publik, dipakai halaman Menu dan Bulk Order).
const express = require('express');
const rateLimit = require('express-rate-limit');
const { wrap } = require('../middleware');
const { recommendProducts, recommendBulkOrder } = require('../controllers/ai.controller');

const router = express.Router();

// Batasi 60 permintaan per 5 menit per IP agar kuota Gemini tidak dihabiskan satu orang.
// (Halaman Menu mengirim permintaan saat pelanggan mengetik, jadi batasnya dibuat longgar.)
const aiLimiter = rateLimit({
  windowMs: 5 * 60 * 1000,
  limit: 60,
  standardHeaders: true,
  legacyHeaders: false,
  message: { status: 'failed', message: 'Terlalu banyak permintaan rekomendasi. Coba lagi beberapa menit lagi.' },
});
router.use(aiLimiter);

router.post('/recommend', wrap(recommendProducts)); // Rekomendasi varian -> layanan ai-recommender
router.post('/bulk-recommend', wrap(recommendBulkOrder)); // Paket bulk order -> layanan ai-bulkorder

module.exports = router;
