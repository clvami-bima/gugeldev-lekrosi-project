import { GoogleGenAI } from "@google/genai";
import { getStock } from "@/lib/tools";

const alat = [{
  functionDeclarations: [
    { name: "getStock", description: "Daftar barang yang stoknya di bawah minimum" },
    {
      name: "usulkanPesanan",
      description: "Ajukan daftar pesanan untuk disetujui pemilik",
      parametersJsonSchema: {
        type: "object",
        properties: {
          daftar: {
            type: "array",
            items: {
              type: "object",
              properties: { id: { type: "string" }, jumlah: { type: "integer" } },
              required: ["id", "jumlah"],
            },
          },
        },
        required: ["daftar"],
      },
    },
  ],
}];

export async function POST() {
  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  const langkah: string[] = [];
  let stok: Awaited<ReturnType<typeof getStock>> = [];

  const riwayat: any[] = [{
    role: "user",
    parts: [{ text: "Siapkan restok. Cek stok dulu, lalu ajukan pesanan sebanyak min_stock dikurangi stock." }],
  }];

  for (let i = 0; i < 5; i++) {
    const r = await ai.models.generateContent({
      model: "gemini-3.1-flash-lite",
      contents: riwayat,
      config: { tools: alat },
    });

    const panggilan = r.functionCalls?.[0];
    if (!panggilan) return Response.json({ langkah, usulan: [], pesan: r.text });

    if (panggilan.name === "usulkanPesanan") {
      const daftar = (panggilan.args?.daftar ?? []) as { id: string; jumlah: number }[];
      // hanya terima barang yang memang ada di data stok menipis
      const usulan = daftar.flatMap((d) => {
        const b = stok.find((s) => String(s.id) === String(d.id));
        return b && d.jumlah > 0 ? [{ id: b.id, nama: b.name, jumlah: d.jumlah }] : [];
      });
      langkah.push("Menyusun usulan pesanan");
      return Response.json({ langkah, usulan });
    }

    stok = await getStock();
    langkah.push("Memeriksa stok");
    riwayat.push(r.candidates![0].content);
    riwayat.push({
      role: "user",
      parts: [{ functionResponse: { id: panggilan.id, name: panggilan.name, response: { hasil: stok } } }],
    });
  }

  return Response.json({ langkah, usulan: [], pesan: "Terlalu banyak langkah" }, { status: 500 });
}