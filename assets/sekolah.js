/* Laman utama SK Seri Mendapat: tab unit, peta sekolah, ruang guru dan kandungan dari Google Sheet.
   Semua data di bawah ialah CONTOH. Alat ruang guru menyimpan rekod dalam peranti ini sahaja (localStorage)
   sehingga laman disambungkan ke Google Sheet sekolah melalui Apps Script. */
(function(){
"use strict";
const S=window.SEKOLAH||{};
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const ls=(k,d)=>{try{const v=localStorage.getItem("sksm-"+k);return v?JSON.parse(v):d}catch(e){return d}};
const ss=(k,v)=>{try{localStorage.setItem("sksm-"+k,JSON.stringify(v))}catch(e){}};
const pad=n=>String(n).padStart(2,"0");
const isoD=d=>d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate());
const today=()=>isoD(new Date());
const BULAN=["Jan","Feb","Mac","Apr","Mei","Jun","Jul","Ogo","Sep","Okt","Nov","Dis"];
const HARI=["Ahad","Isnin","Selasa","Rabu","Khamis","Jumaat","Sabtu"];
const fmtD=s=>{if(!s)return"";const d=new Date(s+"T00:00");return isNaN(d)?s:d.getDate()+" "+BULAN[d.getMonth()]+" "+d.getFullYear()};
const LOGO="/gambar/logo.png";
let rnd=1;const seeded=n=>{rnd=n;return()=>{rnd=(rnd*9301+49297)%233280;return rnd/233280}};

/* ---------- Ikon pelekat ---------- */
const K="#1d1a16",W=3;
const I={
 cal:`<rect x="8" y="12" width="46" height="42" rx="7" fill="#fff" stroke="${K}" stroke-width="${W}"/><path d="M8 24h46v-5a7 7 0 0 0-7-7H15a7 7 0 0 0-7 7z" fill="#e0533d" stroke="${K}" stroke-width="${W}"/><path d="M19 7v10M43 7v10" stroke="${K}" stroke-width="4" stroke-linecap="round"/><g fill="${K}"><rect x="15" y="30" width="7" height="6" rx="1.5"/><rect x="27" y="30" width="7" height="6" rx="1.5"/><rect x="15" y="41" width="7" height="6" rx="1.5"/></g><circle cx="45" cy="46" r="11" fill="#3fa45b" stroke="${K}" stroke-width="${W}"/><path d="m40 46 4 4 7-8" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>`,
 clip:`<rect x="12" y="9" width="40" height="49" rx="6" fill="#a9cbe8" stroke="${K}" stroke-width="${W}"/><rect x="18" y="16" width="28" height="36" rx="3" fill="#fff" stroke="${K}" stroke-width="2"/><rect x="23" y="5" width="18" height="9" rx="3" fill="${K}"/><g stroke="${K}" stroke-width="2.6" stroke-linecap="round" fill="none"><path d="m22 24 2.5 2.5 4-4M32 25h10M22 34l2.5 2.5 4-4M32 35h10M22 44l2.5 2.5 4-4M32 45h8"/></g>`,
 whistle:`<rect x="10" y="9" width="38" height="48" rx="6" fill="#a9cbe8" stroke="${K}" stroke-width="${W}"/><rect x="16" y="16" width="26" height="34" rx="3" fill="#fff" stroke="${K}" stroke-width="2"/><rect x="20" y="5" width="18" height="9" rx="3" fill="${K}"/><g stroke="${K}" stroke-width="2.6" stroke-linecap="round"><path d="M21 25h16M21 32h16M21 39h9"/></g><path d="M34 44h14l8-6v8l-6 4" fill="#e0703d" stroke="${K}" stroke-width="${W}" stroke-linejoin="round"/><circle cx="38" cy="50" r="9" fill="#e0703d" stroke="${K}" stroke-width="${W}"/><circle cx="38" cy="50" r="3" fill="#fff" stroke="${K}" stroke-width="2"/>`,
 folder:`<path d="M6 16a5 5 0 0 1 5-5h13l5 6h24a5 5 0 0 1 5 5v4H6z" fill="#f2c14e" stroke="${K}" stroke-width="${W}"/><rect x="5" y="24" width="54" height="32" rx="6" fill="#e0703d" stroke="${K}" stroke-width="${W}"/><path d="M22 40h20" stroke="${K}" stroke-width="3.5" stroke-linecap="round"/>`,
 people:`<circle cx="23" cy="20" r="9" fill="#8a5cf0" stroke="${K}" stroke-width="${W}"/><path d="M6 50c0-11 8-18 17-18s17 7 17 18z" fill="#8a5cf0" stroke="${K}" stroke-width="${W}"/><circle cx="43" cy="24" r="8" fill="#e7c23a" stroke="${K}" stroke-width="${W}"/><path d="M30 52c0-9 6-15 13-15s14 6 14 15z" fill="#e7c23a" stroke="${K}" stroke-width="${W}"/>`,
 tents:`<path d="M4 54 18 26l14 28z" fill="#d8432f" stroke="${K}" stroke-width="${W}" stroke-linejoin="round"/><path d="M20 54 34 20l14 34z" fill="#3fa45b" stroke="${K}" stroke-width="${W}" stroke-linejoin="round"/><path d="M38 54 49 30l11 24z" fill="#3a6fd8" stroke="${K}" stroke-width="${W}" stroke-linejoin="round"/><path d="M34 20V8l8 3-8 3M18 26v-9l6 2-6 2M49 30v-8l6 2-6 2" fill="#fff" stroke="${K}" stroke-width="2"/>`,
 trophy:`<path d="M18 8h28v14a14 14 0 0 1-28 0z" fill="#f2c14e" stroke="${K}" stroke-width="${W}"/><path d="M18 13H9a8 8 0 0 0 9 10M46 13h9a8 8 0 0 1-9 10" fill="none" stroke="${K}" stroke-width="${W}"/><path d="M28 36h8v8h-8z" fill="#f2c14e" stroke="${K}" stroke-width="${W}"/><rect x="18" y="44" width="28" height="12" rx="3" fill="#d8432f" stroke="${K}" stroke-width="${W}"/><path d="m32 13 2.4 4.8 5.3.8-3.9 3.7.9 5.2-4.7-2.5-4.7 2.5.9-5.2-3.9-3.7 5.3-.8z" fill="#fff" stroke="${K}" stroke-width="1.6"/>`,
 plan:`<path d="M12 6h30l10 10v42H12z" fill="#fff" stroke="${K}" stroke-width="${W}" stroke-linejoin="round"/><path d="M42 6v10h10" fill="#f2c14e" stroke="${K}" stroke-width="${W}"/><path d="M18 16h16M18 23h12" stroke="${K}" stroke-width="2.6" stroke-linecap="round"/><path d="M20 50c4-8 10-2 14-8s8-2 10-8" fill="none" stroke="${K}" stroke-width="2.4" stroke-dasharray="3 4"/><circle cx="20" cy="50" r="3.5" fill="#d8432f" stroke="${K}" stroke-width="2"/><path d="M44 34V22l8 3-8 3" fill="#d8432f" stroke="${K}" stroke-width="2"/>`,
 laptop:`<rect x="12" y="10" width="40" height="30" rx="4" fill="#8a5cf0" stroke="${K}" stroke-width="${W}"/><rect x="17" y="15" width="30" height="20" rx="2" fill="#fff"/><path d="m25 21-4 4 4 4M39 21l4 4-4 4M34 19l-4 12" fill="none" stroke="${K}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M6 44h52l-5 9H11z" fill="#7fb7e8" stroke="${K}" stroke-width="${W}" stroke-linejoin="round"/>`,
 medic:`<rect x="8" y="8" width="48" height="48" rx="12" fill="#fff" stroke="${K}" stroke-width="${W}"/><path d="M26 16h12v10h10v12H38v10H26V38H16V26h10z" fill="#e0703d" stroke="${K}" stroke-width="${W}" stroke-linejoin="round"/>`,
 book:`<path d="M32 16c-6-5-16-6-24-4v38c8-2 18-1 24 4 6-5 16-6 24-4V12c-8-2-18-1-24 4z" fill="#fff6cc" stroke="${K}" stroke-width="${W}" stroke-linejoin="round"/><path d="M32 16v38" stroke="${K}" stroke-width="${W}"/><path d="M13 22h13M13 29h13M13 36h13M38 22h13M38 29h13M38 36h13" stroke="${K}" stroke-width="2.2" stroke-linecap="round"/>`,
 drum:`<path d="M14 8l14 18M50 8 36 26" stroke="${K}" stroke-width="3.4" stroke-linecap="round"/><circle cx="14" cy="8" r="4" fill="#8a5cf0" stroke="${K}" stroke-width="2"/><circle cx="50" cy="8" r="4" fill="#8a5cf0" stroke="${K}" stroke-width="2"/><path d="M8 32v14c0 6 11 10 24 10s24-4 24-10V32" fill="#f2c14e" stroke="${K}" stroke-width="${W}"/><ellipse cx="32" cy="32" rx="24" ry="9" fill="#fff" stroke="${K}" stroke-width="${W}"/><path d="M14 40v10M24 43v11M40 43v11M50 40v10" stroke="${K}" stroke-width="2"/>`,
 badge:`<path d="m32 4 6 8 10-2 1 10 9 5-5 9 5 9-9 5-1 10-10-2-6 8-6-8-10 2-1-10-9-5 5-9-5-9 9-5 1-10 10 2z" fill="#7fb7e8" stroke="${K}" stroke-width="${W}" stroke-linejoin="round"/><circle cx="32" cy="34" r="12" fill="#fff" stroke="${K}" stroke-width="2.4"/><path d="m26 34 4 4 8-8" fill="none" stroke="${K}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`,
 masks:`<path d="M6 12c8 4 18 4 26 0v14c0 10-6 17-13 17S6 36 6 26z" fill="#f2c14e" stroke="${K}" stroke-width="${W}"/><path d="M12 22h4M22 22h4M12 31c4 4 10 4 14 0" fill="none" stroke="${K}" stroke-width="2.6" stroke-linecap="round"/><path d="M32 22c8 4 18 4 26 0v14c0 10-6 17-13 17s-13-7-13-17z" fill="#a46ce0" stroke="${K}" stroke-width="${W}"/><path d="M38 32h4M48 32h4M39 45c4-4 10-4 14 0" fill="none" stroke="${K}" stroke-width="2.6" stroke-linecap="round"/>`,
 chess:`<path d="M20 22h24l-4 22H24z" fill="#2a2620" stroke="${K}" stroke-width="${W}"/><path d="m18 10 6 8 8-10 8 10 6-8v12H18z" fill="#2a2620" stroke="${K}" stroke-width="${W}" stroke-linejoin="round"/><g fill="#f2c14e"><circle cx="18" cy="10" r="2.5"/><circle cx="32" cy="8" r="2.5"/><circle cx="46" cy="10" r="2.5"/></g><rect x="14" y="44" width="36" height="10" rx="3" fill="#f2c14e" stroke="${K}" stroke-width="${W}"/>`,
 ball:`<circle cx="32" cy="32" r="24" fill="#e0703d" stroke="${K}" stroke-width="${W}"/><path d="M8 32h48M32 8v48M14 14c10 8 10 28 0 36M50 14c-10 8-10 28 0 36" fill="none" stroke="${K}" stroke-width="2.6"/>`,
 soccer:`<circle cx="32" cy="32" r="24" fill="#fff" stroke="${K}" stroke-width="${W}"/><path d="m32 22 9 6-3 11h-12l-3-11z" fill="${K}"/><path d="M32 8v14M41 28l13-5M38 39l8 11M26 39l-8 11M23 28l-13-5" stroke="${K}" stroke-width="2.4"/>`,
 net:`<ellipse cx="30" cy="12" rx="20" ry="6" fill="#e0703d" stroke="${K}" stroke-width="${W}"/><path d="M10 12l6 26h28l6-26M18 14l6 24M30 18v20M42 14l-6 24M13 24h34M15 32h30" fill="none" stroke="${K}" stroke-width="2"/><circle cx="44" cy="46" r="11" fill="#a46ce0" stroke="${K}" stroke-width="${W}"/><path d="M33 46h22M44 35v22" stroke="${K}" stroke-width="2"/>`,
 shield:`<path d="M32 4 54 12v18c0 14-10 24-22 30C20 54 10 44 10 30V12z" fill="#d8432f" stroke="${K}" stroke-width="${W}" stroke-linejoin="round"/><path d="M32 12 46 17v13c0 9-6 16-14 20-8-4-14-11-14-20V17z" fill="#2f7a43" stroke="${K}" stroke-width="2"/><path d="m32 20 3 6 6 1-4 4 1 6-6-3-6 3 1-6-4-4 6-1z" fill="#f2c14e" stroke="${K}" stroke-width="1.6"/>`,
 emblem:`<circle cx="32" cy="28" r="22" fill="#2f7a43" stroke="${K}" stroke-width="${W}"/><circle cx="32" cy="28" r="14" fill="#f6eac0" stroke="${K}" stroke-width="2"/><path d="M8 46c10 6 38 6 48 0l-4 10c-10 4-30 4-40 0z" fill="#e88bb0" stroke="${K}" stroke-width="${W}" stroke-linejoin="round"/><path d="M26 28c2-5 10-5 12 0-2 5-10 5-12 0z" fill="#2f7a43"/>`,
 scout:`<circle cx="32" cy="32" r="25" fill="#f6eac0" stroke="${K}" stroke-width="${W}"/><circle cx="32" cy="32" r="20" fill="none" stroke="#c9a33a" stroke-width="3" stroke-dasharray="2 3"/><path d="M32 12c-5 6-5 12 0 16 5-4 5-10 0-16zM20 22c2 8 7 10 12 8-1-6-6-10-12-8zM44 22c-2 8-7 10-12 8 1-6 6-10 12-8z" fill="#d8432f" stroke="${K}" stroke-width="2"/><path d="M22 40c6 6 14 6 20 0" fill="none" stroke="#f2c14e" stroke-width="4" stroke-linecap="round"/><path d="M27 46c3 3 7 3 10 0" fill="none" stroke="${K}" stroke-width="2.4"/>`,
 pin:`<path d="M32 4C20 4 12 13 12 24c0 15 20 34 20 34s20-19 20-34C52 13 44 4 32 4z" fill="#c44a35" stroke="${K}" stroke-width="${W}"/><circle cx="32" cy="24" r="8" fill="#fff" stroke="${K}" stroke-width="${W}"/>`,
 phone:`<rect x="16" y="4" width="32" height="56" rx="8" fill="#5fae7a" stroke="${K}" stroke-width="${W}" transform="rotate(-10 32 32)"/><rect x="21" y="12" width="22" height="34" rx="3" fill="#fff" stroke="${K}" stroke-width="2" transform="rotate(-10 32 32)"/><path d="M27 22c0 8 6 14 12 15l2-4-4-2-2 2c-2-1-4-3-5-5l2-2-2-4z" fill="#f2c14e" stroke="${K}" stroke-width="1.8" stroke-linejoin="round"/><circle cx="35" cy="51" r="2.5" fill="${K}"/>`,
 mail:`<rect x="6" y="16" width="48" height="34" rx="6" fill="#7fb7e8" stroke="${K}" stroke-width="${W}"/><path d="m8 19 22 17 22-17" fill="none" stroke="${K}" stroke-width="${W}" stroke-linejoin="round"/><circle cx="52" cy="14" r="8" fill="#f2c14e" stroke="${K}" stroke-width="${W}"/><path d="M52 10v4M52 17v.5" stroke="${K}" stroke-width="2.6" stroke-linecap="round"/>`,
 music:`<path d="M24 46V14l28-6v30" fill="none" stroke="${K}" stroke-width="4" stroke-linejoin="round"/><path d="M24 14l28-6v8l-28 6z" fill="#f2c14e" stroke="${K}" stroke-width="${W}" stroke-linejoin="round"/><ellipse cx="17" cy="47" rx="9" ry="7" fill="#d8432f" stroke="${K}" stroke-width="${W}"/><ellipse cx="45" cy="39" rx="9" ry="7" fill="#d8432f" stroke="${K}" stroke-width="${W}"/>`,
 table:`<rect x="6" y="10" width="52" height="44" rx="6" fill="#fff" stroke="${K}" stroke-width="${W}"/><path d="M6 22h52M6 33h52M6 44h52M20 10v44M33 10v44M46 10v44" stroke="${K}" stroke-width="2"/><rect x="6" y="10" width="52" height="12" rx="6" fill="#3a6fd8" stroke="${K}" stroke-width="${W}"/><rect x="21" y="23" width="11" height="9" fill="#f2c14e"/><rect x="34" y="34" width="11" height="9" fill="#e0703d"/>`,
 bulb:`<path d="M32 6a18 18 0 0 0-10 33v7h20v-7A18 18 0 0 0 32 6z" fill="#f2c14e" stroke="${K}" stroke-width="${W}"/><path d="M24 50h16M26 56h12" stroke="${K}" stroke-width="3.4" stroke-linecap="round"/><path d="M26 26c2-5 6-8 11-8" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`,
 books:`<rect x="8" y="14" width="12" height="42" rx="2" fill="#3a6fd8" stroke="${K}" stroke-width="${W}"/><rect x="20" y="8" width="12" height="48" rx="2" fill="#d8432f" stroke="${K}" stroke-width="${W}"/><path d="m34 16 11-3 11 41-11 3z" fill="#3fa45b" stroke="${K}" stroke-width="${W}" stroke-linejoin="round"/><path d="M11 22h6M23 16h6M23 48h6M11 48h6" stroke="#fff" stroke-width="2.4"/>`,
 heart:`<path d="M32 54S8 40 8 22a12 12 0 0 1 24-4 12 12 0 0 1 24 4c0 18-24 32-24 32z" fill="#e88bb0" stroke="${K}" stroke-width="${W}" stroke-linejoin="round"/><path d="M18 22a6 6 0 0 1 6-6" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`,
 puzzle:`<path d="M8 20h14a6 6 0 1 1 10 0h14v12a6 6 0 1 1 0 10v14H32a6 6 0 1 0-10 0H8V42a6 6 0 1 0 0-10z" fill="#7fb7e8" stroke="${K}" stroke-width="${W}" stroke-linejoin="round"/>`,
 lock:`<rect x="12" y="28" width="40" height="28" rx="7" fill="#f2c14e" stroke="${K}" stroke-width="${W}"/><path d="M20 28v-8a12 12 0 0 1 24 0v8" fill="none" stroke="${K}" stroke-width="${W}"/><circle cx="32" cy="40" r="4" fill="${K}"/><path d="M32 42v6" stroke="${K}" stroke-width="3"/>`
};
const ic=(n,cls="stk")=>`<span class="${cls}" aria-hidden="true"><svg viewBox="0 0 64 64">${I[n]||I.clip}</svg></span>`;

/* ---------- Data contoh ---------- */
const D0={
 nama:"Sekolah Kebangsaan Seri Mendapat",pendek:"SK Seri Mendapat",
/* Pentadbir dan data enrolmen: dari papan pemuka lama sekolah (data 5 Mac 2026). Tambah foto:"/gambar/pentadbir/nama.png" untuk guna gambar sebenar. */
 PIMPINAN:{
  gb:{jawatan:"Guru Besar",nama:"Hajah Khairani binti Salim",pendek:"Hajah Khairani",foto:"/gambar/pentadbir/gb.webp",gaya:"tudung",warna:"#1f2a44",tudung:"#c8463a"},
  pkp:{jawatan:"PK Pentadbiran",nama:"Puan Maziah binti Mazlan",pendek:"Puan Maziah",foto:"/gambar/pentadbir/gpk-pentadbiran.webp",gaya:"tudung",warna:"#2f3a4a",tudung:"#e0533d"},
  pkhem:{jawatan:"PK Hal Ehwal Murid",nama:"Puan Norjarina binti Taijulddin",pendek:"Puan Norjarina",foto:"/gambar/pentadbir/gpk-hem.webp",gaya:"tudung",warna:"#2b3350",tudung:"#d9506a"},
  pkk:{jawatan:"PK Kokurikulum",nama:"Encik Muhd Faiq bin Suhaimi",pendek:"Encik Faiq",foto:"/gambar/pentadbir/gpk-koko.webp",skala:.74,gaya:"lelaki",warna:"#30343c",cermin:1},
  ppki:{jawatan:"Penyelaras PPKI",nama:"Puan Siti Sawiyah binti Abd Gani",pendek:"Puan Siti Sawiyah",foto:"/gambar/pentadbir/ppki.webp",gaya:"tudung",warna:"#3b2f55",tudung:"#7b57b8"}
 },
 TAB:{
  pendkhas:{nama:"Pend. Khas",unit:"Pendidikan Khas (PPKI)",kru:["pkhem","pkp","ppki","gb","pkk"]},
  hem:{nama:"HEM",unit:"Hal Ehwal Murid",kru:["pkk","gb","pkhem","pkp","ppki"]},
  utama:{nama:"Utama",unit:"Utama",kru:["pkk","pkp","gb","pkhem","ppki"]},
  kurikulum:{nama:"Kurikulum",unit:"Kurikulum",kru:["pkhem","gb","pkp","pkk","ppki"]},
  kokurikulum:{nama:"Kokurikulum",unit:"Kokurikulum",kru:["pkhem","pkp","pkk","gb","ppki"]}
 },
 KELAS:["Prasekolah","1 Ibnu Sina","1 Ibnu Nafis","2 Ibnu Bajjah","3 Ibnu Sirin","4 Ibnu Khaldun","5 Ibnu Battuta","6 Ibnu Arabi","6 Ibnu Rusyd","PPKI Al-Farabi","PPKI Al-Biruni"],
 ENROL:{"Prasekolah":25,"1 Ibnu Sina":35,"2 Ibnu Bajjah":19,"2 Ibnu Nafis":19,"3 Ibnu Sirin":36,"4 Ibnu Khaldun":32,"5 Ibnu Arabi":17,"5 Ibnu Battuta":21,"6 Ibnu Rusyd":30,"PPKI Al-Farabi":9,"PPKI Al-Biruni":7},
 HADIR_LEWAT:"08:00",
 UNIT:{
  "Unit Beruniform":{c:"u-uniform",w:"#5b40c4",u:[["Tunas Kadet Remaja Sekolah","shield","TKRS",[15,15,6,"",36]],["Pergerakan Puteri Islam Malaysia","emblem","Puteri Islam",[5,13,17,"",35]],["Pengakap","scout","Pengakap",[12,9,9,"",37]]]},
  "Kelab & Persatuan":{c:"u-kelab",w:"#4a74cc",u:[["Kelab Bahasa","book","Bahasa"],["Kelab STEM & Doktor Muda","medic","STEM & Doktor Muda"],["Kelab Alam Sekitar","bulb","Alam Sekitar"],["Kelab Pencegahan Jenayah (KPJ)","badge","Pencegahan Jenayah"],["Kelab Pendidikan Islam","heart","Pendidikan Islam"]]},
  "Sukan & Permainan":{c:"u-sukan",w:"#d9634f",u:[["Bola Tampar","ball","Bola Tampar"],["Bola Jaring","net","Bola Jaring"],["Catur dan Stacking","chess","Catur dan Stacking"]]}
 },
 RUMAH:[["Merah","hm"],["Biru","hb"],["Kuning","hk"]],
 PANITIA:[["Matematik","/matematik/","π","MathSemenda"],["Reka Bentuk dan Teknologi","/rbt/","⚙","RBT Semenda"],["Bahasa Melayu"],["Bahasa Inggeris"],["Sains"],["Pendidikan Islam"],["Pendidikan Moral"],["Sejarah"],["Pendidikan Jasmani dan Kesihatan"],["Pendidikan Seni Visual"],["Muzik"],["Bahasa Arab"]],
 /* Peta: koordinat dalam kotak 600 x 380. Susun atur ini CONTOH, bukan pelan sebenar. */
 PETA:[
  {"id": "A", "nama": "Blok A", "ket": "Pejabat, bilik guru, bilik mesyuarat dan bilik khas", "w": "#e8822e", "pts": ["282,152 660,322 620,412 245,250"], "lx": 452, "ly": 282, "tingkat": [["Tingkat 1", [["Stor", "b", 1.4], ["Tangga", "l", 1], ["Pejabat Sekolah", "b", 2, "Pejabat"], ["Laluan", "l", 1], ["Bilik Guru", "b", 3], ["Bilik Pemulihan", "b", 2], ["Tangga", "l", 1], ["Tandas", "t", 1]]], ["Tingkat 2", [["Bilik j-QAF", "b", 1.4], ["Tangga", "l", 1], ["Kelas", "k", 1.6], ["Laluan", "l", 1], ["Bilik SPBT", "b", 1.5], ["Bilik Mesyuarat", "b", 2], ["Bilik Bimbingan dan Kaunseling", "b", 2, "Bilik B&K"], ["Tangga", "l", 1], ["Tandas", "t", 1]]]]},
  {"id": "B", "nama": "Blok B", "ket": "Tahun 1, 2 dan 6, makmal, perpustakaan", "w": "#2f86d6", "pts": ["395,355 820,555 770,675 360,505"], "lx": 590, "ly": 515, "tingkat": [["Tingkat 1", [["Tandas", "t", 1], ["Stor Sukan", "b", 1.2], ["Tangga", "l", 1], ["Bilik Seni", "b", 2.4], ["Bilik Sains", "b", 1.2], ["Bilik RBT (Bengkel RBT)", "b", 2.4, "Bilik RBT"], ["Tangga", "l", 1]]], ["Tingkat 2", [["Tandas", "t", 1], ["Tangga", "l", 1], ["1 Ibnu Sina", "k", 1.6], ["1 Ibnu Nafis", "k", 1.6], ["2 Ibnu Bajjah", "k", 1.6], ["6 Ibnu Rusyd", "k", 1.6], ["6 Ibnu Arabi", "k", 1.6], ["Tangga", "l", 1]]], ["Tingkat 3", [["Tandas", "t", 1], ["Tangga", "l", 1], ["Bilik Muzik", "b", 1.6], ["Perpustakaan (Pusat Sumber)", "b", 3, "Perpustakaan"], ["Bilik Tayang", "b", 3], ["Tangga", "l", 1]]]]},
  {"id": "C", "nama": "Blok C", "ket": "Makmal Komputer", "w": "#2e9e4f", "pts": ["260,282 375,340 320,440 205,385"], "lx": 290, "ly": 361, "tingkat": [["Tingkat 1", [["Makmal Komputer", "b", 3]]]]},
  {"id": "D", "nama": "Blok D", "ket": "Tahun 3, 4 dan 5, Dewan Syura, PPKI dan PPA", "w": "#a259c9", "pts": ["105,415 335,530 295,605 75,490", "385,540 595,645 550,725 360,615", "595,660 645,685 615,750 565,725"], "lx": 205, "ly": 510, "tingkat": [["Tingkat 1", [["Stor", "b", 1], ["4 Ibnu Khaldun", "k", 2], ["Dewan Syura", "b", 2.4], ["Kelas PPKI", "k", 1.6, "PPKI"], ["Kelas PPKI", "k", 1.6, "PPKI"], ["PPA Sekolah", "b", 1.6, "PPA"]]], ["Tingkat 2", [["3 Ibnu Sirin", "k", 2], ["5 Ibnu Battuta", "k", 2], ["Tangga", "l", 1], ["Kelas PPKI", "k", 1.6, "PPKI"], ["Tandas", "t", 1]]]]},
  {"id": "K", "nama": "Kantin", "ket": "Kantin sekolah", "w": "#d39a2c", "pts": ["755,288 848,338 755,520 665,475"], "lx": 757, "ly": 405, "tingkat": [["Tingkat 1", [["Kantin Sekolah", "b", 3]]]]},
  {"id": "S", "nama": "Surau", "ket": "Surau sekolah", "w": "#1f9a7a", "pts": ["885,425 975,460 965,550 865,520"], "lx": 920, "ly": 488, "tingkat": [["Tingkat 1", [["Surau", "b", 2]]]]},
  {"id": "J", "nama": "Garaj Kereta", "ket": "Garaj kereta guru", "w": "#5b7896", "pts": ["312,50 520,145 500,182 295,88"], "lx": 405, "ly": 116, "tingkat": [["Tingkat 1", [["Garaj Kereta", "b", 3]]]]},
  {"id": "G", "nama": "Pengawal", "ket": "Pondok pengawal di pintu masuk", "w": "#6b6f7a", "pts": ["530,125 575,145 565,170 520,152"], "lx": 548, "ly": 180, "tingkat": [["Tingkat 1", [["Pondok Pengawal", "b", 2]]]]}
 ],
 IDEA:{
  umum:[["Galeri berjalan","Murid tampal hasil kerja di dinding, kumpulan lain beri bintang dan satu soalan."],["Keluar tiket","Murid jawab satu soalan pada kertas kecil sebelum keluar kelas."],["Berpusing mencari jawapan","Letak 6 soalan di sekeliling kelas, murid bergerak dalam kumpulan dan rekod jawapan."],["Pertandingan kuiz papan putih","Kumpulan tunjuk jawapan pada papan putih mini serentak."],["Peta minda bersama","Satu kertas mahjong setiap kumpulan, setiap ahli tambah satu cabang."],["Main peranan","Murid lakonkan situasi sebenar berkaitan topik selama 2 minit."],["Think-pair-share","Fikir sendiri 1 minit, bincang berpasangan, kongsi dengan kelas."],["Lawatan maya","Tayang gambar atau video tempat sebenar, murid catat 3 perkara baharu."]],
  Matematik:[["Kedai mini","Murid jual beli barang dengan wang mainan untuk latih tambah dan baki."],["Bingo sifir","Kad bingo dengan hasil darab, guru sebut soalan."],["Ukur kelas","Ukur meja, pintu dan papan dengan pembaris dan rekod dalam jadual."]],
  Sains:[["Eksperimen 5 minit","Satu eksperimen ringkas, murid ramal dahulu sebelum melihat hasil."],["Jurnal alam","Murid lukis dan catat satu tumbuhan di kawasan sekolah."]],
  "Bahasa Melayu":[["Cerita bersambung","Setiap murid tambah satu ayat kepada cerita kelas."],["Kotak perkataan","Cabut 3 perkataan dan bina ayat yang lucu."]],
  "Bahasa Inggeris":[["Word hunt","Murid cari perkataan Inggeris di sekitar sekolah."],["Show and tell","Bawa satu barang dan terangkan dalam 3 ayat."]],
  "Reka Bentuk dan Teknologi":[["Cabaran menara straw","Bina menara tertinggi dengan 20 straw dan pita."],["Reka semula","Murid lakar penambahbaikan untuk satu barang harian."]]
 },
};
const C=Object.assign({},D0,S.data||{});

/* ---------- Orang (ilustrasi pentadbir) ---------- */
function orang(p){
 if(p.foto)return`<img src="${esc(p.foto)}" alt="${esc(p.nama||p.jawatan)}"${p.skala?` style="width:${p.skala*100}%;margin:0 auto"`:""} draggable="false">`;
 const kulit=p.kulit||"#c98f6b",b=p.warna||"#2b3350";
 let kepala;
 if(p.gaya==="tudung"){
  const t=p.tudung||"#c8463a";
  kepala=`<path d="M100 32c-34 0-52 26-50 60 1 20 6 36 4 52l92 0c-2-16 3-32 4-52 2-34-16-60-50-60z" fill="${t}"/><ellipse cx="100" cy="92" rx="30" ry="36" fill="${kulit}"/><path d="M68 74c6-24 58-28 64 0-12-10-52-10-64 0z" fill="${t}"/>`;
 }else{
  kepala=`<rect x="88" y="118" width="24" height="20" fill="${kulit}"/><ellipse cx="100" cy="88" rx="32" ry="38" fill="${kulit}"/><ellipse cx="68" cy="92" rx="6" ry="9" fill="${kulit}"/><ellipse cx="132" cy="92" rx="6" ry="9" fill="${kulit}"/>`+
  (p.gaya==="songkok"?`<path d="M68 70V48c8-6 56-6 64 0v22c-18-6-46-6-64 0z" fill="#1d1a16"/>`:`<path d="M68 76c-2-30 14-44 34-44s34 12 32 42c-6-14-14-20-32-20s-28 6-34 22z" fill="#2a1f19"/>`)+
  (p.gaya==="lelaki"?`<path d="M84 112c10 6 22 6 32 0" stroke="#2a1f19" stroke-width="5" fill="none" stroke-linecap="round"/>`:"");
 }
 const muka=`<circle cx="88" cy="92" r="4" fill="#1d1a16"/><circle cx="112" cy="92" r="4" fill="#1d1a16"/><path d="M89 108c7 6 15 6 22 0" stroke="#7a3b2a" stroke-width="3.5" fill="none" stroke-linecap="round"/>`+(p.cermin?`<g fill="none" stroke="#1d1a16" stroke-width="3"><circle cx="88" cy="92" r="10"/><circle cx="112" cy="92" r="10"/><path d="M98 92h4"/></g>`:"");
 const badan=`<path d="M30 260c0-62 26-104 70-110 44 6 70 48 70 110z" fill="${b}"/><path d="M84 148l16 40 16-40z" fill="#fff"/>`+(p.gaya==="tudung"?"":`<path d="M100 158l-6 6 6 46 6-46z" fill="#c8463a"/>`)+`<rect x="122" y="188" width="22" height="8" rx="2" fill="#e9e4da"/><path d="M84 148 70 210M116 148l14 62" stroke="rgba(0,0,0,.18)" stroke-width="4"/>`;
 return`<svg viewBox="0 0 200 260" role="img" aria-label="${esc(p.jawatan)}">${badan}${kepala}${muka}</svg>`;
}

/* ---------- Bangunan hero ---------- */
function bangunan(){
 let win="";for(let i=0;i<12;i++){const x=40+i*98;if(i===5||i===6)continue;win+=`<g><rect x="${x}" y="122" width="58" height="34" rx="4" fill="#fdfbf5" stroke="#5a3a1c" stroke-width="2"/><path d="M${x+6} 130h46M${x+6} 138h46M${x+6} 146h46" stroke="#cfc6b6" stroke-width="2"/><rect x="${x}" y="196" width="58" height="34" rx="4" fill="#fdfbf5" stroke="#5a3a1c" stroke-width="2"/><path d="M${x+6} 204h46M${x+6} 212h46M${x+6} 220h46" stroke="#cfc6b6" stroke-width="2"/></g>`}
 /* Bendera berkibar: bendera dipotong kepada jalur menegak, setiap jalur beralun sedikit lewat daripada jalur sebelumnya */
 const NK=31,WK=62/NK;
 const kibarDef=`<defs>${Array.from({length:NK},(_,i)=>`<clipPath id="kbs${i}"><rect x="${(i*WK-.35).toFixed(2)}" y="-6" width="${(WK+.7).toFixed(2)}" height="50"/></clipPath>`).join("")}</defs>`;
 const flag=(x,body,k)=>`<rect x="${x}" y="30" width="4" height="150" fill="#e8e4dc"/><circle cx="${x+2}" cy="29" r="3.2" fill="#f2c94c"/><g class="kibar" transform="translate(${x+4} 34)">${Array.from({length:NK},(_,i)=>{const a=(.2+i*.075).toFixed(2),d=(-(i*.042+k*.37)).toFixed(3);return`<g class="kbj" style="--a:${a};animation-delay:${d}s"><g clip-path="url(#kbs${i})">${body}</g><rect class="kbl" x="${(i*WK).toFixed(2)}" y="0" width="${WK.toFixed(2)}" height="38" style="animation-delay:${d}s"/></g>`}).join("")}</g>`;
 /* Jalur Gemilang: 14 jalur merah putih, bulan sabit dan bintang pecah 14 */
 const SH=38/14,bintang=(cx,cy,R,r)=>{let d="";for(let i=0;i<28;i++){const a=-Math.PI/2+i*Math.PI/14,q=i%2?r:R;d+=(i?"L":"M")+(cx+q*Math.cos(a)).toFixed(2)+" "+(cy+q*Math.sin(a)).toFixed(2)}return d+"Z"};
 const my=`<rect width="62" height="38" fill="#fff"/>${[0,2,4,6,8,10,12].map(i=>`<rect y="${(i*SH).toFixed(2)}" width="62" height="${SH.toFixed(2)}" fill="#cc0001"/>`).join("")}<rect width="31" height="${(SH*8).toFixed(2)}" fill="#010066"/><circle cx="11.5" cy="10.86" r="7.2" fill="#fc0"/><circle cx="13.8" cy="10.86" r="6.1" fill="#010066"/><path d="${bintang(23.4,10.86,6.2,2.6)}" fill="#fc0"/>`;
 const mlk=`<rect width="62" height="38" fill="#fff"/><rect width="62" height="19" fill="#d22f2f"/><rect width="31" height="19" fill="#1c2a7a"/><circle cx="14" cy="9.5" r="5" fill="#f6c600"/><circle cx="16" cy="9.5" r="4.2" fill="#1c2a7a"/><path d="m24 5 1 3h3l-2.4 1.8 1 3-2.6-1.8-2.6 1.8 1-3L20 8h3z" fill="#f6c600"/>`;
 const sek=`<rect width="62" height="38" fill="#2f55b8"/><rect y="13" width="62" height="12" fill="#ffd84d"/><image href="${LOGO}" x="22" y="7" width="18" height="24"/>`;
 return`<svg class="bld" viewBox="0 0 1200 300" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
 <rect x="0" y="96" width="1200" height="12" class="b2"/>
 <rect x="10" y="108" width="1180" height="60" class="b1"/><rect x="10" y="168" width="1180" height="14" class="b2"/>
 <rect x="10" y="182" width="1180" height="60" class="b1"/><rect x="10" y="242" width="1180" height="10" class="b2"/>
 ${win}
 <rect x="0" y="252" width="1200" height="48" fill="#cdbfa6"/><rect x="0" y="252" width="1200" height="6" fill="#b5a68a"/>
 ${[110,300,900,1090].map(x=>`<rect x="${x}" y="262" width="80" height="14" rx="3" fill="#8aa0c8" opacity=".7"/>`).join("")}
 <g><rect x="470" y="112" width="260" height="92" rx="10" fill="#f7efe0" stroke="#5a3a1c" stroke-width="3"/><image href="${LOGO}" x="486" y="124" width="52" height="56"/><text x="638" y="156" text-anchor="middle" font-family="Plus Jakarta Sans,sans-serif" font-weight="800" font-size="25" fill="#3b2412">SK SERI</text><text x="638" y="186" text-anchor="middle" font-family="Plus Jakarta Sans,sans-serif" font-weight="800" font-size="25" fill="#3b2412">MENDAPAT</text></g>
 <rect x="520" y="208" width="160" height="16" rx="3" fill="#3b2412"/><text x="600" y="220" text-anchor="middle" font-family="sans-serif" font-size="10" font-weight="700" fill="#f7efe0" letter-spacing="2">RAJIN USAHA</text>
 <rect x="236" y="104" width="76" height="14" rx="2" fill="#7a2e2a"/><text x="274" y="114" text-anchor="middle" font-size="8" font-family="sans-serif" font-weight="700" fill="#fff">BILIK GURU</text>
 <rect x="888" y="104" width="84" height="14" rx="2" fill="#7a2e2a"/><text x="930" y="114" text-anchor="middle" font-size="8" font-family="sans-serif" font-weight="700" fill="#fff">PUSAT SUMBER</text>
 ${kibarDef}${flag(520,mlk,0)}${flag(590,my,1)}${flag(660,sek,2)}
</svg>`;
}

/* ---------- Tab ---------- */
let TAB="utama";
function kru(id){
 const t=C.TAB[id],el=$("#crew");if(!t||!el)return;
 const n=t.kru.length,mid=Math.floor(n/2);
 el.innerHTML=t.kru.map((k,i)=>{const p=C.PIMPINAN[k]||{};return`<div class="p${i===mid?" lead":""}" data-k="${k}" role="button" aria-label="${esc((p.nama||p.jawatan||"")+", "+(p.jawatan||""))}" style="animation-delay:${Math.abs(i-mid)*.08}s" tabindex="0">${orang(p)}<div class="tag"><b>${esc(p.pendek||p.nama||p.jawatan)}</b><span>${esc(p.nama?p.jawatan:"Nama akan diisi")}</span></div></div>`}).join("");
}
/* Barisan pentadbir: hanya kawasan orang (bukan ruang lutsinar gambar) boleh dihalakan atau ditekan */
const ALFA={};
function alfa(img){const k=img.currentSrc||img.src;if(ALFA[k]!==undefined)return ALFA[k];if(!img.complete||!img.naturalWidth)return null;
 try{const w=Math.min(img.naturalWidth,260),h=Math.round(img.naturalHeight*w/img.naturalWidth),c=document.createElement("canvas");c.width=w;c.height=h;const x=c.getContext("2d");x.drawImage(img,0,0,w,h);ALFA[k]={w,h,d:x.getImageData(0,0,w,h).data}}catch(e){ALFA[k]=false}return ALFA[k]}
function kenaOrang(p,X,Y){const m=$("img,svg",p);if(!m)return false;const r=m.getBoundingClientRect();if(X<r.left||X>r.right||Y<r.top||Y>r.bottom)return false;
 if(m.tagName!=="IMG")return true;const a=alfa(m);if(!a)return a===false;const px=Math.floor((X-r.left)/r.width*a.w),py=Math.floor((Y-r.top)/r.height*a.h);return a.d[(py*a.w+px)*4+3]>40}
function crewInit(){const el=$("#crew");if(!el)return;
 const zon=p=>p.classList.contains("lead")?3:(+getComputedStyle(p).zIndex||1);
 const cari=(X,Y)=>{const ps=$$(".p",el).map((p,i)=>({p,i,z:zon(p)})).sort((a,b)=>b.z-a.z||b.i-a.i);for(const o of ps)if(kenaOrang(o.p,X,Y))return o.p;return null};
 const set=p=>{$$(".p",el).forEach(x=>x.classList.toggle("on",x===p));el.classList.toggle("has-on",!!p);el.classList.toggle("ptr",!!p)};
 el.addEventListener("pointermove",e=>{if(e.pointerType==="mouse")set(cari(e.clientX,e.clientY))});
 el.addEventListener("pointerleave",e=>{if(e.pointerType==="mouse")set(null)});
 const ke=p=>{const k=p&&p.dataset.k,id=Object.keys(C.TAB).find(t=>{const r=C.TAB[t].kru;return r[Math.floor(r.length/2)]===k});if(id&&id!==TAB){setTab(id);const tb=$(".tabs"),bt=$(`.tabs [data-tab="${id}"]`);if(tb&&bt)tb.scrollTo?.({left:bt.offsetLeft-(tb.clientWidth-bt.offsetWidth)/2,behavior:"smooth"})}};
 el.addEventListener("click",e=>{const p=cari(e.clientX,e.clientY);set(p);if(p)ke(p)});
 el.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){const p=e.target.closest(".p");if(p){e.preventDefault();ke(p)}}});
 document.addEventListener("click",e=>{if(!el.contains(e.target))set(null)});
 el.addEventListener("focusin",e=>{const p=e.target.closest(".p");if(p)set(p)});el.addEventListener("focusout",()=>set(null));
}
function setTab(id,scroll){
 if(!C.TAB[id])id="utama";TAB=id;
 document.body.className=document.body.className.replace(/\bt-\S+/g,"").trim()+" t-"+id;
 $$(".tabs button").forEach(b=>b.setAttribute("aria-selected",b.dataset.tab===id?"true":"false"));
 $$(".panel").forEach(p=>p.hidden=p.dataset.panel!==id);
 kru(id);
 if(id!=="utama"){renderRuang(id);laguStop()}
 const want=id==="utama"?"":"#"+id;if(location.hash!==want&&!(id==="utama"&&!C.TAB[location.hash.slice(1)]))history.replaceState(null,"",location.pathname+location.search+want);
 if(scroll){const t=$("#tabs");window.scrollTo({top:t.getBoundingClientRect().top+scrollY-80,behavior:"smooth"})}
 reveal();
}

/* ---------- Ruang guru setiap unit ---------- */
const TOOLS={
 hem:[["laman","Kemas kini laman","Siarkan berita, acara, pengumuman segera, pencapaian dan video ke laman dan TV.","plan"],["hadir","Kehadiran Harian Murid","Rekod murid tidak hadir setiap kelas, terus ke papan pemuka.","cal"],["bertugas","Laporan Guru Bertugas","Laporan harian guru bertugas minggu berkenaan.","whistle"],["opr","One Page Report","Laporan program satu halaman, siap PDF.","clip"],["disiplin","Laporan Disiplin","Rekod kes disiplin dan tindakan susulan.","shield",1],["pelan","Pelan Operasi","Akan datang.","plan",1]],
 kurikulum:[["laman","Kemas kini laman","Siarkan berita, acara, pengumuman segera, pencapaian dan video ke laman dan TV.","plan"],["panitia","Fail Panitia","Semua panitia mata pelajaran, sekali tekan.","books"],["jadual","Jadual Waktu Kelas","Jadual waktu setiap kelas.","table"],["idea","Cadangan Aktiviti PdP","Malas fikir aktiviti? Dapatkan cadangan segera.","bulb"],["opr","One Page Report","Laporan program satu halaman, siap PDF.","clip"],["pbd","Perkembangan Murid","Rekod TP, tugasan, projek dan pelaporan keseluruhan murid, siap PDF.","trophy"],["pelan","Pelan Operasi","Akan datang.","plan",1]],
 kokurikulum:[["laman","Kemas kini laman","Siarkan berita, acara, pengumuman segera, pencapaian dan video ke laman dan TV.","plan"],["opr","One Page Report","Laporan program satu halaman, siap PDF.","clip"],["failunit","Fail Laporan Unit","Edit terus dan muat turun PDF.","folder"],["perjumpaan","Laporan Perjumpaan","Rekod perjumpaan mingguan unit.","cal"],["ahli","Nama Ahli Unit","Bilangan ahli setiap unit mengikut tahun.","people"],["rumah","Laporan Rumah Sukan","Hijau, Biru, Merah dan Kuning.","tents"],["luar","Daftar Pertandingan Luar","Data penyertaan dan pencapaian murid.","trophy"],["pelan","Pelan Operasi","Akan datang.","plan",1]],
 pendkhas:[["laman","Kemas kini laman","Siarkan berita, acara, pengumuman segera, pencapaian dan video ke laman dan TV.","plan"],["opr","One Page Report","Laporan program satu halaman, siap PDF.","clip"],["pbd","Perkembangan Murid","Rekod TP, tugasan, projek dan catatan murid, siap PDF.","trophy"],["inklusif","Program Pendidikan Inklusif","Senarai program dan murid terlibat.","puzzle",1],["rpi","Rancangan Pendidikan Individu","Akan datang.","heart",1]]
};
const BEBAS={panitia:1,jadual:1,idea:1};
function renderRuang(id){
 const box=$(`.panel[data-panel="${id}"] .tools`);if(!box||box.dataset.done)return;box.dataset.done=1;
 box.innerHTML=TOOLS[id].map(t=>`<button type="button" class="tool${t[4]?" soon":""}" data-tool="${t[0]}">${ic(t[3])}<span class="tx"><b>${esc(t[1])}</b><span>${esc(t[2])}</span></span><span class="go" aria-hidden="true">→</span></button>`).join("");
 $$(".tool",box).forEach(b=>b.addEventListener("click",()=>{const t=TOOLS[id].find(x=>x[0]===b.dataset.tool);if(t[4]){toast(t[1]+" akan datang.");return}gate(t,id)}));
}

/* ---------- Kod guru ---------- */
let pending=null;
const API=()=>String(S.apiUrl||(window.SKSM27&&SKSM27.api)||"").trim();
const kodSek=()=>{try{return sessionStorage.getItem("sksm-kod-sekolah")||""}catch(e){return""}};
async function hantar(body){const r=await fetch(API(),{method:"POST",headers:{"Content-Type":"text/plain;charset=utf-8"},body:JSON.stringify({...body,kod:kodSek()})});return r.json()}
function gate(t,unit){
 if(t[0]==="jadual"){location.href="/jadual/";return}
 if(t[0]==="pbd"){location.href="/pbd/";return}
 if(BEBAS[t[0]]||(API()?kodSek():sessionStorage.getItem("sksm-guru"))){openTool(t,unit);return}
 pending=[t,unit];const m=$("#gate");
 $(".stk",m).outerHTML=ic(t[3]);$("h3",m).textContent=t[1];$("#gate-in").value="";$("#gate-msg").textContent="";$("p",m).textContent=API()?"Masukkan kod guru sekolah anda untuk teruskan.":"Masukkan kod guru untuk teruskan. Dalam mod contoh, gunakan DEMO.";
 m.classList.add("on");setTimeout(()=>$("#gate-in").focus(),60);
}
async function gateOk(){
 const v=$("#gate-in").value.trim();
 if(!v){$("#gate-msg").textContent="Masukkan kod guru.";return}
 if(API()){$("#gate-msg").textContent="Menyemak kod...";try{const r=await fetch(API(),{method:"POST",headers:{"Content-Type":"text/plain;charset=utf-8"},body:JSON.stringify({action:"semak",kod:v})});const j=await r.json();
  if(!j.ok){$("#gate-msg").textContent=j.error||"Kod tidak sah.";return}sessionStorage.setItem("sksm-kod-sekolah",v);sessionStorage.setItem("sksm-nama",j.who||"");sessionStorage.setItem("sksm-laman",j.laman===false?"0":"1");$("#gate").classList.remove("on");if(pending)openTool(...pending);pending=null}catch(e){$("#gate-msg").textContent="Tidak dapat menghubungi pelayan. Cuba lagi."}return}
 if(v.toUpperCase()!==(S.kodContoh||"DEMO")){$("#gate-msg").textContent="Kod tidak sah. Dalam mod contoh, gunakan DEMO.";return}
 sessionStorage.setItem("sksm-guru","1");$("#gate").classList.remove("on");if(pending)openTool(...pending);pending=null;
}
function toast(t){let e=$("#toast");if(!e){e=document.createElement("div");e.id="toast";e.style.cssText="position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:99;background:#1d1a16;color:#fff;padding:12px 18px;border-radius:14px;font-weight:700;box-shadow:0 10px 24px rgba(0,0,0,.25);transition:opacity .3s";document.body.appendChild(e)}e.textContent=t;e.style.opacity=1;clearTimeout(e._t);e._t=setTimeout(()=>e.style.opacity=0,2600)}

/* ---------- Halaman alat ---------- */
const app=()=>$("#app");
function openTool(t,unit){
 const A=app(),u=C.TAB[unit];
 $(".apph b",A).textContent=t[1];$(".apph small",A).textContent="Unit "+u.unit+" · "+C.pendek;
 const body=$(".appb",A);body.innerHTML="";$("#savebar").hidden=true;
 A.classList.add("on");document.body.style.overflow="hidden";A.scrollTop=0;
 history.pushState({tool:1},"",location.pathname+location.search+"#"+unit);
 (RUN[t[0]]||(()=>body.innerHTML="<p>Akan datang.</p>"))(body,t,unit);
}
function closeTool(){app().classList.remove("on");document.body.style.overflow="";$("#savebar").hidden=true}
const banner=(unit,t,teks)=>`<div class="banner"><small>${esc(C.TAB[unit].unit)}</small><h2>${esc(t[1].replace(/^(\S+)/,m=>m))}.</h2><p>${esc(teks)}</p>${ic(t[3])}</div>`;
const demo=`<div class="demo noprint"><b>Mod contoh.</b> Rekod disimpan dalam peranti ini sahaja dan belum dihantar ke Google Sheet sekolah.</div>`;

/* Pembina borang */
function borang(body,key,spec,onSave){
 const draf=ls("draf-"+key,{});
 let h="";spec.forEach((s,i)=>{h+=`<section class="sec"><h3><i>${i+1}</i>${esc(s.t)}</h3>${s.h?`<p class="hint">${esc(s.h)}</p>`:""}`;
  s.f.forEach(f=>{const v=draf[f.k]??f.v??"";const lab=`<span>${esc(f.l)}${f.r?" <em>*</em>":""}</span>${f.hint?`<small>${esc(f.hint)}</small>`:""}`;
   if(f.type==="chips")h+=`<div class="fld">${lab}<div class="chips">${f.o.map(o=>`<label><input type="checkbox" name="${f.k}" value="${esc(o)}"${(draf[f.k]||[]).includes(o)?" checked":""}><span>${esc(o)}</span></label>`).join("")}</div></div>`;
   else if(f.type==="select")h+=`<label class="fld">${lab}<select name="${f.k}">${f.o.map(o=>`<option${o===v?" selected":""}>${esc(o)}</option>`).join("")}</select></label>`;
   else if(f.type==="area")h+=`<label class="fld">${lab}<textarea name="${f.k}">${esc(v)}</textarea></label>`;
   else if(f.type==="file")h+=`<label class="fld">${lab}<input type="file" name="${f.k}" accept="image/*" multiple><div class="pics" data-pics="${f.k}"></div></label>`;
   else h+=`<label class="fld">${lab}<input type="${f.type||"text"}" name="${f.k}" value="${esc(v)}"${f.min!=null?` min="${f.min}"`:""}></label>`});
  h+=`</section>`});
 const wrap=document.createElement("form");wrap.innerHTML=h;wrap.noValidate=true;body.appendChild(wrap);
 const pics={};
 $$('input[type=file]',wrap).forEach(inp=>inp.addEventListener("change",()=>{const k=inp.name;pics[k]=[];const box=$(`[data-pics="${k}"]`,wrap);box.innerHTML="";[...inp.files].slice(0,4).forEach(f=>{const r=new FileReader();r.onload=()=>{pics[k].push(r.result);box.insertAdjacentHTML("beforeend",`<img src="${r.result}" alt="">`)};r.readAsDataURL(f)})}));
 const get=()=>{const o={};spec.forEach(s=>s.f.forEach(f=>{if(f.type==="chips")o[f.k]=$$(`input[name="${f.k}"]:checked`,wrap).map(x=>x.value);else if(f.type==="file")o[f.k]=pics[f.k]||[];else o[f.k]=(wrap.elements[f.k]?.value||"").trim()}));return o};
 wrap.addEventListener("input",()=>{const o=get();spec.forEach(s=>s.f.forEach(f=>{if(f.type==="file")delete o[f.k]}));ss("draf-"+key,o);$("#savebar small").textContent="Draf disimpan automatik."});
 const bar=$("#savebar");bar.hidden=false;$("#savebar small").textContent="Draf disimpan automatik.";
 const btn=$("#savebar .btn");btn.textContent="Hantar laporan";btn.onclick=()=>{
  const o=get(),miss=[];spec.forEach(s=>s.f.forEach(f=>{if(f.r&&(!o[f.k]||(Array.isArray(o[f.k])&&!o[f.k].length)))miss.push(f.l)}));
  if(miss.length){$("#savebar small").textContent="Belum diisi: "+miss.slice(0,2).join(", ")+(miss.length>2?" dan "+(miss.length-2)+" lagi":"");$("#savebar small").style.color="var(--red)";return}
  $("#savebar small").style.color="";localStorage.removeItem("sksm-draf-"+key);onSave(o)};
 return wrap;
}
function cetak(body,tajuk,unit,spec,o,extra){
 $("#savebar").hidden=true;
 let h=`<div class="noprint demo" style="background:#e2f0e2;border-color:#9cc79c"><b>Laporan disimpan.</b> Tekan Muat turun PDF dan pilih "Simpan sebagai PDF".</div>
 <div class="prow noprint" style="margin-bottom:14px"><button class="btn tc" type="button" id="pdf">Muat turun PDF</button><button class="btn ghost" type="button" id="baru">Isi laporan baharu</button></div>
 <article style="background:#fff;border:1px solid var(--line);border-radius:18px;padding:26px">
 <header style="display:flex;gap:14px;align-items:center;border-bottom:3px double #1d1a16;padding-bottom:12px;margin-bottom:14px"><img src="${LOGO}" alt="" style="width:56px;height:60px;object-fit:contain"><div><b style="font-size:18px">${esc(C.nama.toUpperCase())}</b><div style="font-size:13px;color:#555">77300 Merlimau, Melaka · Unit ${esc(C.TAB[unit].unit)}</div></div></header>
 <h2 style="font-size:24px;text-align:center;margin:0 0 14px">${esc(tajuk.toUpperCase())}</h2>`;
 spec.forEach(s=>{h+=`<h3 style="font-size:15px;background:#f3ede2;padding:6px 10px;border-radius:6px;margin:12px 0 6px">${esc(s.t)}</h3><table style="width:100%;border-collapse:collapse;font-size:14px">`;
  s.f.forEach(f=>{if(f.type==="file")return;let v=o[f.k];if(Array.isArray(v))v=v.join(", ");if(f.type==="date")v=fmtD(v);h+=`<tr><td style="width:38%;padding:5px 8px;border:1px solid #ddd;font-weight:700;vertical-align:top">${esc(f.l)}</td><td style="padding:5px 8px;border:1px solid #ddd;white-space:pre-wrap">${esc(v||"-")}</td></tr>`});h+=`</table>`});
 const imgs=spec.flatMap(s=>s.f.filter(f=>f.type==="file").flatMap(f=>o[f.k]||[]));
 if(imgs.length)h+=`<h3 style="font-size:15px;background:#f3ede2;padding:6px 10px;border-radius:6px;margin:12px 0 6px">Gambar</h3><div style="display:grid;grid-template-columns:repeat(${Math.min(imgs.length,4)},1fr);gap:6px">${imgs.map(s=>`<img src="${s}" alt="" style="width:100%;aspect-ratio:4/3;object-fit:cover;border-radius:6px">`).join("")}</div>`;
 h+=(extra||"")+`<p style="font-size:12px;color:#777;margin-top:16px">Dijana melalui laman ${esc(C.pendek)} pada ${fmtD(today())}.</p></article>`;
 body.innerHTML=h;$("#pdf").onclick=()=>window.print();return $("#baru");
}

/* Senarai murid contoh (nama rekaan) */
const NAMA=["Adam","Aisyah","Amir","Alya","Danish","Damia","Faris","Hana","Haikal","Iman","Irfan","Insyirah","Luqman","Maisarah","Naufal","Nurin","Qistina","Rayyan","Sofea","Syafiq","Tasnim","Umar","Wafa","Yusuf","Zara","Ariff","Batrisyia","Carl","Darwisy","Elina"];
const murid=k=>{const r=seeded(k.length*97+k.charCodeAt(0)+k.charCodeAt(k.length-1));const n=(C.ENROL&&C.ENROL[k])||20;const out=new Set();let g=0;while(out.size<n&&g++<500)out.add(NAMA[Math.floor(r()*NAMA.length)]+" "+String.fromCharCode(65+Math.floor(r()*26))+".");return[...out].sort()};
function hadirData(){
 let d=ls("hadir",null);if(d)return d;d={};
 const r=seeded(7),t=new Date();let n=0,back=1;
 while(n<10){const x=new Date(t);x.setDate(t.getDate()-back++);if(x.getDay()===0||x.getDay()===6)continue;n++;const k=isoD(x);d[k]={};
  C.KELAS.forEach(c=>{const m=murid(c);const abs=m.filter(()=>r()<.06);if(c==="4 Ibnu Khaldun"&&r()<.7)abs.push(m[2]);if(c==="2 Ibnu Nafis"&&r()<.6)abs.push(m[5]);d[k][c]={abs:[...new Set(abs)],at:"07:"+pad(30+Math.floor(r()*25))}})}
 ss("hadir",d);return d;
}

const RUN={
 laman(body,t,unit){
  const siap=!!API(),nama=sessionStorage.getItem("sksm-nama")||"";
  const J=[["berita","Berita"],["acara","Acara"],["segera","Segera (TV)"],["pencapaian","Pencapaian"],["video","Video TV"]];
  const F={
   berita:`<label class="fld"><span>Tajuk <em>*</em></span><input name="tajuk" maxlength="160"></label><label class="fld"><span>Kategori</span><select name="kategori"><option>Pengumuman</option><option>${esc(C.TAB[unit].unit)}</option><option>PIBG</option><option>Kejayaan</option></select></label><label class="fld"><span>Ringkasan</span><textarea name="ringkasan" maxlength="600"></textarea></label><label class="fld"><span>Tarikh</span><input type="date" name="tarikh" value="${today()}"></label><label class="fld"><span>Pautan (pilihan)</span><small>Mesti bermula dengan https://</small><input name="pautan" inputmode="url"></label>`,
   acara:`<label class="fld"><span>Nama acara <em>*</em></span><input name="acara" maxlength="160"></label><label class="fld"><span>Tarikh <em>*</em></span><input type="date" name="tarikh"></label><label class="fld"><span>Keterangan</span><input name="keterangan" maxlength="300" placeholder="Contoh: Dewan Syura, 8.00 pagi"></label>`,
   segera:`<p class="hint">Jalur merah di paparan TV dan laman utama, muncul dalam masa satu minit.</p><label class="fld"><span>Mesej <em>*</em></span><input name="mesej" maxlength="200" placeholder="Contoh: Murid Tahun 6 sila ke dewan sekarang"></label><label class="fld"><span>Tamat (pilihan)</span><small>Contoh: 2/1/2027 12.30 ptg. Kosongkan untuk papar sehingga dihentikan.</small><input name="tamat" maxlength="40"></label><button type="button" class="btn ghost" id="lm-henti" style="margin-top:8px">Hentikan semua pengumuman segera</button>`,
   pencapaian:`<label class="fld"><span>Tajuk pencapaian <em>*</em></span><input name="tajuk" maxlength="160" placeholder="Contoh: Johan Pidato Bahasa Melayu"></label><label class="fld"><span>Peringkat</span><select name="peringkat"><option>Sekolah</option><option>Daerah</option><option>Negeri</option><option>Kebangsaan</option><option>Antarabangsa</option></select></label><label class="fld"><span>Tahun</span><input name="tahun" value="${new Date().getFullYear()}"></label><label class="fld"><span>Gambar (pilihan)</span><small>Gambar murid hanya dengan kebenaran ibu bapa.</small><input type="file" name="gambar" accept="image/*"></label>`,
   video:`<label class="fld"><span>Pautan YouTube <em>*</em></span><input name="pautan" inputmode="url" placeholder="https://youtu.be/..."></label><label class="fld"><span>Tajuk</span><input name="tajuk" maxlength="120"></label><label class="fld"><span>Saat dipaparkan (pilihan)</span><input type="number" name="saat" min="0" max="600"></label>`};
  body.innerHTML=banner(unit,t,"Apa yang anda hantar di sini terus keluar di laman utama sekolah dan paparan TV.")+(siap&&sessionStorage.getItem("sksm-laman")==="0"?`<div class="demo noprint"><b>Belum dibenarkan.</b> Kod anda sah, tetapi hanya pentadbir yang ditanda YA dalam tab Pasukan Sheet sekolah boleh menyiarkan ke laman.</div>`:"")+(siap?`<p class="hint">Log masuk sebagai <b>${esc(nama)}</b>. Nama anda direkod bersama setiap hantaran.</p>`:`<div class="demo noprint"><b>Belum disambung.</b> Kemas kini laman akan berfungsi selepas Web app Sheet sekolah dipasang.</div>`)+
   `<div class="ltabs" role="tablist" id="lm-t">${J.map((x,i)=>`<button type="button" role="tab" data-j="${x[0]}" aria-selected="${!i}">${x[1]}</button>`).join("")}</div><form class="sec" id="lm-f" novalidate></form><p class="msg" id="lm-m" aria-live="polite"></p>`;
  let jenis="berita";const f=$("#lm-f",body),m=$("#lm-m",body);
  const bar=$("#savebar"),btn=$("#savebar .btn");
  const tunjuk=()=>{f.innerHTML=F[jenis];$$("#lm-t button",body).forEach(b=>b.setAttribute("aria-selected",b.dataset.j===jenis?"true":"false"));m.textContent="";
   const hb=$("#lm-henti",f);if(hb)hb.onclick=async()=>{if(!siap)return;m.textContent="Menghentikan...";try{const j=await hantar({action:"hentiSegera"});m.textContent=j.ok?j.msg:j.error}catch(e){m.textContent="Tidak dapat menghubungi pelayan."}};
   bar.hidden=false;$("#savebar small").textContent=siap?"":"Belum disambung";btn.textContent="Hantar"};
  $$("#lm-t button",body).forEach(b=>b.onclick=()=>{jenis=b.dataset.j;tunjuk()});tunjuk();
  btn.onclick=async()=>{if(!siap){toast("Kemas kini laman belum disambung.");return}
   const o={action:jenis};[...f.elements].forEach(el=>{if(el.name&&el.type!=="file")o[el.name]=el.value.trim()});
   const wajib={berita:"tajuk",acara:"acara",segera:"mesej",pencapaian:"tajuk",video:"pautan"}[jenis];if(!o[wajib]){m.textContent="Sila isi ruangan bertanda *.";return}
   const fi=f.elements.gambar&&f.elements.gambar.files[0];
   if(fi){if(fi.size>8e6){m.textContent="Gambar terlalu besar (had 8 MB).";return}o.file=await new Promise(r=>{const rd=new FileReader();rd.onload=()=>r({name:fi.name,type:fi.type,data:String(rd.result).split(",")[1]});rd.readAsDataURL(fi)})}
   btn.disabled=true;m.textContent="Menghantar...";
   try{const j=await hantar(o);if(j.ok){m.textContent=j.msg;toast(j.msg);f.reset();load()}else{m.textContent=j.error||"Tidak berjaya.";if(/kod/i.test(j.error||""))sessionStorage.removeItem("sksm-kod-sekolah")}}catch(e){m.textContent="Tidak dapat menghubungi pelayan. Cuba lagi."}finally{btn.disabled=false}};
 },
 hadir(body,t,unit){
  const d=hadirData(),k=today(),now=new Date(),hhmm=pad(now.getHours())+":"+pad(now.getMinutes()),cuti=now.getDay()===0||now.getDay()===6;
  const hari=d[k]||{},sudah=C.KELAS.filter(c=>hari[c]),lewat=!cuti&&hhmm>C.HADIR_LEWAT;
  const totM=C.KELAS.reduce((a,c)=>a+murid(c).length,0),abs=sudah.reduce((a,c)=>a+hari[c].abs.length,0),hadirM=sudah.reduce((a,c)=>a+murid(c).length,0);
  const kira={};Object.keys(d).forEach(day=>Object.entries(d[day]).forEach(([c,v])=>v.abs.forEach(n=>{const key=n+"|"+c;kira[key]=(kira[key]||0)+1})));
  const kerap=Object.entries(kira).filter(x=>x[1]>=3).sort((a,b)=>b[1]-a[1]);
  const belum=C.KELAS.filter(c=>!hari[c]);
  body.innerHTML=banner(unit,t,"Guru kelas tekan nama murid yang tidak hadir. Papan pemuka dikemas kini serta-merta.")+demo+
  (lewat&&belum.length?`<div class="alert">⚠ ${belum.length} kelas belum mengisi kehadiran selepas ${C.HADIR_LEWAT} pagi: ${esc(belum.join(", "))}.</div>`:"")+
  `<div class="stats"><div><b>${sudah.length}/${C.KELAS.length}</b><span>kelas sudah isi</span></div><div><b>${abs}</b><span>murid tidak hadir hari ini</span></div><div><b>${hadirM?Math.round((hadirM-abs)/hadirM*100):0}%</b><span>kadar kehadiran</span></div></div>
  <section class="sec"><h3>Pilih kelas</h3><p class="hint" style="margin-left:0">${esc(HARI[now.getDay()])}, ${fmtD(k)}${cuti?" (hari cuti hujung minggu)":""}</p><div class="cls">${C.KELAS.map(c=>{const v=hari[c];const st=v?`ok"><b>${esc(c)}</b><small>Sudah isi ${v.at} · ${v.abs.length} tidak hadir</small>`:(lewat?`late"><b>${esc(c)}</b><small>Lambat isi</small>`:`wait"><b>${esc(c)}</b><small>Belum isi</small>`);return`<button type="button" data-c="${esc(c)}" class="${st}</button>`}).join("")}</div></section>
  <section class="sec"><h3>Murid kerap tidak hadir</h3><p class="hint" style="margin-left:0">Tidak hadir 3 kali atau lebih dalam rekod 10 hari persekolahan terakhir.</p>${kerap.length?`<ol class="list rank">${kerap.slice(0,10).map(([key,n])=>{const[a,c]=key.split("|");return`<li><span>${esc(a)} <small style="color:var(--soft)">· ${esc(c)}</small></span><b>${n} hari</b></li>`}).join("")}</ol>`:`<p class="blank">Tiada murid dalam senarai.</p>`}</section>
  <p class="blank" style="font-size:13px">Nama murid di atas ialah nama rekaan untuk contoh. Untuk kegunaan sebenar, senarai murid perlu disimpan dalam Sheet yang terhad kepada guru, bukan di laman awam.</p>`;
  $$(".cls button",body).forEach(b=>b.onclick=()=>RUN.hadirKelas(body,t,unit,b.dataset.c));
 },
 hadirKelas(body,t,unit,c){
  const d=hadirData(),k=today(),m=murid(c),cur=new Set((d[k]?.[c]?.abs)||[]);
  body.innerHTML=`<div class="banner"><small>Kehadiran · ${esc(fmtD(k))}</small><h2>${esc(c)}.</h2><p>Tekan nama murid yang <b>tidak hadir</b>. Murid lain dikira hadir.</p>${ic("cal")}</div>${demo}
  <div class="names">${m.map(n=>`<button type="button" class="${cur.has(n)?"abs":""}">${esc(n)}</button>`).join("")}</div>
  <p class="msg" id="hm"></p><p><button class="btn ghost" type="button" id="hb">‹ Kembali ke senarai kelas</button></p>`;
  const upd=()=>{$("#savebar small").textContent=`${m.length-cur.size} hadir · ${cur.size} tidak hadir`};
  $$(".names button",body).forEach(b=>b.onclick=()=>{const n=b.textContent;cur.has(n)?cur.delete(n):cur.add(n);b.classList.toggle("abs");upd()});
  $("#savebar").hidden=false;upd();const sb=$("#savebar .btn");sb.textContent="Hantar kehadiran";sb.onclick=()=>{const now=new Date();d[k]=d[k]||{};d[k][c]={abs:[...cur],at:pad(now.getHours())+":"+pad(now.getMinutes())};ss("hadir",d);$("#savebar").hidden=true;toast("Kehadiran "+c+" disimpan.");RUN.hadir(body,t,unit);app().scrollTop=0};
  $("#hb").onclick=()=>{$("#savebar").hidden=true;RUN.hadir(body,t,unit)};
 },
 bertugas(body,t,unit){
  const kaw=["Tandas guru","Tandas murid","Kantin sekolah","Padang","Makmal komputer","Bengkel RBT","Persekitaran kawasan sekolah"];
  const now=new Date(),hari=HARI[now.getDay()];
  const spec=[
   {t:"Hari & tarikh",f:[{k:"hari",l:"Minggu / Hari",type:"select",o:["Isnin","Selasa","Rabu","Khamis","Jumaat"],v:["Isnin","Selasa","Rabu","Khamis","Jumaat"].includes(hari)?hari:"Isnin",r:1},{k:"tarikh",l:"Tarikh",type:"date",v:today(),r:1}]},
   {t:"Guru bertugas",h:"Taip nama penuh guru.",f:[{k:"ketua",l:"Ketua guru bertugas (perhimpunan rasmi / pagi)",r:1},{k:"rehat",l:"Guru bertugas waktu rehat",r:1},{k:"pagarPagi",l:"Pintu pagar / guru penyayang (pagi)",hint:"Lebih dari seorang? Asingkan dengan koma.",r:1},{k:"pagarPetang",l:"Pintu pagar / guru penyayang (petang)",hint:"Lebih dari seorang? Asingkan dengan koma.",r:1},{k:"tidakHadir",l:"Nama guru tidak hadir",hint:'Tulis "Tiada" jika semua guru hadir.',r:1}]},
   {t:"Keselamatan fizikal / penyelenggaraan",h:"Tanda kawasan yang diperiksa.",f:[{k:"kawasan",l:"Kawasan diperiksa",type:"chips",o:kaw,r:1},{k:"ulasanKeselamatan",l:"Ulasan guru bertugas",type:"area",r:1}]},
   {t:"Kebersihan",h:"Tanda kawasan yang perlu penambahbaikan.",f:[{k:"kebersihan",l:"Perlu penambahbaikan",type:"chips",o:kaw},{k:"ulasanKebersihan",l:"Ulasan kebersihan",type:"area"}]},
   {t:"Disiplin murid",h:"Ringkaskan kes tanpa menulis nama penuh murid.",f:[{k:"disiplin",l:"Kes disiplin dan tindakan",type:"area",v:"Tiada"}]},
   {t:"Hal-hal lain & perhimpunan",f:[{k:"lain",l:"Hal-hal lain: catatan aktiviti sekolah, pemantauan KPM / JPN / PPD dan yang berkaitan",type:"area",r:1},{k:"perhimpunan",l:"Laporan perhimpunan rasmi oleh guru bertugas",type:"area",r:1},{k:"ucapan",l:"Ucapan pentadbir (perhimpunan rasmi)",type:"area"},{k:"oleh",l:"Disediakan oleh",r:1}]}
  ];
  body.innerHTML=banner(unit,t,"Diisi setiap hari oleh guru bertugas minggu berkenaan. Draf disimpan automatik dalam telefon ini.")+demo;
  borang(body,"bertugas",spec,o=>{const L=ls("lap-bertugas",[]);L.unshift({...o,at:Date.now()});ss("lap-bertugas",L.slice(0,60));cetak(body,"Laporan Guru Bertugas",unit,spec,o).onclick=()=>RUN.bertugas(body,t,unit);app().scrollTop=0});
 },
 opr(body,t,unit){
  const u=C.TAB[unit],ketua=C.PIMPINAN[u.kru[2]]||C.PIMPINAN.gb,api=API();
  const cfg={id:"sekolah-"+unit,unit:u.unit,brand:"SK Seri Mendapat",panitia:"Unit "+u.unit,subjek:u.unit,apiUrl:api,kodSesi:"sksm-kod-sekolah",penyemak:(ketua.nama||"").replace(/^(Puan|Encik|Hajah|Haji|Cik)\s+/i,"").toUpperCase(),penyemakJ:ketua.jawatan||"Pentadbir",selepasHantar:()=>{load();setTimeout(()=>RUN.opr(body,t,unit),400)}};
  const OPRS=()=>{const a=DEF.OPR||[];if(a.length<2)return[];const h=a[0].map(x=>String(x).trim());return a.slice(1).map(r=>Object.fromEntries(h.map((k,i)=>[k,r[i]]))).filter(o=>String(o["Nama program"]||"").trim()&&(!o.Unit||o.Unit===u.unit||o.Unit===unit)).reverse()};
  const senarai=OPRS();
  body.innerHTML=banner(unit,t,"Laporan satu muka surat A4 dengan pembantu AI, 6 tema warna, galeri gambar dan PDF sekali tekan.")+`
  <div class="oprhome"><button type="button" class="btn tc" id="bukaops">Buka Studio OPR</button>
  <ul class="oprf"><li><b>Jana draf dengan AI</b> daripada nama program dan catatan ringkas.</li><li><b>Tema dan gambar</b>: pilih warna, sehingga 6 gambar, susunan automatik.</li><li><b>PDF, PNG atau cetak</b> terus satu muka surat A4, tanpa tetapan pencetak.</li><li><b>Hantar ke laman</b> supaya tersimpan dalam senarai OPR unit ini.</li></ul>
  <p class="blank" style="font-size:13px">${api?"AI dan Hantar memerlukan kod guru anda (diisi di bahagian Pengesahan).":"AI dan Hantar akan berfungsi selepas laman disambungkan ke Google Sheet sekolah. Cetak, PNG dan PDF sudah boleh digunakan."}</p></div>
  <h3 style="margin:22px 0 8px">OPR unit ini</h3>${senarai.length?`<div class="oprlist">${senarai.map((o,i)=>`<button type="button" class="card soft oprit" data-i="${i}"><b>${esc(o["Nama program"])}</b><small>${esc([o.Tarikh,o["Disediakan oleh"]].filter(Boolean).join(" · "))}</small><span>Lihat / PDF →</span></button>`).join("")}</div>`:`<p class="blank">Belum ada OPR dihantar untuk unit ini.</p>`}`;
  const muat=async()=>{const need=[];if(!document.querySelector('link[href^="/assets/opr.css"]')){const l=document.createElement("link");l.rel="stylesheet";l.href="/assets/opr.css?v=20270102j";document.head.appendChild(l);const f=document.createElement("link");f.rel="stylesheet";f.href="https://fonts.googleapis.com/css2?family=Baloo+2:wght@700;800&family=Nunito+Sans:wght@400;600;800&display=swap";document.head.appendChild(f)}
   if(!window.OPRStudio)await new Promise((ok,no)=>{const sc=document.createElement("script");sc.src="/assets/opr.js?v=20270102j";sc.onload=ok;sc.onerror=no;document.head.appendChild(sc)});return window.OPRStudio};
  const bk=$("#bukaops",body);
  bk.onclick=async()=>{bk.disabled=true;bk.textContent="Membuka…";try{(await muat()).buka(cfg)}catch(e){alert("Studio OPR tidak dapat dibuka. Semak sambungan internet dan cuba lagi.")}bk.disabled=false;bk.textContent="Buka Studio OPR"};
  $$(".oprit",body).forEach(b=>b.onclick=async()=>{try{(await muat()).view(senarai[+b.dataset.i],cfg)}catch(e){}});
 },
 perjumpaan(body,t,unit,pre){
  const units=Object.values(C.UNIT).flatMap(g=>g.u.map(x=>x[0]));
  const spec=[
   {t:"Unit & tarikh",f:[{k:"unit",l:"Unit",type:"select",o:units,v:pre||units[0],r:1},{k:"tarikh",l:"Tarikh perjumpaan",type:"date",v:today(),r:1},{k:"kali",l:"Perjumpaan kali ke-",type:"number",min:1,r:1}]},
   {t:"Kehadiran",f:[{k:"hadir",l:"Bilangan ahli hadir",type:"number",min:0,r:1},{k:"ahli",l:"Jumlah ahli",type:"number",min:0,r:1}]},
   {t:"Aktiviti",f:[{k:"aktiviti",l:"Aktiviti yang dijalankan",type:"area",r:1},{k:"catatan",l:"Catatan guru penasihat",type:"area"},{k:"oleh",l:"Disediakan oleh",r:1}]}
  ];
  body.innerHTML=banner(unit,t,"Rekod perjumpaan mingguan unit beruniform, kelab dan permainan.")+demo;
  borang(body,"perjumpaan",spec,o=>{const L=ls("lap-jumpa",[]);L.unshift({...o,at:Date.now()});ss("lap-jumpa",L.slice(0,200));cetak(body,"Laporan Perjumpaan "+o.unit,unit,spec,o).onclick=()=>RUN.perjumpaan(body,t,unit,o.unit);app().scrollTop=0});
 },
 failunit(body,t,unit){
  body.innerHTML=`<div class="lede"><div><span class="kick">Fail Laporan Unit</span><h2>Pilih unit<span class="dot">.</span></h2></div></div>`+Object.entries(C.UNIT).map(([g,v])=>`<div class="ugrp"><h3><i style="background:${v.w}"></i>${esc(g)}</h3><div class="units">${v.u.map(u=>`<button type="button" class="unit ${v.c}" data-u="${esc(u[0])}">${ic(u[1])}${esc(u[2])}</button>`).join("")}</div></div>`).join("");
  $$(".unit",body).forEach(b=>b.onclick=()=>RUN.failSatu(body,t,unit,b.dataset.u));
 },
 failSatu(body,t,unit,u){
  const ent=Object.values(C.UNIT).flatMap(g=>g.u).find(x=>x[0]===u)||[u,"folder"];
  const L=ls("lap-jumpa",[]).filter(x=>x.unit===u);
  const contoh=[{tarikh:"2027-01-20",kali:1,hadir:"24",ahli:"26",aktiviti:"Taklimat unit dan lantikan AJK.",contoh:1},{tarikh:"2027-01-27",kali:2,hadir:"25",ahli:"26",aktiviti:"Latihan asas dan kawad.",contoh:1}];
  const all=[...L,...(L.length?[]:contoh)];
  body.innerHTML=`<div class="banner"><small>Fail Laporan Unit</small><h2>${esc(u)}.</h2><p>Guru penasihat: <b>belum diisi</b> · Perjumpaan: Rabu, waktu kokurikulum</p>${ic(ent[1])}</div>${demo}
  <div class="prow noprint" style="margin-bottom:12px"><button class="btn tc" type="button" id="fu-add">Tambah laporan perjumpaan</button><button class="btn ghost" type="button" id="fu-pdf">Muat turun PDF fail unit</button><button class="btn ghost" type="button" id="fu-back">‹ Pilih unit lain</button></div>
  <section class="sec"><h3>Rekod perjumpaan</h3>${all.map(x=>`<div class="rec"><b>Perjumpaan ${esc(x.kali)} · ${esc(fmtD(x.tarikh))}${x.contoh?' <span class="eg">contoh</span>':""}</b><small>${esc(x.hadir)}/${esc(x.ahli)} ahli hadir</small><p style="margin:6px 0 0">${esc(x.aktiviti)}</p></div>`).join("")}</section>`;
  $("#fu-add").onclick=()=>RUN.perjumpaan(body,TOOLS.kokurikulum.find(x=>x[0]==="perjumpaan"),unit,u);
  $("#fu-pdf").onclick=()=>window.print();$("#fu-back").onclick=()=>RUN.failunit(body,t,unit);
 },
 ahli(body,t,unit){
  const g=Object.entries(C.UNIT).filter(([k,v])=>v.u.some(u=>u[3]));
  body.innerHTML=banner(unit,t,"Bilangan ahli setiap unit mengikut tahun. Senarai nama penuh disimpan dalam fail terhad guru, bukan di laman awam.")+
  g.map(([k,v])=>`<section class="sec"><h3>${esc(k)}</h3><div class="scroll"><table class="tt"><thead><tr><th style="text-align:left">Unit</th><th>Tahun 4</th><th>Tahun 5</th><th>Tahun 6</th><th>PPKI</th><th>Jumlah</th></tr></thead><tbody>${v.u.filter(u=>u[3]).map(u=>`<tr><td class="r" style="text-align:left">${esc(u[0])}</td>${u[3].map(x=>`<td>${x===""?"–":x}</td>`).join("")}</tr>`).join("")}</tbody></table></div></section>`).join("")+
  `<p class="blank" style="font-size:13px">Data enrolmen 2026 dari papan pemuka sekolah (5 Mac 2026). Jumlah ialah seperti dalam papan pemuka.</p>`;
 },
 rumah(body,t,unit){
  const pts=ls("rumah",{Hijau:128,Biru:142,Merah:117,Kuning:135});
  const draw=()=>{const max=Math.max(...Object.values(pts));body.innerHTML=banner(unit,t,"Kedudukan mata rumah sukan sepanjang tahun.")+demo+`<div class="houses">${C.RUMAH.map(([n,c])=>`<div class="house ${c}"><b>Rumah ${n}${pts[n]===max?" 🏆":""}</b><strong>${pts[n]}</strong><span>mata</span><div class="prow noprint"><button class="btn" type="button" data-h="${n}" data-d="-5" style="background:rgba(0,0,0,.25);min-height:36px;padding:6px 12px">−5</button><button class="btn" type="button" data-h="${n}" data-d="5" style="background:rgba(255,255,255,.25);min-height:36px;padding:6px 12px">+5</button></div></div>`).join("")}</div>
   <section class="sec" style="margin-top:14px"><h3>Acara akan datang</h3><ul class="list"><li><span class="dt">Mac</span><span>Merentas Desa<span class="sub">Semua rumah sukan</span></span></li><li><span class="dt">Apr</span><span>Kejohanan Olahraga Tahunan<span class="sub">Padang sekolah</span></span></li><li><span class="dt">Jul</span><span>Hari Sukan Negara<span class="sub">Aktiviti riadah bersama ibu bapa</span></span></li></ul><p class="blank" style="font-size:13px">Tarikh contoh.</p></section>`;
   $$("[data-h]",body).forEach(b=>b.onclick=()=>{pts[b.dataset.h]=Math.max(0,pts[b.dataset.h]+ +b.dataset.d);ss("rumah",pts);draw()})};
  draw();
 },
 luar(body,t,unit){
  const spec=[{t:"Pertandingan",f:[{k:"nama",l:"Nama pertandingan",r:1},{k:"peringkat",l:"Peringkat",type:"select",o:["Zon","Daerah","Negeri","Kebangsaan","Antarabangsa"],r:1},{k:"tarikh",l:"Tarikh",type:"date",r:1},{k:"tempat",l:"Tempat",r:1}]},{t:"Penyertaan & keputusan",f:[{k:"murid",l:"Bilangan murid",type:"number",min:1,r:1},{k:"guru",l:"Guru pengiring",r:1},{k:"keputusan",l:"Keputusan / pencapaian",hint:"Contoh: Johan, Naib Johan, Penyertaan"}]}];
  const L=ls("luar",[{nama:"Kejohanan Catur Daerah Jasin",peringkat:"Daerah",tarikh:"2027-03-18",murid:"4",keputusan:"Naib Johan",contoh:1}]);
  body.innerHTML=banner(unit,t,"Daftar setiap penyertaan murid di luar sekolah untuk rekod pencapaian.")+demo+`<section class="sec"><h3>Senarai penyertaan</h3>${L.map(x=>`<div class="rec"><b>${esc(x.nama)}${x.contoh?' <span class="eg">contoh</span>':""}</b><small>${esc(x.peringkat)} · ${esc(fmtD(x.tarikh))} · ${esc(x.murid)} murid${x.keputusan?" · "+esc(x.keputusan):""}</small></div>`).join("")}</section><h3 style="margin:18px 0 6px">Daftar penyertaan baharu</h3>`;
  borang(body,"luar",spec,o=>{L.unshift(o);ss("luar",L.filter(x=>!x.contoh).slice(0,200));toast("Penyertaan didaftarkan.");RUN.luar(body,t,unit);app().scrollTop=0});
  $("#savebar .btn").textContent="Daftar";
 },
 panitia(body,t,unit){
  body.innerHTML=banner(unit,t,"Program, takwim, galeri, OPR serta DSKP dan RPT setiap panitia.")+`<div class="grid">${C.PANITIA.map(p=>p[1]?`<a class="pan ${p[0].startsWith("Mat")?"m":"r"}" href="${p[1]}"><span class="sym" aria-hidden="true">${p[2]}</span><h3>${esc(p[0])}</h3><span class="br">${esc(p[3])}</span><span class="go">Buka →</span></a>`:`<div class="soon" style="min-height:110px"><div><b style="color:var(--ink)">${esc(p[0])}</b><div style="font-size:14px">Akan ditambah</div></div></div>`).join("")}</div>`;
 },
 jadual(body,t,unit){
  const sub=["BM","BI","MT","SN","PI","PM","SJ","PJ","PK","PSV","MZ","RBT","BA"];
  const draw=c=>{const r=seeded(c.length*13+c.charCodeAt(0));const slot=["7.30","8.00","8.30","9.00","9.30","10.00","10.30","11.00","11.30","12.00","12.30"];
   $("#jd").innerHTML=`<div class="scroll"><table class="tt"><thead><tr><th>Hari</th>${slot.map(s=>`<th>${s}</th>`).join("")}</tr></thead><tbody>${["Isnin","Selasa","Rabu","Khamis","Jumaat"].map(h=>`<tr><td class="r">${h}</td>${slot.map((s,i)=>i===5?`<td class="r">Rehat</td>`:(h==="Jumaat"&&i>8?`<td class="r">–</td>`:`<td>${sub[Math.floor(r()*sub.length)]}</td>`)).join("")}</tr>`).join("")}</tbody></table></div><p class="blank" style="font-size:13px;margin-top:8px">Jadual contoh. Jadual sebenar akan dimuat naik oleh Unit Kurikulum.</p>`};
  body.innerHTML=banner(unit,t,"Pilih kelas untuk melihat jadual waktu mingguan.")+`<label class="fld"><span>Kelas</span><select id="jk">${C.KELAS.filter(c=>c!=="Prasekolah").map(c=>`<option>${esc(c)}</option>`).join("")}</select></label><section class="sec" style="margin-top:12px" id="jd"></section>`;
  $("#jk").onchange=e=>draw(e.target.value);draw($("#jk").value);
 },
 idea(body,t,unit){
  const subs=["Semua"].concat(Object.keys(C.IDEA).filter(k=>k!=="umum"));
  body.innerHTML=banner(unit,t,"Pilih mata pelajaran dan dapatkan tiga cadangan aktiviti untuk kelas anda.")+`<div class="prow"><label class="fld" style="flex:1;margin:0"><span>Mata pelajaran</span><select id="is">${subs.map(s=>`<option>${esc(s)}</option>`).join("")}</select></label><label class="fld" style="flex:1;margin:0"><span>Tahun</span><select id="iy">${[1,2,3,4,5,6].map(y=>`<option>Tahun ${y}</option>`).join("")}</select></label></div><div id="il" style="margin-top:16px"></div><button class="btn tc" type="button" id="ib">Cadangan lain</button>`;
  const go=()=>{const s=$("#is").value,pool=(C.IDEA[s]||[]).concat(C.IDEA.umum),pick=[],used=new Set();while(pick.length<3&&used.size<pool.length){const i=Math.floor(Math.random()*pool.length);if(!used.has(i)){used.add(i);pick.push(pool[i])}}$("#il").innerHTML=pick.map(p=>`<div class="idea"><b>${esc(p[0])}</b><span>${esc(p[1])}</span></div>`).join("")};
  $("#ib").onclick=go;$("#is").onchange=go;go();
 }
};

/* ---------- Peta sekolah ---------- */
function peta(){
 const box=$("#map"),list=$("#blds");if(!box)return;
 const W=1270,H=854,rn=r=>Array.isArray(r)?r[0]:r,rt=r=>Array.isArray(r)?r[1]:"b";
 box.innerHTML=`<img class="udara" src="/gambar/peta/udara.webp" alt="Pandangan udara SK Seri Mendapat" width="${W}" height="${H}" loading="lazy"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Bangunan sekolah">${C.PETA.map(b=>`<g class="bd" data-b="${b.id}" tabindex="0" role="button" aria-label="${esc(b.nama)}" style="--w:${b.w}">${[].concat(b.pts).map(q=>`<polygon points="${q}"/>`).join("")}</g>`).join("")}</svg>${C.PETA.map(b=>`<span class="mlab" data-b="${b.id}" style="left:${b.lx/W*100}%;top:${b.ly/H*100}%"><i style="background:${b.w}"></i>${esc(b.nama)}</span>`).join("")}<span class="mpin" hidden></span><div class="mpop" hidden aria-live="polite"></div><span class="mcr">Imej © Google</span>`;
 const svg=$("svg",box),pin=$(".mpin",box),pop=$(".mpop",box);let popT=0,popPin="";
 const tag=n=>`<em>${n} tingkat</em>`;
 const showList=()=>{list.classList.remove("open");list.innerHTML=`<span class="bh">Bangunan</span><div class="bgrid">`+C.PETA.map(b=>`<button type="button" data-b="${b.id}" style="--w:${b.w}"><i></i><span><b>${esc(b.nama)}</b><small>${esc(b.ket)}</small></span>${b.tingkat.length>1?tag(b.tingkat.length):""}</button>`).join("")+`</div>`;$$("button",list).forEach(x=>x.onclick=()=>pilih(x.dataset.b))};
 const tile=(r,hit)=>{const n=rn(r),t=rt(r),sz=Array.isArray(r)&&r[2]||1.5,sh=Array.isArray(r)&&r[3]||n;return`<span class="rm r-${t}${n===hit?" hit":""}${sz<=1?" nar":""}" style="flex:${sz} 1 ${Math.round(sz*44)}px" title="${esc(n)}">${esc(t==="l"?sh.toUpperCase():sh)}</span>`};
 const bbox=b=>{const xy=[].concat(b.pts).join(" ").trim().split(/\s+/).map(q=>q.split(",").map(Number));const xs=xy.map(q=>q[0]),ys=xy.map(q=>q[1]);return{x0:Math.min(...xs)/W,x1:Math.max(...xs)/W,y0:Math.min(...ys)/H,y1:Math.max(...ys)/H}};
 const tunjuk=(id,tetap)=>{const b=C.PETA.find(x=>x.id===id);if(!b||innerWidth<700)return;clearTimeout(popT);if(tetap)popPin=id;
  const bb=bbox(b),atas=(bb.y0+bb.y1)/2>.46;
  pop.style.setProperty("--w",b.w);pop.className="mpop "+(atas?"top":"bot")+(tetap?" pin":"");
  pop.innerHTML=`<div class="mph"><b>${esc(b.nama)}</b><span class="tb">${b.tingkat.length} tingkat</span><small>${esc(b.ket)}</small>${tetap?`<button type="button" class="px" aria-label="Tutup">✕</button>`:""}</div><div class="plan">${b.tingkat.map((fl,i)=>[fl,i]).reverse().map(([[f,rs],i],j,a)=>`<div class="lv" style="--d:${(a.length-1-j)*90}ms"><span class="ln"><small>Tingkat</small>${i+1}</span><div class="rms">${rs.map(r=>tile(r)).join("")}</div></div>`).join("")}</div>`;
  pop.hidden=false;requestAnimationFrame(()=>pop.classList.add("show"));
  const px=$(".px",pop);if(px)px.onclick=e=>{e.stopPropagation();sorok(1)}};
 const sorok=paksa=>{if(popPin&&!paksa)return;clearTimeout(popT);popT=setTimeout(()=>{popPin="";pop.classList.remove("show");pop.hidden=true},paksa?0:160)};
 const pilih=(id,hit,noScroll)=>{const b=C.PETA.find(x=>x.id===id);if(!b)return;
  $$(".bd",svg).forEach(x=>x.classList.toggle("on",x.dataset.b===id));$$(".mlab",box).forEach(x=>x.classList.toggle("on",x.dataset.b===id));
  pin.hidden=false;pin.style.left=b.lx/W*100+"%";pin.style.top=b.ly/H*100+"%";
  const kelas=b.tingkat.flatMap(([f,rs],i)=>rs.filter(r=>rt(r)==="k").map(r=>[rn(r),i+1]));
  list.classList.add("open");list.style.setProperty("--w",b.w);
  list.innerHTML=`<div class="fh"><h3>${esc(b.nama)}</h3><span class="tb">${b.tingkat.length} tingkat</span></div><p class="fk">${esc(b.ket)}</p>
  <div class="plan">${b.tingkat.map((fl,i)=>[fl,i]).reverse().map(([[f,rs],i])=>`<div class="lv"><span class="ln"><small>Tingkat</small>${i+1}</span><div class="rms">${rs.map(r=>tile(r,hit)).join("")}</div></div>`).join("")}</div>
  ${kelas.length?`<span class="bh">Kelas</span><div class="kls">${kelas.map(([k,t])=>`<span class="${k===hit?"hit":""}">${esc(k)}<em>T${t}</em></span>`).join("")}</div>`:""}
  <p class="lg"><span class="r-k">Kelas</span><span class="r-b">Bilik</span><span class="r-t">Tandas</span><span class="r-l">Tangga / laluan</span></p>
  <button type="button" class="back">← Semua bangunan</button>`;
  $(".back",list).onclick=()=>{$$(".bd.on,.mlab.on",box).forEach(x=>x.classList.remove("on"));pin.hidden=true;sorok(1);showList()};
  if(!noScroll&&hit)list.scrollIntoView?.({behavior:"smooth",block:"nearest"})};
 const hover=matchMedia("(hover:hover)").matches;
 $$(".bd",svg).forEach(x=>{const id=x.dataset.b;
  x.addEventListener("click",e=>{e.stopPropagation();pilih(id);if(innerWidth<700)list.scrollIntoView?.({behavior:"smooth",block:"start"});else tunjuk(id,1)});
  x.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();pilih(id);tunjuk(id,1)}else if(e.key==="Escape")sorok(1)});
  if(hover){x.addEventListener("mouseenter",()=>{pilih(id,null,1);if(popPin!==id){popPin="";tunjuk(id)}});x.addEventListener("mouseleave",()=>sorok())}});
 box.addEventListener("click",e=>{if(!e.target.closest(".bd,.mpop"))sorok(1)});
 document.addEventListener("keydown",e=>{if(e.key==="Escape")sorok(1)});
 showList();
 const idx=C.PETA.flatMap(b=>b.tingkat.flatMap(([f,rs],i)=>rs.filter(r=>rt(r)!=="l").map(r=>({r:rn(r),b:b.id,bn:b.nama,f:"Tingkat "+(i+1)}))));
 const inp=$("#cari"),sg=$("#sugg");let sel=-1,res=[];
 const run=()=>{const q=inp.value.trim().toLowerCase();if(!q){sg.classList.remove("on");return}res=idx.filter(x=>x.r.toLowerCase().includes(q)||x.bn.toLowerCase().includes(q)).slice(0,6);sel=res.length?0:-1;
  sg.innerHTML=res.length?res.map((x,i)=>`<button type="button" class="${i===sel?"on":""}" data-i="${i}"><span>${esc(x.r)}</span><small>${esc(x.bn)} · ${esc(x.f)}</small></button>`).join(""):`<p class="blank" style="margin:8px 12px">Tiada padanan.</p>`;sg.classList.add("on");
  $$("button",sg).forEach(b=>b.onmousedown=e=>{e.preventDefault();go(res[+b.dataset.i])})};
 const go=x=>{if(!x)return;inp.value=x.r;sg.classList.remove("on");pilih(x.b,x.r)};
 inp.addEventListener("input",run);inp.addEventListener("blur",()=>setTimeout(()=>sg.classList.remove("on"),120));
 inp.addEventListener("keydown",e=>{if(e.key==="Enter"){e.preventDefault();go(res[sel])}else if(e.key==="ArrowDown"||e.key==="ArrowUp"){e.preventDefault();if(!res.length)return;sel=(sel+(e.key==="ArrowDown"?1:-1)+res.length)%res.length;$$("button",sg).forEach((b,i)=>b.classList.toggle("on",i===sel))}else if(e.key==="Escape")sg.classList.remove("on")});
}

/* ---------- Kandungan dari Google Sheet (Berita, Takwim, dll.) ---------- */
const DEF=JSON.parse(JSON.stringify(S.DEF||{}));
const DEF0=JSON.parse(JSON.stringify(S.DEF||{}));
const hrefOk=u=>{u=String(u||"").trim();if(!u)return"";if(!/^https?:\/\//i.test(u))u="https://"+u;return /^https:\/\//i.test(u)?esc(u):""};
const img=u=>{u=String(u||"").trim();if(/^https:\/\//i.test(u))return esc(u);if(/^[\w\-\/.]+\.(jpe?g|png|webp)$/i.test(u)&&!u.includes(".."))return esc("/"+u.replace(/^\/+/,""));return""};
const yes=v=>/^ya$/i.test(String(v||"").trim());
const rows=t=>(DEF[t]||[]).slice(1).filter(r=>r&&r.some(c=>String(c??"").trim()));
const eg=r=>yes(r)?'<span class="eg">Dalam kemas kini</span>':"";
const set=(id,h)=>{const e=document.getElementById(id);if(e)e.innerHTML=h};
/* Data rasmi 2027 (assets/data-2027.js) menggantikan baris contoh dalam Sheet */
const R27=window.SKSM27;
const CONTOH_ACARA=/^(Hari pertama persekolahan|Klinik Matematik bermula|Cuti Penggal 1|Bengkel Bantu Anak di Rumah|Bulan Matematik|Hari Pameran RBT)$/i;
const BLN3=["Jan","Feb","Mac","Apr","Mei","Jun","Jul","Ogo","Sep","Okt","Nov","Dis"];
const tk=s=>{const[y,m,d]=s.split("-").map(Number);return d+" "+BLN3[m-1]};
function render(){
 const B=rows("Berita").filter(r=>!(R27&&/^Mesyuarat Agung PIBG$/i.test(String(r[2]).trim())&&/23 Jan/.test(r[0])));
 {const sg=rows("Segera").filter(r=>String(r[0]||"").trim()&&!/^(tidak|no|x)$/i.test(String(r[1]||"").trim())&&(()=>{const m=String(r[2]||"").match(/(\d{1,2})\/(\d{1,2})\/(\d{4})/);if(!m)return true;return `${m[3]}-${pad(+m[2])}-${pad(+m[1])}`>=today()})());
  let el=$("#segera");if(!el){el=document.createElement("div");el.id="segera";el.setAttribute("role","alert");const tb=$("#tabs");tb.parentNode.insertBefore(el,tb)}
  el.hidden=!sg.length;el.innerHTML=sg.length?`<b>Segera</b><span>${sg.map(r=>esc(r[0])).join(" · ")}</span>`:""}
 set("notice-t",B.length?esc(B[B.length-1][2])+" "+eg(B[B.length-1][5])+' <a href="#berita">Baca</a>':"Tiada pengumuman baharu.");
 set("news",B.slice().reverse().map(r=>`<article class="card soft"><span class="d">${esc(r[0])}</span><span class="chip">${esc(r[1])}</span><h3>${esc(r[2])} ${eg(r[5])}</h3><p style="color:var(--soft);margin:0">${esc(r[3])}</p>${hrefOk(r[4])?`<a href="${hrefOk(r[4])}" style="font-weight:800;color:var(--tc);margin-top:auto">Baca lanjut →</a>`:""}</article>`).join(""));
 const T=rows("Takwim"),tot=T.reduce((a,r)=>a+(+r[3]||0),0)||365;
 set("year",T.map(r=>{const c=/cuti/i.test(r[0]);return`<div class="${c?"c":"s"}" style="width:${(+r[3]||0)/tot*100}%" title="${esc(r[0])}: ${esc(r[1])} hingga ${esc(r[2])}">${c?"":esc(String(r[0]).replace(/Penggal\s*/i,"P"))}</div>`}).join(""));
 set("terms",T.map(r=>`<li><span class="dt">${esc(r[1])}</span><span>${esc(r[0])}<span class="sub">Hingga ${esc(r[2])} · ${esc(r[3])} hari</span></span></li>`).join(""));
 const hariIni=today(),rasmi=R27?R27.acara.filter(a=>(a[1]||a[0])>=hariIni&&!/^Perjumpaan Kokurikulum|^Badan Beruniform|^Kelab dan Persatuan/.test(a[2])).slice(0,10).map(a=>[a[1]&&a[1]!==a[0]?tk(a[0])+" hingga "+tk(a[1]):tk(a[0]),a[2],a[3]]):[];
 set("events",rasmi.concat(rows("Acara").filter(r=>!R27||!CONTOH_ACARA.test(String(r[1]).trim()))).map(r=>`<li><span class="dt">${esc(r[0])}</span><span>${esc(r[1])}<span class="sub">${esc(r[2])}</span></span></li>`).join(""));
 set("pibg",rows("IbuBapa").map(r=>R27&&/^Waktu persekolahan$/i.test(String(r[1]).trim())?[r[0],r[1],"Isnin hingga Khamis: 7.30 pagi hingga 1.05 tengah hari (Tahap 1) atau 1.35 petang (Tahap 2);Jumaat: 7.30 pagi hingga 12.05 tengah hari;Rehat: 10.15 pagi (Isnin hingga Khamis) dan 9.45 pagi (Jumaat)","TIDAK"]:r).map(r=>`<div class="card soft"><div style="width:44px;height:44px;border-radius:12px;background:var(--yel);border:2px solid var(--ink);display:grid;place-items:center;font-weight:800;font-size:20px;margin-bottom:10px">${esc(r[0])}</div><h3>${esc(r[1])} ${eg(r[3])}</h3><ul style="margin:8px 0 0;padding-left:18px;color:var(--soft)">${String(r[2]||"").split(";").map(x=>x.trim()).filter(Boolean).map(x=>`<li>${esc(x)}</li>`).join("")}</ul></div>`).join(""));
 set("faq",rows("Soalan").map(r=>`<details><summary>${esc(r[0])}</summary><p style="color:var(--soft)">${esc(r[1])}</p></details>`).join(""));
 set("wins",rows("Pencapaian").map(r=>{const g=img(r[0]);return`<div class="card soft" style="padding:12px">${g?`<img src="${g}" alt="${esc(r[1])}" style="aspect-ratio:4/3;object-fit:cover;width:100%;border-radius:14px">`:'<div class="ph">Gambar pencapaian</div>'}<div style="padding:10px 6px 4px"><h3 class="${g?"":"blank"}">${esc(r[1])}${g?"":' <span class="eg">Dalam kemas kini</span>'}</h3><span class="${g?"":"blank"}">${esc(r[2])} · ${esc(r[3])}</span></div></div>`}).join(""));
 const P=rows("Pautan"),cls={facebook:["fb","f"],tiktok:["tt","♪"],youtube:["yt","▶"]};
 const socBtn=(r,big)=>{const k=String(r[0]).toLowerCase(),c=cls[k]||["fb","•"],h=hrefOk(r[1])||hrefOk(((DEF0.Pautan||[]).find(x=>String(x[0]).toLowerCase()===k)||[])[1]);
  return big?`<a class="${c[0]}${h?"":" off"}" href="${h||"#hubungi"}"${h?' rel="noopener"':""}><i>${c[1]}</i><span>${esc(r[0])}<span class="h">${h?esc(h.replace(/^https:\/\/(www\.)?[^/]+\/?/,"")||"Buka"):"Pautan belum diisi"}</span></span></a>`
  :`<a class="${c[0]}" href="${h||"#hubungi"}" style="background:${c[0]==="fb"?"#3b5bcc":c[0]==="tt"?"#141414":"#c43c2c"}${h?"":";opacity:.6"}"${h?' rel="noopener"':""}><i>${c[1]}</i><span><b>${esc(r[0])}</b><small>${h?esc(h.replace(/^https:\/\/(www\.)?/,"")):"Pautan belum diisi"}</small></span></a>`};
 set("soc",P.map(r=>socBtn(r,1)).join(""));set("socl",P.map(r=>socBtn(r,0)).join(""));
}
function csv(t){const out=[];let row=[],f="",q=false;for(let i=0;i<t.length;i++){const c=t[i];if(q){if(c=='"'){if(t[i+1]=='"'){f+='"';i++}else q=false}else f+=c}else if(c=='"')q=true;else if(c==","){row.push(f);f=""}else if(c=="\n"){row.push(f);out.push(row);row=[];f=""}else if(c!="\r")f+=c}if(f||row.length){row.push(f);out.push(row)}return out}
async function load(){
 const id=S.sheetId;if(!id)return;let got=0;
 await Promise.all(Object.keys(DEF).map(async t=>{try{const r=await fetch(`https://docs.google.com/spreadsheets/d/${encodeURIComponent(id)}/gviz/tq?tqx=out:csv&headers=1&sheet=${encodeURIComponent(t)}`,{cache:"no-store"});if(!r.ok)return;const x=await r.text();if(/^\s*</.test(x))return;const a=csv(x);if(a.length>1){DEF[t]=a;got++}}catch(e){}}));
 if(got)render();
}

/* ---------- Lagu ---------- */
const GAMBAR=[["/gambar/sejarah/3.jpg","Bangunan lama bertulis Sek. Keb. Seri Mendapat"],["/gambar/sejarah/4.jpg","Blok lama dengan tiang bendera"],["/gambar/sejarah/2.jpg","Taman sekolah pada zaman dahulu"],["/gambar/sejarah/1.jpg","Bangunan baharu semasa dibina"],["/gambar/sejarah/5.jpg","Pintu masuk sekolah hari ini"],["/gambar/sejarah/6.jpg","Bangunan utama SK Seri Mendapat"],["/gambar/sejarah/7.jpg","Laluan masuk yang berwarna-warni"],["/gambar/sejarah/8.jpg","Taman dan laluan berpagar"]];
const LAGU=C.LAGU_SENARAI||[
 {id:"sekolah",nama:"Lagu SK Seri Mendapat",audio:"/media/lagu-sksm.m4a",slides:GAMBAR.map(g=>g[0]),
  lirik:[[10,"SKSM mahligai ilmu"],[14,"melahirkan anak warisan"],[18,"indah tersergam namamu tercipta"],[23,"mengharumkan negara tercinta"],[27,"namamu tercipta di puncak jaya"],[31,"kami tetap sayang padamu"],[35,""],[44,"SKSM mahligai ilmu"],[48,"Rajin Usaha pastikan jaya"],[53,"Sekolah Kebangsaan Seri Mendapat"],[57,"gemilang dalam segala bidang"],[62,"namamu tercipta di puncak jaya"],[66,"kami tetap sayang padamu"],[71,""]],
  namaEN:"Versi Bahasa Inggeris: SKSM A Home Of Virtue",lirikEN:["SKSM a home of virtue","Producing a new generation","Magnificently establishing the name","Proudly presenting our nation","Your name been created on the top of the world","Our love will always for you","","SKSM a home of virtue","Lift up the work, strived for success","Sekolah Kebangsaan Seri Mendapat","Excellent in every field of life","Your name been created on the top of the world","Our love will always for you"]},
 {id:"negaraku",nama:"Negaraku",video:"/media/negaraku.mp4",poster:"/media/negaraku.jpg",nota:"Muzik tanpa vokal, lirik dipaparkan dalam video."},
 {id:"melaka",nama:"Lagu Negeri Melaka",video:"/media/melaka-maju-jaya.mp4",poster:"/media/melaka-maju-jaya.jpg",nota:"Melaka Maju Jaya, lirik dipaparkan dalam video."}
];
const mmss=s=>{s=Math.max(0,Math.floor(s||0));return Math.floor(s/60)+":"+pad(s%60)};
let laguStop=()=>{};
function lagu(){
 const tb=$("#ltabs");if(!tb)return;
 tb.innerHTML=LAGU.map((l,i)=>`<button type="button" role="tab" data-i="${i}" aria-selected="${i?"false":"true"}">${esc(l.nama)}</button>`).join("");
 $$("button",tb).forEach(b=>b.onclick=()=>{$$("button",tb).forEach(x=>x.setAttribute("aria-selected",x===b?"true":"false"));pasang(LAGU[+b.dataset.i])});
 pasang(LAGU[0]);
}
function pasang(L){
 laguStop();const P=$("#player"),LR=$("#lirik");
 if(L.video){
  P.innerHTML=`<img class="poster" src="${esc(L.poster||"")}" alt="" loading="lazy"><span class="tt0">${esc(L.nama)}</span><button type="button" class="play" aria-label="Main ${esc(L.nama)}">▶</button>`;
  LR.innerHTML=L.nota?`<p class="blank">${esc(L.nota)}</p>`:"";LR.style.columns="1";
  $(".play",P).onclick=()=>{P.innerHTML=`<video controls autoplay playsinline preload="auto" src="${esc(L.video)}"></video>`;const v=$("video",P);laguStop=()=>{try{v.pause()}catch(e){}}};
  laguStop=()=>{};return;
 }
 LR.style.columns="";
 P.innerHTML=`<div class="slides">${L.slides.map((s,i)=>`<img src="${esc(s)}" alt="" loading="lazy" class="${i?"":"on"}">`).join("")}</div><span class="tt0">${esc(L.nama)}</span><div class="ly" id="ly"></div><button type="button" class="play" aria-label="Main lagu sekolah">▶</button><div class="bar"><button type="button" aria-label="Main atau henti">▶</button><input type="range" min="0" max="100" value="0" step="0.1" aria-label="Kedudukan lagu"><span>0:00</span></div>`;
 LR.innerHTML=L.lirik.filter(x=>x[1]).map(x=>`<p data-t="${x[0]}">${esc(x[1])}</p>`).join("")+`<p class="blank" style="font-size:13px;margin-top:8px">Lirik seperti dalam video lagu sekolah.</p>`+(L.lirikEN?`<details class="alu" style="break-inside:avoid"><summary>${esc(L.namaEN)}</summary>${L.lirikEN.map(x=>`<p style="margin:4px 0">${esc(x)}</p>`).join("")}</details>`:"");
 const a=new Audio();a.preload="none";a.src=L.audio;
 const big=$(".play",P),sm=$(".bar button",P),rg=$(".bar input",P),tm=$(".bar span",P),ly=$("#ly"),sl=$$(".slides img",P);
 let cur=-1,slide=0;
 const ui=()=>{const on=!a.paused;big.style.display=on?"none":"";sm.textContent=on?"❚❚":"▶"};
 const tog=()=>{a.paused?a.play().catch(()=>{}):a.pause()};
 big.onclick=tog;sm.onclick=tog;a.onplay=a.onpause=ui;
 a.onended=()=>{ui();ly.textContent=""};
 a.ontimeupdate=()=>{const t=a.currentTime,d=a.duration||78;rg.value=t/d*100;tm.textContent=mmss(t)+" / "+mmss(d);
  let k=-1;L.lirik.forEach((x,i)=>{if(t>=x[0])k=i});if(k!==cur){cur=k;ly.textContent=k>=0?L.lirik[k][1]:"";$$("p[data-t]",LR).forEach(p=>p.classList.toggle("on",k>=0&&L.lirik[k][1]&&+p.dataset.t===L.lirik[k][0]))}
  const s=Math.floor(t/(d/sl.length))%sl.length;if(s!==slide){sl[slide].classList.remove("on");slide=s;sl[s].classList.add("on")}};
 rg.oninput=()=>{if(a.duration)a.currentTime=rg.value/100*a.duration};
 $$("p[data-t]",LR).forEach(p=>{p.style.cursor="pointer";p.onclick=()=>{a.currentTime=+p.dataset.t;if(a.paused)tog()}});
 laguStop=()=>a.pause();
}

/* ---------- Tentang: perkataan muncul semasa skrol, nombor dikira naik ---------- */
function perkataan(){
 $$("[data-words]").forEach(el=>{el.innerHTML=el.textContent.trim().split(/\s+/).map(w=>`<span>${esc(w)}</span> `).join("")});
 const tick=()=>{$$("[data-words]").forEach(el=>{if(el.offsetParent===null)return;const r=el.getBoundingClientRect(),vh=innerHeight;const p=Math.min(1,Math.max(0,(vh*.85-r.top)/(r.height+vh*.35)));const ws=el.children,n=Math.round(p*ws.length);for(let i=0;i<ws.length;i++)ws[i].classList.toggle("on",i<n)})};
 addEventListener("scroll",tick,{passive:true});addEventListener("resize",tick);tick();
}
function kira(){
 const go=el=>{const to=+el.dataset.count,t0=performance.now(),dur=1400;const f=now=>{const p=Math.min(1,Math.max(0,(now-t0)/dur));el.textContent=Math.round(to*(1-Math.pow(1-p,3)));if(p<1)requestAnimationFrame(f)};requestAnimationFrame(f)};
 if(!("IntersectionObserver" in window)){$$("[data-count]").forEach(e=>e.textContent=e.dataset.count);return}
 const o=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){go(e.target);o.unobserve(e.target)}}),{threshold:.6});$$("[data-count]").forEach(e=>o.observe(e));
}
/* ---------- Sejarah: tahun besar bertukar ikut skrol ---------- */
function sejarah(){
 const li=$$("#hlist li"),yr=$("#hyr"),im=$("#himg");if(!li.length)return;
 const set=x=>{li.forEach(l=>l.classList.toggle("on",l===x));if(yr.textContent!==x.dataset.yr){yr.style.opacity=0;setTimeout(()=>{yr.textContent=x.dataset.yr;yr.style.opacity=1},180)}if(im&&im.getAttribute("src")!==x.dataset.img){im.style.opacity=0;setTimeout(()=>{im.src=x.dataset.img;im.style.opacity=1},200)}};
 const tick=()=>{let best=li[0],bd=1e9;li.forEach(l=>{const r=l.getBoundingClientRect(),d=Math.abs(r.top+r.height/2-innerHeight/2);if(d<bd){bd=d;best=l}});set(best)};
 addEventListener("scroll",tick,{passive:true});tick();
 const g=$("#dulu");if(g){g.innerHTML=GAMBAR.map((x,i)=>`<button type="button" data-i="${i}" aria-label="${esc(x[1])}"><img src="${x[0]}" alt="${esc(x[1])}" loading="lazy"></button>`).join("");
  const lb=$("#lb");$$("button",g).forEach(b=>b.onclick=()=>{const x=GAMBAR[+b.dataset.i];$("img",lb).src=x[0];$("p",lb).textContent=x[1];lb.classList.add("on")});
  lb.onclick=e=>{if(e.target===lb||e.target.tagName==="BUTTON")lb.classList.remove("on")}}
}

/* ---------- Muncul semasa skrol ---------- */
let io;function reveal(){if(!("IntersectionObserver" in window)){$$(".reveal").forEach(e=>e.classList.add("in"));return}io=io||new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add("in");io.unobserve(e.target)}}),{rootMargin:"0px 0px -8% 0px"});$$(".reveal:not(.in)").forEach(e=>io.observe(e))}

/* ---------- Mula ---------- */
function init(){
 $("#stage").insertAdjacentHTML("afterbegin",bangunan());
 $$(".tabs button").forEach(b=>b.addEventListener("click",()=>setTab(b.dataset.tab)));
 $$("[data-go-tab]").forEach(b=>b.addEventListener("click",e=>{e.preventDefault();const g=b.dataset.goTab;setTab(g);scrollTo({top:0,behavior:"smooth"})}));
 crewInit();
 const h=location.hash.slice(1);setTab(C.TAB[h]?h:"utama");
 if(!C.TAB[h]&&h)setTimeout(()=>document.getElementById(h)?.scrollIntoView(),60);
 $$('a[href^="#"]').forEach(a=>a.addEventListener("click",()=>{const id=a.getAttribute("href").slice(1);if(id&&!C.TAB[id]&&TAB!=="utama"&&$(`.panel[data-panel="utama"] #${CSS.escape(id)}`))setTab("utama")}));
 /* Menu */
 const m=$("#menu"),b=$("#menub"),st=o=>{m.classList.toggle("open",o);b.setAttribute("aria-expanded",o?"true":"false");if(!o)m.querySelectorAll(".mg.open").forEach(g=>g.classList.remove("open"))};
 b.addEventListener("click",e=>{e.stopPropagation();st(!m.classList.contains("open"))});
 $$(".links a,.links .mgs button",m).forEach(a=>a.addEventListener("click",()=>st(false)));
 $$(".mgh",m).forEach(h=>h.addEventListener("click",e=>{e.stopPropagation();const g=h.parentElement,o=!g.classList.contains("open");$$(".mg",m).forEach(x=>{x.classList.remove("open");x.querySelector(".mgh").setAttribute("aria-expanded","false")});if(o){g.classList.add("open");h.setAttribute("aria-expanded","true")}}));
 document.addEventListener("click",e=>{if(!m.contains(e.target))st(false)});
 document.addEventListener("keydown",e=>{if(e.key==="Escape"){st(false);if($("#gate").classList.contains("on"))$("#gate").classList.remove("on");else if(app().classList.contains("on"))history.back()}});
 if(matchMedia("(hover:hover)").matches)m.addEventListener("mouseleave",()=>st(false));
 /* Kod guru dan halaman alat */
 $("#gate-ok").onclick=gateOk;$("#gate-in").addEventListener("keydown",e=>{if(e.key==="Enter")gateOk()});$("#gate-back").onclick=()=>$("#gate").classList.remove("on");
 $("#app-close").onclick=()=>history.back();
 addEventListener("popstate",()=>{if(app().classList.contains("on"))closeTool()});
 /* Anak panah tab, butang ke atas, ikon kad hubungi */
 const ids=$$(".tabs button").map(b=>b.dataset.tab);
 $$(".tabbar .arw").forEach(b=>b.onclick=()=>{const i=(ids.indexOf(TAB)+ +b.dataset.step+ids.length)%ids.length;setTab(ids[i]);{const tb=$(".tabs"),bt=$(`.tabs [data-tab="${ids[i]}"]`);if(tb&&bt)tb.scrollTo?.({left:bt.offsetLeft-(tb.clientWidth-bt.offsetWidth)/2,behavior:"smooth"})}});
 const tt=$("#totop");tt.onclick=()=>scrollTo({top:0,behavior:"smooth"});addEventListener("scroll",()=>tt.classList.toggle("on",scrollY>700),{passive:true});
 $$("[data-ic]").forEach(e=>e.outerHTML=ic(e.dataset.ic));
 {const bn=$$(".bnav a");if(bn.length){const sec=["minggu","takwim","peta"].map(id=>document.getElementById(id)).filter(Boolean);addEventListener("scroll",()=>{let on=bn[0];sec.forEach(s=>{const r=s.getBoundingClientRect();if(r.top<innerHeight*.4&&r.bottom>innerHeight*.2)on=bn.find(a=>a.getAttribute("href")==="#"+s.id)||on});bn.forEach(a=>a.classList.toggle("on",a===on))},{passive:true})}}
 render();load();peta();lagu();perkataan();kira();sejarah();reveal();
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init();
})();
