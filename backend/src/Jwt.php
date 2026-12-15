<?php
class Jwt {
    private static function b64(string $d): string { return rtrim(strtr(base64_encode($d), '+/', '-_'), '='); }
    private static function unb64(string $d): string { return base64_decode(strtr($d, '-_', '+/')); }

    public static function encode(array $payload, string $secret, int $ttl = 86400): string {
        $payload['exp'] = time() + $ttl;
        $h = self::b64(json_encode(['alg' => 'HS256', 'typ' => 'JWT']));
        $p = self::b64(json_encode($payload));
        return "$h.$p." . self::b64(hash_hmac('sha256', "$h.$p", $secret, true));
    }
    public static function decode(string $token, string $secret): ?array {
        $parts = explode('.', $token);
        if (count($parts) !== 3) return null;
        [$h, $p, $s] = $parts;
        if (!hash_equals(self::b64(hash_hmac('sha256', "$h.$p", $secret, true)), $s)) return null;
        $data = json_decode(self::unb64($p), true);
        if (!$data || ($data['exp'] ?? 0) < time()) return null;
        return $data;
    }
}
