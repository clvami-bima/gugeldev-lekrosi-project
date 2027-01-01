# Buku Stok Warung

Aplikasi stok warung dengan agen AI untuk menyiapkan pesanan restok. AI menyiapkan pesanan, pemilik yang memutuskan.

**Demo:** https://gugeldev-lekrosi-project.vercel.app

## Fitur

- Satu tombol **Siapkan restok**
- Prioritas barang berdasarkan perkiraan hari sampai habis
- Batas budget dan catatan dari pemilik (misalnya ada pesanan hajatan)
- Alasan untuk setiap barang yang diusulkan
- Persetujuan pemilik dengan PIN sebelum pesanan dicatat
- Barang yang sudah dipesan tidak diusulkan lagi
- Stok bertambah saat barang dinyatakan sudah datang

## Cara kerja agen

1. Pemilik mengisi budget dan catatan (opsional).
2. AI memanggil `getStock`.
3. Aplikasi mengembalikan barang yang menipis, beserta harga dan penjualan harian.
4. AI mengajukan pesanan lewat `usulkanPesanan`.
5. Aplikasi memeriksa ulang jumlah dan total harga terhadap budget.
6. Pemilik memilih Setuju atau Tolak.

AI tidak memiliki fungsi untuk menyetujui atau menyimpan pesanan.

## Teknologi

Next.js, Supabase, Gemini API, Vercel.

## Menjalankan di komputer

```bash
npm install
npm run dev
```

Buat berkas `.env.local`:

```
GEMINI_API_KEY=
SUPABASE_URL=
SUPABASE_SERVICE_ROLE_KEY=
PIN_PEMILIK=
```

Database memakai tabel `products` (id, name, stock, min_stock, price, daily_sales), tabel `purchase_orders` (id, items, created_at, received_at), dan fungsi `terima_pesanan`.

## Keterbatasan

- Persetujuan hanya mencatat pesanan, belum mengirimnya ke pemasok.
- Data barang, harga, dan penjualan harian adalah data contoh.
- Penjualan harian belum dihitung otomatis dari transaksi.
