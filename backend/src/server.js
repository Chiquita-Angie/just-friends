// Titik masuk backend Just Friends.
// File ini hanya menyiapkan Express dan memasang route. Logika tiap fitur ada di:
//   routes/      -> daftar URL dan middleware-nya
//   controllers/ -> isi tiap endpoint (validasi + query database)
//   services/    -> pemanggilan ke layanan AI (FastAPI) dan query yang dipakai ulang
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const { notFound, errorHandler } = require('./middleware');

const publicRoutes = require('./routes/public.routes');
const orderRoutes = require('./routes/order.routes');
const adminRoutes = require('./routes/admin.routes');
const duplicateRoutes = require('./routes/duplicate.routes');
const aiRoutes = require('./routes/ai.routes');

// JWT_SECRET pendek/kosong membuat token admin bisa dipalsukan. Di production server menolak jalan.
if ((process.env.JWT_SECRET || '').length < 32) {
  const msg = 'JWT_SECRET minimal 32 karakter acak. Buat dengan: node -e "console.log(require(\'crypto\').randomBytes(48).toString(\'hex\'))"';
  if (process.env.NODE_ENV === 'production') { console.error(msg); process.exit(1); }
  console.warn('Peringatan: ' + msg);
}

const app = express();

// Di hosting (Render, dll.) request lewat proxy. Tanpa ini semua pengunjung terbaca ber-IP sama,
// sehingga batas login/pesanan (rate limit) berlaku untuk semua orang sekaligus.
// TRUST_PROXY = jumlah proxy di depan server; default 1 saat production, 0 saat lokal.
app.set('trust proxy', Number(process.env.TRUST_PROXY ?? (process.env.NODE_ENV === 'production' ? 1 : 0)));

// ---------- Middleware global ----------
app.use(helmet()); // Header keamanan standar.
app.use(
  cors({
    // FRONTEND_ORIGIN boleh berisi beberapa domain, pisahkan dengan koma.
    origin: (process.env.FRONTEND_ORIGIN || 'http://localhost:5173').split(',').map((s) => s.trim()),
    credentials: true,
  }),
);
app.use(express.json({ limit: '1mb' }));

// ---------- Route ----------
app.use('/api/ai', aiRoutes);
app.use('/api/admin/orders/duplicates', duplicateRoutes); // Dipasang sebelum adminRoutes agar tidak dianggap /orders/:id.
app.use('/api/admin', adminRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api', publicRoutes);

// ---------- Penanganan 404 & error (harus paling akhir) ----------
app.use(notFound);
app.use(errorHandler);

// Dijalankan langsung (npm start / npm run dev) -> buka port.
// Di-import (Vercel serverless lewat api/index.js) -> cukup ekspor app.
if (require.main === module) {
  const port = Number(process.env.PORT || 5000);
  app.listen(port, () => console.log(`Just Friends API listening on http://localhost:${port}`));
}

module.exports = app;
