<?php
declare(strict_types=1);
foreach (['Env','Db','Jwt','Validator','Http','Upload','AuthController','CrudController','TransactionController'] as $c)
    require __DIR__ . "/../src/$c.php";

Env::load(__DIR__ . '/../.env');
Http::cors();

$method = $_SERVER['REQUEST_METHOD'];
$path = '/' . trim(preg_replace('#^.*?/api#', '', parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH)), '/');
if (!empty($_POST['_method'])) $method = strtoupper($_POST['_method']);

// [method, regex, handler, requiresAuth]
$routes = [
    ['POST', '#^/auth/register$#', fn() => AuthController::register(), false],
    ['POST', '#^/auth/login$#',    fn() => AuthController::login(), false],
    ['GET',  '#^/auth/me$#',       fn($u) => AuthController::me($u), true],

    ['GET',    '#^/wallets$#',            fn($u) => CrudController::walletsIndex($u), true],
    ['POST',   '#^/wallets$#',            fn($u) => CrudController::walletsStore($u), true],
    ['PUT',    '#^/wallets/(\d+)$#',      fn($u, $id) => CrudController::walletsUpdate($u, (int)$id), true],
    ['DELETE', '#^/wallets/(\d+)$#',      fn($u, $id) => CrudController::walletsDestroy($u, (int)$id), true],

    ['GET',    '#^/categories$#',         fn($u) => CrudController::categoriesIndex($u), true],
    ['POST',   '#^/categories$#',         fn($u) => CrudController::categoriesStore($u), true],
    ['PUT',    '#^/categories/(\d+)$#',   fn($u, $id) => CrudController::categoriesUpdate($u, (int)$id), true],
    ['DELETE', '#^/categories/(\d+)$#',   fn($u, $id) => CrudController::categoriesDestroy($u, (int)$id), true],

    ['GET',    '#^/transactions$#',             fn($u) => TransactionController::index($u), true],
    ['POST',   '#^/transactions$#',             fn($u) => TransactionController::store($u), true],
    ['GET',    '#^/transactions/(\d+)$#',       fn($u, $id) => TransactionController::show($u, (int)$id), true],
    ['PUT',    '#^/transactions/(\d+)$#',       fn($u, $id) => TransactionController::update($u, (int)$id), true],
    ['DELETE', '#^/transactions/(\d+)$#',       fn($u, $id) => TransactionController::destroy($u, (int)$id), true],
    ['GET',    '#^/transactions/(\d+)/receipt$#', fn($u, $id) => TransactionController::receipt($u, (int)$id), true],
    ['GET',    '#^/summary$#',                  fn($u) => TransactionController::summary($u), true],
];

try {
    foreach ($routes as [$m, $re, $handler, $auth]) {
        if ($m === $method && preg_match($re, $path, $mt)) {
            $uid = $auth ? Http::userId() : 0;
            array_shift($mt);
            $handler(...($auth ? [$uid, ...$mt] : $mt));
            exit;
        }
    }
    Http::error('Endpoint tidak ditemukan', 404);
} catch (PDOException $e) {
    error_log($e->getMessage());
    Http::error('Kesalahan database', 500);
}
