/**
 * Laman Panitia SK Seri Mendapat · perkhidmatan muat naik
 * Tampal kod ini dalam Sheet kandungan panitia (Matematik, RBT atau panitia lain)
 * melalui Sambungan > Apps Script. Lihat PANDUAN.md untuk langkah penuh.
 * Kod yang sama digunakan oleh semua panitia. Nama panitia dibaca dari tab Tetapan:
 * baris "Nama panitia" dan "Jenama". Jika tiada, kod menganggap Panitia Matematik.
 * Untuk Sheet laman utama sekolah, tab Tetapan ada baris "Jenis" = sekolah. Pentadbir dan
 * penyelaras unit dalam tab Pasukan boleh hantar berita, acara, pengumuman segera, pencapaian
 * dan video dari laman (Ruang guru > Kemas kini laman).
 */

// Sheet sasaran untuk permintaan ini. Biasanya Sheet tempat kod ini ditampal.
// Dalam Sheet sekolah, kod ini juga melayan 5 laman panitia baharu (pautan Web app ?p=bahasa dan lain-lain).
let SS = null, HUB_P = "";
function ss_() { return SS || SpreadsheetApp.getActive(); }
const HUB = {
  "bahasa": { panitia: "Panitia Bahasa", jenama: "Bahasa Semenda", kp: "Norhaniza binti Ahmad", kod: ["BM", "BI"] },
  "pjk": { panitia: "Panitia PJK", jenama: "PJK Semenda", kp: "Nur Amalina binti Abd Razak", kod: ["PJ", "PJ(1)", "PK"] },
  "sejarah": { panitia: "Panitia Sejarah", jenama: "Sejarah Semenda", kp: "Nurul Hidayah binti Kamal", kod: ["SEJ."] },
  "muzik": { panitia: "Panitia Muzik", jenama: "Muzik Semenda", kp: "Zaiton binti Abu Bakar", kod: ["PMZ"] },
  "pendidikan-islam": { panitia: "Panitia Pendidikan Islam", jenama: "Pendidikan Islam Semenda", kp: "Mohd Khairudin bin Hashim", kod: ["PI", "TASMIK"] }
};
const HUB_AHLI = {
  "bahasa": ["Norhaniza binti Ahmad", "Haslina binti Hassim", "Muhd Faiq bin Suhaimi", "Muhammad Nafie bin Wahid", "Nazlin binti Abdol Rais", "Norhanani binti Rahman", "Norhazlina binti Jus", "Nur Amalina binti Abd Razak", "Nurul Hidayah binti Kamal", "Siti Sawiyah", "Yuzana binti Md Yunus", "Zaiton binti Abu Bakar"],
  "pjk": ["Nur Amalina binti Abd Razak", "Muhammad Anas bin Nazmi", "Muhammad Nafie bin Wahid", "Muhd Faiq bin Suhaimi", "Nazlin binti Abdol Rais", "Nurul Hidayah binti Kamal", "Yuzana binti Md Yunus"],
  "sejarah": ["Nurul Hidayah binti Kamal", "Muhd Faiq bin Suhaimi"],
  "muzik": ["Zaiton binti Abu Bakar", "Siti Sawiyah"],
  "pendidikan-islam": ["Mohd Khairudin bin Hashim", "Jalilah binti Yusuf", "Muzdalifah binti Muhammad Zain", "Nik Noraini binti Abdullah", "Khairani binti Salim"]
};
const SEMUA_GURU = [
  ["Khairani binti Salim", "Guru Besar", "YA"], ["Maziah binti Mazlan", "PK Pentadbiran", "YA"], ["Norjarina binti Taijulddin", "PK Hal Ehwal Murid", "YA"],
  ["Muhd Faiq bin Suhaimi", "PK Kokurikulum", "YA"], ["Siti Sawiyah", "Penyelaras PPKI", "YA"], ["Muhammad Anas bin Nazmi", "Ketua Panitia Matematik dan RBT", "YA"],
  ["Haslina binti Hassim", "Guru", ""], ["Jalilah binti Yusuf", "Guru", ""], ["Mohd Khairudin bin Hashim", "Guru", ""], ["Muhammad Mirza bin Mohd Masa'ud", "Guru", ""],
  ["Muhammad Nafie bin Wahid", "Guru", ""], ["Muzdalifah binti Muhammad Zain", "Guru", ""], ["Nazlin binti Abdol Rais", "Guru", ""], ["Nik Noraini binti Abdullah", "Guru", ""],
  ["Norhanani binti Rahman", "Guru", ""], ["Norhaniza binti Ahmad", "Guru", ""], ["Norhazlina binti Jus", "Guru", ""], ["Nur Amalina binti Abd Razak", "Guru", ""],
  ["Nur Jazilah binti Mohd Sharif", "Guru", ""], ["Nurul Hidayah binti Kamal", "Guru", ""], ["Yuzana binti Md Yunus", "Guru", ""], ["Zaiton binti Abu Bakar", "Guru", ""],
  ["Sitina 'Aisah binti Abdullah", "Guru Prasekolah", ""]
];
// Pilih Sheet panitia jika permintaan datang dengan ?p=. Pulangkan false jika panitia belum disediakan.
function pilihHub_(e) {
  const p = String(e && e.parameter && e.parameter.p || "").trim().toLowerCase();
  if (!p || !HUB[p]) return true;
  const id = PropertiesService.getScriptProperties().getProperty("HUB_" + p);
  if (!id) return false;
  SS = SpreadsheetApp.openById(id); HUB_P = p;
  return true;
}
// Menu 5 (Sheet sekolah sahaja): cipta atau sambung Sheet bagi 5 panitia baharu.
function sediakanPanitia() {
  const props = PropertiesService.getScriptProperties(), out = [];
  Object.keys(HUB).forEach(function (p) {
    const c = HUB[p], tajuk = c.jenama + " SK Seri Mendapat · Kandungan Laman 2027";
    let id = props.getProperty("HUB_" + p), s = null;
    if (id) { try { s = SpreadsheetApp.openById(id); } catch (e) { s = null; } }
    if (!s) { const it = DriveApp.getFilesByName(tajuk); s = it.hasNext() ? SpreadsheetApp.open(it.next()) : SpreadsheetApp.create(tajuk); letak_(DriveApp.getFileById(s.getId()), "sheet"); }
    props.setProperty("HUB_" + p, s.getId());
    SS = s; HUB_P = p;
    let t = s.getSheetByName("Tetapan");
    if (!t) { t = s.getSheets()[0]; t.setName("Tetapan"); }
    if (t.getLastRow() < 2) { t.getRange(1, 1, 4, 2).setValues([["Perkara", "Nilai"], ["Nama panitia", c.panitia], ["Jenama", c.jenama], ["Ketua Panitia", c.kp]]); }
    siapkanTab_();
    const ps = s.getSheetByName("Pasukan");
    if (ps.getLastRow() < 2) ps.getRange(2, 1, HUB_AHLI[p].length, 2).setValues(HUB_AHLI[p].map(function (n) { return [n, n === c.kp ? "Ketua Panitia" : "Ahli panitia"]; }));
    folder_("gambar"); folder_("sumber");
    out.push(c.panitia + ": " + s.getUrl());
    SS = null; HUB_P = "";
  });
  tunjuk_("Siap. Sheet 5 panitia baharu sudah disediakan:\n\n" + out.join("\n") + "\n\nKod guru daripada tab Pasukan Sheet sekolah boleh digunakan di semua laman panitia ini.");
}

function info_() {
  const o = { panitia: "Panitia Matematik", jenama: "MathSemenda", jenis: "panitia" };
  try {
    const sh = ss_().getSheetByName("Tetapan");
    if (sh && sh.getLastRow() > 1) {
      sh.getRange(1, 1, sh.getLastRow(), 2).getDisplayValues().forEach(function (r) {
        const k = String(r[0]).trim().toLowerCase(), v = String(r[1]).trim();
        if (!v) return;
        if (k === "nama panitia") o.panitia = v;
        if (k === "jenama") o.jenama = v;
        if (k === "jenis") o.jenis = v.toLowerCase();
      });
    }
    // Sheet laman utama sekolah dikenali melalui tab IbuBapa, walaupun tiada baris Jenis.
    if (o.jenis === "panitia" && ss_().getSheetByName("IbuBapa")) { o.jenis = "sekolah"; if (o.jenama === "MathSemenda") o.jenama = "Laman SKSM"; o.panitia = "SK Seri Mendapat"; }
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
// Tab untuk Sheet laman utama sekolah (Jenis = sekolah).
const TABS_SEKOLAH = {
  Pasukan: ["Nama", "Jawatan", "Boleh kemas kini laman (YA)"],
  Berita: ["Tarikh", "Kategori", "Tajuk", "Ringkasan", "Pautan", "Contoh (YA/TIDAK)", "Dihantar oleh"],
  Acara: ["Tarikh", "Acara", "Keterangan", "Dihantar oleh"],
  Pencapaian: ["Gambar", "Tajuk", "Peringkat", "Tahun", "Dihantar oleh"],
  Segera: ["Mesej", "Aktif", "Tamat", "Dihantar oleh"],
  Video: ["Tajuk", "Pautan YouTube", "Saat", "Aktif", "Dihantar oleh"],
  OPR: ["ID", "Dihantar", "Unit", "Nama program", "Tarikh", "Hari", "Masa", "Tempat", "Sasaran", "Peserta", "Anjuran",
        "Objektif", "Aktiviti", "Hasil", "Kekuatan", "Kelemahan", "Penambahbaikan", "Rumusan", "Disediakan oleh", "Jawatan",
        "Tarikh penyediaan", "Gambar", "Kapsyen", "Tema", "Tetapan paparan", "Dihantar oleh"]
};
// Fail jadual guru (peribadi, dalam Drive pemilik Sheet). Hanya dihantar kepada guru yang ada kod.
const FAIL_JADUAL_GURU = "1MHjPqb6sGIeC_F9ZofTyt4by0hjoUVqw";
const NAMA_JADUAL_GURU = "SKSM jadual guru 2027 (sulit, jangan kongsi).json";
// Papan peribadi Cikgu Anas (/saya/). Kandungan dalam fail peribadi di Drive, hanya untuk kod pemiliknya.
const FAIL_PAPAN_SAYA = "1BLmrxgaOe2O75vt03TdAkqAIqdKT7JbY";
const NAMA_PAPAN_SAYA = "SKSM papan peribadi Anas 2027 (peribadi, jangan kongsi).json";
const FAIL_RUJUKAN_SAYA = "1MoCxvVXie7s9O9B4s60RaMau32ZiBd7S";
const NAMA_RUJUKAN_SAYA = "SKSM rujukan jawatan Anas 2027 (peribadi, jangan kongsi).json";
const NAMA_TUGASAN_SAYA = "SKSM tugasan jawatan Anas 2027 (peribadi, jangan kongsi).json";
function pemilikPapan_(who) { const n = String(who || "").toUpperCase(); return n.indexOf("ANAS") >= 0 && n.indexOf("NAZMI") >= 0; }
function failNama_(id, nama) {
  let f = null;
  if (id) { try { f = DriveApp.getFileById(id); } catch (e) {} }
  if (!f) { const it = DriveApp.getFilesByName(nama); if (it.hasNext()) f = it.next(); }
  return f;
}
const sekolah_ = function () { return !HUB_P && info_().jenis === "sekolah"; };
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
    .addItem("5. Sediakan 5 laman panitia baharu (Sheet sekolah)", "sediakanPanitia")
    .addSeparator()
    .addItem("Papan saya: hidupkan peringatan e-mel", "hidupkanPeringatan")
    .addItem("Papan saya: hentikan peringatan e-mel", "hentikanPeringatan")
    .addItem("Papan saya: masukkan tarikh penting ke Google Calendar", "tarikhKeKalendar")
    .addSeparator()
    .addItem("Susun fail laman dalam Drive", "susunDrive")
    .addToUi();
}

function setup() {
  if (sekolah_()) {
    siapkanTab_(TABS_SEKOLAH);
    const ps = ss_().getSheetByName("Pasukan");
    if (ps.getLastRow() < 2) ps.getRange(2, 1, SEMUA_GURU.length, 3).setValues(SEMUA_GURU);
    folder_("gambar");
    tunjuk_("Siap. Tab laman sekolah dan senarai guru dalam tab Pasukan sudah disediakan. Seterusnya pilih " + info_().jenama + " > 5 untuk laman panitia, kemudian 2. Jana kod guru.");
    return;
  }
  siapkanTab_();
  folder_("gambar");
  folder_("sumber");
  const j = info_().jenama;
  tunjuk_("Siap. Sheet dan folder " + j + " sudah disediakan. Seterusnya pilih " + j + " > 2. Jana kod guru.");
}

// Pastikan setiap tab dan tajuk lajur yang diperlukan wujud (dipanggil juga sebelum setiap simpanan).
function siapkanTab_(senarai) {
  const ss = ss_();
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
  const key = "FOLDER_" + (HUB_P ? HUB_P + "_" : "") + kind;
  const id = props.getProperty(key);
  if (id) { try { return DriveApp.getFolderById(id); } catch (e) {} }
  const f = DriveApp.createFolder(info_().jenama + " " + (kind === "gambar" ? "Gambar" : "Sumber"));
  letak_(f, "gambar");
  f.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
  props.setProperty(key, f.getId());
  return f;
}

function janaKod() {
  const sh = ss_().getSheetByName("Pasukan");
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

function doGet(e) {
  if (!pilihHub_(e)) return out_({ ok: false, error: "Laman panitia ini belum disediakan." });
  const ss = ss_();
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
  const sh = ss_().getSheetByName("Tetapan");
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
  const sh = ss_().getSheetByName("Alatan");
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
  const sh = ss_().getSheetByName("Alatan");
  let max = 0;
  if (sh && sh.getLastRow() > 1) {
    const iD = lajur_(sh).indexOf("ID");
    sh.getRange(2, iD + 1, sh.getLastRow() - 1, 1).getDisplayValues().forEach(function (r) { const m = String(r[0]).trim().match(/^A(\d+)$/i); if (m) max = Math.max(max, +m[1]); });
  }
  return "A" + ("00" + (max + 1)).slice(-3);
}

function cariAlatan_(id) {
  const sh = ss_().getSheetByName("Alatan");
  if (!sh || sh.getLastRow() < 2) return null;
  const h = lajur_(sh), rows = sh.getRange(2, 1, sh.getLastRow() - 1, sh.getLastColumn()).getDisplayValues();
  const r = rows.filter(function (x) { return String(x[h.indexOf("ID")]).trim().toUpperCase() === String(id || "").trim().toUpperCase() && id; })[0];
  if (!r) return null;
  const q = parseInt(String(r[h.indexOf("Kuantiti")] || "").replace(/[^0-9]/g, ""), 10);
  return { id: String(r[h.indexOf("ID")]).trim(), nama: String(r[h.indexOf("Nama alatan")]).trim(), kuantiti: isNaN(q) || q < 1 ? 1 : q };
}

function unitDipinjam_(id) {
  const sh = ss_().getSheetByName("Pinjaman");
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
  const sh = ss_().getSheetByName(name);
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
  if (!pilihHub_(e)) return out_({ ok: false, error: "Laman panitia ini belum disediakan. Minta pentadbir laman jalankan menu 5." });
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
    if (sekolah_()) return out_(postSekolah_(b));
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
      const sh = ss_().getSheetByName("Pasukan");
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
      const rows = ss_().getSheetByName("Tempahan").getDataRange().getDisplayValues();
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
      const sh = ss_().getSheetByName("Tempahan");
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
      const sh = ss_().getSheetByName("Pinjaman");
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


// ---------- Laman utama sekolah: kemas kini oleh pentadbir dan unit ----------
function postSekolah_(b) {
  siapkanTab_(TABS_SEKOLAH);
  const sk = semakKod_(b.kod);
  if (!sk.who) return { ok: false, error: sk.error };
  const who = sk.who;
  const now = Utilities.formatDate(new Date(), "Asia/Kuala_Lumpur", "d MMM yyyy, h:mm a");
  const hari = function (v) { const iso = tarikhIso_(v); if (!iso) return t_(v, 40); const p = iso.split("-"); return +p[2] + " " + ["Jan","Feb","Mac","Apr","Mei","Jun","Jul","Ogo","Sep","Okt","Nov","Dis"][+p[1] - 1] + " " + p[0]; };
  try {
    if (b.action === "semak") return { ok: true, who: who, laman: bolehLaman_(who) };
    if (b.action === "opr") {
      // Semua guru yang ada kod sekolah boleh menghantar OPR unit dari Studio OPR laman utama.
      const o = b.opr || {};
      if (!t_(o.program)) throw new Error("Nama program diperlukan.");
      const caps = Array.isArray(o.caps) ? o.caps : [];
      const urls = (b.files || []).slice(0, 6).map(function (file) { return imgUrl_(save_(file, "gambar", IMG_TYPES, who)); });
      const id = "OPR-" + Utilities.formatDate(new Date(), "Asia/Kuala_Lumpur", "yyMMdd-HHmmss");
      append_("OPR", {
        "ID": id, "Dihantar": now, "Unit": t_(o.unit, 60) || t_(String(o.anjuran || "").replace(/^Unit\s+/i, ""), 60), "Nama program": t_(o.program, 150),
        "Tarikh": t_(o.tarikh, 60), "Hari": t_(o.hari, 20), "Masa": t_(o.masa, 60), "Tempat": t_(o.tempat, 120), "Sasaran": t_(o.sasaran, 200),
        "Peserta": t_(o.peserta, 60), "Anjuran": t_(o.anjuran, 120), "Objektif": t_(o.objektif, 1200), "Aktiviti": t_(o.aktiviti, 2000),
        "Hasil": t_(o.hasil, 1200), "Kekuatan": t_(o.kekuatan, 800), "Kelemahan": t_(o.kelemahan, 800), "Penambahbaikan": t_(o.penambahbaikan, 800),
        "Rumusan": t_(o.rumusan, 800), "Disediakan oleh": t_(o.nama, 120) || ("Cikgu " + who), "Jawatan": t_(o.jawatan, 80),
        "Tarikh penyediaan": t_(o.tsedia, 40), "Gambar": urls.join(" ; "),
        "Kapsyen": caps.slice(0, 6).map(function (c) { return t_(c, 120).replace(/\|/g, "/"); }).join(" | "),
        "Tema": t_(o.tema, 20), "Tetapan paparan": t_(o.tetapan, 400), "Dihantar oleh": who
      });
      return { ok: true, msg: "OPR siap.", id: id };
    }
    if (b.action === "pbd") return pbd_(b, who);
    if (b.action === "saya") {
      // Papan peribadi: hanya kod milik Muhammad Anas bin Nazmi. Guru lain tidak dapat apa-apa.
      if (!pemilikPapan_(who)) throw new Error("Halaman ini peribadi.");
      const props = PropertiesService.getScriptProperties();
      if (b.tanda && typeof b.tanda === "object") {
        const bersih = {};
        Object.keys(b.tanda).slice(0, 400).forEach(function (k) { if (/^[a-z0-9]{1,8}$/.test(k) && b.tanda[k]) bersih[k] = 1; });
        props.setProperty("SAYA_TANDA", JSON.stringify(bersih));
        return { ok: true, msg: "Disimpan." };
      }
      if (b.rph && typeof b.rph === "object") return drafRph_(b.rph);
      if (b.rphSimpan && typeof b.rphSimpan === "object") return rphSimpan_(b.rphSimpan);
      if (b.rphBaca && typeof b.rphBaca === "object") return rphBaca_(b.rphBaca);
      const f = failNama_(FAIL_PAPAN_SAYA, NAMA_PAPAN_SAYA);
      if (!f) throw new Error("Fail papan peribadi tidak dijumpai dalam Drive.");
      let jadual = null;
      const fj = failNama_(FAIL_JADUAL_GURU, NAMA_JADUAL_GURU);
      if (fj) { try { (JSON.parse(fj.getBlob().getDataAsString("UTF-8")).guru || []).forEach(function (g) { if (pemilikPapan_(g.n)) jadual = g; }); } catch (e) {} }
      const dataPapan = papanSaya_();
      return { ok: true, who: who, data: dataPapan, jadual: jadual, tanda: JSON.parse(props.getProperty("SAYA_TANDA") || "{}"), peringatan: peringatanHidup_() };
    }
    if (b.action !== "jadualGuru" && !bolehLaman_(who)) throw new Error("Kod anda belum dibenarkan mengemas kini laman sekolah. Minta pentadbir laman tanda YA dalam tab Pasukan.");
    if (b.action === "jadualGuru") {
      // Jadual guru disimpan dalam fail peribadi di Drive pemilik Sheet, bukan dalam laman awam.
      let f = null;
      try { f = DriveApp.getFileById(FAIL_JADUAL_GURU); } catch (e) {}
      if (!f) { const it = DriveApp.getFilesByName(NAMA_JADUAL_GURU); if (it.hasNext()) f = it.next(); }
      if (!f) throw new Error("Fail jadual guru tidak dijumpai dalam Drive.");
      return { ok: true, who: who, data: JSON.parse(f.getBlob().getDataAsString("UTF-8")) };
    }
    if (b.action === "berita") {
      if (!t_(b.tajuk)) throw new Error("Isi tajuk berita.");
      append_("Berita", { "Tarikh": hari(b.tarikh) || now, "Kategori": t_(b.kategori, 40) || "Pengumuman", "Tajuk": t_(b.tajuk, 160), "Ringkasan": t_(b.ringkasan, 600), "Pautan": /^https:\/\//i.test(String(b.pautan || "")) ? t_(b.pautan, 400) : "", "Contoh": "TIDAK", "Dihantar oleh": who + ", " + now });
      return { ok: true, msg: "Berita disiarkan di laman sekolah dan paparan TV." };
    }
    if (b.action === "acara") {
      if (!t_(b.acara)) throw new Error("Isi nama acara.");
      append_("Acara", { "Tarikh": hari(b.tarikh), "Acara": t_(b.acara, 160), "Keterangan": t_(b.keterangan, 300), "Dihantar oleh": who + ", " + now });
      return { ok: true, msg: "Acara ditambah ke takwim laman sekolah." };
    }
    if (b.action === "segera") {
      if (!t_(b.mesej)) throw new Error("Tulis mesej pengumuman segera.");
      append_("Segera", { "Mesej": t_(b.mesej, 200), "Aktif": "YA", "Tamat": t_(b.tamat, 40), "Dihantar oleh": who + ", " + now });
      return { ok: true, msg: "Pengumuman segera dipaparkan di TV dan laman dalam masa satu minit." };
    }
    if (b.action === "hentiSegera") {
      const sh = ss_().getSheetByName("Segera");
      const h = lajur_(sh), iA = h.indexOf("Aktif");
      let n = 0;
      if (sh.getLastRow() > 1) sh.getRange(2, iA + 1, sh.getLastRow() - 1, 1).getDisplayValues().forEach(function (r, i) { if (!/^(tidak|no|x)$/i.test(String(r[0]).trim())) { sh.getRange(i + 2, iA + 1).setValue("TIDAK"); n++; } });
      return { ok: true, msg: n ? n + " pengumuman segera dihentikan." : "Tiada pengumuman segera yang aktif." };
    }
    if (b.action === "pencapaian") {
      if (!t_(b.tajuk)) throw new Error("Isi tajuk pencapaian.");
      const f = b.file ? save_(b.file, "gambar", IMG_TYPES, who) : null;
      append_("Pencapaian", { "Gambar": f ? imgUrl_(f) : "", "Tajuk": t_(b.tajuk, 160), "Peringkat": t_(b.peringkat, 40), "Tahun": t_(b.tahun, 10), "Dihantar oleh": who + ", " + now });
      return { ok: true, msg: "Pencapaian ditambah ke galeri laman sekolah." };
    }
    if (b.action === "video") {
      const u = t_(b.pautan, 300);
      if (!/^https:\/\/(www\.)?(youtube\.com|youtu\.be)\//i.test(u)) throw new Error("Tampal pautan YouTube yang bermula dengan https://.");
      append_("Video", { "Tajuk": t_(b.tajuk, 120), "Pautan YouTube": u, "Saat": Math.max(0, Math.min(600, parseInt(b.saat, 10) || 0)) || "", "Aktif": "YA", "Dihantar oleh": who + ", " + now });
      return { ok: true, msg: "Video ditambah ke paparan TV." };
    }
    return { ok: false, error: "Tindakan tidak dikenali." };
  } catch (err) {
    return { ok: false, error: String(err && err.message || err) };
  }
}

function bolehLaman_(who) {
  const sh = ss_().getSheetByName("Pasukan");
  if (!sh || sh.getLastRow() < 2) return false;
  const h = lajur_(sh), iL = h.findIndex(function (x) { return /kemas kini laman/i.test(x); });
  if (iL < 0) return true;
  return sh.getRange(2, 1, sh.getLastRow() - 1, sh.getLastColumn()).getDisplayValues().some(function (r) { return String(r[0]).trim() === who && /^ya$/i.test(String(r[iL]).trim()); });
}


// ---------- Papan saya: RPH dengan AI, peringatan e-mel dan Google Calendar ----------
function drafRph_(r) {
  const props = PropertiesService.getScriptProperties();
  const key = props.getProperty("GEMINI_KEY");
  if (!key) return { ok: false, nokey: true, error: "Kunci AI (GEMINI_KEY) belum diset." };
  const model = props.getProperty("GEMINI_MODEL") || "gemini-flash-latest";
  const info = ["Mata pelajaran: " + t_(r.subjek, 60), "Kelas: " + t_(r.kelas, 60), "Masa: " + t_(r.masa, 60), "Minggu RPT: " + t_(r.minggu, 30),
    "Tema/tajuk: " + t_(r.tema, 200), "Standard kandungan: " + t_(r.sk, 300), "Standard pembelajaran: " + t_(r.sp, 800),
    "Objektif asal RPT: " + t_(r.obj, 800), "Cadangan aktiviti RPT: " + t_(r.akt, 2500), "Catatan guru: " + t_(r.nota, 600)].join("\n");
  const prompt = "Anda membantu guru sekolah rendah di Malaysia menyediakan Rancangan Pengajaran Harian (RPH) dalam Bahasa Melayu yang ringkas dan praktikal untuk satu waktu PdP.\n" +
    "Gunakan hanya maklumat di bawah. Jangan reka nama murid, markah atau tarikh.\n\n" + info + "\n\n" +
    "Pulangkan JSON dengan kunci: objektif (1 hingga 2 objektif bernombor bermula 'Pada akhir PdP, murid dapat:'), kriteria (kriteria kejayaan ringkas bermula 'Murid berjaya jika'), " +
    "aktiviti (set induksi, 3 langkah aktiviti utama dan penutup, setiap satu satu baris bernombor, sesuai dengan masa), bbm (bahan bantu mengajar, dipisah koma), emk (1 hingga 2 elemen merentas kurikulum), " +
    "pbd (kaedah pentaksiran ringkas), refleksi (templat refleksi dengan ruang ___ untuk bilangan murid).";
  const res = UrlFetchApp.fetch("https://generativelanguage.googleapis.com/v1beta/models/" + encodeURIComponent(model) + ":generateContent", {
    method: "post", contentType: "application/json", muteHttpExceptions: true, headers: { "x-goog-api-key": key },
    payload: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }], generationConfig: { responseMimeType: "application/json", temperature: 0.5 } })
  });
  if (res.getResponseCode() !== 200) return { ok: false, error: "AI tidak dapat menjana RPH sekarang (kod " + res.getResponseCode() + ")." };
  const j = JSON.parse(res.getContentText());
  const part = (((j.candidates || [])[0] || {}).content || {}).parts;
  let d = {};
  try { d = JSON.parse((part && part[0] && part[0].text) || "{}"); } catch (e) { return { ok: false, error: "AI memulangkan jawapan yang tidak lengkap. Cuba lagi." }; }
  const out = {};
  ["objektif", "kriteria", "aktiviti", "bbm", "emk", "pbd", "refleksi"].forEach(function (k) { out[k] = t_(Array.isArray(d[k]) ? d[k].join("\n") : d[k], 2500); });
  return { ok: true, rph: out };
}

// RPH disimpan dalam satu fail JSON peribadi di Drive pemilik skrip, satu kunci setiap tarikh.
const NAMA_RPH_SAYA = "SKSM RPH Anas 2027 (peribadi, jangan kongsi).json";
function failRph_() {
  const it = DriveApp.getFilesByName(NAMA_RPH_SAYA);
  if (it.hasNext()) return it.next();
  const f = DriveApp.createFile(NAMA_RPH_SAYA, "{}", "application/json"); letak_(f, "sulit"); return f;
}
function rphSimpan_(r) {
  const tarikh = String(r.tarikh || "");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(tarikh)) throw new Error("Tarikh RPH tidak sah.");
  const lock = LockService.getScriptLock(); lock.waitLock(10000);
  try {
    const f = failRph_(); let semua = {};
    try { semua = JSON.parse(f.getBlob().getDataAsString("UTF-8") || "{}"); } catch (e) {}
    const hari = {};
    Object.keys(r.data || {}).slice(0, 12).forEach(function (k) {
      if (!/^[A-Za-z0-9_.-]{1,40}$/.test(k)) return;
      const src = r.data[k] || {}, o = {};
      Object.keys(src).slice(0, 20).forEach(function (f2) { if (/^[a-z]{1,12}$/.test(f2)) o[f2] = t_(src[f2], 3000); });
      hari[k] = o;
    });
    if (Object.keys(hari).length) semua[tarikh] = hari; else delete semua[tarikh];
    f.setContent(JSON.stringify(semua));
    return { ok: true, msg: "RPH disimpan." };
  } finally { lock.releaseLock(); }
}
function rphBaca_(r) {
  const dari = String(r.dari || ""), hingga = String(r.hingga || dari);
  let semua = {};
  try { semua = JSON.parse(failRph_().getBlob().getDataAsString("UTF-8") || "{}"); } catch (e) {}
  const out = {};
  Object.keys(semua).forEach(function (k) { if (k >= dari && k <= hingga) out[k] = semua[k]; });
  return { ok: true, rph: out };
}

function papanSaya_() {
  const f = failNama_(FAIL_PAPAN_SAYA, NAMA_PAPAN_SAYA);
  if (!f) throw new Error("Fail papan peribadi tidak dijumpai dalam Drive.");
  const P = JSON.parse(f.getBlob().getDataAsString("UTF-8"));
  // Fail tambahan peribadi: versi terbaharu dengan nama yang sama digunakan.
  const r = jsonTerkini_(NAMA_RUJUKAN_SAYA);
  if (r && r.rujukan) P.rujukan = r.rujukan;
  const t = jsonTerkini_(NAMA_TUGASAN_SAYA);
  if (t) {
    if (Array.isArray(t.peranan)) P.peranan = t.peranan;
    if (Array.isArray(t.tugasTambah)) {
      const ada = {}; (P.tugas || []).forEach(function (x) { ada[x.id] = 1; });
      P.tugas = (P.tugas || []).concat(t.tugasTambah.filter(function (x) { return x && x.id && !ada[x.id]; }));
    }
  }
  return P;
}
function jsonTerkini_(nama) {
  try {
    const it = DriveApp.getFilesByName(nama); let best = null;
    while (it.hasNext()) { const f = it.next(); if (f.isTrashed()) continue; if (!best || f.getDateCreated() > best.getDateCreated()) best = f; }
    return best ? JSON.parse(best.getBlob().getDataAsString("UTF-8")) : null;
  } catch (e) { return null; }
}
function tarikhKL_(d) { return Utilities.formatDate(d || new Date(), "Asia/Kuala_Lumpur", "yyyy-MM-dd"); }
function tambahHari_(iso, n) { const p = iso.split("-"); const d = new Date(+p[0], +p[1] - 1, +p[2] + n, 12); return Utilities.formatDate(d, "Asia/Kuala_Lumpur", "yyyy-MM-dd"); }
function tarikhCantik_(iso) { const p = iso.split("-"); return +p[2] + " " + ["Jan","Feb","Mac","Apr","Mei","Jun","Jul","Ogos","Sep","Okt","Nov","Dis"][+p[1] - 1]; }

// Dijalankan oleh pencetus masa setiap pagi. E-mel pergi kepada pemilik skrip sahaja.
function peringatanHarian() {
  const P = papanSaya_();
  const tanda = JSON.parse(PropertiesService.getScriptProperties().getProperty("SAYA_TANDA") || "{}");
  const kini = tarikhKL_(), esok = tambahHari_(kini, 1), minggu = tambahHari_(kini, 7);
  const ahad = Utilities.formatDate(new Date(), "Asia/Kuala_Lumpur", "u") === "7";
  const buka = (P.tugas || []).filter(function (x) { return x.d && !tanda[x.id] && !/Rehat\.$/.test(x.t); });
  const hariIni = buka.filter(function (x) { return x.d <= kini && (x.e || x.d) >= kini; });
  const esokL = buka.filter(function (x) { return x.d === esok; });
  const depan = buka.filter(function (x) { return x.d > esok && x.d <= minggu; });
  const lepas = buka.filter(function (x) { return (x.e || x.d) < kini && (x.e || x.d) >= tambahHari_(kini, -14); });
  if (!ahad && !hariIni.length && !esokL.length && !lepas.length) return; // hari tenang, tiada e-mel
  const baris = function (x) { return "- " + (x.d ? tarikhCantik_(x.d) + (x.e && x.e !== x.d ? " hingga " + tarikhCantik_(x.e) : "") + ": " : "") + x.t + " (" + x.k + ")"; };
  let txt = "Cikgu Anas,\n\n";
  if (hariIni.length) txt += "Hari ini:\n" + hariIni.map(baris).join("\n") + "\n\n";
  if (esokL.length) txt += "Esok:\n" + esokL.map(baris).join("\n") + "\n\n";
  if (lepas.length) txt += "Sudah lepas tetapi belum ditanda siap:\n" + lepas.map(baris).join("\n") + "\n\n";
  if (ahad && depan.length) txt += "Minggu ini:\n" + depan.map(baris).join("\n") + "\n\nJangan lupa siapkan RPH minggu ini di papan saya.\n\n";
  txt += "Tanda siap dan bina RPH di https://skserimendapat.org/saya/\n";
  const n = hariIni.length + esokL.length;
  MailApp.sendEmail(Session.getEffectiveUser().getEmail(), (ahad ? "Papan kerja: minggu ini" : "Papan kerja: " + n + " perkara hari ini dan esok"), txt);
}
function peringatanHidup_() {
  try { return ScriptApp.getProjectTriggers().some(function (t) { return t.getHandlerFunction() === "peringatanHarian"; }); }
  catch (e) { return null; } // kebenaran pencetus belum diberi: papan tetap dibuka
}
function hidupkanPeringatan() {
  hentikanPeringatan_(true);
  ScriptApp.newTrigger("peringatanHarian").timeBased().everyDays(1).atHour(6).inTimezone("Asia/Kuala_Lumpur").create();
  tunjuk_("Peringatan dihidupkan. E-mel akan dihantar ke " + Session.getEffectiveUser().getEmail() + " sekitar 6 pagi pada hari yang ada kerja, dan ringkasan minggu setiap Ahad.");
}
function hentikanPeringatan_(senyap) {
  ScriptApp.getProjectTriggers().forEach(function (t) { if (t.getHandlerFunction() === "peringatanHarian") ScriptApp.deleteTrigger(t); });
  if (!senyap) tunjuk_("Peringatan e-mel dihentikan.");
}
function hentikanPeringatan() { hentikanPeringatan_(false); }
function tarikhKeKalendar() {
  const P = papanSaya_(), cal = CalendarApp.getDefaultCalendar(), tanda = "[papan-saya-2027]";
  const ada = {};
  cal.getEvents(new Date(2027, 0, 1), new Date(2028, 0, 1), { search: tanda }).forEach(function (e) { ada[e.getTitle() + "|" + tarikhKL_(e.getAllDayStartDate())] = 1; });
  let n = 0;
  (P.tugas || []).forEach(function (x) {
    if (!x.s || !x.d) return;
    const tajuk = x.t.replace(/ \(.*\)$/, "");
    if (ada[tajuk + "|" + x.d]) return;
    const p = x.d.split("-"), a = new Date(+p[0], +p[1] - 1, +p[2]);
    let e;
    if (x.e && x.e !== x.d) { const q = x.e.split("-"); e = cal.createAllDayEvent(tajuk, a, new Date(+q[0], +q[1] - 1, +q[2] + 1)); }
    else e = cal.createAllDayEvent(tajuk, a);
    e.setDescription(x.k + " " + tanda);
    n++;
  });
  tunjuk_(n + " tarikh penting dimasukkan ke Google Calendar anda. Tarikh yang sudah ada tidak ditambah semula.");
}


/* ---------- Perkembangan Murid (PBD) untuk guru ----------
   Setiap guru yang ada kod sekolah mendapat satu fail JSON sendiri dalam folder peribadi
   di Drive pemilik skrip. Folder dan fail TIDAK dikongsi dengan sesiapa, dan tiada data murid
   masuk ke Sheet awam atau laman. Gambar projek juga disimpan peribadi dan hanya dihantar
   semula kepada guru yang memuat naiknya, melalui kod gurunya. */
const NAMA_FOLDER_PBD = "SKSM Perkembangan Murid 2027 (sulit, jangan kongsi)";
const PBD_BAHAGIAN_SENARAI = ["tp", "tugasan", "projek", "catatan"];
const PBD_BAHAGIAN_GANTI = ["kelas", "subjek", "akhir"];
function folderPbd_() {
  const props = PropertiesService.getScriptProperties();
  const id = props.getProperty("PBD_FOLDER");
  if (id) { try { return DriveApp.getFolderById(id); } catch (e) {} }
  const it = DriveApp.getFoldersByName(NAMA_FOLDER_PBD);
  const f = it.hasNext() ? it.next() : DriveApp.createFolder(NAMA_FOLDER_PBD);
  letak_(f, "sulit");
  f.setDescription("Rekod perkembangan murid guru SK Seri Mendapat. Sulit: jangan kongsi folder ini.");
  props.setProperty("PBD_FOLDER", f.getId());
  return f;
}
function namaFailPbd_(who) { return "PBD " + String(who).replace(/[^\w '.-]+/g, "_").slice(0, 60) + ".json"; }
function failPbd_(who) {
  const folder = folderPbd_(), nama = namaFailPbd_(who);
  const it = folder.getFilesByName(nama);
  return it.hasNext() ? it.next() : folder.createFile(nama, "{}", "application/json");
}
function folderGambarPbd_(who) {
  const induk = folderPbd_(), nama = "Gambar " + String(who).replace(/[^\w '.-]+/g, "_").slice(0, 60);
  const it = induk.getFoldersByName(nama);
  return it.hasNext() ? it.next() : induk.createFolder(nama);
}
function bacaPbd_(who) {
  try { return JSON.parse(failPbd_(who).getBlob().getDataAsString("UTF-8") || "{}"); } catch (e) { return {}; }
}
// Bersihkan nilai secara rekursif: hanya teks, nombor, boolean, senarai dan objek kecil.
function bersihPbd_(v, d) {
  d = d || 0;
  if (d > 6) return null;
  if (v == null) return null;
  if (typeof v === "string") return t_(v, 2000);
  if (typeof v === "number") return isFinite(v) ? v : null;
  if (typeof v === "boolean") return v;
  if (Array.isArray(v)) return v.slice(0, 400).map(function (x) { return bersihPbd_(x, d + 1); });
  if (typeof v === "object") {
    const o = {};
    Object.keys(v).slice(0, 400).forEach(function (k) { o[t_(k, 160)] = bersihPbd_(v[k], d + 1); });
    return o;
  }
  return null;
}
function pbd_(b, who) {
  const op = String(b.op || "muat");
  if (op === "muat") return { ok: true, who: who, data: bacaPbd_(who) };
  if (op === "gambar") {
    // Hantar semula gambar projek milik guru ini sahaja (semak folder induk fail).
    const folderId = folderGambarPbd_(who).getId();
    const out = {};
    (Array.isArray(b.ids) ? b.ids : []).slice(0, 6).forEach(function (id) {
      id = String(id || "");
      if (!/^[\w-]{10,80}$/.test(id)) return;
      try {
        const f = DriveApp.getFileById(id);
        let milik = false; const ps = f.getParents();
        while (ps.hasNext()) if (ps.next().getId() === folderId) milik = true;
        if (!milik) return;
        const blob = f.getBlob();
        out[id] = "data:" + blob.getContentType() + ";base64," + Utilities.base64Encode(blob.getBytes());
      } catch (e) {}
    });
    return { ok: true, gambar: out };
  }
  if (op !== "simpan") throw new Error("Tindakan Perkembangan Murid tidak dikenali.");
  const bahagian = String(b.bahagian || "");
  if (PBD_BAHAGIAN_SENARAI.indexOf(bahagian) < 0 && PBD_BAHAGIAN_GANTI.indexOf(bahagian) < 0) throw new Error("Bahagian tidak dikenali.");
  const lock = LockService.getScriptLock(); lock.waitLock(15000);
  try {
    const f = failPbd_(who), data = bacaPbd_(who);
    if (PBD_BAHAGIAN_GANTI.indexOf(bahagian) >= 0) {
      data[bahagian] = bersihPbd_(b.nilai || {});
    } else {
      const item = bersihPbd_(b.nilai || {});
      if (!item || typeof item !== "object" || !/^[\w-]{4,40}$/.test(String(item.id || ""))) throw new Error("Rekod tidak sah.");
      const senarai = Array.isArray(data[bahagian]) ? data[bahagian] : [];
      const lama = senarai.filter(function (x) { return x && x.id === item.id; })[0];
      if (bahagian === "projek") {
        // Gambar baharu (base64, sudah dikecilkan di peranti) disimpan peribadi dalam Drive.
        const simpan = (lama && Array.isArray(lama.gambar) ? lama.gambar : []).filter(function (id) { return (item.gambarKekal || []).indexOf(id) >= 0; });
        (Array.isArray(b.files) ? b.files : []).slice(0, Math.max(0, 6 - simpan.length)).forEach(function (file) {
          const type = String(file && file.type || "").toLowerCase();
          if (["image/jpeg", "image/png", "image/webp"].indexOf(type) < 0) return;
          if (String(file.data || "").length > 3 * 1024 * 1024) throw new Error("Gambar terlalu besar.");
          const blob = Utilities.newBlob(Utilities.base64Decode(file.data), type, "projek-" + item.id + "-" + simpan.length + ".jpg");
          const g = folderGambarPbd_(who).createFile(blob);
          g.setDescription("Gambar projek murid. Sulit.");
          simpan.push(g.getId());
        });
        // Gambar yang dibuang oleh guru dialih ke tong sampah Drive pemilik.
        if (lama && Array.isArray(lama.gambar)) lama.gambar.forEach(function (id) { if (simpan.indexOf(id) < 0) { try { DriveApp.getFileById(id).setTrashed(true); } catch (e) {} } });
        item.gambar = simpan; delete item.gambarKekal;
      }
      const baki = senarai.filter(function (x) { return x && x.id !== item.id; });
      if (!item.padam) baki.push(item);
      else if (bahagian === "projek" && lama && Array.isArray(lama.gambar)) lama.gambar.forEach(function (id) { try { DriveApp.getFileById(id).setTrashed(true); } catch (e) {} });
      data[bahagian] = baki;
    }
    data.dikemaskini = Utilities.formatDate(new Date(), "Asia/Kuala_Lumpur", "yyyy-MM-dd HH:mm");
    f.setContent(JSON.stringify(data));
    return { ok: true, msg: "Disimpan.", data: data };
  } finally { lock.releaseLock(); }
}


/* ---------- Susun Drive ----------
   Semua fail laman disimpan dalam satu folder induk "SKSM Laman Sekolah 2027" dengan subfolder.
   Memindah fail tidak mengubah ID, pautan atau perkongsian, jadi laman terus berfungsi. */
const DRIVE_INDUK = "1HdhbGmOTrS1cCYQkKi7jAmPNjLQrQVR-";
const DRIVE_SUB = {
  sheet: "1G5kGVElYwUkuMFyZT-SdVj0T3EeSNhvT",   // 1 Sheet kandungan laman
  gambar: "13ZTwuDJmZmHYvy_IwUjd62GcPwhshrwe",  // 2 Gambar dan fail dimuat naik
  sulit: "1R5fQ-Li5p4Q8vS7a8AxtGt4gmuOlSM0-",   // 3 Sulit (jangan kongsi)
  panitia: "1LTnumlamp_9f2Ne463xCGYVV8mVDuOeJ", // 4 Fail panitia
  arkib: "1Kco-e75688fOaeV_9CDpSQpCYwlg5I5W"    // 9 Arkib (versi lama)
};
function subDrive_(k) { try { return DriveApp.getFolderById(DRIVE_SUB[k]); } catch (e) { return null; } }
// Letak fail atau folder baharu terus ke subfolder yang betul. Senyap jika folder induk tiada.
function letak_(item, k) { const f = subDrive_(k); if (f && item) { try { item.moveTo(f); } catch (e) {} } }
const SUSUN_DRIVE = {
  sheet: ["14ZOBspBJpthL_yGGKnh3xnCln9J8NlYwn3l9lR61xzU", "1aW8_cb254qBK10UWzHZlgOP9AnsLEMhQsRQez51Ur20",
    "1uaTbA7mx9YMhzYf58j1kBHIsHdi71-mEF1RnLx_xdE0", "12zXwkMj50mNcDR-GwuyCFKqb2r-P1Igu1SxaGX3v9bo",
    "1buhMEkyJGBuSoybff3kj8Nzw36kKypOCnlDC5PmqJl4", "1G5OHxUo8Q6GRDgzkeaE_I02oAtbgZ6bIV2V4n-XgfaU",
    "1WBCVGbZBo6sry9HH8obM3p5aCnVou4RlD6COnalv33c", "1W-nUJ-vNvYiQ9kgEw2NGGRkAUPWH6lLQ7jgdGdhjT4k"],
  gambar: ["1cYq_stY1eYgbLusOyw7hHoFXgSnWNBwl", "1Lpg8DwrQXtyApf7yMbQPcMmEaALSaDaA", "1VB9QGtQQNxYqHYWjeSDoYY5NAe87a1A_",
    "1dEfKRHewK_UyFXJxcwKBJ1a0jfMyT2M3", "1hSpjKJTNaR4EuMAuBY2zt-xTtIldcXEj", "1CaEoU53m1kUxytHSyGd7iI7MuU6OEyg6",
    "1JRZb4RN-7-zQIL5BqhN7WfwVt8_I3CaC", "1UVr79evVf_6nyYzYM_3gfxonklD-fit7", "1xlJLwgrINCz09sSQw93t5uzFHknFtRDs",
    "1NhGqLJFwViv_CU7RlkHMA3fyWnPR1jDs", "1K96HYp3OBXGwAqgXS4wAgVBrBubV-k5g", "1prv4fMiJgbuW3YMB-BohJgBU-mm3clLJ",
    "194Bj2FfVPmiCIsCycRPcnWhJNnC04XzH", "1MFO17LC4RJ7SB0LJZRE23APaGyKGI-8x", "11VaGVSlR8xQYSD4qxbK2q7dcCBu8H2b1",
    "1BVhOImKAyn28-jwFmV8iYBgg4kHctwat"],
  sulit: ["1BSKsvDDyFYPgwgf4sUt0WUH21K3CATCt", "1cOwgWLV5yRjYFONBcax8kcRSn2H8XiOV",
    "1BLmrxgaOe2O75vt03TdAkqAIqdKT7JbY", "1MHjPqb6sGIeC_F9ZofTyt4by0hjoUVqw"],
  panitia: ["1esV9npfWYT6HM8QIezjzkL6ioV3w7yD8"],
  arkib: ["1yaaI3dOvbv3KR4p7nsjLoKlgUauIeOIqDeJeNHv6542lNbxZZIfuhAid", "1iD8JDHslLwBvn_nnVXAf7YizjRYRjqDtn06eUi1NJcU",
    "1ZYoMfkwDPAbhyXqiPCtz33PChLwU4YpZxYH4V2cQkCs", "1nM6-4Hj6sjCi6YVeVjzi7G-twvqmWYABD5Gw8P7tMC0",
    "1msFfEYZV40Zfghb8KF27JA4mqoXp40yQvlonmjP2R7k", "1w4ug6m5TPDZr94ja--3CSc-_1U2xkhnAxMCdbfusxNg",
    "1ES2XSECrHw7CY2AdIYtFzVNkBFYVtFSix6VndtzFuwk", "1F48H20pCJyPglZwvtEcYn5syBK3smvVgIbXa4ADaf98",
    "1lOis4bnX_4WHTbAK1ddmZvgaP0F451ntEMP4NKJ43sU", "1CKNybGvaCfogeD_JzU2EKaRJpsBdN6HGfkNP3YvygGc",
    "1VHjDFp0JkPIn3wOYz9U2HjaTr1whzvusecQ3ZpU-FdE", "1kTwZx8rmd_gbxxpawS6ae0v6dd--YBc5OOmL5p07WV0",
    "1xzDzDg--RMlh6RDhU1iMJcPSO8XHujUYPIro8vU7DTo", "1jha4BX8dAskK_0hJvCKlgdB-Zm6HLm05_G2VK1juF_0",
    "1IqLlehFWOO4Ct3rgvDsdTKcGrJGyPdIjX21a2FhYs6c", "1PcChsftITFyg58ckOfsbUdkFAXXO5rbUnSqgZzV_pGw",
    "1w51JVIpcran4OAZ3hLU57ETZAuUWNQEax7vi4UtpGQQ"]
};
function susunDrive() {
  // Boleh dijalankan dari menu Sheet atau terus dari editor Apps Script (pilih susunDrive, tekan Run).
  const papar = function (m) { Logger.log(m); try { SpreadsheetApp.getUi().alert(m); } catch (e) {} };
  let induk = null;
  try { induk = DriveApp.getFolderById(DRIVE_INDUK); } catch (e) {}
  if (!induk) { papar("Folder \"SKSM Laman Sekolah 2027\" tidak dijumpai dalam Drive."); return; }
  let pindah = 0, sudah = 0, gagal = 0;
  Object.keys(SUSUN_DRIVE).forEach(function (k) {
    const tuju = subDrive_(k);
    if (!tuju) { gagal += SUSUN_DRIVE[k].length; return; }
    SUSUN_DRIVE[k].forEach(function (id) {
      let item = null;
      try { item = DriveApp.getFolderById(id); } catch (e) { try { item = DriveApp.getFileById(id); } catch (e2) {} }
      if (!item) { gagal++; return; }
      try {
        let di = false; const ps = item.getParents();
        while (ps.hasNext()) if (ps.next().getId() === tuju.getId()) di = true;
        if (di) { sudah++; return; }
        item.moveTo(tuju); pindah++;
      } catch (e) { gagal++; }
    });
  });
  papar("Drive disusun.\n\nDipindahkan: " + pindah + "\nSudah di tempatnya: " + sudah + (gagal ? "\nTidak dapat dipindah: " + gagal : "") +
    "\n\nSemua fail laman kini dalam folder \"SKSM Laman Sekolah 2027\". Pautan dan perkongsian tidak berubah.");
}
