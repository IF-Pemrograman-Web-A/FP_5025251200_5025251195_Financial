USE financial_tracker;
-- password semua akun contoh: "password"
INSERT INTO users (id,name,email,password_hash) VALUES
(1,'Rafi Demo','demo@example.com','$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi'),
(2,'User Lain','lain@example.com','$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi');

INSERT INTO wallets (id,user_id,name,type,initial_balance) VALUES
(1,1,'Dompet Tunai','cash',200000),
(2,1,'BCA','bank',3000000),
(3,1,'GoPay','ewallet',150000),
(4,2,'Mandiri','bank',1000000);

INSERT INTO categories (id,user_id,name,type) VALUES
(1,1,'Makan','expense'),(2,1,'Transport','expense'),(3,1,'Belanja','expense'),
(4,1,'Hiburan','expense'),(5,1,'Gaji','income'),(6,1,'Freelance','income'),
(7,2,'Makan','expense'),(8,2,'Gaji','income');

INSERT INTO transactions (user_id,wallet_id,category_id,type,amount,trx_date,note) VALUES
(1,2,5,'income',4500000,'2026-11-01','Gaji November'),
(1,1,1,'expense',35000,'2026-11-02','Makan siang'),
(1,3,2,'expense',22000,'2026-11-03','Ojek online'),
(1,2,3,'expense',350000,'2026-11-08','Belanja bulanan'),
(1,3,4,'expense',54000,'2026-11-12','Nonton'),
(1,2,6,'income',750000,'2026-11-15','Proyek web'),
(1,1,1,'expense',28000,'2026-12-01','Sarapan'),
(1,2,5,'income',4500000,'2026-12-01','Gaji Desember'),
(1,3,2,'expense',31000,'2026-12-05','Transport kampus'),
(1,2,3,'expense',210000,'2026-12-07','Beli buku'),
(2,4,7,'expense',40000,'2026-12-02','Makan'),
(2,4,8,'income',2000000,'2026-12-01','Gaji');
