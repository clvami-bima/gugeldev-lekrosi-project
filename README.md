# JanjiAman

Agen AI penjaga janji pesanan bagi UMKM pre-order. AI menyiapkan, pemilik memutuskan.
Dibuat untuk Tech League GDGoC IPB 2026/2027.

**Demo:** https://gugeldev-lekrosi-project.vercel.app

## Key features

- Cek sanggup berdasarkan kapasitas harian dan bahan
- Saran tanggal atau jumlah lain
- Deteksi pesanan terancam saat ada kendala, dengan jadwal baru
- Draf pesan pelanggan dari AI yang bisa diedit (tidak dikirim otomatis)
- Persetujuan pemilik dengan PIN dan riwayat keputusan

## Tech stack

Next.js 16, React 19, Tailwind CSS 4, Supabase, Gemini API (tool calling), Vercel.

## System prerequisites

Node.js 20 atau lebih baru, akun Supabase, Gemini API key.

## Environment variables

`GEMINI_API_KEY`, `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `PIN_PEMILIK`

## Getting started

1. Jalankan `database-janjiaman.sql` lalu `data-demo.sql` di Supabase SQL Editor.
2. Isi `.env.local`.
3. `npm install`, lalu `npm run dev`.

## Usage example

- Pesan 50 Nasi Box Ayam Bakar untuk 12 Januari 2027: ditolak, disarankan 13 Januari.
- Kendala 15 Januari, sanggup 110 porsi: satu pesanan dipindah ke 16 Januari dengan draf pesan.

## Demo credentials

PIN: (isi sebelum dikumpulkan)

## License & acknowledgments

Hak cipta milik tim. Seluruh data bersifat fiktif.
Dikembangkan dari Buku Stok Warung (`/warung`). Konsep draf pengingat merujuk TagihPintar.
Alat AI: Claude (analisis, dokumentasi, dan penulisan kode fitur JanjiAman) serta Gemini (fitur agen di aplikasi).
