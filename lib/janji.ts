// Cek sanggup: hitungan dikerjakan kode, bukan AI.
export type Pesanan = { produk_id: number; jumlah: number; tanggal: string };
export type Data = {
  kapasitas: number; // porsi per hari
  khusus?: Record<string, number>; // kapasitas tanggal yang terkena kendala
  bahan: { id: number; nama: string; stok: number }[];
  resep: { produk_id: number; bahan_id: number; per_porsi: number }[];
  pesanan: Pesanan[]; // yang sudah disetujui dan belum selesai
};

const tambahHari = (tanggal: string, n: number) =>
  new Date(Date.parse(tanggal) + n * 86400000).toISOString().slice(0, 10);

// sisa porsi yang masih muat pada satu tanggal
const sisaKapasitas = (d: Data, tanggal: string) =>
  (d.khusus?.[tanggal] ?? d.kapasitas) - d.pesanan.filter((p) => p.tanggal === tanggal).reduce((t, p) => t + p.jumlah, 0);

// porsi maksimal dari bahan yang belum dijanjikan ke pesanan lain
function porsiDariBahan(d: Data, produkId: number) {
  const resep = d.resep.filter((r) => r.produk_id === produkId);
  if (!resep.length) return 0;
  return Math.min(...resep.map((r) => {
    const dipakai = d.pesanan.reduce((t, p) => {
      const x = d.resep.find((y) => y.produk_id === p.produk_id && y.bahan_id === r.bahan_id);
      return t + (x ? x.per_porsi * p.jumlah : 0);
    }, 0);
    const sisa = (d.bahan.find((b) => b.id === r.bahan_id)?.stok ?? 0) - dipakai;
    return Math.max(0, Math.floor(sisa / r.per_porsi + 1e-9));
  }));
}

export function cekSanggup(d: Data, baru: Pesanan, hariIni: string) {
  if (!Number.isInteger(baru.jumlah) || baru.jumlah <= 0) throw new Error("Jumlah tidak valid");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(baru.tanggal) || !(Date.parse(baru.tanggal) > Date.parse(hariIni))) {
    throw new Error("Tanggal harus setelah hari ini");
  }

  const bahan = porsiDariBahan(d, baru.produk_id);
  const muat = Math.max(0, sisaKapasitas(d, baru.tanggal));
  const alasan: string[] = [];
  if (baru.jumlah > muat) alasan.push(`Kapasitas ${baru.tanggal} tersisa ${muat} porsi`);
  if (baru.jumlah > bahan) alasan.push(`Bahan hanya cukup untuk ${bahan} porsi`);

  // tanggal lain hanya membantu kalau bahannya cukup
  let tanggalLain: string | null = null;
  if (alasan.length && baru.jumlah <= bahan) {
    for (let n = 1; n <= 14 && !tanggalLain; n++) {
      const t = tambahHari(baru.tanggal, n);
      if (sisaKapasitas(d, t) >= baru.jumlah) tanggalLain = t;
    }
  }

  return {
    sanggup: !alasan.length,
    alasan,
    jumlahMaksimal: Math.min(muat, bahan),
    tanggalLain,
  };
}

// Pesanan yang tidak muat kalau kapasitas suatu tanggal turun. Yang masuk lebih dulu didahulukan.
export function cekTerancam<T extends Pesanan & { id: number }>(d: Data & { pesanan: T[] }, tanggal: string, kapasitas: number) {
  let sisa = kapasitas;
  const kena = [...d.pesanan]
    .filter((p) => p.tanggal === tanggal)
    .sort((a, b) => a.id - b.id)
    .filter((p) => (p.jumlah <= sisa ? ((sisa -= p.jumlah), false) : true));

  const pakai: Pesanan[] = [...d.pesanan];
  return kena.map((p) => {
    let tanggalBaru: string | null = null;
    for (let n = 1; n <= 14 && !tanggalBaru; n++) {
      const t = tambahHari(tanggal, n);
      if (sisaKapasitas({ ...d, pesanan: pakai }, t) >= p.jumlah) tanggalBaru = t;
    }
    if (tanggalBaru) pakai.push({ ...p, tanggal: tanggalBaru });
    return { ...p, tanggalBaru };
  });
}
