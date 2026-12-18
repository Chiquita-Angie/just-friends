// Login admin dengan JWT. Akun admin dibuat lewat `npm run admin:create`.
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../db');
const { ok, fail } = require('../middleware');

// POST /api/admin/login — cocokkan password, lalu kirim token yang berlaku JWT_EXPIRES_IN (default 8 jam).
async function login(req, res) {
  const { username, password } = req.body || {};
  if (!username || !password) return fail(res, 400, 'Username dan password wajib diisi');

  const result = await db.query(
    'SELECT id, username, password_hash FROM admin_users WHERE username = $1',
    [String(username)],
  );
  const admin = result.rows[0];
  // Pesan sengaja disamakan agar orang tidak bisa menebak username mana yang terdaftar.
  if (!admin || !(await bcrypt.compare(String(password), admin.password_hash))) {
    return fail(res, 401, 'Username atau password salah');
  }

  const token = jwt.sign(
    { id: admin.id, username: admin.username, role: 'admin' },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '8h' },
  );
  ok(res, { token, admin: { id: admin.id, username: admin.username } });
}

// GET /api/admin/me — data admin dari token yang sedang dipakai.
function me(req, res) {
  ok(res, { admin: req.admin });
}

// POST /api/admin/logout — JWT tidak disimpan di server, jadi cukup dihapus di sisi browser.
function logout(req, res) {
  ok(res, { message: 'Logout berhasil. Hapus token dari client.' });
}

module.exports = { login, me, logout };
