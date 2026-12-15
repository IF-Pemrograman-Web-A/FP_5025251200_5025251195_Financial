<?php
class Upload {
    const MAX = 2 * 1024 * 1024; // 2MB
    const ALLOWED = ['image/jpeg' => 'jpg', 'image/png' => 'png', 'image/webp' => 'webp'];

    /** @return string|null path relatif, null jika tidak ada file */
    public static function receipt(): ?string {
        if (empty($_FILES['receipt']) || $_FILES['receipt']['error'] === UPLOAD_ERR_NO_FILE) return null;
        $f = $_FILES['receipt'];
        if ($f['error'] !== UPLOAD_ERR_OK) Http::error('Upload gagal', 422, ['receipt' => 'Upload gagal']);
        if ($f['size'] > self::MAX) Http::error('File terlalu besar', 422, ['receipt' => 'Maksimal 2MB']);
        $mime = (new finfo(FILEINFO_MIME_TYPE))->file($f['tmp_name']);
        if (!isset(self::ALLOWED[$mime])) Http::error('Format tidak didukung', 422, ['receipt' => 'Hanya JPG/PNG/WEBP']);
        $name = bin2hex(random_bytes(12)) . '.' . self::ALLOWED[$mime];
        $dir = __DIR__ . '/../uploads';
        if (!move_uploaded_file($f['tmp_name'], "$dir/$name")) Http::error('Gagal menyimpan file', 500);
        return $name;
    }
    public static function delete(?string $name): void {
        if ($name && is_file(__DIR__ . "/../uploads/$name")) @unlink(__DIR__ . "/../uploads/$name");
    }
}
