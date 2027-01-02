import { connection } from "next/server";
import { Suspense } from "react";
import { muatData } from "@/lib/janji-db";
import Form from "./form";

async function Isi() {
  await connection();
  const d = await muatData();
  return (
    <>
      <h2 className="font-bold">Papan pesanan</h2>
      <ul className="mb-8 divide-y divide-stone-200 border-y border-stone-200">
        {d.pesanan.map((p) => (
          <li key={p.id} className="flex justify-between py-2">
            <span>{p.pelanggan}</span>
            <span className="font-mono">{p.jumlah} porsi · {p.tanggal}</span>
          </li>
        ))}
      </ul>
      <Form produk={d.produk} />
    </>
  );
}

export default function Page() {
  return (
    <main className="mx-auto max-w-lg p-4">
      <h1 className="mb-4 text-2xl font-bold">JanjiAman</h1>
      <Suspense fallback={<p>Memuat...</p>}>
        <Isi />
      </Suspense>
    </main>
  );
}
