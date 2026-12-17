export const formatRupiah = (n) =>
  new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(Number(n) || 0);

export const currentMonth = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
export const today = (d = new Date()) => `${currentMonth(d)}-${String(d.getDate()).padStart(2, '0')}`;

export const MAX_RECEIPT = 2 * 1024 * 1024;
export const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

/** Kembalikan pesan error atau null jika file struk valid. */
export function validateReceipt(file) {
  if (!file) return null;
  if (!ALLOWED_TYPES.includes(file.type)) return 'Hanya JPG, PNG, atau WEBP';
  if (file.size > MAX_RECEIPT) return 'Ukuran maksimal 2MB';
  return null;
}

/** Validasi form transaksi di sisi klien; kembalikan object { field: pesan }. */
export function validateTransaction(f) {
  const e = {};
  if (!['income', 'expense'].includes(f.type)) e.type = 'Pilih pemasukan atau pengeluaran';
  if (!(Number(f.amount) > 0)) e.amount = 'Nominal harus lebih dari 0';
  if (!/^\d{4}-\d{2}-\d{2}$/.test(f.trx_date || '')) e.trx_date = 'Tanggal wajib diisi';
  if (!f.wallet_id) e.wallet_id = 'Pilih dompet';
  if (!f.category_id) e.category_id = 'Pilih kategori';
  return e;
}

/** Dampak transaksi terhadap saldo: income +, expense −. */
export const signedAmount = (t) => (t.type === 'income' ? 1 : -1) * Number(t.amount);

/** Data pie chart: ambil total per kategori untuk tipe tertentu. */
export const categoryChartData = (rows, type) =>
  rows.filter((r) => r.type === type).map((r) => ({ name: r.name, value: Number(r.total) }));

export const PALETTE = ['#8b5cf6', '#f97316', '#22c55e', '#3b82f6', '#ec4899', '#eab308', '#14b8a6'];
