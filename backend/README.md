# Backend API — Just Friends

Backend REST API untuk website pelanggan dan dashboard admin Just Friends.

## Teknologi

- Node.js + Express: API HTTP
- PostgreSQL + `pg`: penyimpanan data
- `bcryptjs`: hashing password admin
- `jsonwebtoken`: token login admin
- `express-rate-limit`: batas percobaan login dan pemesanan

## Peta file

Alur request: `server.js` → `routes/` (URL + middleware) → `controllers/` (validasi + query) → `services/` (panggilan ke AI / query yang dipakai ulang).

```text
src/
├── server.js                     # Setup Express, CORS, helmet; memasang semua route
├── db.js                         # Connection pool PostgreSQL dari .env
├── middleware.js                 # ok/fail (format respons), wrap (async), auth + adminOnly (JWT), 404 & error handler
├── createAdmin.js                # Script `npm run admin:create`
├── utils/
│   └── validation.js             # Daftar status pesanan, normalisasi nomor WA, cek id angka
├── routes/
│   ├── public.routes.js          # /api, /api/health, /api/products, /api/settings, /api/booth
│   ├── order.routes.js           # /api/orders (buat pesanan + lihat konfirmasi), rate limit 20/10 menit
│   ├── admin.routes.js           # /api/admin/* (login, pesanan, ringkasan, laporan, menu, stan, jadwal)
│   ├── duplicate.routes.js       # /api/admin/orders/duplicates
│   └── ai.routes.js              # /api/ai/recommend, /api/ai/bulk-recommend
├── controllers/
│   ├── public.controller.js
│   ├── order.controller.js       # Validasi form + transaksi simpan pesanan
│   ├── auth.controller.js        # Login/me/logout admin
│   ├── admin.controller.js       # Semua fitur dashboard admin
│   ├── duplicate.controller.js
│   └── ai.controller.js          # Menerjemahkan request/response frontend <-> layanan AI
└── services/
    ├── ai.service.js             # HTTP client ke 3 layanan FastAPI (header X-API-Key)
    └── duplicate.service.js      # Query pengelompokan pesanan per nomor WA
```

**Menambah endpoint baru:** tulis fungsinya di controller yang sesuai, lalu daftarkan URL-nya di file `routes/` yang sesuai. Bungkus fungsi async dengan `wrap(...)` dan tambahkan `adminOnlyRoute` jika khusus admin.

File lain: `postman/` (koleksi request untuk uji API) dan `.env.example` (template konfigurasi; salin menjadi `.env`).

## Konfigurasi

Di folder `backend`, salin `.env.example` menjadi `.env`. Isi `PGPASSWORD` dengan password PostgreSQL yang benar. Konfigurasi contoh memakai variabel terpisah agar password yang memiliki simbol tidak perlu di-URL-encode. Pastikan `DATABASE_URL` kosong ketika memakai `PGHOST` / `PGPASSWORD`.

`ADMIN_USERNAME` dan `ADMIN_PASSWORD` adalah kredensial dashboard admin, bukan kredensial PostgreSQL. Password admin minimal 10 karakter. Baca [ADMIN-LOGIN.md](ADMIN-LOGIN.md) untuk membuat akun dan menangani error 429.

## Menjalankan

Pastikan database `justfriends` sudah dibuat dan `../database/schema.sql` serta `../database/seed.sql` sudah dijalankan.

```powershell
npm install
npm run admin:create
npm run dev
```

Health check: `http://localhost:5000/api/health`
Produk: `http://localhost:5000/api/products`

## Endpoint utama

- `GET /api/health` — status API dan koneksi database
- `GET /api/products` — katalog produk
- `GET /api/settings` — pengaturan toko
- `GET /api/booth` — status dan jadwal stan
- `POST /api/orders` — membuat pesanan
- `GET /api/orders/:publicToken` — detail pesanan publik
- `POST /api/admin/login` — login admin
- `/api/admin/*` — endpoint dashboard, memerlukan JWT admin

Root `/api` tidak harus menjadi endpoint. Jika `/api` menampilkan `Endpoint tidak ditemukan`, uji endpoint spesifik seperti `/api/health`.

## Troubleshooting

- `database: connected` pada `/api/health` berarti backend berhasil mengakses PostgreSQL.
- `client password must be a string`: periksa `.env`, kosongkan `DATABASE_URL` dan isi `PGPASSWORD`, lalu restart backend.
- `Request gagal (429)`: batas login 8 percobaan per 15 menit; tunggu, jangan menebak password.
- `401 Username atau password salah`: jalankan `npm run admin:create` dengan konfigurasi admin yang benar.
- `relation does not exist`: jalankan `database/schema.sql` dan kemudian `database/seed.sql` pada database `justfriends`.

## Modul rekomendasi dan deteksi

Struktur file lengkap ada di bagian **Peta file** di atas.

### API rekomendasi varian jus

`POST /api/ai/recommend`

```json
{
  "tastes": ["Manis", "Segar"],
  "query": "mangga"
}
```

### API rekomendasi bulk order

`POST /api/ai/bulk-recommend`

```json
{
  "guests": 100,
  "budget": 1000000,
  "tastes": ["Manis", "Segar"],
  "note": "Tidak terlalu manis"
}
```

### API deteksi pesanan ganda

`GET /api/admin/orders/duplicates` (wajib Bearer token admin). Response berisi grup nomor WhatsApp yang memiliki sedikitnya dua pesanan aktif dan belum ditandai aman (`flag_dismissed = false`). Ini adalah deteksi berbasis aturan, bukan model machine learning.

> Catatan metode: dua layanan rekomendasi pada implementasi ini merupakan sistem rule-based/optimasi berbasis tag, harga, stok, preferensi, dan budget. Keduanya belum merupakan model machine learning terlatih. Penamaan endpoint AI dipertahankan agar sesuai dengan integrasi antarmuka website.
