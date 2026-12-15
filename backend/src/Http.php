<?php
class Http {
    public static function json($data, int $code = 200): never {
        http_response_code($code);
        header('Content-Type: application/json; charset=utf-8');
        echo json_encode($data, JSON_UNESCAPED_UNICODE);
        exit;
    }
    public static function error(string $msg, int $code = 400, array $errors = []): never {
        self::json(['message' => $msg, 'errors' => $errors], $code);
    }
    public static function input(): array {
        $ct = $_SERVER['CONTENT_TYPE'] ?? '';
        if (str_contains($ct, 'application/json')) {
            return json_decode(file_get_contents('php://input'), true) ?? [];
        }
        return $_POST;
    }
    public static function cors(): void {
        header('Access-Control-Allow-Origin: ' . Env::get('CORS_ORIGIN', '*'));
        header('Access-Control-Allow-Headers: Content-Type, Authorization');
        header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
        if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { http_response_code(204); exit; }
    }
    public static function userId(): int {
        $h = $_SERVER['HTTP_AUTHORIZATION'] ?? '';
        if (!preg_match('/^Bearer (.+)$/', $h, $m)) self::error('Unauthorized', 401);
        $data = Jwt::decode($m[1], Env::get('JWT_SECRET'));
        if (!$data) self::error('Token tidak valid / kedaluwarsa', 401);
        return (int) $data['uid'];
    }
}
