-- Data demo JanjiAman (seluruhnya fiktif). Menghapus isi tabel ja_* lalu mengisi ulang.
-- Tabel warung tidak disentuh.
begin;
truncate ja_riwayat, ja_kendala, ja_pesanan, ja_resep, ja_produk, ja_bahan, ja_kapasitas restart identity cascade;
insert into ja_kapasitas values (200);
insert into ja_bahan (nama, stok) values
 ('Beras (kg)', 250), ('Ayam (potong)', 700), ('Daging sapi (kg)', 25), ('Kotak kemasan (pcs)', 1500), ('Kue basah (pcs)', 1200);
insert into ja_produk (nama) values ('Nasi Box Ayam Bakar'), ('Nasi Box Rendang Sapi'), ('Snack Box Rapat');
insert into ja_resep values
 (1,1,0.12), (1,2,1), (1,4,1),
 (2,1,0.12), (2,3,0.1), (2,4,1),
 (3,4,1), (3,5,3);
insert into ja_pesanan (pelanggan, produk_id, jumlah, tanggal) values
 ('PT Nusantara Karya Digital', 1, 120, '2027-01-12'),
 ('SMA Bina Cendekia', 3, 60, '2027-01-12'),
 ('Klinik Sehat Mandiri', 3, 80, '2027-01-14'),
 ('Koperasi Mitra Sejahtera', 2, 100, '2027-01-15'),
 ('Ibu Ratna Wulandari', 1, 60, '2027-01-15'),
 ('Panitia Seminar Teknik Industri', 1, 150, '2027-01-19'),
 ('CV Arunika Kreatif', 2, 75, '2027-01-22');
commit;
