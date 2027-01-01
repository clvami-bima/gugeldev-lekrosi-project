import { createClient } from "@supabase/supabase-js";

export async function POST(req: Request) {
  if (!process.env.PIN_PEMILIK || req.headers.get("x-pin") !== process.env.PIN_PEMILIK) {
    return Response.json({ pesan: "PIN salah" }, { status: 401 });
  }
  const body = await req.json().catch(() => null);
  if (!Number.isInteger(body?.id)) {
    return Response.json({ pesan: "Pesanan tidak valid" }, { status: 400 });
  }

  const supabase = createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!);
  const { error } = await supabase.rpc("terima_pesanan", { p_id: body.id });
  if (error) return Response.json({ pesan: error.message }, { status: 500 });

  return Response.json({ ok: true });
}
