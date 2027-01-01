"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";

type Item = { id: number; nama: string; jumlah: number };

export default function Restok() {
  const router = useRouter();
  const [langkah, setLangkah] = useState<string[]>([]);
  const [usulan, setUsulan] = useState<Item[]>([]);
  const [status, setStatus] = useState("");
  const [sibuk, setSibuk] = useState(false);
  const [pin, setPin] = useState("");

  async function siapkan() {
    setSibuk(true);
    setLangkah([]);
    setUsulan([]);
    setStatus("AI sedang bekerja...");
    try {
      const res = await fetch("/api/agen", { method: "POST" });
      const data = await res.json();
      const daftar: Item[] = data.usulan ?? [];
      setLangkah(data.langkah ?? []);
      setUsulan(daftar);
      setStatus(data.pesan ?? (daftar.length ? "" : "Tidak ada barang yang perlu dipesan."));
    } catch {
      setStatus("Gagal menghubungi AI. Coba lagi.");
    }
    setSibuk(false);
  }

  async function setuju() {
    setSibuk(true);
    setStatus("Menyimpan...");
    try {
      const res = await fetch("/api/pesanan", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-pin": pin },
        body: JSON.stringify({ items: usulan }),
      });
      if (res.status === 401) {
        setStatus("PIN salah.");
        setSibuk(false);
        return;
      }
      if (!res.ok) throw new Error();
      setUsulan([]);
      setStatus("Pesanan disetujui dan dicatat.");
      router.refresh();
    } catch {
      setStatus("Pesanan gagal disimpan. Coba lagi.");
    }
    setSibuk(false);
  }

  function tolak() {
    setUsulan([]);
    setStatus("Pesanan ditolak. Tidak ada yang disimpan.");
  }

  return (
    <div className="mb-8">
      <button onClick={siapkan} disabled={sibuk} className="w-full bg-amber-400 py-3 font-semibold disabled:opacity-50">
        Siapkan restok
      </button>

      <ul className="mt-4 text-sm text-stone-600">
        {langkah.map((l, i) => <li key={i}>✓ {l}</li>)}
      </ul>

      {usulan.length > 0 && (
        <div className="mt-4">
          <h2 className="font-bold">Usulan pesanan</h2>
          <ul className="divide-y divide-stone-200 border-y border-stone-200">
            {usulan.map((b) => (
              <li key={b.id} className="flex justify-between py-2">
                <span>{b.nama}</span>
                <span className="font-semibold">{b.jumlah}</span>
              </li>
            ))}
          </ul>
          <div className="mt-3 flex flex-wrap gap-3">
            <input type="password" inputMode="numeric" placeholder="PIN" aria-label="PIN pemilik" value={pin} onChange={(e) => setPin(e.target.value)} className="w-24 border border-stone-300 px-3 py-2" />
            <button onClick={setuju} disabled={sibuk} className="bg-amber-400 px-6 py-2 font-semibold disabled:opacity-50">Setuju</button>
            <button onClick={tolak} disabled={sibuk} className="border border-stone-300 px-6 py-2">Tolak</button>
          </div>
        </div>
      )}

      <p className="mt-3 text-sm">{status}</p>
    </div>
  );
}
