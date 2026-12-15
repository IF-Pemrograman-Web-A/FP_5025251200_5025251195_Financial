<?php
// Jalankan: php tests/run.php  (tidak butuh database)
foreach (['Env','Jwt','Validator'] as $c) require __DIR__ . "/../src/$c.php";
$pass = 0; $fail = 0;
function t(string $name, bool $ok): void { global $pass, $fail; $ok ? $pass++ : $fail++; echo ($ok ? '✓ ' : '✗ ') . "$name\n"; }

$ok = ['type'=>'expense','amount'=>'15000','trx_date'=>'2026-12-01','wallet_id'=>1,'category_id'=>1];
t('transaksi valid lolos', Validator::transaction($ok) === []);
t('amount 0 ditolak', isset(Validator::transaction([...$ok,'amount'=>0])['amount']));
t('amount negatif ditolak', isset(Validator::transaction([...$ok,'amount'=>-5])['amount']));
t('amount bukan angka ditolak', isset(Validator::transaction([...$ok,'amount'=>'abc'])['amount']));
t('tipe salah ditolak', isset(Validator::transaction([...$ok,'type'=>'x'])['type']));
t('tanggal tidak valid ditolak', isset(Validator::transaction([...$ok,'trx_date'=>'2026-13-45'])['trx_date']));
t('wallet wajib', isset(Validator::transaction([...$ok,'wallet_id'=>''])['wallet_id']));
t('wallet valid', Validator::wallet(['name'=>'BCA','type'=>'bank','initial_balance'=>'1000']) === []);
t('wallet tipe salah ditolak', isset(Validator::wallet(['name'=>'A','type'=>'crypto'])['type']));
t('kategori nama kosong ditolak', isset(Validator::category(['name'=>' ','type'=>'income'])['name']));
$tok = Jwt::encode(['uid'=>7], 'secret');
t('jwt decode benar', Jwt::decode($tok, 'secret')['uid'] === 7);
t('jwt secret salah ditolak', Jwt::decode($tok, 'lain') === null);
t('jwt kedaluwarsa ditolak', Jwt::decode(Jwt::encode(['uid'=>1], 's', -10), 's') === null);
t('jwt diubah ditolak', Jwt::decode($tok . 'x', 'secret') === null);
echo "\n$pass lulus, $fail gagal\n"; exit($fail ? 1 : 0);
