# Product Requirements Document (PRD): Aplikasi Booking Lapangan Olahraga (Futsal, Padel & Badminton)

## 1. Ringkasan Proyek

- **Nama Proyek:** ArenaPlay — Platform Booking Lapangan Futsal, Padel & Badminton
- **Deskripsi Singkat:** Aplikasi web modern untuk melihat jadwal ketersediaan lapangan olahraga (Futsal, Padel, dan Badminton) secara real-time, memesan jadwal langsung melalui integrasi WhatsApp admin tanpa proses pembayaran online yang rumit, serta dilengkapi sistem akun pengguna menggunakan MySQL untuk menyimpan riwayat dan mempercepat proses pemesanan.
- **Target Pengguna:** Pemain/komunitas olahraga umum (tamu & member terdaftar) serta Admin pengelola GOR/Arena.

## 2. Tech Stack & Arsitektur

- **Backend:** PHP 8.2+ dengan Framework **Laravel 11**
- **Frontend:** **React** (terintegrasi melalui **Inertia.js** atau Vite SPA di dalam Laravel) + **Tailwind CSS** + **Lucide React** (ikon)
- **Database:** **MySQL** (difokuskan untuk autentikasi pengguna, manajemen akun, dan data master lapangan/jadwal)
- **Integrasi Eksternal:** WhatsApp Click-to-Chat API (`https://wa.me/...`) dengan template pesan otomatis.

## 3. Gaya Desain & UI/UX (Light & Elegant Theme)

- **Tema Visual:** Cerah, bersih, segar, dan elegan (_clean airy aesthetic_) dengan nuansa sporty modern yang mengutamakan keterbacaan jadwal dan kemudahan navigasi.
- **Palet Warna:**
  - **Latar Belakang Utama:** Putih bersih (`#FFFFFF`) & Putih lembut hangat (`#F8FAFC` / `#F9FAFB`).
  - **Kartu & Kontainer:** Putih (`#FFFFFF`) dengan bayangan halus (_soft shadow_) dan garis tepi tipis (`#E2E8F0`).
  - **Teks Utama:** Slate gelap (`#0F172A`) untuk judul dan informasi utama; Slate medium (`#475569`) untuk deskripsi sekunder.
  - **Warna Aksen Utama (CTA & Highlight):** Emerald segar (`#10B981`, _hover_ `#059669`) yang merepresentasikan lapangan olahraga, dipadukan dengan aksen pendukung Biru Langit lembut (`#0EA5E9`) atau Amber (`#F59E0B`) untuk badge kategori olahraga.
- **Tipografi:** Font modern sans-serif (`Plus Jakarta Sans` atau `Inter`) dari Google Fonts.

## 4. Alur Pengguna & Aturan Bisnis (Core User Flow)

### A. Alur Pemesanan via WhatsApp (Tanpa Payment Gateway)

1. Pengguna memilih jenis olahraga (**Futsal**, **Padel**, atau **Badminton**), memilih lapangan spesifik, tanggal bermain, serta slot jam yang tersedia.
2. Pengguna mengisi form singkat: **Nama Pemesan**, **Nomor WhatsApp**, serta catatan tambahan (opsional). _Jika pengguna sudah login, Nama dan Nomor WhatsApp otomatis terisi dari profil akunnya._
3. Pengguna menekan tombol **"Booking via WhatsApp"**.
4. Sistem secara otomatis menyusun pesan terformat dan mengarahkan pengguna ke aplikasi/web WhatsApp nomor Admin GOR (`628xxxxxxxxxx`) dengan isi pesan:
   > _"Halo Admin, saya ingin booking lapangan:_
   > _- Olahraga: [Futsal/Padel/Badminton]_
   > _- Lapangan: [Nama Lapangan]_
   > _- Tanggal: [DD/MM/YYYY]_
   > _- Jam: [Jam Mulai - Jam Selesai]_
   > _- Atas Nama: [Nama Pemesan]_
   > _- No. WA: [Nomor WA User]_
   > _Mohon konfirmasi ketersediaannya. Terima kasih!"_

### B. Peran Database MySQL & Akun Pengguna

- Pengguna **tetap bisa melihat jadwal dan melakukan booking WhatsApp tanpa login** (Guest Mode).
- Database MySQL digunakan secara khusus untuk:
  1. **Autentikasi & Profil User (`users`):** Register, Login, Logout, dan menyimpan data default (Nama lengkap, Email, Nomor WhatsApp) agar pengguna tidak perlu mengetik ulang saat booking berikutnya.
  2. **Master Data Lapangan & Jadwal (`courts`, `schedules`):** Menyimpan daftar lapangan (Futsal, Padel, Badminton), harga per jam, foto fasilitas, serta status slot jadwal yang sudah dikunci oleh admin.

## 5. Struktur Halaman & Konten

### Halaman 1: Landing Page (Halaman Utama)

1. **Navbar (Sticky Light):**
   - Kiri: Logo & Nama Brand (`ArenaPlay`).
   - Tengah: Menu (`Beranda`, `Daftar Lapangan`, `Cek Jadwal`, `Cara Booking`, `Fasilitas`).
   - Kanan: Tombol **Masuk (Login)** & tombol utama **Daftar Akun (Register)**. Jika sudah login, tampilkan nama user dan menu **Profil / Keluar**.
2. **Hero Section (Cerah & Elegan):**
   - Badge kecil: `Booking Cepat • Konfirmasi Langsung via WhatsApp`.
   - Headline: _"Pesan Lapangan Futsal, Padel & Badminton Favoritmu dalam Hitungan Detik."_
   - Sub-headline: Penjelasan singkat kemudahan cek jadwal real-time dan langsung terhubung ke WhatsApp admin tanpa biaya tambahan.
   - CTA Utama: Tombol **Lihat Jadwal & Booking** (scroll ke bagian pilihan lapangan).
   - Visual: Foto/ilustrasi lapangan olahraga modern dengan pencahayaan cerah dan kartu ringkasan slot tersedia hari ini.
3. **Banner / Kartu Ajakan Membuat Akun (Account Suggestion Section):**
   - Ditempatkan secara strategis tepat di bawah Hero Section atau sebelum Form Booking dengan desain kartu lembut beraksen emerald/biru muda.
   - **Judul:** _"Main Lebih Rutin? Buat Akun Dulu Biar Makin Praktis!"_
   - **Poin Keuntungan Daftar Akun:**
     - Data nama dan nomor WhatsApp terisi otomatis saat booking.
     - Simpan lapangan & jam favoritmu untuk pemesanan berikutnya.
     - Akses cepat tanpa perlu isi formulir berulang kali.
   - **Tombol Aksi:** Tombol **Buat Akun Gratis** (mengarah ke `/register`) dan tautan kecil _"Sudah punya akun? Masuk di sini"_ (`/login`).
4. **Kategori & Daftar Lapangan (Filter Tabs: Semua | Futsal | Padel | Badminton):**
   - Kartu lapangan berisi: Foto lapangan, Badge jenis olahraga, Nama lapangan (contoh: _Court A - Vinyl Pro_, _Padel Glass Arena 1_, _Badminton Hall 2_), Spesifikasi singkat (jenis lantai, indoor/outdoor), Tarif per jam, dan tombol **"Pilih Jadwal"**.
5. **Widget Cek Jadwal & Form Booking WhatsApp:**
   - Pemilih Tanggal (_Date Picker_) + Grid pilihan jam (misalnya `08:00` – `23:00`) dengan indikator warna jelas:
     - **Putih / Hijau Muda:** Tersedia (_Available_)
     - **Abu-abu Terkunci:** Sudah Dibooking (_Booked_)
   - Form ringkas di sisi kanan/bawah berisi input Nama, No. WhatsApp, ringkasan biaya, dan tombol besar hijau **"Kirim Booking ke WhatsApp"**.
6. **Fasilitas Arena & Footer:**
   - Ikon fasilitas pendukung (Parkir Luas, Ruang Ganti & Shower, Musholla, Kantin/Cafe, Penyewaan Raket/Bola).
   - Alamat lengkap GOR, jam operasional, peta lokasi, dan nomor WhatsApp Admin.

### Halaman 2: Autentikasi (Login & Register)

- Desain bersih satu kartu di tengah layar dengan latar cerah lembut.
- **Form Register:** Nama Lengkap, Email, Nomor WhatsApp (wajib, untuk auto-fill booking), Password, Konfirmasi Password.
- **Form Login:** Email, Password, Remember Me, dan tautan ke halaman Register.

### Halaman 3: Panel Sederhana Admin (Opsional / Tahap Lanjutan)

- Halaman terproteksi bagi Admin untuk menambah/mengedit data lapangan dan menandai slot jam tertentu sebagai **"Booked"** di MySQL setelah menerima konfirmasi WhatsApp dari pelanggan.

## 6. Skema Database MySQL (Rancangan Awal)

### Tabel `users`

- `id` (BIGINT, Primary Key, Auto Increment)
- `name` (VARCHAR)
- `email` (VARCHAR, Unique)
- `whatsapp_number` (VARCHAR)
- `role` (ENUM: `'user'`, `'admin'`, default `'user'`)
- `password` (VARCHAR)
- `timestamps`

### Tabel `courts` (Data Lapangan)

- `id` (BIGINT, Primary Key, Auto Increment)
- `name` (VARCHAR — contoh: "Padel Court 1")
- `category` (ENUM: `'futsal'`, `'padel'`, `'badminton'`)
- `description` (TEXT)
- `price_per_hour` (INT)
- `image_url` (VARCHAR, Nullable)
- `is_active` (BOOLEAN, default `true`)
- `timestamps`

### Tabel `booked_slots` (Kunci Jadwal oleh Admin)

- `id` (BIGINT, Primary Key, Auto Increment)
- `court_id` (Foreign Key -> `courts.id`)
- `booking_date` (DATE)
- `start_time` (TIME)
- `end_time` (TIME)
- `customer_name` (VARCHAR)
- `customer_whatsapp` (VARCHAR)
- `timestamps`

## 7. Tahapan Eksekusi Pembangunan (Prompt Bertahap untuk AI)

1. **Tahap 1 (Setup & Database):** Inisialisasi proyek Laravel + React (Inertia/Vite) + Tailwind CSS, konfigurasi koneksi MySQL di `.env`, serta buat Migration & Seeder untuk tabel `users`, `courts`, dan `booked_slots`.
2. **Tahap 2 (Autentikasi):** Bangun halaman dan backend Login & Register dengan penyimpanan `whatsapp_number` pada tabel `users`.
3. **Tahap 3 (Landing Page & UI):** Bangun Landing Page bertema cerah & elegan lengkap dengan Hero Section, Banner Saran Buat Akun, Filter Lapangan (Futsal, Padel, Badminton), serta grid jadwal interaktif.
4. **Tahap 4 (Integrasi WhatsApp):** Hubungkan formulir pemesanan dengan generator link `https://wa.me/` yang otomatis terisi data user jika sedang login.

### Halaman 0: Welcome / Onboarding Screen (Tampilan Pembuka Pertama Kali)

- **Konsep & Perilaku:**
  - Layar pembuka _full-screen_ (`100vh`) bernuansa cerah & elegan yang muncul saat pengunjung **pertama kali membuka aplikasi** (status disimpan di `localStorage` dengan key `abl_has_seen_welcome`, sehingga tidak muncul berulang kali di tiap _refresh_, namun tetap bisa dibuka ulang lewat tombol _"Panduan Awal"_ di footer jika diinginkan).
  - Menggunakan transisi _fade/slide_ halus saat beralih ke Landing Page utama.
- **Elemen Visual & Konten:**
  1. **Header Ringkas:** Logo **ABL (Arena Booking Lapangan)** di bagian atas dan tombol kecil **"Lewati →"** (_Skip_) di pojok kanan atas untuk langsung menutup layar pembuka menuju Landing Page.
  2. **Slide / Ilustrasi Utama (Bisa 1 Layar Fokus atau 3 Slide Ringkas):**
     - **Slide 1 — Selamat Datang di ABL:** Ilustrasi/ikon olahraga Futsal, Padel & Badminton dengan judul _"Satu Tempat untuk Booking Lapangan Favoritmu"_.
     - **Slide 2 — Booking Praktis via WhatsApp:** Penjelasan singkat _"Cek jadwal kosong secara real-time, pilih jam main, dan konfirmasi langsung ke WhatsApp Admin tanpa ribet"_.
     - **Slide 3 — Lebih Cepat dengan Akun Member:** Ajakan ramah _"Buat akun gratis agar nama & nomor WhatsApp otomatis terisi setiap kali pesan lapangan"_.
  3. **Tombol Aksi Utama (CTA):**
     - Tombol Primer (Emerald `#10B981`): **"Mulai Jelajahi Lapangan"** (menyimpan status `localStorage` dan membuka Landing Page utama).
     - Tombol Sekunder / Tautan: **"Buat Akun Dulu"** (mengarah langsung ke halaman `/register`) & **"Sudah punya akun? Masuk"** (`/login`).
