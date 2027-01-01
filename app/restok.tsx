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
    setStatus("");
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
      <button onClick={siapkan} disabled={sibuk} className="w-full border-2 border-stone-900 bg-amber-400 py-4 text-lg font-bold shadow-[4px_4px_0_#1c1917] active:translate-x-1 active:translate-y-1 active:shadow-none disabled:opacity-60">
        {sibuk && !usulan.length ? "AI sedang bekerja..." : "Siapkan restok"}
      </button>

      <ul className="mt-4 text-sm text-stone-600">
        {langkah.map((l, i) => (
          <li key={i} className="mb-1 flex items-center gap-2">
            <span className="flex h-4 w-4 items-center justify-center border border-stone-900 text-xs">✓</span>
            {l}
          </li>
        ))}
      </ul>

      {usulan.length > 0 && (
        <div className="mt-4 border-2 border-dashed border-stone-400 p-4">
          <h2 className="pb-2 font-mono font-bold uppercase">Nota pesanan · {usulan.length} barang</h2>
          <ul className="divide-y divide-stone-200 border-y border-stone-200">
            {usulan.map((b) => (
              <li key={b.id} className="flex justify-between py-2">
                <span>{b.nama}</span>
                <span className="font-mono font-bold">+{b.jumlah}</span>
              </li>
            ))}
          </ul>
          <input type="password" inputMode="numeric" placeholder="PIN pemilik" aria-label="PIN pemilik" value={pin} onChange={(e) => setPin(e.target.value)} className="mt-3 w-full border border-stone-300 px-3 py-3" />
          <div className="mt-3 grid grid-cols-2 gap-3">
            <button onClick={tolak} disabled={sibuk} className="border border-stone-300 py-3">Tolak</button>
            <button onClick={setuju} disabled={sibuk || !pin} className="bg-amber-400 py-3 font-semibold disabled:opacity-50">Setuju</button>
          </div>
        </div>
      )}

      <p role="status" className={`mt-3 text-sm ${status === "PIN salah." || status.includes("agal") ? "font-semibold text-red-600" : ""}`}>{status}</p>
    </div>
  );
}
