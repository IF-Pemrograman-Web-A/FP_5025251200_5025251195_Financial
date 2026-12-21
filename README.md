# DompetKu — Financial Tracker (FP_Kelompok27)

Aplikasi pencatatan keuangan pribadi berbasis web (**Topik T3 · Financial Tracker**) dengan konsep *satu akun, banyak dompet*. Pengguna dapat mengelola berbagai dompet (`cash`, `bank`, `ewallet`), kategori pemasukan dan pengeluaran, mencatat transaksi lengkap dengan filter serta lampiran foto struk, dan memantau ringkasan keuangan bulanan melalui grafik.

- **URL Production (HTTPS):** https://mywallet.gt.tc/
- **Video Demo (<= 5 menit):** _[Tambahkan link video demo di sini]_
- **Hasil Pengujian:** Lihat [TESTING.md](TESTING.md)

---

## Teknologi yang Digunakan

- **Frontend:** React + Vite + Tailwind CSS + Recharts
- **Backend:** PHP 8.1+ (REST API dengan JWT `HS256` & PDO)
- **Database:** MySQL 8 (`InnoDB`)

---

## Entity Relationship Diagram (ERD)

Berdasarkan skema pada `backend/database/schema.sql`:

```mermaid
erDiagram
    users ||--o{ wallets : "memiliki"
    users ||--o{ categories : "memiliki"
    users ||--o{ transactions : "mencatat"
    wallets ||--o{ transactions : "digunakan pada"
    categories ||--o{ transactions : "mengelompokkan"

    users {
        INT id PK
        VARCHAR name
        VARCHAR email UK
        VARCHAR password_hash
        TIMESTAMP created_at
    }

    wallets {
        INT id PK
        INT user_id FK
        VARCHAR name
        ENUM type "cash, bank, ewallet"
        DECIMAL initial_balance
        TIMESTAMP created_at
    }

    categories {
        INT id PK
        INT user_id FK
        VARCHAR name
        ENUM type "income, expense"
        TIMESTAMP created_at
    }

    transactions {
        INT id PK
        INT user_id FK
        INT wallet_id FK
        INT category_id FK
        ENUM type "income, expense"
        DECIMAL amount
        DATE trx_date
        VARCHAR note
        VARCHAR receipt_path
        TIMESTAMP created_at
    }
```

---

## Daftar Endpoint REST API

Base prefix: `/api`. Endpoint selain `register` dan `login` memerlukan header `Authorization: Bearer <token>`.

### Autentikasi
| Method | Endpoint | Deskripsi |
|---|---|---|
| `POST` | `/api/auth/register` | Registrasi user baru (otomatis membuat 1 dompet & 4 kategori default) |
| `POST` | `/api/auth/login` | Login dan mendapatkan token JWT |
| `GET` | `/api/auth/me` | Mengambil profil user yang sedang login |

### Dompet (`Wallets`)
| Method | Endpoint | Deskripsi |
|---|---|---|
| `GET` | `/api/wallets` | Daftar dompet milik user beserta saldo terhitung |
| `POST` | `/api/wallets` | Tambah dompet baru |
| `PUT` | `/api/wallets/{id}` | Ubah data dompet |
| `DELETE` | `/api/wallets/{id}` | Hapus dompet beserta file struk transaksi terkait |

### Kategori (`Categories`)
| Method | Endpoint | Deskripsi |
|---|---|---|
| `GET` | `/api/categories` | Daftar kategori milik user |
| `POST` | `/api/categories` | Tambah kategori baru |
| `PUT` | `/api/categories/{id}` | Ubah kategori |
| `DELETE` | `/api/categories/{id}` | Hapus kategori (ditolak `409` jika masih dipakai transaksi) |

### Transaksi & Ringkasan
| Method | Endpoint | Deskripsi |
|---|---|---|
| `GET` | `/api/transactions` | Daftar transaksi (filter: `wallet_id`, `category_id`, `type`, `from`, `to`) |
| `POST` | `/api/transactions` | Tambah transaksi baru (mendukung upload struk `multipart/form-data`) |
| `GET` | `/api/transactions/{id}` | Detail transaksi |
| `PUT` | `/api/transactions/{id}` | Ubah transaksi (atau via `POST` dengan `_method=PUT`) |
| `DELETE` | `/api/transactions/{id}` | Hapus transaksi beserta file struk |
| `GET` | `/api/transactions/{id}/receipt` | Mengambil file gambar struk milik user |
| `GET` | `/api/summary` | Ringkasan total saldo, pemasukan/pengeluaran bulanan, per kategori, & 6 bulan terakhir |

---

## Cara Menjalankan & Pengujian

1. **Database:** Import `backend/database/schema.sql` dan `backend/database/seed.sql` ke MySQL.
   - Akun contoh dari seed: `demo@example.com` / `password`.
2. **Backend:** Salin `backend/.env.example` menjadi `backend/.env`, sesuaikan konfigurasi database dan `JWT_SECRET`, lalu jalankan dari folder `backend/`:
   ```bash
   php -S localhost:8000 -t public public/index.php
   ```
3. **Frontend:** Masuk ke folder `frontend/`, jalankan `npm install`, lalu `npm run dev`.
4. **Unit Test Backend (tanpa database):**
   ```bash
   php backend/tests/run.php
   ```
   Hasil terverifikasi: **14 lulus, 0 gagal**.
5. **Pengujian API Manual:** Impor `backend/postman/financial-tracker.postman_collection.json` ke Postman.

---

## Pemakaian AI

Selama pengembangan proyek ini, AI digunakan sebagai asisten untuk:
- Membantu merancang dan meninjau struktur REST API PHP, validasi input, serta unit test backend (`backend/tests/run.php`).
- Membantu menyusun dokumentasi teknis, ERD, dan checklist pengujian (`TESTING.md`, `README.md`).
- Membantu troubleshooting deployment dan konfigurasi environment lokal maupun production.

_[Tambahkan link conversation share AI di sini jika diperlukan]_
