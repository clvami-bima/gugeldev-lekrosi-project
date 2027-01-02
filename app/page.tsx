import { connection } from "next/server";
import { Suspense } from "react";
import { cekTerancam } from "@/lib/janji";
import { muatData } from "@/lib/janji-db";
import Form from "./janji/form";

const tgl = (t: string) => new Date(t).toLocaleDateString("id-ID", { day: "numeric", month: "short", timeZone: "Asia/Jakarta" });
const judul = "mb-2 font-mono font-bold uppercase";

async function Isi() {
  await connection();
  const d = await muatData();
  // hanya pesanan yang tidak muat pada tanggal berkendala
  const terancam = new Set(Object.entries(d.khusus).flatMap(([t, k]) => cekTerancam(d, t, k).map((p) => p.id)));
  const nama = (id: number) => d.produk.find((p) => p.id === id)?.nama;

  return (
    <>
      <h2 className={judul}>Papan pesanan</h2>
      <ul className="mb-8 divide-y divide-stone-200 border-2 border-stone-900 bg-white text-stone-900">
        {d.pesanan.map((p) => {
          const lebih = terancam.has(p.id);
          return (
            <li key={p.id} className="flex justify-between gap-3 p-3">
              <div>
                <p className="font-semibold">{p.pelanggan}</p>
                <p className="text-sm text-stone-500">{nama(p.produk_id)} · {p.jumlah} porsi</p>
              </div>
              <div className="shrink-0 text-right">
                <p className="font-mono">{tgl(p.tanggal)}</p>
                <span className={`px-1 text-xs uppercase ${lebih ? "bg-red-200" : "bg-amber-200"}`}>{lebih ? "terancam" : "aman"}</span>
              </div>
            </li>
          );
        })}
      </ul>

      <Form produk={d.produk} />

      <h2 className={`mt-8 ${judul}`}>Riwayat keputusan</h2>
      {!d.riwayat.length && <p className="text-sm">Belum ada keputusan.</p>}
      <ul className="divide-y divide-stone-200 text-sm">
        {d.riwayat.map((r) => (
          <li key={r.id} className="py-2">
            <span className="font-mono">{tgl(r.created_at)}</span> {r.isi}
          </li>
        ))}
      </ul>
    </>
  );
}

export default function Page() {
  return (
    <main className="mx-auto w-full max-w-lg p-4">
      <header className="mb-6 border-b-4 border-amber-400 pb-3">
        <h1 className="text-3xl font-bold">JanjiAman</h1>
        <p className="text-sm">Cek sanggup dulu, baru terima pesanan. AI menyiapkan, pemilik memutuskan.</p>
      </header>
      <Suspense fallback={<p>Memuat...</p>}>
        <Isi />
      </Suspense>
    </main>
  );
}
