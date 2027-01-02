import { createClient } from "@supabase/supabase-js";
import type { Data } from "./janji";

export const db = () => createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!);
export const hariIni = () => new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Jakarta" });

type Baris = Data["pesanan"][number] & { id: number; pelanggan: string };

export async function muatData() {
  const s = db();
  const hasil = await Promise.all([
    s.from("ja_kapasitas").select("porsi_per_hari").single(),
    s.from("ja_bahan").select("*"),
    s.from("ja_resep").select("*"),
    s.from("ja_pesanan").select("*").order("tanggal"),
    s.from("ja_kendala").select("*"),
    s.from("ja_produk").select("*"),
    s.from("ja_riwayat").select("*").order("id", { ascending: false }).limit(20),
  ]);
  const gagal = hasil.find((h) => h.error);
  if (gagal?.error) throw new Error(gagal.error.message);
  const [kap, bahan, resep, pesanan, kendala, produk, riwayat] = hasil;
  return {
    kapasitas: kap.data!.porsi_per_hari as number,
    bahan: bahan.data!.map((b) => ({ ...b, stok: Number(b.stok) })),
    resep: resep.data!.map((r) => ({ ...r, per_porsi: Number(r.per_porsi) })),
    pesanan: pesanan.data as Baris[],
    khusus: Object.fromEntries(kendala.data!.map((k) => [k.tanggal, k.kapasitas])) as Record<string, number>,
    riwayat: riwayat.data as { id: number; isi: string; created_at: string }[],
    produk: produk.data as { id: number; nama: string }[],
  };
}
