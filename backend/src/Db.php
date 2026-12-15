<?php
class Db {
    private static ?PDO $pdo = null;
    public static function pdo(): PDO {
        if (!self::$pdo) {
            $dsn = 'mysql:host=' . Env::get('DB_HOST', '127.0.0.1') . ';dbname=' . Env::get('DB_NAME') . ';charset=utf8mb4';
            self::$pdo = new PDO($dsn, Env::get('DB_USER'), Env::get('DB_PASS'), [
                PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
                PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
                PDO::ATTR_EMULATE_PREPARES => false,
            ]);
        }
        return self::$pdo;
    }
    public static function all(string $sql, array $p = []): array {
        $s = self::pdo()->prepare($sql); $s->execute($p); return $s->fetchAll();
    }
    public static function one(string $sql, array $p = []): ?array {
        $s = self::pdo()->prepare($sql); $s->execute($p); return $s->fetch() ?: null;
    }
    public static function run(string $sql, array $p = []): int {
        $s = self::pdo()->prepare($sql); $s->execute($p); return $s->rowCount();
    }
    public static function insert(string $sql, array $p = []): int {
        self::run($sql, $p); return (int) self::pdo()->lastInsertId();
    }
}
