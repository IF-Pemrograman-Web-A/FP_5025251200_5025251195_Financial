# Dokumentasi Hasil Pengujian — DompetKu (Financial Tracker)

Dokumen ini berisi hasil pengujian backend, API, fungsional aplikasi, serta performa/aksesibilitas pada URL Production: `https://mywallet.gt.tc/`.

---

## 1. Unit Test Backend (`backend/tests/run.php`)

Pengujian unit otomatis tanpa ketergantungan database untuk memverifikasi `Validator` dan `Jwt`.

**Perintah:**
```bash
php backend/tests/run.php
```

**Hasil Eksekusi:**
```text
✓ transaksi valid lolos
✓ amount 0 ditolak
✓ amount negatif ditolak
✓ amount bukan angka ditolak
✓ tipe salah ditolak
✓ tanggal tidak valid ditolak
✓ wallet wajib
✓ wallet valid
✓ wallet tipe salah ditolak
✓ kategori nama kosong ditolak
✓ jwt decode benar
✓ jwt secret salah ditolak
✓ jwt kedaluwarsa ditolak
✓ jwt diubah ditolak

14 lulus, 0 gagal
```

---

## 2. Pengujian REST API (Postman Collection)

Koleksi: `backend/postman/financial-tracker.postman_collection.json` (**DompetKu API**).

| No | Request | Method & Endpoint | Ekspektasi Status | Status |
|---|---|---|---|---|
| 1 | Login | `POST /api/auth/login` | `200 OK` (mengembalikan `token` & `user`) | [ ] Pass |
| 2 | List wallets | `GET /api/wallets` | `200 OK` (array dompet + saldo) | [ ] Pass |
| 3 | Create wallet | `POST /api/wallets` | `201 Created` | [ ] Pass |
| 4 | List categories | `GET /api/categories` | `200 OK` | [ ] Pass |
| 5 | List transactions (filter) | `GET /api/transactions?type=expense&from=2026-12-01` | `200 OK` | [ ] Pass |
| 6 | Create transaction (multipart) | `POST /api/transactions` | `201 Created` | [ ] Pass |
| 7 | Create transaction invalid | `POST /api/transactions` | `422 Unprocessable Entity` | [ ] Pass |
| 8 | Summary | `GET /api/summary?month=2026-12` | `200 OK` | [ ] Pass |
| 9 | Unauthorized | `GET /api/wallets` (tanpa token) | `401 Unauthorized` | [ ] Pass |

---

## 3. Pengujian Fungsional (Production URL)

Pengujian langsung pada `https://mywallet.gt.tc/` mencakup seluruh fitur wajib topik **T3 · Financial Tracker**:

| No | Fitur | Skenario Uji | Hasil yang Diharapkan | Status |
|---|---|---|---|---|
| 1 | Autentikasi | Register akun baru | Akun terbuat, otomatis mendapat 1 dompet default & 4 kategori default | [ ] Pass |
| 2 | Autentikasi | Login dengan akun contoh / password salah | Login valid masuk ke dashboard; password salah ditolak (`401`) | [ ] Pass |
| 3 | Dompet | Tambah, ubah, hapus dompet (`cash`, `bank`, `ewallet`) | Data tersimpan & saldo terhitung otomatis (`initial_balance + income - expense`) | [ ] Pass |
| 4 | Kategori | Tambah, ubah, hapus kategori (`income`, `expense`) | Kategori yang masih dipakai transaksi ditolak saat dihapus (`409`) | [ ] Pass |
| 5 | Transaksi | Catat pemasukan/pengeluaran + upload struk (JPG/PNG/WEBP <= 2MB) | Transaksi tersimpan, struk dapat dilihat kembali | [ ] Pass |
| 6 | Filter | Filter transaksi per dompet, kategori, tipe, dan rentang tanggal | Daftar transaksi tersaring sesuai kriteria | [ ] Pass |
| 7 | Ringkasan | Cek halaman Dashboard / Summary | Total saldo, pemasukan, pengeluaran, grafik per kategori & per bulan akurat | [ ] Pass |
| 8 | Responsivitas | Cek tampilan di desktop, tablet, dan mobile | Tata letak rapi tanpa overflow horizontal | [ ] Pass |

---

## 4. Pengujian Performa & Aksesibilitas (Lighthouse)

Diukur menggunakan **Lighthouse** di browser pada `https://mywallet.gt.tc/`:

| Metrik | Skor | Catatan |
|---|---|---|
| Performance | **88** | Mobile audit pada `https://mywallet.gt.tc/?i=1` |
| Accessibility | **100** | Memenuhi target >= 90 (A2) |
| Best Practices | **96** | - |
| SEO | **82** | - |
