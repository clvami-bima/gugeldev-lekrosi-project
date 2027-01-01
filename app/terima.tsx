"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function Terima({ id }: { id: number }) {
  const router = useRouter();
  const [sibuk, setSibuk] = useState(false);
  const [gagal, setGagal] = useState(false);

  async function terima() {
    setSibuk(true);
    setGagal(false);
    try {
      const res = await fetch("/api/terima", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });
      if (!res.ok) throw new Error();
      router.refresh();
    } catch {
      setGagal(true);
      setSibuk(false);
    }
  }

  return (
    <div className="mt-2">
      <button onClick={terima} disabled={sibuk} className="border border-stone-300 px-4 py-1 text-sm disabled:opacity-50">
        Barang sudah datang
      </button>
      {gagal && <p className="text-sm text-red-600">Gagal. Coba lagi.</p>}
    </div>
  );
}
