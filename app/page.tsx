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

  if (error) return <p>Gagal: {error.message}</p>;

  return (
    <ul>
      {data.map((barang) => (
        <li key={barang.id}>
          {barang.name}: {barang.stock}
          {barang.stock < barang.min_stock && " ⚠️ hampir habis"}
        </li>
      ))}
    </ul>
  );
}

export default function Home() {
  return (
    <main className="p-8">
      <h1 className="text-2xl font-bold mb-4">Stok Toko</h1>
      <Suspense fallback={<p>Memuat...</p>}>
        <DaftarStok />
      </Suspense>
    </main>
  );
}