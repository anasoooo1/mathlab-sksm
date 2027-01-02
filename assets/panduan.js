/* Panduan murid untuk ibu bapa: pakaian ikut hari, rambut, kehadiran, tag nama anak dalam WhatsApp kelas.
   Maklumat diambil daripada makluman sekolah (bukan poster). Kemas kini teks di sini jika peraturan berubah. */
(()=>{"use strict";
const el=document.getElementById("pd-isi");if(!el)return;
const esc=t=>String(t??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const HN=["Ahad","Isnin","Selasa","Rabu","Khamis","Jumaat","Sabtu"];
const q=new URLSearchParams(location.search);
const hariIni=()=>{const h=q.get("hari");if(/^\d{4}-\d{2}-\d{2}$/.test(h||"")){const[y,m,d]=h.split("-").map(Number);return new Date(y,m-1,d).getDay()}
 const n=new Intl.DateTimeFormat("en-US",{timeZone:"Asia/Kuala_Lumpur",weekday:"short"}).format(new Date());return["Sun","Mon","Tue","Wed","Thu","Fri","Sat"].indexOf(n)};
const W={ungu:"#7b3fb5",pink:"#e85aa8",merah:"#d8432f",kuning:"#f2c230",biru:"#2f55b8",putih:"#ffffff",navy:"#1f2a4d"};
const sw=a=>a.map(c=>`<i class="pd-sw" style="background:${W[c]}" title="${c}"></i>`).join("");
/* Jadual pakaian semasa (disahkan oleh cikgu Anas, 3 Jan 2027). Tukar PAKAIAN_SAH kepada false untuk sembunyikan jadual jika ia berubah. */
const PAKAIAN_SAH=true;
const PAKAIAN=[
 {h:1,t:"Uniform sekolah",s:"Pakaian seragam sekolah lengkap.",w:["putih","navy"]},
 {h:2,t:"Baju PJ",s:"Warna ungu atau pink.",w:["ungu","pink"]},
 {h:3,t:"Baju sukan rumah atau T-shirt unit beruniform",s:"Ikut rumah sukan atau unit beruniform murid.",w:["merah","kuning","biru","navy"]},
 {h:4,t:"Baju PJ",s:"Warna ungu atau pink.",w:["ungu","pink"]},
 {h:5,t:"Uniform sekolah",s:"Pakaian seragam sekolah lengkap.",w:["putih","navy"]}];
const T_P=["pakaian","👕","Pakaian ikut hari"],T_R=[["rambut","✂️","Peraturan rambut"],["hadir","🎒","Kehadiran"],["wa","💬","Nama anak dalam WhatsApp kelas"]];
const TAB=PAKAIAN_SAH?[T_P,...T_R]:[...T_R,T_P];
let tab=TAB[0][0],langkah=0;
function pakaian(){
 if(!PAKAIAN_SAH)return `<div class="pd-kini"><span class="pd-lbl">Sesi 2027</span><b>Jadual pakaian ikut hari</b><span class="eg">Dalam kemas kini</span></div><p style="margin:12px 0 0">Jadual pakaian murid bagi sesi 2027 akan dipaparkan di sini sebaik sahaja dimaklumkan oleh pihak sekolah.</p><ul class="pd-nota"><li>Semua murid dibenarkan memakai pakaian sukan sepanjang tempoh jadual ini berkuat kuasa.</li><li>💧 Bekalkan anak air minuman yang cukup setiap hari supaya tidak kekurangan air badan.</li></ul>`;
 const d=hariIni(),sasar=d>=1&&d<=5?d:1,label=d>=1&&d<=5?"Hari ini · "+HN[d]:"Isnin depan";
 const p=PAKAIAN.find(x=>x.h===sasar);
 return `<div class="pd-kini"><span class="pd-lbl">${label}</span><b>${esc(p.t)}</b><span class="pd-sws">${sw(p.w)}</span></div>
 <div class="pd-minggu">${PAKAIAN.map(x=>`<div class="pd-hari${x.h===sasar?" on":""}"><span class="pd-hn">${HN[x.h]}</span><b>${esc(x.t)}</b><small>${esc(x.s)}</small><span class="pd-sws">${sw(x.w)}</span></div>`).join("")}</div>
 <ul class="pd-nota"><li>💧 Bekalkan anak air minuman yang cukup setiap hari supaya tidak kekurangan air badan.</li></ul>`}
function rambut(){
 const blok=(k,ic,t,ok,no)=>`<div class="pd-rb ${k}"><div class="pd-rbh"><span>${ic}</span><h3>${t}</h3></div>
  <ul class="pd-ok">${ok.map(x=>`<li>${esc(x)}</li>`).join("")}</ul>${no?`<p class="pd-nol">Contoh yang tidak dibenarkan</p><ul class="pd-no">${no.map(x=>`<li>${esc(x)}</li>`).join("")}</ul>`:""}</div>`;
 return `<div class="pd-rbs">${blok("l","👦","Murid lelaki",["Rambut pendek, kemas dan tidak mencecah kolar.","Rambut tidak berfesyen dan tidak diwarnakan.","Rambut sentiasa bersih."],["Jambul panjang yang menutup dahi.","Garisan atau corak yang dicukur pada rambut.","Potongan berfesyen yang tinggi di atas dan nipis di sisi."])}
 ${blok("p","👧","Murid perempuan",["Rambut ditutup sepenuhnya dengan tudung putih yang kemas dan bersih.","Rambut tidak diwarnakan."])}</div>
 <p class="pd-pen"><b>Penting:</b> semua murid perlu mematuhi peraturan rambut sekolah pada setiap masa.</p>`}
function hadir(){
 const L=[["📘","Mengikuti pengajaran dan pembelajaran dengan lengkap."],["📈","Meningkatkan pencapaian akademik."],["⏰","Melatih disiplin dan tanggungjawab."],["🤝","Dapat berinteraksi dan bekerjasama dengan rakan."],["🏅","Menyertai pelbagai aktiviti kokurikulum dan program sekolah."]];
 return `<div class="pd-hd"><div class="pd-hdk"><span>📅</span><p>Pastikan anak hadir ke sekolah <b>setiap hari</b> mengikut kalendar akademik.</p><a class="pnb" href="#takwim">Lihat takwim</a></div>
 <div><h3 style="margin:0 0 8px">Kelebihan hadir ke sekolah</h3><ol class="pd-kl">${L.map(x=>`<li><span>${x[0]}</span>${esc(x[1])}</li>`).join("")}</ol></div></div>
 <p class="pd-pen"><b>Jika anak tidak hadir:</b> maklumkan kepada guru kelas pada hari itu, dan serahkan surat makluman atau sijil cuti sakit apabila anak kembali ke sekolah.</p>`}
const WA=[["Buka kumpulan WhatsApp kelas anak.","kumpulan"],["Tekan nama kumpulan di bahagian atas skrin.","nama"],["Skrol ke bawah dan cari nombor sendiri yang bertanda \"You\" atau \"Anda\".","anda"],["Tekan \"Add member tag\" (Tambah tag ahli).","tag"],["Taip nama anak dan kelasnya, kemudian tekan Save (Simpan).","taip"]];
function skrin(k){
 const bar=`<div class="pd-pbar"><span>‹</span><b${k==="nama"?' class="pd-hl"':""}>Kelas 4 Ibnu Khaldun</b></div>`;
 const isi={kumpulan:`<div class="pd-msg">Selamat pagi ibu bapa…</div><div class="pd-msg r">Terima kasih cikgu</div>`,
  nama:`<div class="pd-row">Maklumat kumpulan</div><div class="pd-row">Media, pautan dan dokumen</div><div class="pd-row">Notifikasi</div>`,
  anda:`<div class="pd-row sm">Ahli kumpulan</div><div class="pd-row">+60 12-xxx xxxx</div><div class="pd-row pd-hl">Anda · You</div>`,
  tag:`<div class="pd-row sm">Anda</div><div class="pd-row pd-hl">＋ Add member tag</div>`,
  taip:`<div class="pd-row sm">Tag ahli</div><div class="pd-row pd-hl">Aisyah (4 Ibnu Khaldun)<span class="pd-cur"></span></div><div class="pd-save">Save</div>`}[k];
 return `<div class="pd-phone">${bar}<div class="pd-scr">${isi}</div></div>`}
function wa(){
 return `<div class="pd-wa"><div>${skrin(WA[langkah][1])}</div><div><ol class="pd-lk">${WA.map((x,i)=>`<li><button type="button" data-lk="${i}" class="${i===langkah?"on":""}${i<langkah?" ok":""}"><span>${i+1}</span>${esc(x[0])}</button></li>`).join("")}</ol>
 <div class="pd-nav"><button type="button" class="btn ghost" data-lg="-1"${langkah?"":" disabled"}>Sebelum</button><button type="button" class="btn" data-lg="1">${langkah<WA.length-1?"Seterusnya":"Mula semula"}</button></div>
 <p class="pd-siap">${langkah===WA.length-1?"Siap. Nama anak akan terpapar di bawah nama ibu bapa dalam kumpulan, jadi guru kelas mudah kenal.":"Tekan langkah untuk melihat contoh skrin."}</p>
 <p class="pd-kecil">Nama menu mungkin berbeza mengikut telefon dan versi WhatsApp. Jika tiada pilihan ini, kemas kini aplikasi WhatsApp dahulu.</p></div></div>`}
const F={pakaian,rambut,hadir,wa};
function lukis(){
 el.innerHTML=`<div class="pd-tabs" role="tablist">${TAB.map(t=>`<button type="button" role="tab" aria-selected="${t[0]===tab}" data-t="${t[0]}"><span>${t[1]}</span>${esc(t[2])}</button>`).join("")}</div><div class="pd-pn" role="tabpanel">${F[tab]()}</div>`}
el.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;
 if(b.dataset.t){tab=b.dataset.t;lukis()}
 else if(b.dataset.lk){langkah=+b.dataset.lk;lukis()}
 else if(b.dataset.lg){langkah=langkah+ +b.dataset.lg;if(langkah>=WA.length)langkah=0;if(langkah<0)langkah=0;lukis()}});
lukis();
})();
