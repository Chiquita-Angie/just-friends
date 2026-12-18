// Route deteksi pesanan ganda di bawah /api/admin/orders/duplicates (khusus admin).
const express = require('express');
const { wrap, auth, adminOnly } = require('../middleware');
const { listDuplicates, analyzeOrdersWithAI } = require('../controllers/duplicate.controller');

const router = express.Router();
router.use(auth, adminOnly);

router.get('/', wrap(listDuplicates)); // Kelompok pesanan dengan nomor WA yang sama (SQL).
router.post('/analyze-ai', wrap(analyzeOrdersWithAI)); // Analisis lebih dalam lewat layanan AI order checker.

module.exports = router;
