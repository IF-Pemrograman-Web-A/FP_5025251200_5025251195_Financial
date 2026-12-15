<?php
/** Dompet & kategori: CRUD sederhana, selalu dibatasi per user. */
class CrudController {
    public static function walletsIndex(int $uid): void {
        Http::json(Db::all(
            "SELECT w.id,w.name,w.type,w.initial_balance,
              w.initial_balance + COALESCE(SUM(CASE t.type WHEN 'income' THEN t.amount ELSE -t.amount END),0) AS balance
             FROM wallets w LEFT JOIN transactions t ON t.wallet_id=w.id
             WHERE w.user_id=? GROUP BY w.id ORDER BY w.id", [$uid]));
    }
    public static function walletsStore(int $uid): void {
        $d = Http::input(); if ($e = Validator::wallet($d)) Http::error('Validasi gagal', 422, $e);
        $id = Db::insert('INSERT INTO wallets (user_id,name,type,initial_balance) VALUES (?,?,?,?)',
            [$uid, trim($d['name']), $d['type'], $d['initial_balance'] ?? 0]);
        Http::json(Db::one('SELECT * FROM wallets WHERE id=?', [$id]), 201);
    }
    public static function walletsUpdate(int $uid, int $id): void {
        $d = Http::input(); if ($e = Validator::wallet($d)) Http::error('Validasi gagal', 422, $e);
        if (!Db::run('UPDATE wallets SET name=?,type=?,initial_balance=? WHERE id=? AND user_id=?',
            [trim($d['name']), $d['type'], $d['initial_balance'] ?? 0, $id, $uid]) && !Db::one('SELECT id FROM wallets WHERE id=? AND user_id=?', [$id, $uid]))
            Http::error('Dompet tidak ditemukan', 404);
        Http::json(['ok' => true]);
    }
    public static function walletsDestroy(int $uid, int $id): void {
        $files = Db::all('SELECT receipt_path FROM transactions WHERE wallet_id=? AND user_id=?', [$id, $uid]);
        if (!Db::run('DELETE FROM wallets WHERE id=? AND user_id=?', [$id, $uid])) Http::error('Dompet tidak ditemukan', 404);
        foreach ($files as $f) Upload::delete($f['receipt_path']);
        Http::json(['ok' => true]);
    }

    public static function categoriesIndex(int $uid): void {
        Http::json(Db::all('SELECT id,name,type FROM categories WHERE user_id=? ORDER BY type,name', [$uid]));
    }
    public static function categoriesStore(int $uid): void {
        $d = Http::input(); if ($e = Validator::category($d)) Http::error('Validasi gagal', 422, $e);
        $id = Db::insert('INSERT INTO categories (user_id,name,type) VALUES (?,?,?)', [$uid, trim($d['name']), $d['type']]);
        Http::json(Db::one('SELECT id,name,type FROM categories WHERE id=?', [$id]), 201);
    }
    public static function categoriesUpdate(int $uid, int $id): void {
        $d = Http::input(); if ($e = Validator::category($d)) Http::error('Validasi gagal', 422, $e);
        Db::run('UPDATE categories SET name=?,type=? WHERE id=? AND user_id=?', [trim($d['name']), $d['type'], $id, $uid]);
        Http::json(['ok' => true]);
    }
    public static function categoriesDestroy(int $uid, int $id): void {
        if (Db::one('SELECT id FROM transactions WHERE category_id=? AND user_id=? LIMIT 1', [$id, $uid]))
            Http::error('Kategori masih dipakai transaksi', 409);
        if (!Db::run('DELETE FROM categories WHERE id=? AND user_id=?', [$id, $uid])) Http::error('Kategori tidak ditemukan', 404);
        Http::json(['ok' => true]);
    }
}
