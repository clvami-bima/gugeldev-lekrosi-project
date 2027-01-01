import { createClient } from "@supabase/supabase-js";

// Alat "cek stok": mengembalikan barang yang stoknya di bawah batas minimum
export async function getStock() {
  // 1. Koneksi ke Supabase
  const supabase = createClient(
    process.env.SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  );

  // 2. Ambil semua barang
  const { data, error } = await supabase
    .from("products")
    .select("id, name, stock, min_stock")
    .order("id");

  // 3. Hentikan kalau gagal
  if (error) throw new Error(error.message);

  // 4. Saring yang hampir habis
  return data.filter((barang) => barang.stock < barang.min_stock);
}
