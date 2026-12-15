<?php
class AuthController {
    public static function register(): void {
        $d = Http::input();
        $e = [];
        if (trim($d['name'] ?? '') === '') $e['name'] = 'Nama wajib diisi';
        if (!filter_var($d['email'] ?? '', FILTER_VALIDATE_EMAIL)) $e['email'] = 'Email tidak valid';
        if (strlen($d['password'] ?? '') < 6) $e['password'] = 'Password minimal 6 karakter';
        if ($e) Http::error('Validasi gagal', 422, $e);
        if (Db::one('SELECT id FROM users WHERE email=?', [$d['email']])) Http::error('Email sudah terdaftar', 409, ['email' => 'Sudah terdaftar']);
        $id = Db::insert('INSERT INTO users (name,email,password_hash) VALUES (?,?,?)',
            [trim($d['name']), $d['email'], password_hash($d['password'], PASSWORD_BCRYPT)]);
        // kategori & dompet default
        foreach ([['Makan','expense'],['Transport','expense'],['Belanja','expense'],['Gaji','income']] as [$n,$t])
            Db::insert('INSERT INTO categories (user_id,name,type) VALUES (?,?,?)', [$id, $n, $t]);
        Db::insert("INSERT INTO wallets (user_id,name,type,initial_balance) VALUES (?, 'Dompet Tunai','cash',0)", [$id]);
        Http::json(self::session($id), 201);
    }
    public static function login(): void {
        $d = Http::input();
        $u = Db::one('SELECT * FROM users WHERE email=?', [$d['email'] ?? '']);
        if (!$u || !password_verify($d['password'] ?? '', $u['password_hash'])) Http::error('Email atau password salah', 401);
        Http::json(self::session((int) $u['id']));
    }
    public static function me(int $uid): void {
        Http::json(Db::one('SELECT id,name,email FROM users WHERE id=?', [$uid]));
    }
    private static function session(int $id): array {
        $u = Db::one('SELECT id,name,email FROM users WHERE id=?', [$id]);
        return ['token' => Jwt::encode(['uid' => $id], Env::get('JWT_SECRET')), 'user' => $u];
    }
}
