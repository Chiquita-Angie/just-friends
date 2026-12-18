// Helper kecil untuk validasi dan normalisasi input.

// Status pesanan yang boleh dipakai (sama dengan pilihan di dashboard admin).
const ORDER_STATUSES = ['Baru', 'Diproses', 'Selesai', 'Dibatalkan'];

// "+62 812-3456" atau "62812..." -> "0812...". Semua karakter selain angka dibuang.
const normalizePhone = (value) =>
  String(value || '')
    .replace(/\D/g, '')
    .replace(/^62/, '0');

// true jika parameter URL berupa angka bulat positif (contoh: /orders/12).
const isNumericId = (value) => /^\d+$/.test(String(value));

// true jika teks berformat UUID (dipakai untuk public_token pesanan).
const isUuid = (value) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(String(value));

// Membuat Error yang membawa kode HTTP, supaya bisa ditangkap dan dibalas dengan status yang tepat.
const httpError = (status, message) => Object.assign(new Error(message), { status });

module.exports = { ORDER_STATUSES, normalizePhone, isNumericId, isUuid, httpError };
