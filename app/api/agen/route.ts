import { GoogleGenAI } from "@google/genai";
import { getStock } from "@/lib/tools";

const alat = [{
  functionDeclarations: [
    { name: "getStock", description: "Barang di bawah minimum yang belum dipesan, lengkap dengan harga, penjualan per hari, dan perkiraan hari sampai habis" },
    {
      name: "usulkanPesanan",
      description: "Ajukan pesanan, diurutkan dari yang paling mendesak",
      parametersJsonSchema: {
        type: "object",
        properties: {
          daftar: {
            type: "array",
            items: {
              type: "object",
              properties: {
                id: { type: "integer" },
                jumlah: { type: "integer" },
                alasan: { type: "string", description: "Satu kalimat pendek dalam bahasa Indonesia" },
              },
              required: ["id", "jumlah", "alasan"],
            },
          },
        },
        required: ["daftar"],
      },
    },
  ],
}];

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const budget = Number(body?.budget) > 0 ? Number(body.budget) : null;
  const catatan = String(body?.catatan ?? "").slice(0, 200);

  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  const langkah: string[] = [];
  let stok: Awaited<ReturnType<typeof getStock>> | null = null;

  const riwayat: any[] = [{
    role: "user",
    parts: [{ text: `Siapkan restok warung. Cek stok dulu, lalu ajukan pesanan.
Aturan: jumlah tiap barang paling banyak min_stock dikurangi stock. Dahulukan yang paling cepat habis.
Budget: ${budget ? `Rp${budget}, total harga tidak boleh lebih` : "tidak dibatasi"}.
Catatan pemilik: ${catatan || "tidak ada"}` }],
  }];

  try {
    for (let i = 0; i < 5; i++) {
      const r = await ai.models.generateContent({
        model: "gemini-3.1-flash-lite",
        contents: riwayat,
        config: { tools: alat },
      });

      const panggilan = r.functionCalls?.[0];
      if (!panggilan) return Response.json({ langkah, usulan: [], pesan: r.text });

      if (panggilan.name === "usulkanPesanan" && stok) {
        const daftar = (panggilan.args?.daftar ?? []) as { id: number; jumlah: number; alasan: string }[];
        let sisa = budget ?? Infinity;

        // aplikasi tetap memeriksa jumlah dan budget, tidak percaya begitu saja pada AI
        const usulan = daftar.flatMap((d, n) => {
          const b = stok!.find((s) => s.id === d.id);
          if (!b || daftar.findIndex((x) => x.id === d.id) !== n) return [];
          const diminta = Math.min(Math.floor(d.jumlah), b.min_stock - b.stock);
          const jumlah = Math.min(diminta, Math.floor(sisa / b.price));
          if (!(jumlah > 0)) return [];
          sisa -= jumlah * b.price;
          const alasan = jumlah < diminta ? `${d.alasan} (dikurangi agar cukup budget)` : d.alasan;
          return [{ id: b.id, nama: b.name, jumlah, harga: b.price, alasan }];
        });

        const ditunda = stok.filter((s) => !usulan.some((u) => u.id === s.id)).map((s) => s.name);
        const total = usulan.reduce((t, u) => t + u.jumlah * u.harga, 0);
        langkah.push("Memprioritaskan barang yang cepat habis");
        if (budget) langkah.push("Memeriksa batas budget");

        return Response.json({
          langkah, usulan, total, ditunda,
          pesan: !usulan.length
            ? "Tidak ada barang yang bisa dipesan dengan budget ini."
            : budget
              ? `Sisa budget Rp${(budget - total).toLocaleString("id-ID")}.`
              : "",
        });
      }

      let hasil: unknown = { error: "Panggil getStock dulu" };
      if (panggilan.name === "getStock") {
        stok = await getStock();
        langkah.push("Memeriksa stok dan penjualan harian");
        hasil = stok;
      }

      riwayat.push(r.candidates![0].content);
      riwayat.push({
        role: "user",
        parts: [{ functionResponse: { id: panggilan.id, name: panggilan.name, response: { hasil } } }],
      });
    }
  } catch (e) {
    console.error(e);
    return Response.json({ langkah, usulan: [], pesan: "Gagal menyiapkan pesanan. Coba lagi." }, { status: 500 });
  }

  return Response.json({ langkah, usulan: [], pesan: "AI belum bisa menyusun pesanan. Coba lagi." }, { status: 500 });
}
