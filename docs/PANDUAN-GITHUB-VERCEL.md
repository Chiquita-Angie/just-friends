# Buku Panduan: Kolaborasi GitHub & Deploy Vercel — Just Friends

Panduan langkah demi langkah untuk mengubah kode, bekerja sama dengan orang lain lewat GitHub, dan melakukan deploy ulang website frontend **Just Friends** ke Vercel.

---

## ⭐ Cara Paling Mudah untuk Non-IT (Tanpa Hafal Perintah)

### Cara 1: Klik 2x File Otomatis (Di Komputer)
Sudah tersedia tombol/file otomatis di folder utama project:
- **Mac:** klik 2x file **`Deploy-Just-Friends.command`**
- **Windows:** klik 2x file **`Deploy-Just-Friends.bat`**

Program akan memandu otomatis langkah demi langkah:
1. Mengambil update terbaru dari GitHub.
2. Menanyakan nomor WhatsApp baru (cukup ketik biasa seperti `0857-8112-8498`, otomatis diubah ke format `62...`, atau tekan **Enter** kalau tidak ganti nomor).
3. Mengecek apakah website aman untuk di-build.
4. Menyimpan & mengirim perubahan ke GitHub.
5. Meng-update website live di Vercel.

### Cara 2: Edit Langsung di Browser GitHub.com (Tanpa Terminal Sama Sekali)
Cocok untuk orang non-IT yang hanya ingin mengganti nomor WhatsApp atau teks ringan:
1. Buka repository di browser: `https://github.com/Chiquita-Angie/just-friends`
2. Buka file **`frontend/src/config/app.config.js`**.
3. Klik ikon **pensil (Edit this file)** di kanan atas.
4. Ubah nomor pada baris `waNumber` (gunakan awalan `62`, contoh: `'6285781128498'`).
5. Klik tombol hijau **Commit changes...** → **Commit changes**.
6. Jika **Auto-Deploy GitHub → Vercel** (lihat Bagian 7) sudah diaktifkan, website akan otomatis ter-update dalam ~1 menit tanpa perlu buka laptop atau terminal.

---

## Daftar Isi
1. [Gambaran Umum Alur Kerja](#1-gambaran-umum-alur-kerja)
2. [Persiapan Awal di Komputer Baru / Orang Lain](#2-persiapan-awal-di-komputer-baru--orang-lain)
3. [Cara Kolaborasi di GitHub](#3-cara-kolaborasi-di-github)
4. [Alur Mengubah Kode & Push ke GitHub](#4-alur-mengubah-kode--push-ke-github)
5. [Contoh Kasus: Mengubah Nomor WhatsApp Admin](#5-contoh-kasus-mengubah-nomor-whatsapp-admin)
6. [Cara Deploy ke Vercel](#6-cara-deploy-ke-vercel)
7. [Mengaktifkan Auto-Deploy GitHub ke Vercel](#7-mengaktifkan-auto-deploy-github-ke-vercel)
8. [Troubleshooting (Masalah Umum)](#8-troubleshooting-masalah-umum)

---

## 1. Gambaran Umum Alur Kerja

```text
Komputer (Kamu / Orang Lain)
   │
   ├─► git push origin main ──► GitHub (Chiquita-Angie/just-friends)
   │                                │
   │                                └─► (Jika Auto-Deploy aktif) ──► Vercel
   │
   └─► npx vercel --prod --yes ──► Vercel (https://just-friends-theta.vercel.app)
```

- **GitHub** menyimpan riwayat kode dan menjadi tempat sinkronisasi antara kamu dan orang lain.
- **Vercel** menayangkan folder `frontend/` sebagai website live.
- **File `.env`** tidak ikut tersimpan di GitHub demi keamanan, jadi pengaturan di Vercel diambil dari **Vercel Environment Variables** atau nilai bawaan di kode.

---

## 2. Persiapan Awal di Komputer Baru / Orang Lain

Lakukan langkah ini sekali saja saat pertama kali membuka project di komputer baru:

1. **Pastikan sudah terpasang:**
   - [Git](https://git-scm.com/)
   - [Node.js](https://nodejs.org/) (disarankan versi 18 ke atas)

2. **Download (Clone) repository dari GitHub:**
   ```bash
   git clone https://github.com/Chiquita-Angie/just-friends.git
   cd just-friends
   ```

3. **Install dependensi frontend:**
   ```bash
   cd frontend
   npm install
   ```

4. **Buat file `.env` lokal (opsional, untuk tes di komputer):**
   Salin `frontend/.env.example` menjadi `frontend/.env`:
   - **Mac / Linux:**
     ```bash
     cp .env.example .env
     ```
   - **Windows (PowerShell):**
     ```powershell
     Copy-Item .env.example .env
     ```
   Lalu sesuaikan isi `frontend/.env` jika perlu (misalnya `VITE_WA_NUMBER` dan `VITE_API_URL`).

5. **Jalankan untuk tes lokal:**
   ```bash
   npm run dev
   ```
   Buka alamat yang muncul di terminal (biasanya `http://localhost:5173`).

---

## 3. Cara Kolaborasi di GitHub

Ada 2 cara agar orang lain bisa membantu mengubah kode:

### Opsi A: Jadikan Collaborator (Paling Mudah untuk Tim Kecil)
1. Buka repository di GitHub: `https://github.com/Chiquita-Angie/just-friends`
2. Masuk ke tab **Settings** → **Collaborators** → klik **Add people**.
3. Masukkan username atau email GitHub orang tersebut.
4. Orang tersebut harus menerima undangan dari email/notifikasi GitHub agar bisa `git push` langsung ke repo.

### Opsi B: Fork & Pull Request (Tanpa Beri Akses Langsung)
1. Orang lain klik tombol **Fork** di halaman GitHub repo kamu.
2. Mereka mengedit di repo hasil fork milik mereka, lalu `git push` ke repo mereka.
3. Mereka klik **Contribute → Open pull request** ke branch `main` milikmu.
4. Kamu buka tab **Pull Requests** di GitHub, cek perubahannya, lalu klik **Merge pull request**.

---

## 4. Alur Mengubah Kode & Push ke GitHub

Setiap kali akan mulai mengedit (terutama jika ada orang lain yang juga mengedit):

1. **Selalu tarik perubahan terbaru dulu** agar tidak bentrok:
   ```bash
   git pull origin main
   ```

2. **Lakukan perubahan pada file** yang diinginkan (misalnya di dalam `frontend/src/`).

3. **Tes build di lokal** untuk memastikan tidak ada error:
   ```bash
   cd frontend
   npm run build
   cd ..
   ```

4. **Simpan dan kirim ke GitHub:**
   ```bash
   git status
   git add .
   git commit -m "Jelaskan perubahan yang dibuat secara singkat"
   git push origin main
   ```

---

## 5. Contoh Kasus: Mengubah Nomor WhatsApp Admin

Jika ingin mengganti nomor WhatsApp tujuan pesanan (gunakan format `62` tanpa `+`, tanpa spasi, tanpa tanda `-`, contoh `0857-8112-8498` → `6285781128498`):

1. **Ubah nilai bawaan di kode:**
   Buka `frontend/src/config/app.config.js`, ubah baris `waNumber`:
   ```js
   waNumber: (env.VITE_WA_NUMBER || '6285781128498').replace(/\D/g, ''),
   ```
2. **Ubah contoh konfigurasi:**
   Buka `frontend/.env.example`, samakan `VITE_WA_NUMBER=6285781128498`.
3. **Ubah file `.env` lokal (jika ada):**
   Buka `frontend/.env`, samakan `VITE_WA_NUMBER=6285781128498`.
4. *(Penting)* Jika di **Vercel Dashboard → Settings → Environment Variables** ada variabel bernama `VITE_WA_NUMBER`, perbarui juga nilainya di sana agar tidak menimpa nilai di `app.config.js`.
5. Commit, push ke GitHub, lalu deploy ke Vercel.

---

## 6. Cara Deploy ke Vercel

Jika perubahan sudah ada di komputermu (baik hasil edit sendiri maupun setelah `git pull origin main` dari perubahan orang lain):

1. Masuk ke folder `frontend`:
   ```bash
   cd frontend
   ```

2. Jalankan perintah deploy production:
   ```bash
   npx vercel --prod --yes
   ```
   > Jika diminta login pertama kali, pilih login via browser/GitHub dengan akun Vercel pemilik project (`chiquita-angie`).

3. Tunggu sampai muncul status `✓ Ready` dan link production (`https://just-friends-theta.vercel.app`).

---

## 7. Mengaktifkan Auto-Deploy GitHub ke Vercel

Agar **tidak perlu menjalankan `npx vercel --prod`** setiap kali ada perubahan di GitHub:

1. Login ke [Vercel Dashboard](https://vercel.com/).
2. Pilih project **just-friends**.
3. Masuk ke **Settings** → **Git**.
4. Klik **Connect Git Repository** → pilih `Chiquita-Angie/just-friends`.
5. Pastikan **Root Directory** diatur ke `frontend` (bisa dicek di **Settings → General → Root Directory**).
6. Selesai! Mulai saat ini, setiap ada `git push origin main` (atau merge Pull Request di GitHub), Vercel akan otomatis build dan menayangkan versi terbaru.

---

## 8. Troubleshooting (Masalah Umum)

- **Error `Updates were rejected` saat `git push`:**
  Artinya di GitHub ada commit baru yang belum ada di komputermu. Jalankan:
  ```bash
  git pull origin main --rebase
  git push origin main
  ```
- **Website sudah di-deploy tapi tampilan/nomor di HP masih versi lama:**
  Website ini memakai PWA / Service Worker. Tutup tab browser lalu buka ulang, atau lakukan **hard refresh** (`Cmd + Shift + R` di Mac / `Ctrl + Shift + R` di Windows).
- **Perubahan di `frontend/.env` tidak muncul di komputer orang lain:**
  Memang disengaja karena `.env` diabaikan oleh `.gitignore`. Salin ulang dari `frontend/.env.example`.
- **Ingin cek Environment Variables yang aktif di Vercel:**
  ```bash
  cd frontend
  npx vercel env ls
  ```
