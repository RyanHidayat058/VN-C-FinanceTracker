# VN&C - Dashboard Analisis Keuangan

VN&C adalah aplikasi pelacak dan analisis keuangan modern yang dibangun menggunakan kombinasi **React JS**, **Laravel (API)**, dan **Tailwind CSS**. 

Nama **VN&C** terinspirasi dari representasi singkatan kata Finance:
* **Fi** = **V** (Angka romawi 5 / V)
* **Nan** = **N&** (N dan Dan)
* **Ce** = **C**
* **Fi + Nan + Ce** = **VN&C**

Aplikasi ini mengusung estetika **Glassmorphism modern** dengan aksen khas garis merah (*red track*) di bawah logo utama.

---

## Fitur Utama

1. **Dashboard Analisis Keuangan**:
   * Visualisasi grafik interaktif (Line Chart & Pie Chart) menggunakan **Chart.js**.
   * Menampilkan ringkasan total saldo aktif, total pemasukan, total pengeluaran, serta rasio tabungan yang sehat.
2. **Pencatatan Transaksi Masuk/Keluar**:
   * Form masukan detail untuk nominal uang, jenis transaksi (pemasukan/pengeluaran), kategori, deskripsi, dan tanggal.
3. **Filter Berdasarkan Rentang Tanggal**:
   * Filter cepat (7 hari terakhir, 30 hari terakhir, bulan ini) maupun rentang tanggal kustom yang presisi.
4. **Ekspor Data Transaksi ke CSV**:
   * Tombol ekspor instan dari API Laravel langsung ke file CSV di sisi pengguna.
5. **Autentikasi Pengguna & Pembatasan Gmail**:
   * Registrasi mandiri terbatas secara ketat hanya menggunakan domain **`@gmail.com`**.
   * Pengiriman kode OTP aktivasi akun langsung ke alamat Gmail pengguna.
   * Autentikasi API yang aman menggunakan **Laravel Sanctum**.
   * Sistem lupa password / ganti sandi menggunakan kode OTP reset.
6. **Profil & Foto Pengguna**:
   * Pengguna dapat mengubah Nama Lengkap, Username unik, serta mengunggah **Foto Profil/Avatar** kustom.
7. **Pengaturan Akun**:
   * Opsi perbarui password login.
   * Fitur hapus akun secara permanen (*Cascade Delete*) yang akan membersihkan seluruh riwayat transaksi dan wishlist pengguna dari database.
8. **Wishlist & Catatan Pribadi (Notes)**:
   * Sub-tab terpisah untuk mendaftar target barang impian (*wishlist*) beserta persentase kecukupan dari saldo aktif Anda saat ini.
   * Catatan/memo bebas untuk menulis ide atau coretan finansial penting.
9. **Tema Terang & Gelap (Light / Dark Mode)**:
   * Tombol pengganti tema yang mulus dan menyimpan state pilihan ke `localStorage`.

---

## Teknologi yang Digunakan

* **Frontend**: React.js (Vite), Tailwind CSS, Chart.js, Axios, Lucide Icons.
* **Backend**: Laravel 11, Laravel Sanctum, PHP 8.2+.
* **Database**: MySQL.

---

## Panduan Instalasi Lokal

### 1. Prasyarat
* PHP >= 8.2 & Composer
* Node.js & npm
* MySQL / Laragon / XAMPP

### 2. Konfigurasi Backend (Laravel API)
1. Masuk ke folder backend:
   ```bash
   cd backend
   ```
2. Instal semua dependensi PHP:
   ```bash
   composer install
   ```
3. Salin berkas `.env.example` menjadi `.env`:
   ```bash
   cp .env.example .env
   ```
4. Generate application key:
   ```bash
   php artisan key:generate
   ```
5. Buat database kosong bernama `finance_tracker` di MySQL Anda, lalu sesuaikan kredensial database di berkas `.env`:
   ```env
   DB_CONNECTION=mysql
   DB_HOST=127.0.0.1
   DB_PORT=3306
   DB_DATABASE=finance_tracker
   DB_USERNAME=root
   DB_PASSWORD=
   ```
6. Jalankan migrasi tabel beserta data contoh (*seeder*):
   ```bash
   php artisan migrate --seed
   ```
7. Jalankan server lokal Laravel:
   ```bash
   php artisan serve --port=8181
   ```

### 3. Konfigurasi Frontend (React)
1. Masuk ke folder frontend:
   ```bash
   cd ../frontend
   ```
2. Instal dependensi Node.js:
   ```bash
   npm install
   ```
3. Jalankan server pengembangan Vite:
   ```bash
   npm run dev
   ```
4. Buka peramban (browser) di alamat `http://localhost:5173`.

---

## Pengaturan SMTP Gmail untuk Mengirim OTP

Agar kode OTP pendaftaran dapat terkirim secara nyata ke alamat Gmail para penguji, ubah konfigurasi Mailer di berkas **`backend/.env`** Anda menggunakan pengaturan berikut:

```env
MAIL_MAILER=smtp
MAIL_SCHEME=smtps
MAIL_HOST=smtp.gmail.com
MAIL_PORT=465
MAIL_USERNAME=email_anda@gmail.com
MAIL_PASSWORD=sandi_aplikasi_gmail_anda
MAIL_ENCRYPTION=tls
MAIL_FROM_ADDRESS="email_anda@gmail.com"
MAIL_FROM_NAME="VN&C"
```

> [!NOTE]
> Gunakan **Sandi Aplikasi (App Password)** 16 karakter dari Google Account Anda (pada menu Keamanan > Verifikasi 2 Langkah > Sandi Aplikasi), bukan sandi utama Gmail Anda.

---

## Lisensi
Proyek ini dilisensikan di bawah [MIT License](LICENSE).
