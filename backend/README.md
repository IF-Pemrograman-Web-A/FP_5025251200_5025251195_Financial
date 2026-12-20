# Backend DompetKu

REST API berbasis PHP 8.1+ dan MySQL 8.

## Persiapan database

Dari root repository:

```bash
mysql -u root -p < backend/database/schema.sql
mysql -u root -p < backend/database/seed.sql
```

Akun demo: `demo@example.com` dengan password `password`.

## Menjalankan API

Salin `backend/.env.example` menjadi `backend/.env`, lalu sesuaikan konfigurasi database dan `JWT_SECRET`. Jalankan server dari folder `backend`:

```bash
php -S localhost:8000 -t public public/index.php
```

API tersedia dengan prefix `/api`. Endpoint yang membutuhkan autentikasi memakai header `Authorization: Bearer <token>`.

## Pengujian

Jalankan tes backend tanpa koneksi database:

```bash
php tests/run.php
```

Untuk pengujian API manual, impor `backend/postman/financial-tracker.postman_collection.json` ke Postman dan jalankan request **Login** terlebih dahulu agar token tersimpan.
