<?php
class TransactionController {
    public static function index(int $uid): void {
        $w = ['t.user_id=?']; $p = [$uid];
        foreach (['wallet_id' => 't.wallet_id=?', 'category_id' => 't.category_id=?', 'type' => 't.type=?'] as $k => $sql)
            if (!empty($_GET[$k])) { $w[] = $sql; $p[] = $_GET[$k]; }
        if (!empty($_GET['from']) && Validator::validDate($_GET['from'])) { $w[] = 't.trx_date>=?'; $p[] = $_GET['from']; }
        if (!empty($_GET['to']) && Validator::validDate($_GET['to'])) { $w[] = 't.trx_date<=?'; $p[] = $_GET['to']; }
        Http::json(Db::all(
            'SELECT t.*, w.name AS wallet_name, c.name AS category_name
             FROM transactions t JOIN wallets w ON w.id=t.wallet_id JOIN categories c ON c.id=t.category_id
             WHERE ' . implode(' AND ', $w) . ' ORDER BY t.trx_date DESC, t.id DESC', $p));
    }

    public static function show(int $uid, int $id): void {
        $t = Db::one('SELECT * FROM transactions WHERE id=? AND user_id=?', [$id, $uid]);
        $t ? Http::json($t) : Http::error('Transaksi tidak ditemukan', 404);
    }

    private static function check(int $uid, array $d): void {
        if ($e = Validator::transaction($d)) Http::error('Validasi gagal', 422, $e);
        if (!Db::one('SELECT id FROM wallets WHERE id=? AND user_id=?', [$d['wallet_id'], $uid])) Http::error('Dompet tidak valid', 422, ['wallet_id' => 'Tidak valid']);
        $c = Db::one('SELECT type FROM categories WHERE id=? AND user_id=?', [$d['category_id'], $uid]);
        if (!$c) Http::error('Kategori tidak valid', 422, ['category_id' => 'Tidak valid']);
        if ($c['type'] !== $d['type']) Http::error('Tipe kategori tidak sesuai', 422, ['category_id' => 'Tipe kategori tidak sesuai']);
    }

    public static function store(int $uid): void {
        $d = Http::input(); self::check($uid, $d);
        $file = Upload::receipt();
        $id = Db::insert('INSERT INTO transactions (user_id,wallet_id,category_id,type,amount,trx_date,note,receipt_path) VALUES (?,?,?,?,?,?,?,?)',
            [$uid, $d['wallet_id'], $d['category_id'], $d['type'], $d['amount'], $d['trx_date'], $d['note'] ?? null, $file]);
        Http::json(Db::one('SELECT * FROM transactions WHERE id=?', [$id]), 201);
    }

    /** Update via POST /transactions/{id} (multipart tidak didukung PUT di PHP) atau PUT JSON. */
    public static function update(int $uid, int $id): void {
        $old = Db::one('SELECT * FROM transactions WHERE id=? AND user_id=?', [$id, $uid]);
        if (!$old) Http::error('Transaksi tidak ditemukan', 404);
        $d = Http::input(); self::check($uid, $d);
        $file = Upload::receipt();
        if ($file) Upload::delete($old['receipt_path']); else $file = $old['receipt_path'];
        if (($d['remove_receipt'] ?? '') === '1' && !isset($_FILES['receipt'])) { Upload::delete($file); $file = null; }
        Db::run('UPDATE transactions SET wallet_id=?,category_id=?,type=?,amount=?,trx_date=?,note=?,receipt_path=? WHERE id=? AND user_id=?',
            [$d['wallet_id'], $d['category_id'], $d['type'], $d['amount'], $d['trx_date'], $d['note'] ?? null, $file, $id, $uid]);
        Http::json(Db::one('SELECT * FROM transactions WHERE id=?', [$id]));
    }

    public static function destroy(int $uid, int $id): void {
        $old = Db::one('SELECT receipt_path FROM transactions WHERE id=? AND user_id=?', [$id, $uid]);
        if (!$old) Http::error('Transaksi tidak ditemukan', 404);
        Db::run('DELETE FROM transactions WHERE id=? AND user_id=?', [$id, $uid]);
        Upload::delete($old['receipt_path']);
        Http::json(['ok' => true]);
    }

    /** Foto struk hanya bisa dilihat pemiliknya (frontend mengambilnya sebagai blob dengan header Authorization). */
    public static function receipt(int $uid, int $id): void {
        $t = Db::one('SELECT receipt_path FROM transactions WHERE id=? AND user_id=?', [$id, $uid]);
        if (!$t || !$t['receipt_path']) Http::error('Struk tidak ada', 404);
        $path = __DIR__ . '/../uploads/' . basename($t['receipt_path']);
        header('Content-Type: ' . (new finfo(FILEINFO_MIME_TYPE))->file($path));
        readfile($path); exit;
    }

    /** Ringkasan: saldo total, pemasukan/pengeluaran bulan ini, per kategori, per bulan. */
    public static function summary(int $uid): void {
        $month = $_GET['month'] ?? date('Y-m');
        if (!preg_match('/^\d{4}-\d{2}$/', $month)) Http::error('Format bulan YYYY-MM', 422);
        $wallet = $_GET['wallet_id'] ?? null;
        $wf = $wallet ? ' AND wallet_id=' . (int) $wallet : '';

        $bal = Db::one("SELECT
            (SELECT COALESCE(SUM(initial_balance),0) FROM wallets WHERE user_id=:u" . ($wallet ? ' AND id=' . (int) $wallet : '') . ") +
            (SELECT COALESCE(SUM(CASE type WHEN 'income' THEN amount ELSE -amount END),0) FROM transactions WHERE user_id=:u2$wf) AS total",
            ['u' => $uid, 'u2' => $uid]);
        $cur = Db::one("SELECT
            COALESCE(SUM(CASE WHEN type='income' THEN amount END),0) AS income,
            COALESCE(SUM(CASE WHEN type='expense' THEN amount END),0) AS expense
            FROM transactions WHERE user_id=? AND DATE_FORMAT(trx_date,'%Y-%m')=?$wf", [$uid, $month]);
        $byCat = Db::all("SELECT c.name, t.type, SUM(t.amount) AS total
            FROM transactions t JOIN categories c ON c.id=t.category_id
            WHERE t.user_id=? AND DATE_FORMAT(t.trx_date,'%Y-%m')=?" . str_replace('wallet_id', 't.wallet_id', $wf) . "
            GROUP BY c.id,t.type ORDER BY total DESC", [$uid, $month]);
        $byMonth = Db::all("SELECT DATE_FORMAT(trx_date,'%Y-%m') AS month,
            SUM(CASE WHEN type='income' THEN amount ELSE 0 END) AS income,
            SUM(CASE WHEN type='expense' THEN amount ELSE 0 END) AS expense
            FROM transactions WHERE user_id=?$wf GROUP BY month ORDER BY month DESC LIMIT 6", [$uid]);
        Http::json([
            'total_balance' => (float) $bal['total'], 'month' => $month,
            'income' => (float) $cur['income'], 'expense' => (float) $cur['expense'],
            'by_category' => $byCat, 'by_month' => array_reverse($byMonth),
        ]);
    }
}
