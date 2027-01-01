import { createClient } from "@supabase/supabase-js";
import { getStock } from "@/lib/tools";

export async function POST(req: Request) {
  if (!process.env.PIN_PEMILIK || req.headers.get("x-pin") !== process.env.PIN_PEMILIK) {
    return Response.json({ pesan: "PIN salah" }, { status: 401 });
  }
  const body = await req.json().catch(() => null);
  const items: any[] = Array.isArray(body?.items) ? body.items : [];
  const stok = await getStock();

  // validasi ulang di server, jangan percaya data dari browser
  const pesanan = stok.flatMap((b) => {
    const jumlah = items.find((x) => x?.id === b.id)?.jumlah;
    return Number.isInteger(jumlah) && jumlah > 0 && jumlah <= b.min_stock - b.stock
      ? [{ id: b.id, nama: b.name, jumlah }]
      : [];
  });

  if (!pesanan.length || pesanan.length !== items.length) {
    return Response.json({ pesan: "Pesanan tidak valid" }, { status: 400 });
  }

  const supabase = createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!);
  const { error } = await supabase.from("purchase_orders").insert({ items: pesanan });
  if (error) return Response.json({ pesan: error.message }, { status: 500 });

  return Response.json({ ok: true });
}
