# FindReff di XAMPP

Versi ini memakai **PHP** (sudah ada di XAMPP), jadi **tidak perlu Node.js**.

## Pemasangan (5 menit)

1. Pasang [XAMPP](https://www.apachefriends.org) (PHP 7.4 atau lebih baru), lalu jalankan **Apache** lewat XAMPP Control Panel.
2. Salin folder **`findreff`** ke `C:\xampp\htdocs\` (di Linux/macOS: `/opt/lampp/htdocs/`).
3. Dari komputer server itu sendiri, buka **http://localhost/findreff/setup.php** dan buat kata sandi pustakawan. Halaman ini hanya bisa dibuka dari `localhost`, demi keamanan. Setelah selesai, sebaiknya hapus `setup.php`.
4. Buka **http://localhost/findreff/**. Klik **🔐 Admin** di kanan atas, masuk dengan nama Anda dan kata sandi tadi.

Mengakses dari perangkat lain di jaringan yang sama: buka `http://ALAMAT-IP-KOMPUTER/findreff/` (cek IP dengan `ipconfig`). Pastikan firewall mengizinkan port 80.

## Cara kerja

- Ikon 💬 di pojok kanan bawah membuka **Tanya Pustakawan** (live chat atau asisten otomatis).
- Pustakawan membalas di **Admin → Live chat**. Status "Pustakawan online" tampil bagi pengguna selama panel admin terbuka.
- Jam layanan, kontak, dan seluruh isi (database, jurnal, prodi, nomor rak, FAQ, panduan) diubah dari panel admin, tanpa menyunting kode.
- Formulir di halaman Bantuan masuk ke **Admin → Kotak konsultasi**.

## Isi folder

| Berkas | Fungsi |
|---|---|
| `index.html`, `assets/` | Tampilan website |
| `assets/js/01…16-*.js` | Logika aplikasi, dipisah per fungsi (lihat bagian bawah) |
| `api.php` | Backend: chat, konsultasi, login admin, pengelolaan konten |
| `setup.php` | Mengatur kata sandi pustakawan (sekali, hanya dari localhost) |
| `defaults.json` | Data bawaan dan skema isian (dibaca `api.php`) |
| `.htaccess` | Header keamanan dan pembatasan akses berkas |
| `data/` | Dibuat/ditulis otomatis: percakapan, konsultasi, sesi, perubahan isi |

## Catatan penting

- **Cadangkan folder `data/`** secara berkala; semua percakapan dan perubahan isi ada di sana. Berkas di dalamnya berekstensi `.php` berkepala penjaga, sehingga isinya tidak terbaca walau diakses lewat browser.
- Folder `data/` harus bisa ditulis oleh Apache (di Windows biasanya sudah). Di Linux: `chown -R daemon data` (atau `www-data`).
- Lupa kata sandi: hapus `data/admin.php`, lalu buka lagi `setup.php`.
- Untuk uji coba di luar jam layanan, ubah `TEST_MODE` menjadi `true` di bagian atas `api.php`. Kembalikan ke `false` setelah selesai.
- Membuka `index.html` dengan klik ganda (alamat `file://`) **tidak** menyambung ke backend. Selalu buka lewat `http://localhost/findreff/`.
- Jika dipasang untuk umum, **wajib HTTPS**, karena kata sandi admin dikirim lewat jaringan. Pastikan modul `mod_headers` dan `mod_rewrite` tidak perlu diubah; bawaan XAMPP sudah cukup.


## Struktur kode di `assets/js/`

Dimuat berurutan oleh `index.html` (tanpa proses build). **Urutan nomor jangan diubah.**

| File | Isi |
|---|---|
| `01-core.js` | Helper `$`/`E`, jam layanan, `apply(content)` |
| `02-data-layer.js` | `api()`, `connect()`, `sync()`, mode demo |
| `03-admin-bar.js` | State admin `A6`, bar notifikasi admin |
| `04-state-search.js` | State UI `st`, mesin Boolean (`compile`/`match`) |
| `05-ui-components.js` | Kartu, listing, search, select |
| `06-layout-router.js` | Router `view()`, navigasi, footer/kontak |
| `07-page-beranda.js` | Beranda |
| `08-page-penelusuran.js` | Wizard 6 langkah |
| `09-page-panduan-koleksi.js` | Panduan, Fakultas, Koleksi, OPAC & rak |
| `10-page-boolean.js` | Perakit Boolean |
| `11-page-bantuan-cari.js` | Tanya Pustakawan, pencarian global |
| `12-admin-config.js` | Menu & skema form admin, util `el()`, data POC |
| `13-admin-pages.js` | Login, ringkasan, konsultasi, editor konten, pengaturan |
| `14-admin-chat.js` | Live chat admin, `adminView`, polling |
| `15-events.js` | Semua event listener |
| `16-expose-global.js` | Ekspor `MODE`/`pfMode`/`$` ke `window` |

Catatan: file-file ini berbagi scope global, jadi nama baru di sini tidak boleh sama dengan nama global di `core.js` (mis. `pfSchema`, `pfSite`, `DEFAULT`).
