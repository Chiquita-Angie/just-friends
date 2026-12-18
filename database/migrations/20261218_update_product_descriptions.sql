-- Perbarui deskripsi produk agar lebih ringkas dan konsisten (bahasa Indonesia).
UPDATE products SET description = 'Mangga manis berpadu susu stroberi. Lembut, creamy, dan segar.', updated_at = now() WHERE id = 'pinky-mango';
UPDATE products SET description = 'Alpukat creamy berpadu cokelat manis yang lumer di mulut. Paling nikmat diminum dingin.', updated_at = now() WHERE id = 'avocado-choco-melt';
UPDATE products SET description = 'Manis lembut dengan warna merah cerah. Segar diminum kapan saja.', updated_at = now() WHERE id = 'buah-naga';
UPDATE products SET description = 'Campuran beberapa buah pilihan. Tulis kombinasi favoritmu di catatan pesanan.', updated_at = now() WHERE id = 'mix';
