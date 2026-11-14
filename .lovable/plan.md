# Erafone AI Sales Copilot — Usulan Database & Rencana Backend

Tampilan (frontend) sudah selesai dengan data contoh. Dokumen ini untuk direview **sebelum** backend dibangun. Belum ada database atau AI yang terhubung.

## 1. Peran & hak akses

| Kemampuan | Admin | Store Leader | Sales Staff |
|---|---|---|---|
| Aplikasi Sales (semua menu) | Ya | Ya | Ya |
| Admin Dashboard – Ringkasan & Log Aktivitas | Semua toko | Toko sendiri | – |
| Kelola Produk & Impor Excel/CSV | Ya | – | – |
| Kelola Promo & Pengetahuan | Semua toko | Toko sendiri | – |
| Lihat pengguna | Ya | Toko sendiri | – |
| Ubah peran / undang pengguna / kelola toko | Ya | – | – |

## 2. Tabel yang diusulkan

**Toko & pengguna**
- `stores` — id, code, name, area, is_pilot, status
- `profiles` — id (= akun login), full_name, email, status, last_active_at
- `user_roles` — user_id, role (`admin` | `store_leader` | `sales_staff`), store_id (kosong = berlaku untuk semua toko, khusus Admin). Peran disimpan terpisah dari profil agar pengguna tidak bisa menaikkan hak aksesnya sendiri.

**Produk**
- `products` — katalog pusat: sku (unik), name, brand, category, base_price, colors[], specs (json), highlights[], selling_points[], target_customers[], scores (json), status, updated_by
- `product_images` — product_id, file path, urutan
- `store_inventory` — store_id + product_id (unik), stock, price_override (opsional jika harga beda per toko)

**Promo**
- `promotions` — title, type, description, benefit_label, start_date, end_date, terms[], status, created_by
- `promotion_products` — promotion_id ↔ product_id
- `promotion_stores` — promotion_id ↔ store_id (promo nasional = semua toko)

**Pengetahuan & pelatihan**
- `knowledge_articles` — title, category, summary, body, tags[], store_id (kosong = berlaku nasional), status, author_id
- `knowledge_chunks` — potongan artikel/produk/promo + embedding, dipakai AI untuk mencari jawaban yang akurat
- `training_modules` — title, category, level, duration, status
- `training_lessons` — module_id, urutan, konten
- `training_quiz_questions` — module_id, pertanyaan, pilihan, jawaban
- `training_progress` — user_id + module_id, progress %, skor kuis, completed_at

**AI Copilot**
- `copilot_conversations` — user_id, store_id, judul
- `copilot_messages` — conversation_id, role, content, product_ids[], sumber yang dipakai, feedback (👍/👎)

**Impor & audit**
- `product_import_jobs` — file, uploaded_by, status, jumlah baris valid/gagal
- `product_import_rows` — job_id, nomor baris, data, error
- `activity_logs` — store_id, user_id, action, entity, entity_id, keterangan, waktu

## 3. Hubungan data

```text
stores ─┬─< store_inventory >── products ──< product_images
        ├─< promotion_stores >── promotions ──< promotion_products >── products
        ├─< user_roles >── profiles
        ├─< knowledge_articles (opsional per toko)
        ├─< copilot_conversations ──< copilot_messages
        └─< activity_logs
profiles ──< training_progress >── training_modules ──< training_lessons / quiz
product_import_jobs ──< product_import_rows
```

## 4. Aturan keamanan (berlaku di database, bukan hanya di layar)
- Semua pengguna harus login; tidak ada akses publik.
- Sales Staff & Store Leader hanya melihat stok, promo, pengguna, dan log toko tempat mereka terdaftar.
- Hanya Admin yang dapat mengubah katalog produk, impor, peran, dan toko.
- Store Leader dapat mengubah promo & artikel milik tokonya sendiri.
- Setiap perubahan penting otomatis tercatat di `activity_logs`.

## 5. Tahapan pengerjaan
1. **Login & peran** — aktifkan Lovable Cloud, login email (akun dibuat/diundang Admin), tabel toko, profil, peran; ganti "mode demo" dengan login sungguhan.
2. **Produk & stok** — tabel produk/stok/gambar, halaman Kelola Produk tersimpan permanen, impor Excel/CSV diproses di server dengan laporan error per baris.
3. **Promo, Pengetahuan, Pelatihan** — CRUD tersimpan, jadwal promo otomatis aktif/berakhir, progres pelatihan per pengguna.
4. **AI Copilot sungguhan** — dipanggil dari server (tanpa kunci di aplikasi), menjawab hanya berdasarkan data produk/promo/pengetahuan di database, menampilkan sumber, dan menolak menebak bila data tidak ada.
5. **Dasbor & log** — angka Ringkasan dari data nyata, log aktivitas lengkap, umpan balik jawaban Copilot.
6. **Multi-toko** — pemilih toko untuk Admin, penambahan toko baru tanpa perubahan struktur.

## 6. Perlu keputusan Anda
- Harga: sama secara nasional, atau bisa berbeda per toko?
- Login: email + kata sandi, atau login Google dengan akun kerja?
- Siapa yang membuat akun Sales Staff: hanya Admin, atau Store Leader juga?
- Format file Excel resmi dari tim produk (kolom yang dipakai) — template saat ini masih contoh.

## Detail teknis
- Repository UI (`src/lib/data/repository.ts`) diganti implementasi berbasis Cloud dengan antarmuka yang sama; halaman tidak perlu diubah.
- Fungsi `has_role(user, role)` dan `is_store_member(user, store)` (security definer) dipakai di semua RLS policy; setiap tabel diberi GRANT eksplisit.
- Server functions (`createServerFn`) untuk impor, AI Copilot (Lovable AI Gateway + pencarian `knowledge_chunks` dengan pgvector), dan penulisan `activity_logs`.
- Gambar produk & file impor di Cloud Storage (bucket privat).
