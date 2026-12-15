<?php
class Validator {
    public static function transaction(array $d): array {
        $e = [];
        if (!in_array($d['type'] ?? '', ['income', 'expense'], true)) $e['type'] = 'Tipe harus income/expense';
        if (!isset($d['amount']) || !is_numeric($d['amount']) || (float)$d['amount'] <= 0) $e['amount'] = 'Nominal harus > 0';
        if (!self::validDate($d['trx_date'] ?? '')) $e['trx_date'] = 'Tanggal tidak valid (YYYY-MM-DD)';
        if (empty($d['wallet_id'])) $e['wallet_id'] = 'Dompet wajib dipilih';
        if (empty($d['category_id'])) $e['category_id'] = 'Kategori wajib dipilih';
        if (isset($d['note']) && mb_strlen($d['note']) > 255) $e['note'] = 'Catatan maks 255 karakter';
        return $e;
    }
    public static function wallet(array $d): array {
        $e = [];
        if (trim($d['name'] ?? '') === '') $e['name'] = 'Nama wajib diisi';
        if (!in_array($d['type'] ?? '', ['cash', 'bank', 'ewallet'], true)) $e['type'] = 'Tipe tidak valid';
        if (isset($d['initial_balance']) && !is_numeric($d['initial_balance'])) $e['initial_balance'] = 'Saldo harus angka';
        return $e;
    }
    public static function category(array $d): array {
        $e = [];
        if (trim($d['name'] ?? '') === '') $e['name'] = 'Nama wajib diisi';
        if (!in_array($d['type'] ?? '', ['income', 'expense'], true)) $e['type'] = 'Tipe tidak valid';
        return $e;
    }
    public static function validDate(string $s): bool {
        $d = DateTime::createFromFormat('Y-m-d', $s);
        return $d && $d->format('Y-m-d') === $s;
    }
}
