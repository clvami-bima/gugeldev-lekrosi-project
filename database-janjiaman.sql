-- Data contoh katering (fiktif). Jalankan sekali di Supabase SQL Editor.
create table ja_bahan (id serial primary key, nama text not null, stok numeric not null);
create table ja_produk (id serial primary key, nama text not null);
create table ja_resep (
  produk_id int references ja_produk(id), bahan_id int references ja_bahan(id),
  per_porsi numeric not null, primary key (produk_id, bahan_id)
);
create table ja_kapasitas (porsi_per_hari int not null);
create table ja_pesanan (
  id serial primary key, pelanggan text not null, produk_id int references ja_produk(id),
  jumlah int not null check (jumlah > 0), tanggal date not null
);
alter table ja_bahan enable row level security;
alter table ja_produk enable row level security;
alter table ja_resep enable row level security;
alter table ja_kapasitas enable row level security;
alter table ja_pesanan enable row level security;
insert into ja_bahan (nama, stok) values ('Beras (kg)', 40), ('Ayam (potong)', 200);
insert into ja_produk (nama) values ('Nasi Kotak Ayam');
insert into ja_resep values (1, 1, 0.15), (1, 2, 1);
insert into ja_kapasitas values (100);
insert into ja_pesanan (pelanggan, produk_id, jumlah, tanggal) values
  ('Pelanggan Contoh A', 1, 80, '2027-01-08'),
  ('Pelanggan Contoh B', 1, 60, '2027-01-09');

create table ja_kendala (tanggal date primary key, kapasitas int not null, catatan text);
create table ja_riwayat (id serial primary key, isi text not null, created_at timestamptz default now());
alter table ja_kendala enable row level security;
alter table ja_riwayat enable row level security;
