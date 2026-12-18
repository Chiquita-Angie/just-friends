-- Data awal. Menu disalin dari frontend/src/data/products.js.
-- Akun admin sengaja tidak diisi di sini: buat lewat backend agar password tersimpan sebagai hash.
BEGIN;

INSERT INTO products (id, name, description, price, image_url, tags, badge, accent_color, is_best, is_available, sort_order) VALUES
  ('mangga', 'Jus Mangga', 'Manis legit dan wangi. Favorit pelanggan Just Friends.', 11000, '/assets/mangga.webp', ARRAY['Manis', 'Segar'], 'Terfavorit', '#ffb21d', true, true, 1),
  ('pinky-mango', 'Pinky Mango', 'Mangga manis berpadu susu stroberi. Lembut, creamy, dan segar.', 15000, '/assets/pinky-mango.webp', ARRAY['Manis', 'Creamy', 'Segar'], 'Baru', '#f48fb1', false, true, 2),
  ('alpukat', 'Jus Alpukat', 'Lembut, creamy, dan mengenyangkan.', 13000, '/assets/alpukat.webp', ARRAY['Creamy', 'Ringan'], NULL, '#8bc34a', false, true, 3),
  ('avocado-choco-melt', 'Avocado Choco Melt', 'Alpukat creamy berpadu cokelat manis yang lumer di mulut. Paling nikmat diminum dingin.', 15000, '/assets/avocado-choco-melt.webp', ARRAY['Creamy', 'Manis'], 'Baru', '#8a5a3c', false, true, 4),
  ('jambu', 'Jus Jambu', 'Segar, manis-asam, dan kaya vitamin C.', 11000, '/assets/jambu.webp', ARRAY['Segar', 'Asam', 'Manis'], NULL, '#f06292', false, true, 5),
  ('buah-naga', 'Jus Buah Naga', 'Manis lembut dengan warna merah cerah. Segar diminum kapan saja.', 11000, '/assets/buah-naga.webp', ARRAY['Manis', 'Segar'], NULL, '#cf3f86', false, true, 6),
  ('melon', 'Jus Melon', 'Ringan dan adem untuk siang hari.', 11000, '/assets/melon.webp', ARRAY['Ringan', 'Segar'], NULL, '#a9d37c', false, true, 7),
  ('mix', 'Jus Mix', 'Campuran beberapa buah pilihan. Tulis kombinasi favoritmu di catatan pesanan.', 15000, '/assets/mix.webp', ARRAY['Manis', 'Segar', 'Creamy'], NULL, '#6ab0d8', false, true, 8);

INSERT INTO booth_status DEFAULT VALUES;
INSERT INTO store_settings (bulk_min_text) VALUES ('Minimal 20 botol');

COMMIT;
