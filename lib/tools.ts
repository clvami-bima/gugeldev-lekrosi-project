import { createClient } from "@supabase/supabase-js";

function db() {
  return createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!);
}

// Pesanan yang sudah disetujui tapi barangnya belum datang
export async function getPesananAktif() {
  const { data, error } = await db()
    .from("purchase_orders")
    .select("id, items, created_at")
    .is("received_at", null)
    .order("id");

  if (error) throw new Error(error.message);
  return data;
}

// Alat "cek stok": barang di bawah minimum yang belum dipesan
export async function getStock() {
  const { data, error } = await db()
    .from("products")
    .select("id, name, stock, min_stock, price, daily_sales")
    .order("id");

  if (error) throw new Error(error.message);

  const aktif = await getPesananAktif();
  const dipesan = new Set(aktif.flatMap((p) => p.items.map((i: { id: number }) => i.id)));

  return data
    .filter((b) => b.stock < b.min_stock && !dipesan.has(b.id))
    .map((b) => ({ ...b, hari_sampai_habis: Math.round((b.stock / Number(b.daily_sales)) * 10) / 10 }));
}
