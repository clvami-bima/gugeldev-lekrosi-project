import { createClient } from "@supabase/supabase-js";
import { connection } from "next/server";
import { Suspense } from "react";
import Restok from "./restok";

async function DaftarStok() {
  await connection();

  const supabase = createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!);
  const { data, error } = await supabase
    .from("products")
    .select("id, name, stock, min_stock")
    .order("id");

  if (error) return <p className="text-red-600">Gagal: {error.message}</p>;

  const menipis = data.filter((b) => b.stock < b.min_stock);
  const aman = data.filter((b) => b.stock >= b.min_stock);

  return (
    <>
      <h2 className="font-bold">Hampir habis</h2>
      <ul className="divide-y divide-stone-200 border-y border-stone-200">
        {menipis.map((b) => (
          <li key={b.id} className="flex justify-between border-l-4 border-l-amber-400 py-3 pl-3">
            <span className="font-semibold">{b.name}</span>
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
