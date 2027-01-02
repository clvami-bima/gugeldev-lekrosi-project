import { GoogleGenAI } from "@google/genai";
import { cekSanggup, cekTerancam } from "@/lib/janji";
import { db, hariIni, muatData } from "@/lib/janji-db";

const salah = (pesan: string, status = 400) => Response.json({ pesan }, { status });
const pinBenar = (req: Request) => !!process.env.PIN_PEMILIK && req.headers.get("x-pin") === process.env.PIN_PEMILIK;

// Agen: AI memanggil alat, angka dan tanggal tetap dari kode
async function drafPesan(kena: ReturnType<typeof cekTerancam>, catatan: string) {
  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  const alat = [{
    functionDeclarations: [
      { name: "cekTerancam", description: "Daftar pesanan terancam beserta jadwal baru" },
      {
        name: "usulkanPesan",
        description: "Ajukan draf pesan untuk tiap pelanggan",
        parametersJsonSchema: {
          type: "object",
          properties: {
            daftar: {
              type: "array",
              items: { type: "object", properties: { id: { type: "integer" }, pesan: { type: "string" } }, required: ["id", "pesan"] },
            },
          },
          required: ["daftar"],
        },
      },
    ],
  }];
  const riwayat: any[] = [{
    role: "user",
    parts: [{ text: `Panggil cekTerancam, lalu usulkanPesan. Tulis pesan singkat dan sopan dalam bahasa Indonesia, minta persetujuan pelanggan atas jadwal baru. Jangan mengarang data. Kalau tanggalBaru kosong, minta maaf dan tanyakan pilihan pelanggan. Kendala: ${catatan || "tidak disebutkan"}` }],
  }];

  for (let i = 0; i < 4; i++) {
    const r = await ai.models.generateContent({ model: "gemini-3.1-flash-lite", contents: riwayat, config: { tools: alat } });
    const panggilan = r.functionCalls?.[0];
    if (!panggilan) break;
    if (panggilan.name === "usulkanPesan") return (panggilan.args?.daftar ?? []) as { id: number; pesan: string }[];
    riwayat.push(r.candidates![0].content);
    riwayat.push({ role: "user", parts: [{ functionResponse: { name: panggilan.name, response: { hasil: kena } } }] });
  }
  return [];
}

export async function POST(req: Request) {
  const b = await req.json().catch(() => null);
  try {
    const data = await muatData();

    if (b?.aksi === "cek" || b?.aksi === "simpan") {
      const baru = { produk_id: Number(b.produk_id), jumlah: Number(b.jumlah), tanggal: String(b.tanggal) };
      const hasil = cekSanggup(data, baru, hariIni());
      if (b.aksi === "cek") return Response.json(hasil);

      if (!pinBenar(req)) return salah("PIN salah.", 401);
      const pelanggan = String(b.pelanggan ?? "").trim().slice(0, 100);
      if (!pelanggan || !hasil.sanggup) return salah("Pesanan tidak bisa disimpan.");
      const { error } = await db().from("ja_pesanan").insert({ ...baru, pelanggan });
      if (error) throw new Error(error.message);
      await db().from("ja_riwayat").insert({ isi: `Disetujui: ${pelanggan}, ${baru.jumlah} porsi, ${baru.tanggal}` });
      return Response.json({ pesan: "Pesanan disimpan." });
    }

    if (b?.aksi === "kendala" || b?.aksi === "setujuKendala") {
      const tanggal = String(b.tanggal);
      const kapasitas = Number(b.kapasitas);
      const catatan = String(b.catatan ?? "").slice(0, 200);
      if (!/^\d{4}-\d{2}-\d{2}$/.test(tanggal) || !(tanggal >= hariIni()) || !Number.isInteger(kapasitas) || kapasitas < 0) {
        return salah("Isi tanggal dan sisa kapasitas.");
      }
      if (!pinBenar(req)) return salah("PIN salah.", 401);
      const kena = cekTerancam(data, tanggal, kapasitas);
      // kendala adalah fakta: disimpan saat dilaporkan, jadwal baru tetap menunggu persetujuan
      const simpan = await db().from("ja_kendala").upsert({ tanggal, kapasitas, catatan });
      if (simpan.error) throw new Error(simpan.error.message);

      if (b.aksi === "kendala") {
        const draf = kena.length ? await drafPesan(kena, catatan) : [];
        return Response.json({
          terancam: kena.map((p) => ({ ...p, pesan: draf.find((d) => d.id === p.id)?.pesan ?? "" })),
        });
      }

      for (const p of kena) {
        if (!p.tanggalBaru) continue;
        const { error } = await db().from("ja_pesanan").update({ tanggal: p.tanggalBaru }).eq("id", p.id);
        if (error) throw new Error(error.message);
        const pesan = String(b.pesan?.[p.id] ?? "").slice(0, 600);
        await db().from("ja_riwayat").insert({ isi: `Jadwal ulang: ${p.pelanggan} ${tanggal} → ${p.tanggalBaru}. Draf (belum dikirim): ${pesan || "-"}` });
      }
      const sisa = kena.filter((p) => !p.tanggalBaru).length;
      return Response.json({ pesan: sisa ? `Disetujui. ${sisa} pesanan belum dapat jadwal.` : "Jadwal diperbarui." });
    }

    return salah("Aksi tidak dikenal.");
  } catch (e) {
    console.error(e);
    return salah(e instanceof Error && /tidak valid|Tanggal/.test(e.message) ? e.message : "Terjadi kesalahan di server.", 500);
  }
}
