// Klien HTTP ke tiga layanan AI FastAPI. Setiap request membawa header X-API-Key = AI_INTERNAL_API_KEY.
const RECOMMENDER_URL = (process.env.AI_RECOMMENDER_URL || 'http://localhost:8001').replace(/\/$/, '');
const BULKORDER_URL = (process.env.AI_BULKORDER_URL || 'http://localhost:8002').replace(/\/$/, '');
const ORDER_CHECKER_URL = (process.env.AI_ORDER_CHECKER_URL || 'http://localhost:8003').replace(/\/$/, '');
const API_KEY = process.env.AI_INTERNAL_API_KEY || '';

async function postJson(url, payload, timeoutMs = 30000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...(API_KEY ? { 'X-API-Key': API_KEY } : {}) },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      const error = new Error(data.detail || data.message || `AI service returned HTTP ${response.status}`);
      error.status = response.status >= 500 ? 502 : response.status;
      throw error;
    }
    return data;
  } catch (error) {
    if (error.name === 'AbortError') {
      throw Object.assign(new Error('Layanan AI melewati batas waktu.'), { status: 504 });
    }
    if (error.code === 'ECONNREFUSED' || error.cause?.code === 'ECONNREFUSED' || error.name === 'TypeError') {
      throw Object.assign(new Error('Layanan AI belum tersedia. Pastikan container FastAPI berjalan.'), { status: 503 });
    }
    throw error;
  } finally {
    clearTimeout(timer);
  }
}

async function recommendVariant({ jumlahOrang, jenisAcara = '', preferensiRasa = '', kadarGula = null, hargaTerkini }) {
  return postJson(`${RECOMMENDER_URL}/api/recommend-variant`, {
    jumlah_orang: Number(jumlahOrang),
    jenis_acara: jenisAcara,
    preferensi_rasa: Array.isArray(preferensiRasa) ? preferensiRasa.join(', ') : String(preferensiRasa || ''),
    kadar_gula: kadarGula || null,
    harga_terkini: hargaTerkini,
  });
}

// Layanan bulk menerima maksimal 10 preferensi, masing-masing maksimal 40 karakter.
// Catatan bebas dari pembeli dipecah per frasa (koma, titik, "dan"), lalu dibungkus per kata agar tidak terpotong.
const MAX_PREF_LEN = 40;
const MAX_PREF_COUNT = 10;

function toPhrases(text) {
  return String(text || '')
    .split(/[,.;\n]+|\s+dan\s+/i)
    .map((s) => s.trim())
    .filter(Boolean)
    .flatMap((phrase) => {
      const out = [];
      let current = '';
      for (const word of phrase.split(/\s+/)) {
        const next = current ? `${current} ${word}` : word;
        if (next.length <= MAX_PREF_LEN) current = next;
        else {
          if (current) out.push(current);
          current = word.slice(0, MAX_PREF_LEN);
        }
      }
      if (current) out.push(current);
      return out;
    });
}

// Nama acara di website -> kategori yang dikenal layanan bulk (lihat BOTOL_PER_TAMU di bulk_recommender.py).
const BULK_EVENT = {
  'arisan': 'arisan/keluarga',
  'ulang tahun': 'syukuran',
  'rapat kantor': 'lainnya',
  'acara kampus': 'lainnya',
  'lainnya': 'lainnya',
};

function toBulkEvent(name) {
  const key = String(name || '').trim().toLowerCase();
  return BULK_EVENT[key] || key || 'lainnya';
}

async function recommendBulk({ guests, budget, tastes = [], note = '', jenisAcara = 'lainnya', hargaTerkini }) {
  const preferensi = [
    ...(Array.isArray(tastes) ? tastes : []).map((t) => String(t).trim().slice(0, MAX_PREF_LEN)).filter(Boolean),
    ...toPhrases(note),
  ].slice(0, MAX_PREF_COUNT);
  return postJson(`${BULKORDER_URL}/rekomendasi-paket`, {
    jumlah_tamu: Number(guests),
    jenis_acara: toBulkEvent(jenisAcara),
    budget: Number(budget),
    preferensi,
    dengan_penjelasan: true,
    harga_terkini: hargaTerkini,
  }, 45000);
}

async function checkAllOrders(orders) {
  return postJson(`${ORDER_CHECKER_URL}/api/check-orders`, orders, 45000);
}

module.exports = { recommendVariant, recommendBulk, checkAllOrders };
