// Endpoint publik (tanpa login): info API, cek kesehatan, menu, pengaturan toko, dan stan.
const db = require('../db');
const { ok } = require('../middleware');

// GET /api — daftar endpoint utama, berguna saat dibuka langsung di browser.
function apiInfo(req, res) {
  ok(res, {
    service: 'Just Friends API',
    endpoints: {
      health: '/api/health',
      products: '/api/products',
      adminLogin: 'POST /api/admin/login',
    },
  });
}

// GET /api/health — memastikan server dan database sama-sama hidup.
async function health(req, res) {
  await db.query('SELECT 1');
  ok(res, { service: 'Just Friends API', status: 'running', database: 'connected' });
}

// GET /api/products — semua varian jus, sudah diurutkan untuk ditampilkan di menu.
async function listProducts(req, res) {
  const result = await db.query(`
    SELECT id, name, description, price,
           image_url    AS img,
           tags, badge,
           accent_color AS accent,
           is_best      AS best,
           is_available AS available,
           sort_order
      FROM products
     ORDER BY sort_order, id`);
  ok(res, { products: result.rows });
}

// GET /api/settings — teks minimal bulk order, area antar, dan jadwal pre-order.
async function getSettings(req, res) {
  const result = await db.query(`
    SELECT bulk_min_text     AS "bulkMin",
           delivery_area     AS area,
           preorder_schedule AS schedule
      FROM store_settings
     WHERE id = true`);
  ok(res, result.rows[0] || { bulkMin: 'Minimal 20 botol', area: '', schedule: '' });
}

// GET /api/booth — status stan saat ini + jadwal stan yang belum lewat.
async function getBooth(req, res) {
  const booth = await db.query(`
    SELECT is_open    AS open,
           name, address, lat, lng,
           maps_url   AS "mapsUrl",
           open_time  AS "openTime",
           close_time AS "closeTime",
           note,
           updated_at AS "updatedAt"
      FROM booth_status
     WHERE id = true`);

  const schedule = await db.query(`
    SELECT id,
           event_date AS "eventDate",
           name, address,
           time_text  AS "timeText"
      FROM booth_schedules
     WHERE event_date >= CURRENT_DATE
     ORDER BY event_date`);

  ok(res, { booth: booth.rows[0] || {}, schedule: schedule.rows });
}

module.exports = { apiInfo, health, listProducts, getSettings, getBooth };
