/* Pembina RPH untuk papan peribadi. Cadangan diambil daripada RPT 2027 (window.RPT27).
   Disimpan dalam Drive peribadi melalui Web app sekolah (action "saya" + rphSimpan). */
window.RPH=(function(){
const $=s=>document.querySelector(s);
const esc=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const HARI=["AHAD","ISNIN","SELASA","RABU","KHAMIS","JUMAAT","SABTU"],HN=["Ahad","Isnin","Selasa","Rabu","Khamis","Jumaat","Sabtu"];
const BLN=["Jan","Feb","Mac","Apr","Mei","Jun","Jul","Ogos","Sep","Okt","Nov","Dis"];
const F=[["tema","Tema / tajuk"],["sk","Standard kandungan"],["sp","Standard pembelajaran"],["obj","Objektif"],["kriteria","Kriteria kejayaan"],["akt","Aktiviti"],["pak","PAK-21 / i-Think"],["terbeza","Pembelajaran terbeza"],["bbm","Bahan bantu mengajar"],["emk","Elemen merentas kurikulum"],["pbd","Pentaksiran (PBD)"],["kbat","Soalan KBAT"],["refleksi","Refleksi"]];
let C=null,tarikh="",simpanan={},ubah=false,tS=null;

const iso=d=>d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");
const tgl=s=>{const[a,b,c]=s.split("-").map(Number);return new Date(a,b-1,c)};
const fd=s=>{const d=tgl(s);return d.getDate()+" "+BLN[d.getMonth()]};
function hariSekolahSeterusnya(d){d=new Date(d);while(d.getDay()===0||d.getDay()===6)d.setDate(d.getDate()+1);return d}
function kunciRpt(c){const m=String(c.m||"").toUpperCase(),t=(String(c.k||"").match(/^(\d)/)||[])[1];
 if(m==="MT")return t==="1"?"mt1":t==="4"?"mt4":"";if(m==="RBT")return t?"rbt"+t:"";return ""}
function subjek(c){const m=String(c.m||"").toUpperCase();return m==="MT"?"Matematik":m==="RBT"?"Reka Bentuk dan Teknologi":/^PJ/.test(m)?"Pendidikan Jasmani":c.m}
function barisMinggu(key,iso_){const R=(window.RPT27||{})[key];if(!R)return[];return R.rows.filter(r=>iso_>=r.a&&iso_<=r.b)}
function pecahAkt(akt){const o={akt:[],pak:"",terbeza:[],pbd:[],kbat:""};String(akt||"").split("\n").forEach(l=>{l=l.trim();if(!l)return;
 const m=l.match(/^•\s*([^:]+):\s*(.*)$/);if(!m){o.akt.push(l);return}const k=m[1].toUpperCase(),v=m[2];
 if(/PAK-21/.test(k))o.pak=v;else if(/TERBEZA/.test(k))o.terbeza.push(v);else if(/^(RENDAH|SEDERHANA|TINGGI)$/.test(k))o.terbeza.push(m[1]+": "+v);
 else if(/PENTAKSIRAN/.test(k))o.pbd.push(v);else if(/^TP\d|CADANGAN DK/.test(k))o.pbd.push(m[1]+": "+v);else if(/KBAT/.test(k))o.kbat=v;else o.akt.push(l)});
 return{akt:o.akt.join("\n"),pak:o.pak,terbeza:o.terbeza.join("\n"),pbd:o.pbd.join("\n"),kbat:o.kbat}}
function sesiMinggu(key,iso_,kelas){ // semua sesi kelas yang sama dalam minggu ini, ikut urutan hari
 const d=tgl(iso_),isnin=new Date(d);isnin.setDate(d.getDate()-((d.getDay()+6)%7));const out=[];
 for(let i=0;i<5;i++){const h=new Date(isnin);h.setDate(isnin.getDate()+i);(C.J.h[HARI[h.getDay()]]||[]).slice().sort((a,b)=>a.s-b.s).forEach(c=>{if(kunciRpt(c)===key&&(!kelas||c.k===kelas))out.push({tarikh:iso(h),c})})}
 return out}
function cadangan(c,iso_){
 const key=kunciRpt(c),rows=barisMinggu(key,iso_);
 if(!key)return{nota:"Tiada RPT untuk "+c.m+" dalam papan ini. Isi sendiri."};
 if(!rows.length)return{nota:"Tiada minggu RPT pada tarikh ini (cuti atau di luar takwim)."};
 const kelasSama=rows.filter(r=>!r.khas);
 if(!kelasSama.length){const r=rows[0];return{minggu:r.m,tema:r.tema,nota:r.cuti?"Minggu cuti: "+r.tema:(r.tema+(r.cat?" · "+r.cat:"")),khas:1}}
 // Bahagikan SP minggu ini kepada sesi-sesi kelas yang sama
 const sesi=sesiMinggu(key,iso_,c.k),idx=Math.max(0,sesi.findIndex(x=>x.tarikh===iso_&&x.c.s===c.s));
 let sp=[];kelasSama.forEach(r=>String(r.sp||"").split("\n").forEach(l=>{if(l.trim())sp.push({r,l:l.trim()})}));
 const n=Math.max(1,sesi.length),bah=[];for(let i=0;i<n;i++)bah.push([]);
 if(sp.length>=n)sp.forEach((x,i)=>bah[Math.floor(i*n/sp.length)].push(x));else for(let i=0;i<n;i++)bah[i].push(sp[Math.min(i,sp.length-1)]);
 const mine=bah[idx]||bah[0],r=(mine[0]||{}).r||kelasSama[0],p=pecahAkt(r.akt);
 const ulang=sp.length<n&&idx>=sp.length;
 return{minggu:r.m,key,tema:String(r.tema||"").replace(/\n/g," · "),sk:r.sk||"",sp:mine.map(x=>x.l).join("\n"),obj:r.obj||"",akt:p.akt+(ulang?"\n(Sesi pengukuhan: ulang kaji dan latihan tambahan bagi SP ini.)":""),pak:p.pak,terbeza:p.terbeza,pbd:p.pbd,kbat:p.kbat,
  kriteria:"Murid berjaya jika dapat menjawab sekurang-kurangnya 4 daripada 5 soalan dengan betul.",bbm:"",emk:"",refleksi:"___ / ___ murid mencapai objektif. ___ murid perlu bimbingan lanjut.",
  sesiKe:idx+1,sesiJum:n,komp:r.komp||"",cat:r.cat||""}}
function sesiHari(iso_){const d=tgl(iso_);return(C.J&&C.J.h&&C.J.h[HARI[d.getDay()]]||[]).filter(c=>!/^PER/i.test(c.m)).slice().sort((a,b)=>a.s-b.s)}
function masa(c,iso_){const d=tgl(iso_),M=d.getDay()===5?(C.D.masaJ||C.D.masa):C.D.masa;const f=t=>{if(!t)return"";let[h,m]=t.split(":").map(Number);if(h<7)h+=12;return(h>12?h-12:h)+"."+String(m).padStart(2,"0")};return f(M[c.s-1])+" hingga "+f(M[c.e])}
const kslot=c=>(c.m+"-"+c.k+"-"+c.s).replace(/[^A-Za-z0-9_.-]/g,"_");

function lukisMinggu(){
 const box=$("#rph-minggu");const d=tgl(tarikh),isnin=new Date(d);isnin.setDate(d.getDate()-((d.getDay()+6)%7));
 const keys=["mt1","mt4","rbt4","rbt5","rbt6"];const out=[];
 keys.forEach(k=>{const s=sesiMinggu(k,iso(isnin));if(!s.length)return;const rows=barisMinggu(k,iso(isnin)).concat(barisMinggu(k,s[0].tarikh));
  const r=rows.find(x=>!x.khas)||rows[0];const R=window.RPT27[k];const kelas=[...new Set(s.map(x=>x.c.k))].join(", ");
  out.push(`<div><b>${esc(R.nama)}</b><span class="rk">${esc(kelas)} · ${s.length} sesi</span>${r?`<span class="rm">${esc(r.m||"")} ${esc(String(r.tema||"").replace(/\n/g," · "))}</span>${r.sp?`<span class="rs">${esc(String(r.sp).split("\n").slice(0,3).join(" · "))}${String(r.sp).split("\n").length>3?" …":""}</span>`:""}`:'<span class="rs">Tiada minggu RPT.</span>'}</div>`)});
 box.innerHTML=out.length?out.join(""):'<p class="empty">Tiada kelas Matematik atau RBT minggu ini.</p>';
}
function lukis(){
 const d=tgl(tarikh);$("#rph-tarikh").value=tarikh;
 $("#rph-hari").textContent=HN[d.getDay()]+", "+fd(tarikh);
 lukisMinggu();
 const S=sesiHari(tarikh),box=$("#rph-kad");
 if(!S.length){box.innerHTML='<p class="empty">Tiada kelas pada hari ini.</p>';return}
 const hari=simpanan[tarikh]||{};
 box.innerHTML=S.map(c=>{const k=kslot(c),cd=cadangan(c,tarikh),v=Object.assign({},cd,hari[k]||{}),disimpan=!!hari[k];
  return `<article class="rph" data-k="${esc(k)}"><header><div><span class="rt2">${esc(masa(c,tarikh))}</span><h3>${esc(subjek(c))} · ${esc(c.k||"")}</h3>${cd.minggu?`<span class="rb">${esc(cd.minggu)}${cd.sesiJum>1?" · sesi "+cd.sesiKe+" daripada "+cd.sesiJum:""}</span>`:""}${disimpan?'<span class="rb ok">Disimpan</span>':'<span class="rb">Cadangan RPT</span>'}</div>
  <div class="ra"><button type="button" class="sb ghost" data-act="ai">Perkemas dengan AI</button><button type="button" class="sb ghost" data-act="reset">Guna cadangan RPT</button></div></header>
  ${cd.nota?`<p class="rn">${esc(cd.nota)}</p>`:""}
  <div class="rf">${F.map(([f,l])=>`<label><span>${l}</span><textarea data-f="${f}" rows="${/akt|terbeza|pbd|obj|sp/.test(f)?4:2}">${esc(v[f]||"")}</textarea></label>`).join("")}</div></article>`}).join("");
 box.querySelectorAll("textarea").forEach(t=>{t.style.height="auto";t.style.height=Math.min(420,t.scrollHeight+4)+"px"});
}
function kumpul(){const o={};document.querySelectorAll("#rph-kad .rph").forEach(a=>{const v={};a.querySelectorAll("textarea").forEach(t=>v[t.dataset.f]=t.value);o[a.dataset.k]=v});return o}
async function simpan(){
 const data=kumpul();simpanan[tarikh]=data;ubah=false;
 try{localStorage.setItem("sksm-rph-"+tarikh,JSON.stringify(data))}catch(e){}
 $("#rph-msg").textContent="Menyimpan...";
 try{const j=await C.panggil({rphSimpan:{tarikh,data}});$("#rph-msg").textContent=j.ok?"RPH disimpan dalam Drive peribadi.":(j.error||"Disimpan di peranti ini sahaja.");}
 catch(e){$("#rph-msg").textContent="Disimpan di peranti ini sahaja. Cuba simpan lagi bila ada talian."}
 document.querySelectorAll("#rph-kad .rb:not(.ok)").forEach(b=>{if(b.textContent==="Cadangan RPT"){b.textContent="Disimpan";b.classList.add("ok")}});
}
async function muat(){
 const d=tgl(tarikh),isnin=new Date(d);isnin.setDate(d.getDate()-((d.getDay()+6)%7));const jumaat=new Date(isnin);jumaat.setDate(isnin.getDate()+4);
 try{const l=JSON.parse(localStorage.getItem("sksm-rph-"+tarikh)||"null");if(l)simpanan[tarikh]=l}catch(e){}
 lukis();
 try{const j=await C.panggil({rphBaca:{dari:iso(isnin),hingga:iso(jumaat)}});if(j.ok&&j.rph){Object.assign(simpanan,j.rph);if(!ubah)lukis()}}catch(e){}
}
function tukar(n){if(ubah)simpan();const d=tgl(tarikh);do{d.setDate(d.getDate()+n)}while(d.getDay()===0||d.getDay()===6);tarikh=iso(d);muat()}
async function ai(art){
 const btn=art.querySelector('[data-act="ai"]'),v={};art.querySelectorAll("textarea").forEach(t=>v[t.dataset.f]=t.value);
 const h=art.querySelector("h3").textContent.split(" · ");btn.disabled=true;btn.textContent="AI sedang menulis...";
 try{const j=await C.panggil({rph:{subjek:h[0],kelas:h[1]||"",masa:art.querySelector(".rt2").textContent,minggu:(art.querySelector(".rb")||{}).textContent||"",tema:v.tema,sk:v.sk,sp:v.sp,obj:v.obj,akt:[v.akt,v.pak,v.terbeza].join("\n")}});
  if(!j.ok){$("#rph-msg").textContent=j.nokey?"Kunci AI belum diset dalam skrip Sheet sekolah.":(j.error||"AI tidak dapat menulis sekarang.");return}
  const m={objektif:"obj",kriteria:"kriteria",aktiviti:"akt",bbm:"bbm",emk:"emk",pbd:"pbd",refleksi:"refleksi"};
  Object.keys(m).forEach(k=>{if(j.rph[k]){const t=art.querySelector(`textarea[data-f="${m[k]}"]`);t.value=j.rph[k];t.style.height="auto";t.style.height=Math.min(420,t.scrollHeight+4)+"px"}});
  ubah=true;$("#rph-msg").textContent="Draf AI dimasukkan. Semak dahulu, kemudian tekan Simpan.";
 }catch(e){$("#rph-msg").textContent="Tidak dapat menghubungi AI. Cuba lagi."}
 finally{btn.disabled=false;btn.textContent="Perkemas dengan AI"}
}
function cetak(){
 const d=tgl(tarikh),arts=[...document.querySelectorAll("#rph-kad .rph")];if(!arts.length)return;
 const w=window.open("","_blank");if(!w){$("#rph-msg").textContent="Benarkan pop-up untuk mencetak.";return}
 const body=arts.map(a=>{const rows=[...a.querySelectorAll("label")].filter(l=>l.querySelector("textarea").value.trim()).map(l=>`<tr><th>${esc(l.querySelector("span").textContent)}</th><td>${esc(l.querySelector("textarea").value).replace(/\n/g,"<br>")}</td></tr>`).join("");
  return `<section><h2>${esc(a.querySelector("h3").textContent)}</h2><p>${HN[d.getDay()]}, ${fd(tarikh)} 2027 · ${esc(a.querySelector(".rt2").textContent)}</p><table>${rows}</table></section>`}).join("");
 w.document.write(`<!DOCTYPE html><html lang="ms"><head><meta charset="utf-8"><title>RPH ${tarikh}</title><style>body{font:12px/1.45 Arial,sans-serif;color:#111;margin:18mm}h1{font-size:16px;margin:0 0 4px}h2{font-size:14px;margin:0}p{margin:2px 0 8px;color:#444}section{break-inside:avoid;margin-bottom:16px}table{width:100%;border-collapse:collapse}th,td{border:1px solid #999;padding:5px 7px;text-align:left;vertical-align:top}th{width:28%;background:#f1f1f1}.sig{margin-top:26px;display:flex;justify-content:space-between}</style></head><body><h1>Rancangan Pengajaran Harian · SK Seri Mendapat</h1><p>Muhammad Anas bin Nazmi</p>${body}<div class="sig"><span>Disediakan oleh: ______________________</span><span>Disemak oleh: ______________________</span></div><script>window.onload=()=>setTimeout(()=>print(),300)<\/script></body></html>`);
 w.document.close();
}
function init(ctx){
 C=ctx;tarikh=iso(hariSekolahSeterusnya(new Date()));
 const box=$("#b-rph");box.hidden=false;
 const mula=()=>{muat();
  $("#rph-prev").onclick=()=>tukar(-1);$("#rph-next").onclick=()=>tukar(1);
  $("#rph-tarikh").onchange=e=>{if(ubah)simpan();if(e.target.value){tarikh=iso(hariSekolahSeterusnya(tgl(e.target.value)));muat()}};
  $("#rph-simpan").onclick=simpan;$("#rph-cetak").onclick=cetak;
  $("#rph-kad").addEventListener("input",()=>{ubah=true;$("#rph-msg").textContent="Ada perubahan belum disimpan.";clearTimeout(tS);tS=setTimeout(simpan,4000)});
  $("#rph-kad").addEventListener("click",e=>{const b=e.target.closest("[data-act]");if(!b)return;const art=b.closest(".rph");
   if(b.dataset.act==="ai")ai(art);else if(b.dataset.act==="reset"){const h=simpanan[tarikh]||{};delete h[art.dataset.k];simpanan[tarikh]=h;lukis();ubah=true;$("#rph-msg").textContent="Cadangan RPT dipulihkan. Tekan Simpan untuk simpan."}});
 };
 if(window.RPT27)mula();else{const s=document.createElement("script");s.src="/assets/rpt-2027.js?v=20270102a";s.onload=mula;s.onerror=()=>{$("#rph-kad").innerHTML='<p class="empty">RPT tidak dapat dimuatkan.</p>'};document.head.append(s)}
}
return{init,_cadangan:(c,d)=>cadangan(c,d)};
})();
