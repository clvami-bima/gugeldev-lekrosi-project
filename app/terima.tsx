"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function Terima({ id }: { id: number }) {
  const router = useRouter();
  const [sibuk, setSibuk] = useState(false);
  const [gagal, setGagal] = useState("");
  const [pin, setPin] = useState("");

  async function terima() {
    setSibuk(true);
    setGagal("");
    try {
      const res = await fetch("/api/terima", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-pin": pin },
        body: JSON.stringify({ id }),
      });
      if (res.status === 401) {
        setGagal("PIN salah.");
        setSibuk(false);
        return;
      }
      if (!res.ok) throw new Error();
      router.refresh();
    } catch {
      setGagal("Gagal. Coba lagi.");
      setSibuk(false);
    }
  }

  return (
    <div className="mt-2">
      <input type="password" inputMode="numeric" placeholder="PIN" aria-label="PIN pemilik" value={pin} onChange={(e) => setPin(e.target.value)} className="mr-2 w-24 border border-stone-300 px-3 py-1 text-sm" />
      <button onClick={terima} disabled={sibuk} className="border border-stone-300 px-4 py-1 text-sm disabled:opacity-50">
        Barang sudah datang
      </button>
      {gagal && <p className="text-sm text-red-600">{gagal}</p>}
    </div>
  );
}
