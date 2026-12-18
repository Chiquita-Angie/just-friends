// Middleware dan helper yang dipakai bersama oleh semua route.
const jwt = require('jsonwebtoken');

// ---------- Format respons standar ----------
// Semua endpoint membalas dengan bentuk { status: 'success', data } atau { status: 'failed', message }.
const ok = (res, data, status = 200) => res.status(status).json({ status: 'success', data });
const fail = (res, status, message) => res.status(status).json({ status: 'failed', message });

// Membungkus handler async agar error yang dilempar diteruskan ke errorHandler di bawah.
const wrap = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

// ---------- Autentikasi admin ----------
// Mengecek header "Authorization: Bearer <token>" lalu menyimpan isi token di req.admin.
function auth(req, res, next) {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) return fail(res, 401, 'Token admin diperlukan');

  try {
    req.admin = jwt.verify(header.slice(7), process.env.JWT_SECRET);
    return next();
  } catch {
    return fail(res, 401, 'Token tidak valid atau kedaluwarsa');
  }
}

// Dipasang setelah auth: hanya token dengan role admin yang boleh lewat.
function adminOnly(req, res, next) {
  if (req.admin?.role !== 'admin') return fail(res, 403, 'Akses admin ditolak');
  next();
}

// ---------- Penanganan error global ----------
// Dipasang paling akhir di server.js.
function notFound(req, res) {
  fail(res, 404, 'Endpoint tidak ditemukan');
}

// eslint-disable-next-line no-unused-vars -- Express mengenali error handler dari 4 parameternya.
function errorHandler(err, req, res, next) {
  console.error(err);
  const message =
    process.env.NODE_ENV === 'production'
      ? 'Terjadi kesalahan server' // Jangan bocorkan detail error ke publik.
      : err.message || 'Internal server error';
  res.status(err.status || 500).json({ status: 'failed', message });
}

module.exports = { ok, fail, wrap, auth, adminOnly, notFound, errorHandler };
