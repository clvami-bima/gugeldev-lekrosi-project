import { createClient } from "@supabase/supabase-js";
import { connection } from "next/server";
import { Suspense } from "react";

async function DaftarStok() {
  await connection(); // ambil data terbaru tiap halaman dibuka

  const supabase = createClient(
    process.env.SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  );

  const { data, error } = await supabase
    .from("products")
    .select("id, name, stock, min_stock")
    .order("id");

  if (error) return <p className="text-red-600">Gagal: {error.message}</p>;

  return (
    <ul className="divide-y divide-amber-100 overflow-hidden rounded-2xl border border-amber-200 bg-white shadow-sm">
      {data.map((barang) => {
        const menipis = barang.stock < barang.min_stock;
        return (
          <li key={barang.id} className="flex items-center justify-between gap-4 px-5 py-4">
            <div>
              <p className="font-semibold">{barang.name}</p>
              <p className="text-sm text-stone-500">
                Stok {barang.stock} · minimum {barang.min_stock}
              </p>
            </div>
            <span
              className={`shrink-0 rounded-full px-3 py-1 text-sm font-medium ${
                menipis ? "bg-amber-400 text-stone-900" : "bg-stone-100 text-stone-600"
              }`}
            >
              {menipis ? "Hampir habis" : "Aman"}
            </span>
          </li>
        );
      })}
    </ul>
  );
}

export default function Home() {
  return (
    <main className="min-h-screen">
      <header className="bg-amber-400 px-6 py-6">
        <div className="mx-auto max-w-2xl">
          <h1 className="text-2xl font-bold">Stok Toko</h1>
          <p className="text-sm">Pantau barang yang perlu segera dipesan</p>
        </div>
      </header>
      <section className="mx-auto max-w-2xl px-6 py-6">
        <Suspense fallback={<p>Memuat...</p>}>
          <DaftarStok />
        </Suspense>
      </section>
    </main>
  );
}
