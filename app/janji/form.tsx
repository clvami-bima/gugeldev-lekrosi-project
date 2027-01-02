"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";

const kotak = "mb-2 w-full border-b border-stone-300 py-2";
const tombol = "mb-3 w-full border-2 border-stone-900 bg-amber-400 py-3 font-bold disabled:opacity-60";

export default function Form({ produk }: { produk: { id: number; nama: string }[] }) {
  const router = useRouter();
  const [f, setF] = useState({ pelanggan: "", produk_id: String(produk[0]?.id ?? ""), jumlah: "", tanggal: "" });
  const [k, setK] = useState({ tanggal: "", kapasitas: "", catatan: "" });
  const [pin, setPin] = useState("");
  const [hasil, setHasil] = useState<any>(null);
  const [terancam, setTerancam] = useState<any[]>([]);
  const [status, setStatus] = useState("");
  const [sibuk, setSibuk] = useState(false);

  async function kirim(data: object) {
    setSibuk(true);
    setStatus("");
    try {
      const res = await fetch("/api/janji", { method: "POST", headers: { "Content-Type": "application/json", "x-pin": pin }, body: JSON.stringify(data) });
      const isi = await res.json();
      if (!res.ok) setStatus(isi.pesan);
      return res.ok ? isi : null;
    } catch {
      setStatus("Koneksi gagal.");
      return null;
    } finally {
      setSibuk(false);
    }
  }
  const ubah = (x: object) => { setF({ ...f, ...x }); setHasil(null); };
  const ubahK = (x: object) => { setK({ ...k, ...x }); setTerancam([]); };
  async function setujui(data: object) {
    const r = await kirim(data);
    if (!r) return;
    setStatus(r.pesan);
    setHasil(null);
    setTerancam([]);
    router.refresh();
  }

  return (
    <>
      <input type="password" placeholder="PIN pemilik" value={pin} onChange={(e) => setPin(e.target.value)} className={kotak} />
      <p className="mb-4 font-bold" role="status">{status}</p>

      <h2 className="font-bold">Pesanan baru</h2>
      <input placeholder="Nama pelanggan" value={f.pelanggan} onChange={(e) => ubah({ pelanggan: e.target.value })} className={kotak} />
      <select aria-label="Produk" value={f.produk_id} onChange={(e) => ubah({ produk_id: e.target.value })} className={kotak}>
        {produk.map((p) => <option key={p.id} value={p.id}>{p.nama}</option>)}
      </select>
      <input type="number" min="1" placeholder="Jumlah porsi" value={f.jumlah} onChange={(e) => ubah({ jumlah: e.target.value })} className={kotak} />
      <input type="date" aria-label="Tanggal pesanan" value={f.tanggal} onChange={(e) => ubah({ tanggal: e.target.value })} className={kotak} />
      <button disabled={sibuk} className={tombol} onClick={async () => setHasil(await kirim({ aksi: "cek", ...f }))}>Cek sanggup</button>

      {hasil && (
        <div className="mb-6 border-2 border-dashed border-stone-400 p-3">
          <p className="font-bold">{hasil.sanggup ? "Sanggup" : "Tidak sanggup"}</p>
          {hasil.alasan.map((a: string) => <p key={a}>{a}</p>)}
          {hasil.sanggup ? (
            <button disabled={sibuk} className={tombol} onClick={() => setujui({ aksi: "simpan", ...f })}>Setujui pesanan</button>
          ) : (
            <>
              {hasil.tanggalLain && <button className={tombol} onClick={() => ubah({ tanggal: hasil.tanggalLain })}>Pakai tanggal {hasil.tanggalLain}</button>}
              {hasil.jumlahMaksimal > 0 && <button className={tombol} onClick={() => ubah({ jumlah: String(hasil.jumlahMaksimal) })}>Pakai jumlah {hasil.jumlahMaksimal}</button>}
            </>
          )}
        </div>
      )}

      <h2 className="mt-6 font-bold">Ada kendala</h2>
      <input type="date" aria-label="Tanggal kendala" value={k.tanggal} onChange={(e) => ubahK({ tanggal: e.target.value })} className={kotak} />
      <input type="number" min="0" placeholder="Sanggup berapa porsi di tanggal itu" value={k.kapasitas} onChange={(e) => ubahK({ kapasitas: e.target.value })} className={kotak} />
      <input placeholder="Kendala, misal: kompor rusak" value={k.catatan} onChange={(e) => ubahK({ catatan: e.target.value })} className={kotak} />
      <button disabled={sibuk || !k.kapasitas} className={tombol} onClick={async () => {
        const r = await kirim({ aksi: "kendala", ...k });
        if (!r) return;
        setTerancam(r.terancam);
        router.refresh();
        if (!r.terancam.length) setStatus("Tidak ada pesanan yang terancam.");
      }}>Cek dampak</button>

      {terancam.map((p, i) => (
        <div key={p.id} className="mb-3 border border-stone-300 p-3">
          <p className="font-bold">{p.pelanggan}: {p.tanggalBaru ? `pindah ke ${p.tanggalBaru}` : "belum ada jadwal"}</p>
          <textarea aria-label="Draf pesan" rows={4} value={p.pesan} className="w-full border p-2"
            onChange={(e) => setTerancam(terancam.map((x, n) => (n === i ? { ...x, pesan: e.target.value } : x)))} />
        </div>
      ))}
      {terancam.length > 0 && (
        <button disabled={sibuk} className={tombol} onClick={() => setujui({ aksi: "setujuKendala", ...k, pesan: Object.fromEntries(terancam.map((p) => [p.id, p.pesan])) })}>Setujui jadwal baru</button>
      )}
    </>
  );
}
