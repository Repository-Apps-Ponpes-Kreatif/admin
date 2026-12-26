/**
 * TAMBAHAN untuk Code.gs: endpoint khusus dashboard panitia.
 * 1) Tempel seluruh isi file ini di bagian paling bawah Code.gs.
 * 2) Di dalam doPost, tepat setelah baris:   if (!d) return json_({ ok: false, error: "Data tidak terbaca." });
 *    tambahkan baris:                          if (d.aksi === "admin") return admin_(d);
 * 3) Atur kunci: Project Settings (ikon gerigi) > Script properties > Add property
 *    Nama: ADMIN_KEY   Nilai: kata sandi panjang buatan Anda. Jangan tulis kunci di kode.
 * 4) Deploy > Kelola deployment > ikon pensil > Versi baru > Deploy.
 */
const ADMIN_MAX_GAGAL = 10;   // percobaan salah sebelum dikunci
const ADMIN_KUNCI_MENIT = 15;

function admin_(d) {
  const cache = CacheService.getScriptCache();
  const gagal = Number(cache.get("admin_gagal") || 0);
  if (gagal >= ADMIN_MAX_GAGAL)
    return json_({ ok: false, error: "Terlalu banyak percobaan. Coba lagi dalam " + ADMIN_KUNCI_MENIT + " menit." });

  const kunci = PropertiesService.getScriptProperties().getProperty("ADMIN_KEY");
  if (!kunci || String(d.kunci || "") !== kunci) {
    cache.put("admin_gagal", String(gagal + 1), ADMIN_KUNCI_MENIT * 60);
    Utilities.sleep(1200);   // memperlambat tebak-tebakan
    return json_({ ok: false, error: kunci ? "Kunci admin salah." : "ADMIN_KEY belum diatur di Script properties." });
  }
  cache.remove("admin_gagal");

  const v = sheet_().getDataRange().getValues();
  const header = v[0].map(String);
  const rows = v.slice(1).map(r => {
    const o = {};
    header.forEach((h, i) => { o[h] = r[i] instanceof Date ? r[i].toISOString() : String(r[i] == null ? "" : r[i]); });
    return o;
  });
  return json_({ ok: true, diperbarui: new Date().toISOString(), header: header, rows: rows });
}
