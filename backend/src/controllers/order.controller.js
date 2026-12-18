// Pesanan dari pelanggan: membuat pre-order baru dan melihat konfirmasinya.
const crypto = require('crypto');
const db = require('../db');
const { ok, fail } = require('../middleware');
const { normalizePhone, isUuid, httpError } = require('../utils/validation');

const GOOGLE_MAPS_URL = /^https:\/\/(maps\.app\.goo\.gl|www\.google\.com\/maps|maps\.google\.com)\//i;

// Panjang maksimal tiap isian teks pesanan.
const MAX_LENGTH = { name: 100, purpose: 60, address: 300, addressNote: 200, mapUrl: 300, note: 500 };
const FIELD_LABEL = { name: 'nama', purpose: 'kegiatan', address: 'alamat', addressNote: 'patokan alamat', mapUrl: 'link lokasi', note: 'catatan' };

// Mengambil dan merapikan isian form. Beberapa field punya nama alternatif dari versi lama frontend.
function readOrderForm(body) {
  return {
    name: String(body.name || body.customerName || '').trim(),
    phone: normalizePhone(body.phone),
    date: body.date || body.deliveryDate,
    purpose: String(body.purpose || '').trim(),
    address: String(body.address || '').trim(),
    addressNote: String(body.addressNote || '').trim(),
    mapUrl: String(body.mapUrl || '').trim() || null,
    note: String(body.note || '').trim(),
    // items berbentuk { idProduk: jumlah }, contoh { mangga: 3, melon: 2 }. Jumlah 0 dibuang.
    entries: Object.entries(body.items || {}).filter(([, qty]) => Number(qty) > 0),
  };
}

// Mengembalikan pesan error pertama yang ditemukan, atau null jika form valid.
function validateOrderForm(form) {
  if (form.name.length < 2) return 'Nama pelanggan minimal 2 karakter';
  if (!/^08\d{8,12}$/.test(form.phone)) return 'Nomor WhatsApp tidak valid';
  if (!form.date || !form.purpose) return 'Tanggal pesanan dan kegiatan wajib diisi';
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(form.date)) || Number.isNaN(Date.parse(form.date))) return 'Format tanggal pesanan tidak valid';
  // Batas panjang isian: mencegah spam teks raksasa masuk ke database.
  const tooLong = Object.entries(MAX_LENGTH).find(([field, max]) => (form[field] || '').length > max);
  if (tooLong) return `Isian ${FIELD_LABEL[tooLong[0]]} maksimal ${tooLong[1]} karakter`;
  if (form.address.length < 5 && !form.mapUrl) return 'Alamat atau link lokasi Google Maps wajib diisi';
  if (form.mapUrl && !GOOGLE_MAPS_URL.test(form.mapUrl)) return 'Link lokasi Google Maps tidak valid';
  if (!form.entries.length) return 'Pilih minimal satu varian jus';

  const invalidQty = form.entries.some(([, qty]) => {
    const n = Number(qty);
    return !Number.isInteger(n) || n < 1 || n > 999;
  });
  if (invalidQty) return 'Jumlah tiap varian harus 1 sampai 999';

  return null;
}

// POST /api/orders — menyimpan pesanan baru beserta item-itemnya dalam satu transaksi.
async function createOrder(req, res) {
  const form = readOrderForm(req.body || {});
  const error = validateOrderForm(form);
  if (error) return fail(res, 400, error);

  const client = await db.connect();
  try {
    await client.query('BEGIN');

    // Harga diambil dari database (bukan dari browser) supaya total tidak bisa dimanipulasi.
    const ids = form.entries.map(([id]) => id);
    const products = await client.query(
      'SELECT id, name, price, is_available FROM products WHERE id = ANY($1::text[]) FOR SHARE',
      [ids],
    );
    if (products.rows.length !== ids.length) throw httpError(400, 'Ada varian jus yang tidak ditemukan');
    if (products.rows.some((p) => !p.is_available)) throw httpError(409, 'Ada varian jus yang sedang tidak tersedia');

    const productById = new Map(products.rows.map((p) => [p.id, p]));
    const total = form.entries.reduce((sum, [id, qty]) => sum + productById.get(id).price * Number(qty), 0);

    // public_token dipakai di link konfirmasi pelanggan, supaya id asli pesanan tidak bisa ditebak.
    const publicToken = crypto.randomUUID();
    const inserted = await client.query(
      `INSERT INTO orders (public_token, customer_name, phone, delivery_date, purpose,
                           address, address_note, map_url, note, total_amount)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
       RETURNING id, code, public_token, created_at, total_amount, status`,
      [publicToken, form.name, form.phone, form.date, form.purpose,
        form.address, form.addressNote, form.mapUrl, form.note, total],
    );
    const order = inserted.rows[0];

    for (const [id, qty] of form.entries) {
      const product = productById.get(id);
      await client.query(
        `INSERT INTO order_items (order_id, product_id, product_name, unit_price, quantity)
         VALUES ($1, $2, $3, $4, $5)`,
        [order.id, id, product.name, product.price, Number(qty)],
      );
    }

    await client.query('COMMIT');

    ok(res, {
      ...order,
      items: Object.fromEntries(form.entries.map(([id, qty]) => [id, Number(qty)])),
      confirmationUrl: `/api/orders/${order.public_token}`,
    }, 201);
  } catch (err) {
    await client.query('ROLLBACK');
    if (err.status) return fail(res, err.status, err.message);
    throw err;
  } finally {
    client.release();
  }
}

// GET /api/orders/:publicToken — ringkasan pesanan untuk halaman konfirmasi pelanggan.
async function getOrderByToken(req, res) {
  // Token bukan UUID pasti tidak ada; cek dulu agar PostgreSQL tidak melempar error 500.
  if (!isUuid(req.params.publicToken)) return fail(res, 404, 'Pesanan tidak ditemukan');

  const order = await db.query(
    `SELECT id, code,
            customer_name AS name,
            delivery_date AS date,
            purpose,
            total_amount  AS total,
            status, created_at
       FROM orders
      WHERE public_token = $1`,
    [req.params.publicToken],
  );
  if (!order.rowCount) return fail(res, 404, 'Pesanan tidak ditemukan');

  const items = await db.query(
    'SELECT product_id, product_name, unit_price, quantity, line_total FROM order_items WHERE order_id = $1',
    [order.rows[0].id],
  );
  ok(res, { order: order.rows[0], items: items.rows });
}

module.exports = { createOrder, getOrderByToken };
