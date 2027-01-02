import { createClient } from "@supabase/supabase-js";
import { connection } from "next/server";
import { Suspense } from "react";
import { getPesananAktif } from "@/lib/tools";
import Restok from "../restok";
import Terima from "../terima";

async function DaftarStok() {
  await connection();

  const supabase = createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!);
  const { data, error } = await supabase
    .from("products")
    .select("id, name, stock, min_stock")
    .order("id");

  if (error) return <p className="text-red-600">Gagal: {error.message}</p>;

  const aktif = await getPesananAktif();
  const dipesan = new Set(aktif.flatMap((p) => p.items.map((i: { id: number }) => i.id)));
  const menipis = data.filter((b) => b.stock < b.min_stock);
  const aman = data.filter((b) => b.stock >= b.min_stock);

  return (
    <>
      {aktif.length > 0 && (
        <div className="mb-6">
          <h2 className="font-bold">Menunggu barang datang</h2>
          {aktif.map((p) => (
            <div key={p.id} className="border-b border-stone-200 py-3">
              <p className="text-sm text-stone-500">
                Dipesan {new Date(p.created_at).toLocaleDateString("id-ID", { timeZone: "Asia/Jakarta" })}
              </p>
              <p>{p.items.map((i: { nama: string; jumlah: number }) => `${i.nama} (${i.jumlah})`).join(", ")}</p>
              <Terima id={p.id} />
            </div>
          ))}
        </div>
      )}

      <h2 className="pb-2 font-bold">Hampir habis ({menipis.length})</h2>
      <ul className="divide-y divide-stone-200 border-y border-stone-200">
        {menipis.map((b) => (
          <li key={b.id} className="flex items-center justify-between gap-4 py-3">
            <div className="flex-1">
              <p className="font-semibold">
                {b.name}
                {dipesan.has(b.id) && <span className="ml-2 inline-block -rotate-3 border border-stone-900 px-1 text-xs uppercase">dipesan</span>}
              </p>
              <div className="mt-2 h-1.5 w-full max-w-48 bg-stone-100" aria-hidden="true">
                <div className="h-full bg-amber-400" style={{ width: `${Math.max(0, Math.min(100, (b.stock / b.min_stock) * 100))}%` }} />
              </div>
            </div>
            <span className="shrink-0 text-right tabular-nums">
              <span className="block text-xl font-bold leading-tight">{b.stock}</span>
              <span className="block text-xs text-stone-500">min. {b.min_stock}</span>
            </span>
          </li>
        ))}
      </ul>

      <h2 className="mt-8 border-b border-stone-200 pb-2 text-sm text-stone-500">Aman ({aman.length})</h2>
      <ul className="divide-y divide-stone-100 text-sm text-stone-500">
        {aman.map((b) => (
          <li key={b.id} className="flex justify-between py-2">
            <span>{b.name}</span>
            <span>{b.stock}</span>
          </li>
        ))}
      </ul>
    </>
  );
}

export default function Home() {
  return (
    <main className="min-h-screen bg-white text-stone-900">
      <div className="mx-auto min-h-screen max-w-2xl border-l-2 border-red-300 px-5 py-8 ml-3 sm:mx-auto">
        <header className="mb-6 border-b-2 border-stone-900 pb-3">
          <h1 className="inline-block -rotate-1 bg-amber-300 px-2 text-3xl font-black tracking-tight">Buku Stok Warung</h1>
          <p className="mt-2 text-sm text-stone-500">AI menyiapkan pesanan, kamu yang memutuskan.</p>
        </header>
        <Restok />
        <Suspense fallback={<p>Memuat...</p>}>
          <DaftarStok />
        </Suspense>
      </div>
    </main>
  );
}
