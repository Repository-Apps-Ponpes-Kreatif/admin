// /* ===== PENGATURAN ===== */
// const API_URL = "https://script.google.com/macros/s/AKfycbx-wz1YfEWU2XxMGhETkPktWnZ-W1Op2qe38rM6ezCHQhVk9D59B5twkG5UL8dx7aE/exec"; // URL /exec yang sama dengan app.js
// /* ====================== */

// const PER = 15, $ = (s, r = document) => r.querySelector(s);
// const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
// const isUrl = v => /^https?:\/\//i.test(String(v));
// const ORDER_GAJI = ["Kurang dari", "Rp1.000.000 -", "Rp2.000.000 -", "Rp5.000.000 -", "Lebih dari"];
// const PALET = ["#1a8a9c", "#b8892b", "#2f6fde", "#17703f", "#b3261e", "#7a5af5", "#8a9aa5"];
// let H = [], ALL = [], VIEW = [], FILES = [], C = {}, page = 1, sort = { k: "waktu", d: -1 };

// const col = n => H.find(h => h.toLowerCase().includes(n)) || "";

// async function load() {
//   if (API_URL.startsWith("PASTE")) throw new Error("API_URL belum diisi di admin.js.");
//   const res = await fetch(API_URL, {
//     method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" },
//     body: JSON.stringify({ aksi: "admin", kunci: sessionStorage.getItem("k") || "" })
//   });
//   const j = await res.json();
//   if (!j.ok) throw new Error(j.error || "Gagal memuat data.");
//   H = j.header || [];
//   C = {
//     no: col("no pendaftaran"), waktu: col("waktu"), nama: col("nama"), nik: col("nik"), wa: col("whatsapp"),
//     status: col("status"), gaji: col("penghasilan"), sekolah: col("sekolah asal"), juz: col("hafalan"), folder: col("folder")
//   };
//   FILES = H.filter(h => /ktp|skl|sktm|rumah|video/i.test(h));
//   ALL = j.rows.map((r, i) => {
//     r._i = i; r._t = r[C.waktu] ? Date.parse(r[C.waktu]) : 0;
//     r._b = FILES.filter(f => isUrl(r[f])).length;
//     r._s = [C.no, C.nama, C.sekolah, C.wa].map(c => r[c] || "").join(" ").toLowerCase();
//     return r;
//   });
//   $("#upd").textContent = "Diperbarui " + new Date(j.diperbarui).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" });
//   const st = [...new Set(ALL.map(r => stKey(r[C.status])))].sort();
//   $("#fStatus").innerHTML = '<option value="">Semua status</option>' + st.map(s => `<option>${esc(s)}</option>`).join("");
//   kpis(); charts(); apply();
// }

// const stKey = s => (String(s || "").split(":")[0].trim()) || "(kosong)";
// const stCls = s => {
//   s = s.toLowerCase();
//   return /gagal/.test(s) ? "err" : /^menunggu/.test(s) ? "warn" : /^mengunggah/.test(s) ? "info" : /verifikasi|lulus|diterima/.test(s) ? "ok" : "";
// };

// function kpis() {
//   const hari = new Date().toLocaleDateString("sv-SE"), n = ALL.length;
//   const today = ALL.filter(r => r._t && new Date(r._t).toLocaleDateString("sv-SE") === hari).length;
//   const wait = ALL.filter(r => /^menunggu/i.test(r[C.status] || "")).length;
//   const full = FILES.length ? ALL.filter(r => r._b === FILES.length).length : 0;
//   const js = ALL.map(r => parseInt(r[C.juz], 10)).filter(x => !isNaN(x));
//   const avg = js.length ? (js.reduce((a, b) => a + b, 0) / js.length).toFixed(1) : "-";
//   const pct = n ? Math.round(full / n * 100) : 0;
//   const K = [["Total pendaftar", n, "seluruh gelombang", "var(--teal)"], ["Hari ini", today, "pendaftar baru", "var(--info)"],
//   ["Menunggu verifikasi", wait, n ? Math.round(wait / n * 100) + "% dari total" : "", "var(--warn)"],
//   ["Berkas lengkap", full, pct + "% dari total", "var(--ok)"], ["Rata-rata hafalan", avg, "juz per pendaftar", "var(--gold)"]];
//   $("#kpis").innerHTML = K.map((k, i) => `<div class="kpi" style="--c:${k[3]};--i:${i}"><small>${k[0]}</small><b>${k[1]}</b><span>${k[2]}</span></div>`).join("");
// }

// function tally(fn) { const o = {}; ALL.forEach(r => { const k = fn(r); o[k] = (o[k] || 0) + 1; }); return Object.entries(o); }
// function hb(sel, items) {
//   const mx = Math.max(1, ...items.map(i => i[1]));
//   $(sel).innerHTML = items.length ? '<div class="hb">' + items.map(([l, n]) =>
//     `<div><span>${esc(l)}</span><i><u style="width:${n / mx * 100}%"></u></i><b>${n}</b></div>`).join("") + "</div>" : '<p class="muted">Belum ada data.</p>';
// }

// function charts() {
//   const days = [...Array(14)].map((_, i) => { const d = new Date(); d.setDate(d.getDate() - 13 + i); return d; });
//   const cnt = {}; ALL.forEach(r => { if (r._t) { const k = new Date(r._t).toLocaleDateString("sv-SE"); cnt[k] = (cnt[k] || 0) + 1; } });
//   const v = days.map(d => cnt[d.toLocaleDateString("sv-SE")] || 0), mx = Math.max(1, ...v);
//   $("#chTren").innerHTML = days.map((d, i) => `<div title="${d.toLocaleDateString("id-ID", { day: "numeric", month: "short" })}: ${v[i]}">
//     <em>${v[i] || ""}</em><i style="height:${v[i] / mx * 75}%"></i><span>${d.getDate()}</span></div>`).join("");

//   const st = tally(r => stKey(r[C.status])).sort((a, b) => b[1] - a[1]), tot = ALL.length || 1;
//   let acc = 0; const seg = st.map(([, n], i) => { const a = acc / tot * 100; acc += n; return `${PALET[i % 7]} ${a}% ${acc / tot * 100}%`; });
//   $("#chStatus").innerHTML = st.length ? `<div class="donut"><div class="ring" style="background:conic-gradient(${seg.join(",")})"></div><div class="leg">` +
//     st.map(([l, n], i) => `<div><i style="background:${PALET[i % 7]}"></i>${esc(l)} <b>${n}</b></div>`).join("") + "</div></div>" : '<p class="muted">Belum ada data.</p>';

//   hb("#chBerkas", FILES.map(f => [f.replace(/\s*\(.*\)/, ""), ALL.filter(r => isUrl(r[f])).length]));
//   const idx = l => { const i = ORDER_GAJI.findIndex(o => l.startsWith(o)); return i < 0 ? 9 : i; };
//   hb("#chGaji", tally(r => r[C.gaji] || "(kosong)").sort((a, b) => idx(a[0]) - idx(b[0])));
//   const bk = [["0", 0, 0], ["1-2", 1, 2], ["3-5", 3, 5], ["6-10", 6, 10], ["11-20", 11, 20], ["21-30", 21, 30]];
//   hb("#chJuz", bk.map(([l, a, b]) => [l + " juz", ALL.filter(r => { const x = parseInt(r[C.juz], 10); return !isNaN(x) && x >= a && x <= b; }).length]));
// }

// function apply() {
//   const q = $("#q").value.toLowerCase().trim(), st = $("#fStatus").value, bk = $("#fBerkas").value;
//   VIEW = ALL.filter(r => (!q || r._s.includes(q)) && (!st || stKey(r[C.status]) === st) &&
//     (!bk || (bk === "lengkap") === (FILES.length > 0 && r._b === FILES.length)));
//   const k = { no: C.no, nama: C.nama, sekolah: C.sekolah, status: C.status }[sort.k];
//   VIEW.sort((a, b) => sort.k === "waktu" ? (a._t - b._t) * sort.d : String(a[k] || "").localeCompare(String(b[k] || ""), "id", { numeric: true }) * sort.d);
//   page = 1; table();
// }

// function table() {
//   const pages = Math.max(1, Math.ceil(VIEW.length / PER)); page = Math.min(page, pages);
//   const rows = VIEW.slice((page - 1) * PER, page * PER);
//   $("#tb").innerHTML = rows.map(r => {
//     const wa = String(r[C.wa] || "").replace(/\D/g, "").replace(/^0/, "62"), s = r[C.status] || "";
//     return `<tr data-i="${r._i}"><td>${esc(r[C.no])}</td><td><b>${esc(r[C.nama])}</b></td><td>${esc(r[C.sekolah])}</td>
//       <td>${wa ? `<a href="https://wa.me/${wa}" target="_blank" rel="noopener">${esc(r[C.wa])}</a>` : ""}</td>
//       <td>${r._t ? new Date(r._t).toLocaleString("id-ID", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }) : ""}</td>
//       <td><span class="chip ${FILES.length && r._b === FILES.length ? "ok" : "warn"}">${r._b}/${FILES.length}</span></td>
//       <td><span class="chip ${stCls(s)}">${esc(stKey(s))}</span></td></tr>`;
//   }).join("") || '<tr><td colspan="7" class="muted">Tidak ada data yang cocok.</td></tr>';
//   $("#jml").textContent = VIEW.length + " dari " + ALL.length + " pendaftar";
//   $("#pg").textContent = "Halaman " + page + " dari " + pages;
//   $("#pv").disabled = page <= 1; $("#nx").disabled = page >= pages;
// }

// function openD(r) {
//   const mask = v => "•".repeat(Math.max(0, v.length - 4)) + v.slice(-4), s = r[C.status] || "";
//   const kv = H.filter(h => !isUrl(r[h]) && ![C.no, C.nama, C.status, ...FILES, C.folder].includes(h) && r[h] !== "");
//   const links = [C.folder, ...FILES].filter(Boolean);
//   const wa = String(r[C.wa] || "").replace(/\D/g, "").replace(/^0/, "62");
//   $("#dBody").innerHTML = `<h2>${esc(r[C.nama])}</h2><p class="muted">${esc(r[C.no])} · <span class="chip ${stCls(s)}">${esc(s)}</span></p>
//     ${wa ? `<p><a class="btn sm" style="text-decoration:none;display:inline-block" href="https://wa.me/${wa}" target="_blank" rel="noopener">Hubungi lewat WhatsApp</a></p>` : ""}
//     <h4>Berkas di Google Drive</h4><div class="files">${links.map(h => isUrl(r[h])
//     ? `<a href="${esc(r[h])}" target="_blank" rel="noopener">${esc(h.replace(/\s*\(.*\)/, ""))}</a>` : `<span>${esc(h.replace(/\s*\(.*\)/, ""))}: belum ada</span>`).join("")}</div>
//     <h4>Data pendaftar</h4><dl class="kv">${kv.map(h => h === C.nik
//       ? `<dt>${esc(h)}</dt><dd><span id="nikv">${esc(mask(r[h]))}</span><button class="lnk" id="nikb">Tampilkan</button></dd>`
//       : `<dt>${esc(h)}</dt><dd>${esc(r[h])}</dd>`).join("")}</dl>`;
//   const nb = $("#nikb"); if (nb) nb.onclick = () => { const on = nb.textContent === "Tampilkan"; $("#nikv").textContent = on ? r[C.nik] : mask(r[C.nik]); nb.textContent = on ? "Sembunyikan" : "Tampilkan"; };
//   $("#drawer").hidden = $("#veil").hidden = false; $("#drawer").scrollTop = 0;
// }
// const closeD = () => { $("#drawer").hidden = $("#veil").hidden = true; };

// function csv() {
//   if (!confirm("File CSV berisi data pribadi (NIK, alamat, kontak). Simpan dengan aman. Lanjutkan?")) return;
//   const cell = v => { v = String(v ?? ""); if (/^[=+\-@\t\r]/.test(v)) v = "'" + v; return '"' + v.replace(/"/g, '""') + '"'; };
//   const out = [H.map(cell).join(",")].concat(VIEW.map(r => H.map(h => cell(r[h])).join(","))).join("\r\n");
//   const a = document.createElement("a");
//   a.href = URL.createObjectURL(new Blob(["\uFEFF" + out], { type: "text/csv;charset=utf-8" }));
//   a.download = "ppdb-" + new Date().toLocaleDateString("sv-SE") + ".csv"; a.click(); URL.revokeObjectURL(a.href);
// }

// function masuk() { $("#login").hidden = true; $("#app").hidden = false; }
// function keluar() { sessionStorage.removeItem("k"); ALL = VIEW = []; $("#app").hidden = true; $("#login").hidden = false; closeD(); }

// $("#fLogin").onsubmit = async e => {
//   e.preventDefault();
//   const b = $("#btnMasuk"); b.disabled = true; b.textContent = "Memeriksa…"; $("#errLogin").textContent = "";
//   sessionStorage.setItem("k", $("#kunci").value);
//   try { await load(); masuk(); }
//   catch (err) { sessionStorage.removeItem("k"); $("#errLogin").textContent = err.message === "Failed to fetch" ? "Tidak bisa terhubung ke server. Periksa API_URL." : err.message; }
//   finally { b.disabled = false; b.textContent = "Masuk"; $("#kunci").value = ""; }
// };
// $("#btnReload").onclick = async () => { const b = $("#btnReload"); b.disabled = true; try { await load(); } catch (e) { alert(e.message); } b.disabled = false; };
// $("#btnCsv").onclick = csv; $("#btnKeluar").onclick = keluar;
// ["#q", "#fStatus", "#fBerkas"].forEach(s => $(s).addEventListener("input", apply));
// $("#pv").onclick = () => { page--; table(); }; $("#nx").onclick = () => { page++; table(); };
// $("#tb").onclick = e => { const tr = e.target.closest("tr[data-i]"); if (tr && !e.target.closest("a")) openD(ALL[tr.dataset.i]); };
// document.querySelectorAll("th[data-s]").forEach(th => th.onclick = () => {
//   sort = { k: th.dataset.s, d: sort.k === th.dataset.s ? -sort.d : (th.dataset.s === "waktu" ? -1 : 1) }; apply();
// });
// $("#xDrawer").onclick = $("#veil").onclick = closeD;
// document.addEventListener("keydown", e => { if (e.key === "Escape") closeD(); });

// if (sessionStorage.getItem("k")) load().then(masuk).catch(() => sessionStorage.removeItem("k"));
/* ===== PENGATURAN ===== */
const API_URL = "https://script.google.com/macros/s/AKfycbx-wz1YfEWU2XxMGhETkPktWnZ-W1Op2qe38rM6ezCHQhVk9D59B5twkG5UL8dx7aE/exec"; // URL /exec yang sama dengan app.js
/* ====================== */

const PER = 15, $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const isUrl = v => /^https?:\/\//i.test(String(v));
const ORDER_GAJI = ["Kurang dari", "Rp1.000.000 -", "Rp2.000.000 -", "Rp5.000.000 -", "Lebih dari"];
const PALET = ["#1a8a9c", "#b8892b", "#2f6fde", "#17703f", "#b3261e", "#7a5af5", "#8a9aa5"];
let H = [], ALL = [], VIEW = [], FILES = [], C = {}, page = 1, sort = { k: "waktu", d: -1 };

const col = n => H.find(h => h.toLowerCase().includes(n)) || "";

async function load() {
  if (API_URL.startsWith("PASTE")) throw new Error("API_URL belum diisi di admin.js.");
  const res = await fetch(API_URL, {
    method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" },
    body: JSON.stringify({ aksi: "admin", kunci: sessionStorage.getItem("k") || "" })
  });
  const j = await res.json();
  if (!j.ok) throw new Error(j.error || "Gagal memuat data.");
  H = j.header || [];
  C = {
    no: col("no pendaftaran"), waktu: col("waktu"), nama: col("nama"), nik: col("nik"), wa: col("whatsapp"),
    status: col("status"), gaji: col("penghasilan"), sekolah: col("sekolah asal"), juz: col("hafalan"), folder: col("folder")
  };
  FILES = H.filter(h => /ktp|skl|sktm|rumah|video/i.test(h));
  ALL = j.rows.map((r, i) => {
    r._i = i; r._t = r[C.waktu] ? Date.parse(r[C.waktu]) : 0;
    r._b = FILES.filter(f => isUrl(r[f])).length;
    r._s = [C.no, C.nama, C.sekolah, C.wa].map(c => r[c] || "").join(" ").toLowerCase();
    return r;
  });
  $("#upd").textContent = "Diperbarui " + new Date(j.diperbarui).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" });
  const st = [...new Set(ALL.map(r => stKey(r[C.status])))].sort();
  $("#fStatus").innerHTML = '<option value="">Semua status</option>' + st.map(s => `<option>${esc(s)}</option>`).join("");
  kpis(); charts(); apply();
}

const stKey = s => (String(s || "").split(":")[0].trim()) || "(kosong)";
const stCls = s => {
  s = s.toLowerCase();
  return /gagal/.test(s) ? "err" : /^menunggu/.test(s) ? "warn" : /^mengunggah/.test(s) ? "info" : /verifikasi|lulus|diterima/.test(s) ? "ok" : "";
};

function kpis() {
  const hari = new Date().toLocaleDateString("sv-SE"), n = ALL.length;
  const today = ALL.filter(r => r._t && new Date(r._t).toLocaleDateString("sv-SE") === hari).length;
  const wait = ALL.filter(r => /^menunggu/i.test(r[C.status] || "")).length;
  const full = FILES.length ? ALL.filter(r => r._b === FILES.length).length : 0;
  const js = ALL.map(r => parseInt(r[C.juz], 10)).filter(x => !isNaN(x));
  const avg = js.length ? (js.reduce((a, b) => a + b, 0) / js.length).toFixed(1) : "-";
  const pct = n ? Math.round(full / n * 100) : 0;
  const K = [["Total pendaftar", n, "seluruh gelombang", "var(--teal)"], ["Hari ini", today, "pendaftar baru", "var(--info)"],
  ["Menunggu verifikasi", wait, n ? Math.round(wait / n * 100) + "% dari total" : "", "var(--warn)"],
  ["Berkas lengkap", full, pct + "% dari total", "var(--ok)"], ["Rata-rata hafalan", avg, "juz per pendaftar", "var(--gold)"]];
  $("#kpis").innerHTML = K.map((k, i) => `<div class="kpi" style="--c:${k[3]};--i:${i}"><small>${k[0]}</small><b>${k[1]}</b><span>${k[2]}</span></div>`).join("");
}

function tally(fn) { const o = {}; ALL.forEach(r => { const k = fn(r); o[k] = (o[k] || 0) + 1; }); return Object.entries(o); }
function hb(sel, items) {
  const mx = Math.max(1, ...items.map(i => i[1]));
  $(sel).innerHTML = items.length ? '<div class="hb">' + items.map(([l, n]) =>
    `<div><span>${esc(l)}</span><i><u style="width:${n / mx * 100}%"></u></i><b>${n}</b></div>`).join("") + "</div>" : '<p class="muted">Belum ada data.</p>';
}

function charts() {
  const days = [...Array(14)].map((_, i) => { const d = new Date(); d.setDate(d.getDate() - 13 + i); return d; });
  const cnt = {}; ALL.forEach(r => { if (r._t) { const k = new Date(r._t).toLocaleDateString("sv-SE"); cnt[k] = (cnt[k] || 0) + 1; } });
  const v = days.map(d => cnt[d.toLocaleDateString("sv-SE")] || 0), mx = Math.max(1, ...v);
  $("#chTren").innerHTML = days.map((d, i) => `<div title="${d.toLocaleDateString("id-ID", { day: "numeric", month: "short" })}: ${v[i]}">
    <em>${v[i] || ""}</em><i style="height:${v[i] / mx * 75}%"></i><span>${d.getDate()}</span></div>`).join("");

  const st = tally(r => stKey(r[C.status])).sort((a, b) => b[1] - a[1]), tot = ALL.length || 1;
  let acc = 0; const seg = st.map(([, n], i) => { const a = acc / tot * 100; acc += n; return `${PALET[i % 7]} ${a}% ${acc / tot * 100}%`; });
  $("#chStatus").innerHTML = st.length ? `<div class="donut"><div class="ring" style="background:conic-gradient(${seg.join(",")})"></div><div class="leg">` +
    st.map(([l, n], i) => `<div><i style="background:${PALET[i % 7]}"></i>${esc(l)} <b>${n}</b></div>`).join("") + "</div></div>" : '<p class="muted">Belum ada data.</p>';

  hb("#chBerkas", FILES.map(f => [f.replace(/\s*\(.*\)/, ""), ALL.filter(r => isUrl(r[f])).length]));
  const idx = l => { const i = ORDER_GAJI.findIndex(o => l.startsWith(o)); return i < 0 ? 9 : i; };
  hb("#chGaji", tally(r => r[C.gaji] || "(kosong)").sort((a, b) => idx(a[0]) - idx(b[0])));
  const bk = [["0", 0, 0], ["1-2", 1, 2], ["3-5", 3, 5], ["6-10", 6, 10], ["11-20", 11, 20], ["21-30", 21, 30]];
  hb("#chJuz", bk.map(([l, a, b]) => [l + " juz", ALL.filter(r => { const x = parseInt(r[C.juz], 10); return !isNaN(x) && x >= a && x <= b; }).length]));
}

function apply() {
  const q = $("#q").value.toLowerCase().trim(), st = $("#fStatus").value, bk = $("#fBerkas").value;
  VIEW = ALL.filter(r => (!q || r._s.includes(q)) && (!st || stKey(r[C.status]) === st) &&
    (!bk || (bk === "lengkap") === (FILES.length > 0 && r._b === FILES.length)));
  const k = { no: C.no, nama: C.nama, sekolah: C.sekolah, status: C.status }[sort.k];
  VIEW.sort((a, b) => sort.k === "waktu" ? (a._t - b._t) * sort.d : String(a[k] || "").localeCompare(String(b[k] || ""), "id", { numeric: true }) * sort.d);
  page = 1; table();
}

let FULL = true;
const COLS = () => FULL ? H : [C.no, C.nama, C.sekolah, C.wa, C.waktu, "_b", C.status].filter(Boolean);
const cellVal = (r, h) => {
  const v = String(r[h] ?? "");
  if (h === "_b") return `<span class="chip ${FILES.length && r._b === FILES.length ? "ok" : "warn"}">${r._b}/${FILES.length}</span>`;
  if (isUrl(v)) return `<a class="lk" href="${esc(v)}" target="_blank" rel="noopener">Buka</a>`;
  if (h === C.nik) return esc("\u2022".repeat(Math.max(0, v.length - 4)) + v.slice(-4));
  if (h === C.waktu) return r._t ? new Date(r._t).toLocaleString("id-ID", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }) : "";
  if (h === C.status) return `<span class="chip ${stCls(v)}">${esc(stKey(v))}</span>`;
  if (h === C.wa) { const wa = v.replace(/\D/g, "").replace(/^0/, "62"); return wa ? `<a href="https://wa.me/${wa}" target="_blank" rel="noopener">${esc(v)}</a>` : ""; }
  return h === C.nama ? `<b>${esc(v)}</b>` : esc(v);
};

function table() {
  const cols = COLS(), SK = { [C.no]: "no", [C.nama]: "nama", [C.sekolah]: "sekolah", [C.waktu]: "waktu", [C.status]: "status" };
  $("#tbl thead").innerHTML = "<tr>" + cols.map(h => `<th${SK[h] ? ` data-s="${SK[h]}"` : ""}>${h === "_b" ? "Berkas" : esc(h)}</th>`).join("") + "</tr>";
  const pages = Math.max(1, Math.ceil(VIEW.length / PER)); page = Math.min(page, pages);
  const rows = VIEW.slice((page - 1) * PER, page * PER);
  $("#tb").innerHTML = rows.map(r => `<tr data-i="${r._i}">` + cols.map(h => `<td title="${h === "_b" || isUrl(r[h]) || h === C.nik ? "" : esc(r[h])}">${cellVal(r, h)}</td>`).join("") + "</tr>").join("")
    || `<tr><td colspan="${cols.length}" class="muted">Tidak ada data yang cocok.</td></tr>`;
  $("#jml").textContent = VIEW.length + " dari " + ALL.length + " pendaftar";
  $("#pg").textContent = "Halaman " + page + " dari " + pages;
  $("#pv").disabled = page <= 1; $("#nx").disabled = page >= pages;
}

function openD(r) {
  const mask = v => "•".repeat(Math.max(0, v.length - 4)) + v.slice(-4), s = r[C.status] || "";
  const kv = H.filter(h => !isUrl(r[h]) && ![C.no, C.nama, C.status, ...FILES, C.folder].includes(h) && r[h] !== "");
  const links = [C.folder, ...FILES].filter(Boolean);
  const wa = String(r[C.wa] || "").replace(/\D/g, "").replace(/^0/, "62");
  $("#dBody").innerHTML = `<h2>${esc(r[C.nama])}</h2><p class="muted">${esc(r[C.no])} · <span class="chip ${stCls(s)}">${esc(s)}</span></p>
    ${wa ? `<p><a class="btn sm" style="text-decoration:none;display:inline-block" href="https://wa.me/${wa}" target="_blank" rel="noopener">Hubungi lewat WhatsApp</a></p>` : ""}
    <h4>Berkas di Google Drive</h4><div class="files">${links.map(h => isUrl(r[h])
    ? `<a href="${esc(r[h])}" target="_blank" rel="noopener">${esc(h.replace(/\s*\(.*\)/, ""))}</a>` : `<span>${esc(h.replace(/\s*\(.*\)/, ""))}: belum ada</span>`).join("")}</div>
    <h4>Data pendaftar</h4><dl class="kv">${kv.map(h => h === C.nik
      ? `<dt>${esc(h)}</dt><dd><span id="nikv">${esc(mask(r[h]))}</span><button class="lnk" id="nikb">Tampilkan</button></dd>`
      : `<dt>${esc(h)}</dt><dd>${esc(r[h])}</dd>`).join("")}</dl>`;
  const nb = $("#nikb"); if (nb) nb.onclick = () => { const on = nb.textContent === "Tampilkan"; $("#nikv").textContent = on ? r[C.nik] : mask(r[C.nik]); nb.textContent = on ? "Sembunyikan" : "Tampilkan"; };
  $("#drawer").hidden = $("#veil").hidden = false; $("#drawer").scrollTop = 0;
}
const closeD = () => { $("#drawer").hidden = $("#veil").hidden = true; };

function csv() {
  if (!confirm("File CSV berisi data pribadi (NIK, alamat, kontak). Simpan dengan aman. Lanjutkan?")) return;
  const cell = v => { v = String(v ?? ""); if (/^[=+\-@\t\r]/.test(v)) v = "'" + v; return '"' + v.replace(/"/g, '""') + '"'; };
  const out = [H.map(cell).join(",")].concat(VIEW.map(r => H.map(h => cell(r[h])).join(","))).join("\r\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob(["\uFEFF" + out], { type: "text/csv;charset=utf-8" }));
  a.download = "ppdb-" + new Date().toLocaleDateString("sv-SE") + ".csv"; a.click(); URL.revokeObjectURL(a.href);
}

function masuk() { $("#login").hidden = true; $("#app").hidden = false; }
function keluar() { sessionStorage.removeItem("k"); ALL = VIEW = []; $("#app").hidden = true; $("#login").hidden = false; closeD(); }

$("#fLogin").onsubmit = async e => {
  e.preventDefault();
  const b = $("#btnMasuk"); b.disabled = true; b.textContent = "Memeriksa…"; $("#errLogin").textContent = "";
  sessionStorage.setItem("k", $("#kunci").value);
  try { await load(); masuk(); }
  catch (err) { sessionStorage.removeItem("k"); $("#errLogin").textContent = err.message === "Failed to fetch" ? "Tidak bisa terhubung ke server. Periksa API_URL." : err.message; }
  finally { b.disabled = false; b.textContent = "Masuk"; $("#kunci").value = ""; }
};
$("#btnReload").onclick = async () => { const b = $("#btnReload"); b.disabled = true; try { await load(); } catch (e) { alert(e.message); } b.disabled = false; };
$("#btnCsv").onclick = csv; $("#btnKeluar").onclick = keluar;
["#q", "#fStatus", "#fBerkas"].forEach(s => $(s).addEventListener("input", apply));
$("#pv").onclick = () => { page--; table(); }; $("#nx").onclick = () => { page++; table(); };
$("#tb").onclick = e => { const tr = e.target.closest("tr[data-i]"); if (tr && !e.target.closest("a")) openD(ALL[tr.dataset.i]); };
$("#tbl thead").onclick = e => {
  const th = e.target.closest("th[data-s]"); if (!th) return; const k = th.dataset.s;
  sort = { k, d: sort.k === k ? -sort.d : (k === "waktu" ? -1 : 1) }; apply();
};
$("#btnMode").onclick = () => { FULL = !FULL; $("#btnMode").textContent = "Tampilan: " + (FULL ? "Lengkap" : "Ringkas"); table(); };
$("#xDrawer").onclick = $("#veil").onclick = closeD;
document.addEventListener("keydown", e => { if (e.key === "Escape") closeD(); });

if (sessionStorage.getItem("k")) load().then(masuk).catch(() => sessionStorage.removeItem("k"));
