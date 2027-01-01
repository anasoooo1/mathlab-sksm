/**
 * Laman Panitia SK Seri Mendapat · perkhidmatan muat naik
 * Tampal kod ini dalam Sheet kandungan panitia (Matematik, RBT atau panitia lain)
 * melalui Sambungan > Apps Script. Lihat PANDUAN.md untuk langkah penuh.
 * Kod yang sama digunakan oleh semua panitia. Nama panitia dibaca dari tab Tetapan:
 * baris "Nama panitia" dan "Jenama". Jika tiada, kod menganggap Panitia Matematik.
 */

function info_() {
  const o = { panitia: "Panitia Matematik", jenama: "MathSemenda" };
  try {
    const sh = SpreadsheetApp.getActive().getSheetByName("Tetapan");
    if (sh && sh.getLastRow() > 1) {
      sh.getRange(1, 1, sh.getLastRow(), 2).getDisplayValues().forEach(function (r) {
        const k = String(r[0]).trim().toLowerCase(), v = String(r[1]).trim();
        if (!v) return;
        if (k === "nama panitia") o.panitia = v;
        if (k === "jenama") o.jenama = v;
      });
    }
  } catch (e) {}
  return o;
}

const TABS = {
  Galeri: ["ID aktiviti", "Gambar", "Kapsyen", "Dimuat naik oleh", "Tarikh"],
  OPR: ["ID", "Dihantar", "Nama program", "ID aktiviti", "Tarikh", "Masa", "Tempat", "Sasaran", "Peserta",
        "Objektif", "Aktiviti", "Hasil", "Kekuatan", "Penambahbaikan", "Disediakan oleh", "Gambar",
        "Hari", "Anjuran", "Kelemahan", "Rumusan", "Jawatan", "Tarikh penyediaan", "Kapsyen", "Tema", "Tetapan paparan"],
  Sumber: ["Kategori", "Tahun", "Tajuk", "Pautan", "Dimuat naik oleh", "Tarikh"],
  Acara: ["Tarikh", "Hari", "Acara", "ID aktiviti", "Masa", "Tempat", "Butiran"],
  Program: ["ID", "Kumpulan", "Simbol", "Nama program", "Jadual", "Penyelaras", "Penerangan", "Status", "Gambar"],
  Pasukan: ["Nama", "Peranan", "Program diselaras (pisah dengan ;)", "Gambar"],
  Pencapaian: ["Tarikh", "Kategori", "Pencapaian", "Peringkat", "Penerima", "Murid terlibat", "Guru terlibat", "Dimuat naik oleh"]
};
// Tab tambahan yang dibuat hanya apabila digunakan (contoh: Bengkel RBT).
const TABS_LAIN = {
  Tempahan: ["ID", "Tarikh", "Slot", "Guru", "Kelas", "Tujuan", "Dihantar"],
  Bertugas: ["Hari", "Nama", "Kelas", "Gambar", "Dimuat naik oleh"],
  Alatan: ["ID", "Nama alatan", "Kategori", "Kuantiti", "Lokasi", "Gambar", "Ditambah oleh"],
  Pinjaman: ["ID", "ID alatan", "Alatan", "Kuantiti", "Guru", "Tujuan", "Dipinjam", "Jangka pulang", "Dipulangkan", "Dipulangkan oleh"]
};
const IMG_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];
const DOC_TYPES = IMG_TYPES.concat([
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/vnd.ms-powerpoint",
  "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  "application/vnd.ms-excel",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
]);
const MAX_B64 = 14 * 1024 * 1024; // kira-kira 10 MB setiap fail

function onOpen() {
  SpreadsheetApp.getUi().createMenu(info_().jenama)
    .addItem("1. Sediakan Sheet dan folder", "setup")
    .addItem("2. Jana kod guru", "janaKod")
    .addItem("Lihat kod guru", "lihatKod")
    .addItem("3. Uji AI untuk draf OPR", "ujiAI")
    .addItem("4. Sediakan alatan bengkel (QR)", "sediakanAlatan")
    .addToUi();
}

function setup() {
  siapkanTab_();
  folder_("gambar");
  folder_("sumber");
  const j = info_().jenama;
  tunjuk_("Siap. Sheet dan folder " + j + " sudah disediakan. Seterusnya pilih " + j + " > 2. Jana kod guru.");
}

// Pastikan setiap tab dan tajuk lajur yang diperlukan wujud (dipanggil juga sebelum setiap simpanan).
function siapkanTab_(senarai) {
  const ss = SpreadsheetApp.getActive();
  const L = senarai || TABS;
  Object.keys(L).forEach(function (name) {
    let sh = ss.getSheetByName(name);
    let changed = false;
    if (!sh) { sh = ss.insertSheet(name); changed = true; }
    const want = L[name];
    const lastCol = Math.max(sh.getLastColumn(), 1);
    const have = sh.getRange(1, 1, 1, lastCol).getDisplayValues()[0].map(function (h) { return String(h).trim(); });
    if (have.join("") === "") {
      sh.getRange(1, 1, 1, want.length).setValues([want]); changed = true;
    } else {
      want.forEach(function (h) {
        const found = have.some(function (x) { return x === h || x.indexOf(h + " (") === 0 || x.indexOf(h + "(") === 0; });
        if (!found) { sh.getRange(1, sh.getLastColumn() + 1).setValue(h); have.push(h); changed = true; }
      });
    }
    if (changed) {
      sh.getRange(1, 1, 1, sh.getLastColumn()).setFontWeight("bold").setBackground("#16288a").setFontColor("#ffffff");
      sh.setFrozenRows(1);
    }
  });
}

// Tunjuk mesej dalam Sheet; jika dijalankan dari editor Apps Script, mesej keluar di log bawah.
function tunjuk_(msg) {
  Logger.log(msg);
  try { SpreadsheetApp.getUi().alert(msg); } catch (e) {}
}

function folder_(kind) {
  const props = PropertiesService.getScriptProperties();
  const key = "FOLDER_" + kind;
  const id = props.getProperty(key);
  if (id) { try { return DriveApp.getFolderById(id); } catch (e) {} }
  const f = DriveApp.createFolder(info_().jenama + " " + (kind === "gambar" ? "Gambar" : "Sumber"));
  f.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
  props.setProperty(key, f.getId());
  return f;
}

function janaKod() {
  const sh = SpreadsheetApp.getActive().getSheetByName("Pasukan");
  const names = sh.getRange(2, 1, Math.max(sh.getLastRow() - 1, 1), 1).getDisplayValues()
    .map(function (r) { return String(r[0]).trim(); }).filter(String);
  // Kod = nama guru (huruf besar) + 4 nombor rawak, contoh ANAS4821.
  // Nombor rawak menghalang orang lain meneka kod hanya dengan mengetahui nama guru.
  const codes = {};
  names.forEach(function (n) {
    const base = String(n).toUpperCase().replace(/[^A-Z]/g, "").slice(0, 10) || "GURU";
    let c;
    do { c = base + String(Math.floor(1000 + Math.random() * 9000)); } while (codes[c]);
    codes[c] = n;
  });
  PropertiesService.getScriptProperties().setProperty("CODES", JSON.stringify(codes));
  lihatKod();
}

function lihatKod() {
  const codes = JSON.parse(PropertiesService.getScriptProperties().getProperty("CODES") || "{}");
  const lines = Object.keys(codes).map(function (c) { return "Cikgu " + codes[c] + ": " + c; });
  tunjuk_("Kod guru (beri setiap guru kod mereka sahaja):\n\n" + (lines.join("\n") || "Belum ada. Pilih Jana kod guru."));
}

function who_(kod) {
  const codes = JSON.parse(PropertiesService.getScriptProperties().getProperty("CODES") || "{}");
  const k = String(kod || "").trim().toUpperCase();
  return codes[k] || null;
}

// Semak kod guru dengan had cubaan. Selepas 8 kod salah untuk nama yang sama dalam 15 minit,
// atau 40 kod salah keseluruhan, semakan disekat seketika. Ini menghalang orang meneka kod.
const HAD_NAMA = 8, HAD_SEMUA = 40, TEMPOH_SEKAT = 900; // saat
function semakKod_(kod) {
  const k = String(kod || "").trim().toUpperCase().slice(0, 30);
  const nama = "SALAH_" + (k.replace(/[^A-Z]/g, "") || "KOSONG");
  const cache = CacheService.getScriptCache();
  const nNama = +(cache.get(nama) || 0), nSemua = +(cache.get("SALAH_SEMUA") || 0);
  if (nNama >= HAD_NAMA || nSemua >= HAD_SEMUA) return { error: "Terlalu banyak kod salah. Cuba lagi selepas 15 minit." };
  const who = who_(k);
  if (who) return { who: who };
  cache.put(nama, String(nNama + 1), TEMPOH_SEKAT);
  cache.put("SALAH_SEMUA", String(nSemua + 1), TEMPOH_SEKAT);
  return { error: "Kod guru tidak sah." };
}

function out_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}

// Hanya tab ini yang dihantar kepada laman (dan sesiapa yang membuka pautan Web app).
// Tab lain dalam Sheet, contohnya nota dalaman atau data murid, tidak akan keluar.
const TAB_AWAM = ["Tetapan", "Pasukan", "Program", "Acara", "Takwim", "Sasaran", "Statistik", "Pautan",
  "Galeri", "Catatan", "Penyokong", "Topik", "OPR", "Sumber", "Pencapaian",
  "Tempahan", "Bertugas", "Alatan", "Pinjaman"];
// Lajur yang tajuknya bermula dengan _ atau mengandungi "dalaman" tidak dihantar.
// Baris Tetapan yang Perkaranya bermula dengan _ atau menyebut kunci/key/kata laluan juga disembunyikan.
function lajurAwam_(h) { h = String(h).trim().toLowerCase(); return h && h.charAt(0) !== "_" && h.indexOf("dalaman") < 0; }
function barisRahsia_(perkara) { const k = String(perkara).trim().toLowerCase(); return k.charAt(0) === "_" || /kunci|key|kata laluan|password|token|kod guru/.test(k); }

function doGet() {
  const ss = SpreadsheetApp.getActive();
  const data = {};
  TAB_AWAM.forEach(function (name) {
    const sh = ss.getSheetByName(name);
    if (!sh || sh.getLastRow() < 1) return;
    let rows = sh.getDataRange().getDisplayValues();
    const keep = rows[0].map(function (h, i) { return lajurAwam_(h) ? i : -1; }).filter(function (i) { return i >= 0; });
    rows = rows.map(function (r) { return keep.map(function (i) { return r[i]; }); });
    if (name === "Tetapan") rows = rows.filter(function (r, n) { return n === 0 || !barisRahsia_(r[0]); });
    data[name] = rows;
  });
  return out_({ ok: true, data: data });
}

function t_(v, n) { return String(v == null ? "" : v).replace(/[\u0000-\u0008]/g, "").slice(0, n || 500); }

function save_(file, kind, allowed, who) {
  if (!file || !file.data) return null;
  const type = String(file.type || "").toLowerCase();
  if (allowed.indexOf(type) < 0) throw new Error("Jenis fail tidak dibenarkan: " + type);
  if (String(file.data).length > MAX_B64) throw new Error("Fail terlalu besar (had kira-kira 10 MB).");
  const name = t_(file.name, 120).replace(/[^\w.\- ]+/g, "_") || "fail";
  const blob = Utilities.newBlob(Utilities.base64Decode(file.data), type, name);
  const f = folder_(kind).createFile(blob);
  f.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
  f.setDescription("Dimuat naik oleh Cikgu " + who + " melalui laman " + info_().jenama);
  return f;
}
function tarikhIso_(v) {
  v = String(v || "").trim().replace(/^'/, "");
  let m = v.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
  if (m) return m[1] + "-" + ("0" + m[2]).slice(-2) + "-" + ("0" + m[3]).slice(-2);
  m = v.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/);
  if (m) return m[3] + "-" + ("0" + m[2]).slice(-2) + "-" + ("0" + m[1]).slice(-2);
  return "";
}

function nilai_(perkara) {
  const sh = SpreadsheetApp.getActive().getSheetByName("Tetapan");
  if (!sh || sh.getLastRow() < 2) return "";
  const r = sh.getRange(1, 1, sh.getLastRow(), 2).getDisplayValues().filter(function (x) { return String(x[0]).trim().toLowerCase() === perkara.toLowerCase(); })[0];
  return r ? String(r[1]).trim() : "";
}

// ---------- Pinjaman alatan bengkel dengan QR ----------
// Alatan boleh ditambah melalui Ruang Guru, atau ditaip terus dalam tab Alatan.
// Baris tanpa ID akan diberi kod (A001, A002 ...) apabila menu 4 dijalankan atau semasa pinjaman.
function sediakanAlatan() {
  siapkanTab_({ Alatan: TABS_LAIN.Alatan, Pinjaman: TABS_LAIN.Pinjaman });
  const n = isiIdAlatan_();
  tunjuk_("Tab Alatan dan Pinjaman sudah sedia." + (n ? " " + n + " alatan baharu diberi kod." : "") +
    " Tambah alatan di Ruang Guru (Tambah alatan) atau taip dalam tab Alatan, kemudian cetak label QR di laman.");
}

function lajur_(sh) { return sh.getRange(1, 1, 1, sh.getLastColumn()).getDisplayValues()[0].map(function (x) { return String(x).trim(); }); }

function isiIdAlatan_() {
  const sh = SpreadsheetApp.getActive().getSheetByName("Alatan");
  if (!sh || sh.getLastRow() < 2) return 0;
  const h = lajur_(sh), iD = h.indexOf("ID"), iN = h.indexOf("Nama alatan");
  if (iD < 0 || iN < 0) return 0;
  const rows = sh.getRange(2, 1, sh.getLastRow() - 1, sh.getLastColumn()).getDisplayValues();
  let max = 0, n = 0;
  rows.forEach(function (r) { const m = String(r[iD]).trim().match(/^A(\d+)$/i); if (m) max = Math.max(max, +m[1]); });
  rows.forEach(function (r, i) {
    if (String(r[iN]).trim() && !String(r[iD]).trim()) { max++; n++; sh.getRange(i + 2, iD + 1).setValue("A" + ("00" + max).slice(-3)); }
  });
  return n;
}

function idAlatanBaru_() {
  const sh = SpreadsheetApp.getActive().getSheetByName("Alatan");
  let max = 0;
  if (sh && sh.getLastRow() > 1) {
    const iD = lajur_(sh).indexOf("ID");
    sh.getRange(2, iD + 1, sh.getLastRow() - 1, 1).getDisplayValues().forEach(function (r) { const m = String(r[0]).trim().match(/^A(\d+)$/i); if (m) max = Math.max(max, +m[1]); });
  }
  return "A" + ("00" + (max + 1)).slice(-3);
}

function cariAlatan_(id) {
  const sh = SpreadsheetApp.getActive().getSheetByName("Alatan");
  if (!sh || sh.getLastRow() < 2) return null;
  const h = lajur_(sh), rows = sh.getRange(2, 1, sh.getLastRow() - 1, sh.getLastColumn()).getDisplayValues();
  const r = rows.filter(function (x) { return String(x[h.indexOf("ID")]).trim().toUpperCase() === String(id || "").trim().toUpperCase() && id; })[0];
  if (!r) return null;
  const q = parseInt(String(r[h.indexOf("Kuantiti")] || "").replace(/[^0-9]/g, ""), 10);
  return { id: String(r[h.indexOf("ID")]).trim(), nama: String(r[h.indexOf("Nama alatan")]).trim(), kuantiti: isNaN(q) || q < 1 ? 1 : q };
}

function unitDipinjam_(id) {
  const sh = SpreadsheetApp.getActive().getSheetByName("Pinjaman");
  if (!sh || sh.getLastRow() < 2) return 0;
  const h = lajur_(sh), rows = sh.getRange(2, 1, sh.getLastRow() - 1, sh.getLastColumn()).getDisplayValues();
  const iA = h.indexOf("ID alatan"), iQ = h.indexOf("Kuantiti"), iR = h.indexOf("Dipulangkan");
  return rows.reduce(function (a, r) {
    if (String(r[iA]).trim().toUpperCase() !== id.toUpperCase() || String(r[iR]).trim()) return a;
    const q = parseInt(String(r[iQ]).replace(/[^0-9]/g, ""), 10); return a + (isNaN(q) || q < 1 ? 1 : q);
  }, 0);
}

function imgUrl_(f) { return "https://lh3.googleusercontent.com/d/" + f.getId(); }

function append_(name, obj) {
  const sh = SpreadsheetApp.getActive().getSheetByName(name);
  const head = sh.getRange(1, 1, 1, sh.getLastColumn()).getDisplayValues()[0];
  const row = head.map(function (h) {
    h = String(h).trim();
    const keys = Object.keys(obj);
    const k = keys.filter(function (x) { return h === x; })[0] ||
      keys.filter(function (x) { return h.indexOf(x + " (") === 0 || h.indexOf(x + "(") === 0; })[0];
    return k ? obj[k] : "";
  });
  sh.appendRow(row);
}

// ---------- AI untuk draf OPR (Gemini, pilihan) ----------
// Kunci API disimpan oleh KP sendiri dalam Project Settings > Script Properties, nama GEMINI_KEY.
// Model boleh ditukar dengan property GEMINI_MODEL (lalai: gemini-flash-latest).
function drafOpr_(o) {
  const props = PropertiesService.getScriptProperties();
  const key = props.getProperty("GEMINI_KEY");
  if (!key) return { ok: false, nokey: true, error: "AI belum disediakan oleh Ketua Panitia." };
  const model = props.getProperty("GEMINI_MODEL") || "gemini-flash-latest";
  const info = [
    "Nama program: " + t_(o.program, 150),
    "Tarikh: " + t_(o.tarikh, 60), "Masa: " + t_(o.masa, 60), "Tempat: " + t_(o.tempat, 120),
    "Sasaran: " + t_(o.sasaran, 200), "Bilangan peserta: " + t_(o.peserta, 60),
    "Catatan guru: " + t_(o.nota, 1500)
  ].join("\n");
  const prompt = "Anda membantu guru " + info_().panitia + " sekolah rendah di Malaysia menulis Laporan Satu Muka Surat (OPR) dalam Bahasa Melayu yang formal dan ringkas.\n" +
    "Gunakan hanya maklumat di bawah. Jangan reka nama murid, nombor, markah atau peratus yang tidak diberi. Jika sesuatu tidak diketahui, tulis secara umum.\n\n" + info + "\n\n" +
    "Pulangkan JSON dengan kunci: objektif (2 hingga 3 objektif bernombor, setiap satu satu baris), aktiviti (3 hingga 5 ayat ringkasan pelaksanaan), " +
    "hasil (2 hingga 3 ayat hasil atau impak), kekuatan (1 hingga 2 ayat), kelemahan (1 hingga 2 ayat), penambahbaikan (1 hingga 2 ayat cadangan), rumusan (1 hingga 2 ayat bermula 'Secara keseluruhannya').";
  const res = UrlFetchApp.fetch("https://generativelanguage.googleapis.com/v1beta/models/" + encodeURIComponent(model) + ":generateContent", {
    method: "post", contentType: "application/json", muteHttpExceptions: true,
    headers: { "x-goog-api-key": key },
    payload: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }], generationConfig: { responseMimeType: "application/json", temperature: 0.6 } })
  });
  if (res.getResponseCode() !== 200) return { ok: false, error: "AI tidak dapat menjana draf sekarang (kod " + res.getResponseCode() + "). Cuba lagi sebentar." };
  const j = JSON.parse(res.getContentText());
  const txt = (((j.candidates || [])[0] || {}).content || {}).parts;
  let d = {};
  try { d = JSON.parse((txt && txt[0] && txt[0].text) || "{}"); } catch (err) { return { ok: false, error: "AI memulangkan draf yang tidak lengkap. Cuba lagi." }; }
  const pick = function (k, n) { const v = d[k]; return t_(Array.isArray(v) ? v.join("\n") : v, n); };
  return { ok: true, draf: { objektif: pick("objektif", 1200), aktiviti: pick("aktiviti", 2000), hasil: pick("hasil", 1200), kekuatan: pick("kekuatan", 800), kelemahan: pick("kelemahan", 800), penambahbaikan: pick("penambahbaikan", 800), rumusan: pick("rumusan", 800) } };
}

function ujiAI() {
  const p = info_().panitia;
  const r = drafOpr_({ program: "Program " + p, sasaran: "Murid Tahun 4", tempat: "Sekolah", nota: "Aktiviti berkumpulan" });
  tunjuk_(r.ok ? "AI berfungsi. Contoh objektif:\n\n" + r.draf.objektif : "AI belum berfungsi: " + r.error);
}

function doPost(e) {
  let pre = null;
  try { pre = JSON.parse(e.postData.contents); } catch (err) { return out_({ ok: false, error: "Permintaan tidak sah." }); }
  if (pre.action === "draf") {
    const sk = semakKod_(pre.kod);
    if (!sk.who) return out_({ ok: false, error: sk.error });
    if (!t_(pre.opr && pre.opr.program)) return out_({ ok: false, error: "Isi nama program dahulu." });
    try { return out_(drafOpr_(pre.opr)); } catch (err) { return out_({ ok: false, error: "AI tidak dapat dihubungi. Cuba lagi." }); }
  }
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(20000);
    const b = pre;
    siapkanTab_();
    const sk = semakKod_(b.kod);
    if (!sk.who) return out_({ ok: false, error: sk.error });
    const who = sk.who;
    const now = Utilities.formatDate(new Date(), "Asia/Kuala_Lumpur", "d MMM yyyy, h:mm a");

    if (b.action === "gambar") {
      const files = (b.files || []).slice(0, 10);
      if (!files.length) throw new Error("Tiada gambar.");
      files.forEach(function (file) {
        const f = save_(file, "gambar", IMG_TYPES, who);
        append_("Galeri", { "ID aktiviti": t_(b.act, 40), "Gambar": imgUrl_(f), "Kapsyen": t_(file.cap || b.cap, 200), "Dimuat naik oleh": who, "Tarikh": now });
      });
      return out_({ ok: true, msg: files.length + " gambar ditambah." });
    }

    if (b.action === "profil") {
      if (String(b.nama).trim() !== who) throw new Error("Hanya gambar profil sendiri boleh ditukar.");
      const f = save_(b.file, "gambar", IMG_TYPES, who);
      const sh = SpreadsheetApp.getActive().getSheetByName("Pasukan");
      const head = sh.getRange(1, 1, 1, sh.getLastColumn()).getDisplayValues()[0];
      let col = head.findIndex(function (h) { h = String(h).trim(); return h === "Gambar" || h.indexOf("Gambar (") === 0 || h.indexOf("Gambar(") === 0; }) + 1;
      if (col < 1) { col = sh.getLastColumn() + 1; sh.getRange(1, col).setValue("Gambar"); }
      const names = sh.getRange(2, 1, sh.getLastRow() - 1, 1).getDisplayValues();
      for (let i = 0; i < names.length; i++) {
        if (String(names[i][0]).trim() === who) { sh.getRange(i + 2, col).setValue(imgUrl_(f)); break; }
      }
      return out_({ ok: true, msg: "Gambar profil dikemas kini." });
    }

    if (b.action === "opr") {
      const o = b.opr || {};
      if (!t_(o.program)) throw new Error("Nama program diperlukan.");
      const caps = Array.isArray(o.caps) ? o.caps : [];
      const urls = (b.files || []).slice(0, 8).map(function (file, i) {
        const f = save_(file, "gambar", IMG_TYPES, who);
        const u = imgUrl_(f);
        append_("Galeri", { "ID aktiviti": t_(o.act, 40), "Gambar": u, "Kapsyen": t_(caps[i] || o.program, 120), "Dimuat naik oleh": who, "Tarikh": now });
        return u;
      });
      const id = "OPR-" + Utilities.formatDate(new Date(), "Asia/Kuala_Lumpur", "yyMMdd-HHmmss");
      append_("OPR", {
        "ID": id, "Dihantar": now, "Nama program": t_(o.program, 150), "ID aktiviti": t_(o.act, 40),
        "Tarikh": t_(o.tarikh, 60), "Masa": t_(o.masa, 60), "Tempat": t_(o.tempat, 120), "Sasaran": t_(o.sasaran, 200),
        "Peserta": t_(o.peserta, 60), "Objektif": t_(o.objektif, 1200), "Aktiviti": t_(o.aktiviti, 2000),
        "Hasil": t_(o.hasil, 1200), "Kekuatan": t_(o.kekuatan, 800), "Penambahbaikan": t_(o.penambahbaikan, 800),
        "Disediakan oleh": t_(o.nama, 120) || ("Cikgu " + who), "Gambar": urls.join(" ; "),
        "Hari": t_(o.hari, 20), "Anjuran": t_(o.anjuran, 120), "Kelemahan": t_(o.kelemahan, 800), "Rumusan": t_(o.rumusan, 800),
        "Jawatan": t_(o.jawatan, 80), "Tarikh penyediaan": t_(o.tsedia, 40),
        "Kapsyen": caps.slice(0, 8).map(function (c) { return t_(c, 120).replace(/\|/g, "/"); }).join(" | "),
        "Tema": t_(o.tema, 20), "Tetapan paparan": t_(o.tetapan, 400)
      });
      return out_({ ok: true, msg: "OPR siap.", id: id });
    }

    if (b.action === "sumber") {
      let link = t_(b.pautan, 500);
      if (b.file && b.file.data) { link = save_(b.file, "sumber", DOC_TYPES, who).getUrl(); }
      if (!/^https:\/\//i.test(link)) throw new Error("Sertakan fail atau pautan https.");
      append_("Sumber", { "Kategori": t_(b.kategori, 40), "Tahun": t_(b.tahun, 20), "Tajuk": t_(b.tajuk, 200), "Pautan": link, "Dimuat naik oleh": who, "Tarikh": now });
      return out_({ ok: true, msg: "Sumber ditambah." });
    }

    if (b.action === "acara") {
      if (!t_(b.acara)) throw new Error("Nama aktiviti diperlukan.");
      append_("Acara", { "Tarikh": t_(b.tarikh, 40), "Hari": t_(b.hari, 30), "Acara": t_(b.acara, 200), "ID aktiviti": t_(b.act, 40), "Masa": t_(b.masa, 60), "Tempat": t_(b.tempat, 120), "Butiran": t_(b.butiran, 800) });
      return out_({ ok: true, msg: "Aktiviti ditambah ke takwim." });
    }

    if (b.action === "tempahan") {
      const tarikh = String(b.tarikh || "").trim();
      if (!/^\d{4}-\d{2}-\d{2}$/.test(tarikh)) throw new Error("Pilih tarikh tempahan.");
      const slot = t_(b.slot, 60).trim();
      if (!slot) throw new Error("Pilih slot masa.");
      const hariIni = Utilities.formatDate(new Date(), "Asia/Kuala_Lumpur", "yyyy-MM-dd");
      if (tarikh < hariIni) throw new Error("Tarikh itu sudah lepas.");
      siapkanTab_({ Tempahan: TABS_LAIN.Tempahan });
      const rows = SpreadsheetApp.getActive().getSheetByName("Tempahan").getDataRange().getDisplayValues();
      const h = rows[0].map(function (x) { return String(x).trim(); });
      const iT = h.indexOf("Tarikh"), iS = h.indexOf("Slot"), iG = h.indexOf("Guru");
      for (let i = 1; i < rows.length; i++) {
        if (tarikhIso_(rows[i][iT]) === tarikh && String(rows[i][iS]).trim() === slot)
          throw new Error("Slot ini sudah ditempah oleh Cikgu " + rows[i][iG] + ".");
      }
      const id = "T" + Date.now().toString(36).toUpperCase();
      append_("Tempahan", { "ID": id, "Tarikh": "'" + tarikh, "Slot": slot, "Guru": who, "Kelas": t_(b.kelas, 60), "Tujuan": t_(b.tujuan, 200), "Dihantar": now });
      return out_({ ok: true, msg: "Bengkel ditempah: " + tarikh.split("-").reverse().join("/") + ", " + slot + "." });
    }

    if (b.action === "batalTempahan") {
      const sh = SpreadsheetApp.getActive().getSheetByName("Tempahan");
      if (!sh) throw new Error("Tempahan tidak dijumpai.");
      const rows = sh.getDataRange().getDisplayValues();
      const h = rows[0].map(function (x) { return String(x).trim(); });
      const iD = h.indexOf("ID"), iG = h.indexOf("Guru");
      const kp = String(nilai_("Ketua Panitia")).replace(/^cikgu\s+/i, "").trim().toLowerCase();
      for (let i = 1; i < rows.length; i++) {
        if (String(rows[i][iD]).trim() === String(b.id || "").trim() && b.id) {
          const owner = String(rows[i][iG]).trim();
          if (owner !== who && (!kp || who.toLowerCase() !== kp)) throw new Error("Hanya Cikgu " + owner + " atau Ketua Panitia boleh membatalkan tempahan ini.");
          sh.deleteRow(i + 1);
          return out_({ ok: true, msg: "Tempahan dibatalkan." });
        }
      }
      throw new Error("Tempahan tidak dijumpai. Muat semula laman.");
    }

    if (b.action === "bertugas") {
      const hari = ["Isnin", "Selasa", "Rabu", "Khamis", "Jumaat"].indexOf(String(b.hari)) >= 0 ? String(b.hari) : "";
      if (!hari) throw new Error("Pilih hari bertugas.");
      if (!t_(b.nama)) throw new Error("Isi nama panggilan murid.");
      siapkanTab_({ Bertugas: TABS_LAIN.Bertugas });
      const f = b.file ? save_(b.file, "gambar", IMG_TYPES, who) : null;
      append_("Bertugas", { "Hari": hari, "Nama": t_(b.nama, 40), "Kelas": t_(b.kelas, 40), "Gambar": f ? imgUrl_(f) : "", "Dimuat naik oleh": who });
      return out_({ ok: true, msg: "Murid bertugas ditambah." });
    }

    if (b.action === "alatan") {
      const nama = t_(b.nama, 80).trim();
      if (!nama) throw new Error("Isi nama alatan.");
      const qty = Math.max(1, Math.min(999, parseInt(b.kuantiti, 10) || 1));
      siapkanTab_({ Alatan: TABS_LAIN.Alatan, Pinjaman: TABS_LAIN.Pinjaman });
      isiIdAlatan_();
      const f = b.file ? save_(b.file, "gambar", IMG_TYPES, who) : null;
      const id = idAlatanBaru_();
      append_("Alatan", { "ID": id, "Nama alatan": nama, "Kategori": t_(b.kategori, 40), "Kuantiti": qty, "Lokasi": t_(b.lokasi, 60), "Gambar": f ? imgUrl_(f) : "", "Ditambah oleh": who });
      return out_({ ok: true, msg: "Alatan ditambah dengan kod " + id + ". Cetak label QR di bahagian Pinjaman alatan.", id: id });
    }

    if (b.action === "pinjam") {
      siapkanTab_({ Alatan: TABS_LAIN.Alatan, Pinjaman: TABS_LAIN.Pinjaman });
      isiIdAlatan_();
      const al = cariAlatan_(b.id);
      if (!al) throw new Error("Alatan tidak dijumpai. Muat semula laman.");
      const qty = Math.max(1, Math.min(999, parseInt(b.kuantiti, 10) || 1));
      const ada = al.kuantiti - unitDipinjam_(al.id);
      if (qty > ada) throw new Error(ada > 0 ? "Hanya " + ada + " unit " + al.nama + " ada sekarang." : "Semua unit " + al.nama + " sedang dipinjam.");
      const jangka = tarikhIso_(b.jangka);
      const hariIni = Utilities.formatDate(new Date(), "Asia/Kuala_Lumpur", "yyyy-MM-dd");
      if (jangka && jangka < hariIni) throw new Error("Tarikh pulang sudah lepas.");
      const id = "P" + Date.now().toString(36).toUpperCase();
      append_("Pinjaman", { "ID": id, "ID alatan": al.id, "Alatan": al.nama, "Kuantiti": qty, "Guru": who, "Tujuan": t_(b.tujuan, 200), "Dipinjam": now, "Jangka pulang": jangka ? "'" + jangka : "", "Dipulangkan": "", "Dipulangkan oleh": "" });
      return out_({ ok: true, msg: "Dipinjam: " + al.nama + " × " + qty + "." + (jangka ? " Pulangkan sebelum " + jangka.split("-").reverse().join("/") + "." : "") });
    }

    if (b.action === "pulang") {
      const sh = SpreadsheetApp.getActive().getSheetByName("Pinjaman");
      if (!sh || sh.getLastRow() < 2) throw new Error("Pinjaman tidak dijumpai.");
      const h = lajur_(sh), rows = sh.getRange(2, 1, sh.getLastRow() - 1, sh.getLastColumn()).getDisplayValues();
      const iD = h.indexOf("ID"), iG = h.indexOf("Guru"), iR = h.indexOf("Dipulangkan"), iO = h.indexOf("Dipulangkan oleh");
      const kp = String(nilai_("Ketua Panitia")).replace(/^cikgu\s+/i, "").trim().toLowerCase();
      for (let i = 0; i < rows.length; i++) {
        if (b.id && String(rows[i][iD]).trim() === String(b.id).trim()) {
          if (String(rows[i][iR]).trim()) throw new Error("Alatan ini sudah dipulangkan.");
          const owner = String(rows[i][iG]).trim();
          if (owner !== who && (!kp || who.toLowerCase() !== kp)) throw new Error("Hanya Cikgu " + owner + " atau Ketua Panitia boleh merekod pemulangan ini.");
          sh.getRange(i + 2, iR + 1).setValue(now);
          if (iO >= 0) sh.getRange(i + 2, iO + 1).setValue(who);
          return out_({ ok: true, msg: "Pemulangan direkodkan." });
        }
      }
      throw new Error("Pinjaman tidak dijumpai. Muat semula laman.");
    }

    if (b.action === "pencapaian") {
      if (!t_(b.pencapaian)) throw new Error("Nama pencapaian diperlukan.");
      const n_ = function (v) { const x = parseInt(String(v || "").replace(/[^0-9]/g, ""), 10); return isNaN(x) ? "" : Math.min(x, 5000); };
      append_("Pencapaian", { "Tarikh": t_(b.tarikh, 40), "Kategori": t_(b.kategori, 20), "Pencapaian": t_(b.pencapaian, 200), "Peringkat": t_(b.peringkat, 30), "Penerima": t_(b.penerima, 120), "Murid terlibat": n_(b.murid), "Guru terlibat": n_(b.guru), "Dimuat naik oleh": who });
      return out_({ ok: true, msg: "Pencapaian disimpan." });
    }

    return out_({ ok: false, error: "Tindakan tidak dikenali." });
  } catch (err) {
    return out_({ ok: false, error: String(err && err.message || err) });
  } finally {
    try { lock.releaseLock(); } catch (e) {}
  }
}
