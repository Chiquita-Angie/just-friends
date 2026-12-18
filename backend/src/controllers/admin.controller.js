// Fitur dashboard admin: pesanan, ringkasan & laporan, menu, stan, pengaturan, dan jadwal stan.
// Semua endpoint di sini sudah dilindungi auth + adminOnly di admin.routes.js.
const db = require('../db');
const { ok, fail } = require('../middleware');
const { ORDER_STATUSES, isNumericId } = require('../utils/validation');

// ======================= PESANAN =======================

// GET /api/admin/orders?status=&q=&from=&to= — daftar pesanan dengan filter opsional.
async function listOrders(req, res) {
  const { status = '', q = '', from = '', to = '' } = req.query;

  // Susun WHERE secara dinamis. Nilai tetap dikirim sebagai parameter ($1, $2, ...) agar aman dari SQL injection.
  const args = [];
  const where = [];
  const addParam = (value) => {
    args.push(value);
    return `$${args.length}`;
  };

  if (status) where.push(`o.status = ${addParam(status)}`);
  if (from) where.push(`o.created_at >= ${addParam(from)}::date`);
  if (to) where.push(`o.created_at < (${addParam(to)}::date + interval '1 day')`);
  if (q) {
    const p = addParam(`%${q}%`);
    where.push(`(o.code ILIKE ${p} OR o.customer_name ILIKE ${p} OR o.phone ILIKE ${p})`);
  }

  const result = await db.query(
    `SELECT o.id, o.code,
            o.customer_name  AS name,
            o.phone,
            o.delivery_date  AS date,
            o.purpose, o.address,
            o.address_note   AS "addressNote",
            o.map_url        AS "mapUrl",
            o.note,
            o.total_amount   AS total,
            o.status,
            o.flag_dismissed AS dismissed,
            o.created_at     AS "createdAt",
            -- Gabungkan item menjadi objek JSON { idProduk: jumlah }.
            COALESCE(json_object_agg(i.product_id, i.quantity)
                     FILTER (WHERE i.product_id IS NOT NULL), '{}') AS items
       FROM orders o
       LEFT JOIN order_items i ON i.order_id = o.id
      ${where.length ? 'WHERE ' + where.join(' AND ') : ''}
      GROUP BY o.id
      ORDER BY o.created_at DESC`,
    args,
  );
  ok(res, { orders: result.rows });
}

// PATCH /api/admin/orders/:id — ubah status pesanan dan/atau tandai "bukan pesanan ganda".
async function updateOrder(req, res) {
  if (!isNumericId(req.params.id)) return fail(res, 404, 'Pesanan tidak ditemukan');

  const { status, flagDismissed } = req.body || {};
  if (status !== undefined && !ORDER_STATUSES.includes(status)) return fail(res, 400, 'Status pesanan tidak valid');
  if (status === undefined && flagDismissed === undefined) return fail(res, 400, 'Tidak ada perubahan');

  const sets = [];
  const args = [];
  if (status !== undefined) {
    args.push(status);
    sets.push(`status = $${args.length}`);
  }
  if (flagDismissed !== undefined) {
    args.push(Boolean(flagDismissed));
    sets.push(`flag_dismissed = $${args.length}`);
  }
  args.push(req.params.id);

  const result = await db.query(
    `UPDATE orders SET ${sets.join(', ')}
      WHERE id = $${args.length}
      RETURNING id, code, status, flag_dismissed AS "flagDismissed"`,
    args,
  );
  if (!result.rowCount) return fail(res, 404, 'Pesanan tidak ditemukan');
  ok(res, result.rows[0]);
}

// ======================= RINGKASAN & LAPORAN =======================
// Pesanan berstatus "Dibatalkan" tidak dihitung di semua angka ringkasan.

// GET /api/admin/summary — angka utama di halaman Ringkasan dashboard.
async function getSummary(req, res) {
  const totals = await db.query(`
    SELECT COUNT(*)::int AS total_orders,
           COALESCE(SUM((SELECT COALESCE(SUM(quantity), 0)
                            FROM order_items i
                           WHERE i.order_id = o.id)), 0)::int AS bottles_sold,
           COALESCE(SUM(total_amount), 0)::int AS revenue
      FROM orders o
     WHERE status <> 'Dibatalkan'`);

  const recent = await db.query(`
    SELECT code,
           customer_name AS name,
           total_amount  AS total,
           status,
           created_at    AS "createdAt"
      FROM orders
     WHERE status <> 'Dibatalkan'
     ORDER BY created_at DESC
     LIMIT 8`);

  const topVariant = await db.query(`
    SELECT product_name AS name, SUM(quantity)::int AS bottles
      FROM order_items i
      JOIN orders o ON o.id = i.order_id
     WHERE o.status <> 'Dibatalkan'
     GROUP BY product_name
     ORDER BY bottles DESC
     LIMIT 1`);

  ok(res, {
    ...totals.rows[0],
    topVariant: topVariant.rows[0] || null,
    recentOrders: recent.rows,
  });
}

// GET /api/admin/reports/monthly?year=2026 — penjualan per bulan (zona waktu WIB).
async function getMonthlyReport(req, res) {
  const year = Number(req.query.year) || new Date().getFullYear();
  const result = await db.query(
    `SELECT EXTRACT(MONTH FROM o.created_at AT TIME ZONE 'Asia/Jakarta')::int AS month,
            COALESCE(SUM(i.quantity), 0)::int   AS bottles,
            COALESCE(SUM(i.line_total), 0)::int AS revenue,
            COUNT(DISTINCT o.id)::int           AS orders
       FROM orders o
       JOIN order_items i ON i.order_id = o.id
      WHERE o.status <> 'Dibatalkan'
        AND EXTRACT(YEAR FROM o.created_at AT TIME ZONE 'Asia/Jakarta') = $1
      GROUP BY 1
      ORDER BY 1`,
    [year],
  );
  ok(res, { year, months: result.rows });
}

// ======================= MENU / PRODUK =======================

// GET /api/admin/products — semua kolom produk (termasuk yang tidak tampil di publik).
async function listProducts(req, res) {
  const result = await db.query('SELECT * FROM products ORDER BY sort_order');
  ok(res, { products: result.rows });
}

// PATCH /api/admin/products/:id — ubah harga dan/atau status tersedia.
async function updateProduct(req, res) {
  const { price, is_available } = req.body || {};
  if (price === undefined && is_available === undefined) {
    return fail(res, 400, 'Harga atau ketersediaan wajib diisi');
  }
  if (price !== undefined && (!Number.isInteger(Number(price)) || Number(price) < 0)) {
    return fail(res, 400, 'Harga tidak valid');
  }

  const sets = [];
  const args = [];
  if (price !== undefined) {
    args.push(Number(price));
    sets.push(`price = $${args.length}`);
  }
  if (is_available !== undefined) {
    args.push(Boolean(is_available));
    sets.push(`is_available = $${args.length}`);
  }
  args.push(req.params.id);

  const result = await db.query(
    `UPDATE products SET ${sets.join(', ')}
      WHERE id = $${args.length}
      RETURNING id, name, price, is_available`,
    args,
  );
  if (!result.rowCount) return fail(res, 404, 'Produk tidak ditemukan');
  ok(res, result.rows[0]);
}

// ======================= STAN & PENGATURAN TOKO =======================
// Tabel booth_status dan store_settings hanya punya satu baris (id = true).

// PUT /api/admin/booth — perbarui status buka/tutup, lokasi, dan jam stan.
async function updateBooth(req, res) {
  const b = req.body || {};
  const result = await db.query(
    `UPDATE booth_status
        SET is_open = $1, name = $2, address = $3, lat = $4, lng = $5,
            maps_url = $6, open_time = $7, close_time = $8, note = $9
      WHERE id = true
      RETURNING *`,
    [
      Boolean(b.open),
      b.name || '',
      b.address || '',
      b.lat ?? null,
      b.lng ?? null,
      b.mapsUrl || null,
      b.openTime || null,
      b.closeTime || null,
      b.note || '',
    ],
  );
  ok(res, result.rows[0]);
}

// PUT /api/admin/settings — teks minimal bulk order, area antar, jadwal pre-order.
async function updateSettings(req, res) {
  const b = req.body || {};
  const result = await db.query(
    `UPDATE store_settings
        SET bulk_min_text = $1, delivery_area = $2, preorder_schedule = $3
      WHERE id = true
      RETURNING bulk_min_text AS "bulkMin", delivery_area AS area, preorder_schedule AS schedule`,
    [b.bulkMin || '', b.area || '', b.schedule || ''],
  );
  ok(res, result.rows[0]);
}

// ======================= JADWAL STAN =======================

// GET /api/admin/schedules — semua jadwal, termasuk yang sudah lewat (beda dengan endpoint publik).
async function listSchedules(req, res) {
  const result = await db.query(`
    SELECT id,
           event_date AS "eventDate",
           name, address,
           time_text  AS "timeText"
      FROM booth_schedules
     ORDER BY event_date DESC, id DESC`);
  ok(res, { schedule: result.rows });
}

// POST /api/admin/schedules — tambah jadwal stan baru.
async function createSchedule(req, res) {
  const b = req.body || {};
  if (!b.eventDate || !b.name) return fail(res, 400, 'Tanggal dan nama jadwal wajib diisi');

  const result = await db.query(
    `INSERT INTO booth_schedules (event_date, name, address, time_text)
     VALUES ($1, $2, $3, $4)
     RETURNING id, event_date AS "eventDate", name, address, time_text AS "timeText"`,
    [b.eventDate, b.name, b.address || '', b.timeText || ''],
  );
  ok(res, result.rows[0], 201);
}

// DELETE /api/admin/schedules/:id — hapus jadwal stan.
async function deleteSchedule(req, res) {
  if (!isNumericId(req.params.id)) return fail(res, 404, 'Jadwal tidak ditemukan');

  const result = await db.query('DELETE FROM booth_schedules WHERE id = $1 RETURNING id', [req.params.id]);
  if (!result.rowCount) return fail(res, 404, 'Jadwal tidak ditemukan');
  ok(res, { deleted: true });
}

module.exports = {
  listOrders,
  updateOrder,
  getSummary,
  getMonthlyReport,
  listProducts,
  updateProduct,
  updateBooth,
  updateSettings,
  listSchedules,
  createSchedule,
  deleteSchedule,
};
