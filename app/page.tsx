import { createClient } from "@supabase/supabase-js";
import { connection } from "next/server";
import { Suspense } from "react";
import { getPesananAktif } from "@/lib/tools";
import Restok from "./restok";
import Terima from "./terima";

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

      <h2 className="font-bold">Hampir habis</h2>
      <ul className="divide-y divide-stone-200 border-y border-stone-200">
        {menipis.map((b) => (
          <li key={b.id} className="flex justify-between gap-4 border-l-4 border-l-amber-400 py-3 pl-3">
            <span className="font-semibold">
              {b.name}
              {dipesan.has(b.id) && <span className="ml-2 text-sm font-normal text-stone-500">sudah dipesan</span>}
            </span>
            <span>{b.stock} dari minimum {b.min_stock}</span>
          </li>
        ))}
      </ul>

      <h2 className="mt-6 text-sm text-stone-500">Aman</h2>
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
      <div className="mx-auto max-w-2xl px-6 py-8">
        <h1 className="mb-6 border-b border-stone-300 pb-3 text-2xl font-bold">Stok Toko</h1>
        <Restok />
        <Suspense fallback={<p>Memuat...</p>}>
          <DaftarStok />
        </Suspense>
      </div>
    </main>
  );
}
