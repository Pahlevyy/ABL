# ABL — Arena Booking Lapangan

Aplikasi web booking lapangan olahraga (**Futsal, Padel, dan Badminton**) berbasis **Laravel, React (Inertia.js), Tailwind CSS, dan MySQL** dengan pengecekan jadwal real-time, penyimpanan booking anti-bentrok, konfirmasi via WhatsApp Admin, serta Panel Admin dengan upload gambar langsung ke `public/images/` (kompatibel shared hosting seperti InfinityFree tanpa `storage:link`).

## Fitur Utama

1. **Welcome Gate & Landing Page:**
   - Layar pembuka *single-screen* (otomatis dilewati jika sudah login atau pernah memilih mode tamu).
   - Filter kategori lapangan (`Semua`, `Futsal`, `Padel`, `Badminton`), widget cek jadwal real-time (`08:00 – 23:00`), serta auto-fill nama & nomor WhatsApp untuk user terdaftar.
2. **Booking Tersimpan & Anti-Bentrok (`POST /bookings`):**
   - Menggunakan `DB::transaction` dan `lockForUpdate()` untuk mencegah pemesanan ganda pada slot berstatus `pending` atau `confirmed`.
   - Menghitung `total_price = price_per_hour * durasi` dan mengarahkan user ke `https://wa.me/{adminWhatsapp}` dengan format pesan otomatis.
3. **Panel Admin (`/admin`):**
   - Dilindungi middleware `auth` dan `admin` (`EnsureUserIsAdmin`).
   - Ubah status booking (`pending`, `confirmed`, `cancelled`).
   - Tambah & edit lapangan beserta upload foto dari komputer ke `public/images/courts/`.
   - Pengaturan nomor WhatsApp admin & upload logo brand ke `public/images/branding/`.

## Keamanan & Checklist Sebelum Deploy ke Production

- **Wajib ganti password akun admin bawaan** hasil seeder (`admin@arenaplay.id`) segera setelah login pertama kali melalui menu **Profil** (`/profile`).
- Jangan pernah menyimpan password atau credential admin baru secara hardcode di dalam kode maupun file `.env` yang dipublikasikan.
- Sebelum deploy ke server production (seperti InfinityFree / VPS):
  - Set `APP_ENV=production`
  - Set `APP_DEBUG=false`
  - Pastikan `APP_URL` dan kredensial `DB_*` sesuai environment production.
  - Jalankan `php artisan migrate --force` dan `npm run build` (pastikan file `public/hot` tidak ikut terunggah ke production).
