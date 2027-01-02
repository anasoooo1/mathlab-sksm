/* Papan kerja peribadi. Kandungan datang daripada Web app sekolah (action "saya"),
   yang hanya menjawab kod guru pemilik. Tiada data peribadi dalam fail ini. */
(function(){
const $=s=>document.querySelector(s);
const D=window.SKSM27||{};
const API=()=>(D.api||"").trim();
const esc=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const BLN=["Jan","Feb","Mac","Apr","Mei","Jun","Jul","Ogos","Sep","Okt","Nov","Dis"];
const BLNP=["Januari","Februari","Mac","April","Mei","Jun","Julai","Ogos","September","Oktober","November","Disember"];
const HARI=["Ahad","Isnin","Selasa","Rabu","Khamis","Jumaat","Sabtu"];
const KW={"Sukan":"var(--sukan)","Panitia":"var(--panitia)","Kelas":"var(--kelas)","Kelab & lain-lain":"var(--kelab)"};
const KS="sksm-kod-saya";
let PER=false,P=null,J=null,TANDA={},TAPIS="",kod="",semua=false;

const hariIni=()=>{const n=new Date();return new Date(n.getFullYear(),n.getMonth(),n.getDate())};
const tgl=s=>{if(!s)return null;const[a,b,c]=s.split("-").map(Number);return new Date(a,b-1,c)};
const beza=d=>Math.round((d-hariIni())/864e5);
const fd=d=>d.getDate()+" "+BLN[d.getMonth()];
const julat=x=>{const a=tgl(x.d),b=tgl(x.e);return b&&+b!==+a?(a.getMonth()===b.getMonth()?a.getDate()+" hingga "+fd(b):fd(a)+" hingga "+fd(b)):HARI[a.getDay()]+", "+fd(a)};
const rehat=x=>/Rehat\.$/.test(x.t);
const siap=id=>!!TANDA[id];

function simpanKod(k,ingat){try{sessionStorage.setItem(KS,k);if(ingat)localStorage.setItem(KS,k)}catch(e){}}
function buangKod(){try{sessionStorage.removeItem(KS);localStorage.removeItem(KS)}catch(e){}}
function kodLama(){try{return sessionStorage.getItem(KS)||localStorage.getItem(KS)||""}catch(e){return ""}}

async function panggil(body){
 const r=await fetch(API(),{method:"POST",headers:{"Content-Type":"text/plain;charset=utf-8"},body:JSON.stringify(body)});
 return r.json();
}
async function buka(k,senyap){
 const m=$("#g-msg");
 if(!API()){m.textContent="Perkhidmatan sekolah belum disambungkan.";return}
 if(!k){m.textContent="Masukkan kod guru.";return}
 m.textContent=senyap?"Membuka...":"Menyemak kod...";$("#g-ok").disabled=true;
 try{
  const j=await panggil({action:"saya",kod:k});
  if(!j.ok){buangKod();m.textContent=/tidak sah|Terlalu/.test(j.error||"")?j.error:(/peribadi/.test(j.error||"")?"Halaman ini peribadi.":(j.error||"Tidak dapat dibuka."));if(/Tindakan tidak dikenali|action/i.test(j.error||""))m.textContent="Skrip sekolah perlu dikemas kini (tampal Code.gs baharu dan deploy versi baharu).";if(/permission|kebenaran/i.test(j.error||""))m.textContent="Skrip sekolah perlukan kebenaran baharu. Dalam Sheet sekolah, pilih menu Papan saya: hidupkan peringatan e-mel, kemudian tekan Allow.";return}
  kod=k;simpanKod(k,$("#g-ingat").checked||!!(function(){try{return localStorage.getItem(KS)}catch(e){}})());
  P=j.data||{};J=j.jadual||null;
  let lokal={};try{lokal=JSON.parse(localStorage.getItem("sksm-saya-tanda")||"{}")}catch(e){}
  TANDA=Object.assign({},lokal,j.tanda||{});
  PER=!!j.peringatan;
  $("#gate").hidden=true;$("#papan").hidden=false;$("#keluar").hidden=false;m.textContent="";
  lukis();
  if(window.RPH&&J)RPH.init({panggil:o=>panggil(Object.assign({action:"saya",kod},o)),J,D});
 }catch(e){m.textContent="Tidak dapat menghubungi perkhidmatan sekolah. Cuba lagi.";}
 finally{$("#g-ok").disabled=false}
}

let tSync=null;
function tanda(id,v){
 if(v)TANDA[id]=1;else delete TANDA[id];
 try{localStorage.setItem("sksm-saya-tanda",JSON.stringify(TANDA))}catch(e){}
 lukis();
 $("#sync").textContent="Menyimpan...";clearTimeout(tSync);
 tSync=setTimeout(async()=>{try{const j=await panggil({action:"saya",kod,tanda:TANDA});$("#sync").textContent=j.ok?"Tanda disimpan dan sama di semua peranti.":"Tanda disimpan di peranti ini sahaja.";}catch(e){$("#sync").textContent="Tanda disimpan di peranti ini sahaja.";}},900);
}
function kotak(id,label){return `<button type="button" class="box" data-id="${esc(id)}" aria-pressed="${siap(id)}" aria-label="${siap(id)?"Tandakan belum siap":"Tandakan siap"}: ${esc(label)}"></button>`}
function hintH(x){return x.tag==="agih"?'<span class="hint">Boleh agih</span>':x.tag==="templat"?'<span class="hint">Guna templat</span>':""}
function itemH(x,opt){
 opt=opt||{};const d=tgl(x.d),n=d?beza(d):null;
 let w="";
 if(d){w=(x.s?"<b>":"")+julat(x)+(x.s?"</b>":"");
  const akhir=tgl(x.e)||d,na=beza(akhir);
  if(n>0)w+=" · "+(n===1?"esok":n+" hari lagi");else if(n<=0&&na>=0)w+=" · sedang berjalan";else if(opt.lewat)w+=" · sudah lepas";}
 else w=BLNP[x.b-1]+" · cadangan persediaan";
 const lewat=opt.lewat&&d&&beza(tgl(x.e)||d)<0;
 return `<li class="${siap(x.id)?"done":""} ${lewat?"late":""}">${kotak(x.id,x.t)}<div class="it"><div class="t"><span class="tg ${esc(x.k.split(" ")[0])}">${esc(x.k)}</span>${esc(x.t)}${hintH(x)}</div><div class="w">${w}</div></div></li>`;
}

function fokusList(){
 const T=P.tugas||[],h=hariIni(),bln=h.getMonth()+1;
 const out=[];
 T.forEach(x=>{if(siap(x.id)||rehat(x))return;const d=tgl(x.d);
  if(d){const akhir=tgl(x.e)||d,n=beza(d),na=beza(akhir);
   if(na<0&&na>=-21)out.push({x,p:0,n});      // terlepas dalam 3 minggu lalu
   else if(na>=0&&n<=14)out.push({x,p:1,n});  // berjalan atau dalam 14 hari
  }else if(x.b===bln||(x.b===bln%12+1&&h.getDate()>=22))out.push({x,p:2,n:99});
  else if(x.b<bln&&x.b>=bln-1)out.push({x,p:0,n:-1});
 });
 // Jika cuti dan tiada apa-apa, tunjuk dua perkara bertarikh seterusnya.
 if(!out.length)T.filter(x=>x.d&&!siap(x.id)&&!rehat(x)&&beza(tgl(x.d))>14).slice(0,2).forEach(x=>out.push({x,p:3,n:beza(tgl(x.d))}));
 out.sort((a,b)=>a.p===2&&b.p!==2?1:b.p===2&&a.p!==2?-1:a.n-b.n);
 return out;
}

function lukis(){
 const h=hariIni();
 $("#h-hari").textContent=HARI[h.getDay()]+", "+h.getDate()+" "+BLNP[h.getMonth()]+" "+h.getFullYear();
 const jam=new Date().getHours();
 $("#h-sapa").innerHTML=(jam<12?"Selamat pagi":jam<15?"Selamat tengah hari":jam<19?"Selamat petang":"Selamat malam")+", Cikgu Anas<span class=\"dot\">.</span>";
 $("#h-mat").textContent=P.matlamat||"";
 const T=P.tugas||[];

 // Kiraan detik: tiga acara bertarikh buku seterusnya (bukan cuti) dan minggu bertugas seterusnya
 const akan=T.filter(x=>x.s&&x.d&&!rehat(x)&&beza(tgl(x.e)||tgl(x.d))>=0);
 const bt=akan.find(x=>/Guru bertugas/.test(x.t));
 const besar=akan.filter(x=>x!==bt&&!/Kelab STEM|Guru bertugas/.test(x.t)).slice(0,3);
 const cd=[...besar,bt].filter(Boolean).map(x=>{const n=beza(tgl(x.d));return `<div><b>${n<=0?"Kini":n}</b><span><small>${n<=0?"sedang berjalan":n===1?"hari lagi, esok":"hari lagi"}</small>${esc(x.t.replace(/ \(.*\)$/,"").replace(/ minggu ini$/,""))}</span></div>`});
 $("#cd").innerHTML=cd.join("");

 // Fokus
 const F=fokusList(),had=semua?F.length:5;
 $("#fokus").innerHTML=F.length?F.slice(0,had).map(o=>itemH(o.x,{lewat:true})).join(""):'<li class="empty">Tiada kerja mendesak. Rehat dahulu.</li>';
 $("#f-sub").textContent=F.length?(F.length>5&&!semua?"5 paling dekat daripada "+F.length:F.length+" perkara"):"";
 const mb=$("#f-more");mb.hidden=F.length<=5;mb.textContent=semua?"Tunjuk 5 sahaja":"Lihat semua "+F.length+" perkara";

 // Kelas hari ini
 kelas();auto();

 // Perlu disahkan
 const B=P.belum||[];
 $("#belum").innerHTML=B.map(x=>`<li class="${siap(x.id)?"done":""}">${kotak(x.id,x.t)}<div class="it"><div class="t">${esc(x.t)}</div></div></li>`).join("");
 $("#bl-sub").textContent=B.filter(x=>!siap(x.id)).length+" belum";

 // Pertindihan
 const Tdh=(P.tindih||[]).filter(x=>beza(tgl(x.d))>=-6);
 $("#tindih").innerHTML=Tdh.length?Tdh.slice(0,semua?9:3).map(x=>`<div><b>${esc(x.t)}</b><span>${esc(x.c)}</span></div>`).join(""):'<p class="empty">Tiada pertindihan lagi.</p>';

 // Kelompok
 $("#kelompok").innerHTML=(P.kelompok||[]).map(g=>{const buka=T.filter(x=>x.k===g.k&&!siap(x.id)&&!rehat(x)&&(!x.d||beza(tgl(x.e)||tgl(x.d))>=0)).length;
  return `<button type="button" style="--c:${KW[g.k]||"var(--ink)"}" data-k="${esc(g.k)}" aria-pressed="${TAPIS===g.k}"><h3>${esc(g.k)}</h3><span class="n">${g.j.length} jawatan · ${esc(g.nota)}</span><span class="open">${buka} kerja belum siap</span><ul>${g.j.map(j=>`<li>${esc(j)}</li>`).join("")}</ul></button>`}).join("");

 // Tapis + bulan
 $("#tapis").innerHTML=["",...Object.keys(KW)].map(k=>`<button type="button" data-k="${esc(k)}" aria-pressed="${TAPIS===k}">${k||"Semua"}</button>`).join("");
 const bln=h.getMonth()+1,open=[...document.querySelectorAll("details.mo[open]")].map(d=>+d.dataset.b);
 let html="";
 for(let b=1;b<=12;b++){
  const L=T.filter(x=>x.b===b&&(!TAPIS||x.k===TAPIS));if(!L.length)continue;
  const kerja=L.filter(x=>!rehat(x)),s=kerja.filter(x=>siap(x.id)).length;
  const isOpen=open.length?open.includes(b):b===bln;
  html+=`<details class="mo" data-b="${b}" ${isOpen?"open":""}><summary><span>${BLNP[b-1]}</span><small>${s}/${kerja.length} siap<span class="pb" style="display:inline-block;vertical-align:middle"><i style="width:${kerja.length?Math.round(s/kerja.length*100):0}%"></i></span></small></summary><ul class="ck">${L.map(x=>itemH(x)).join("")}</ul></details>`;
 }
 $("#bulan").innerHTML=html;
 const kj=T.filter(x=>!rehat(x));$("#y-sub").textContent=kj.filter(x=>siap(x.id)).length+" daripada "+kj.length+" siap";

 $("#rutin").innerHTML=(P.rutin||[]).map(r=>`<dt>${esc(r[0])}</dt><dd>${esc(r[1])}</dd>`).join("");
 $("#pautan").innerHTML=(P.pautan||[]).filter(p=>/^(https:\/\/|\/)/.test(p[1])).map(p=>`<a href="${esc(p[1])}" ${/^https/.test(p[1])?'target="_blank" rel="noopener"':""}>${esc(p[0])}</a>`).join("");
}

function auto(){
 $("#auto").innerHTML=[
  ["Peringatan e-mel",PER?'<span class="on">Hidup.</span> E-mel sekitar 6 pagi pada hari yang ada kerja, dan ringkasan minggu setiap Ahad.':'<span class="off">Belum hidup.</span> Dalam Sheet sekolah, pilih menu skrip dan tekan "Papan saya: hidupkan peringatan e-mel".'],
  ["Google Calendar","Tarikh bertulisan tebal boleh dimasukkan ke kalendar cikgu sekali tekan: menu skrip Sheet sekolah, \"Papan saya: masukkan tarikh penting ke Google Calendar\"."],
  ["Tanda siap","Disimpan dalam skrip sekolah, jadi sama di Mac dan telefon."],
  ["RPH","Cadangan isi diambil daripada RPT mengikut minggu dan jadual cikgu. RPH yang disimpan masuk ke fail peribadi dalam Drive cikgu."]
 ].map(x=>`<div><b>${x[0]}</b><span>${x[1]}</span></div>`).join("");
}
function kelas(){
 const box=$("#kelas");
 if(!J||!J.h){box.innerHTML='<li class="empty" style="display:block">Jadual belum tersedia.</li>';return}
 const NH=["AHAD","ISNIN","SELASA","RABU","KHAMIS","JUMAAT","SABTU"];
 let d=new Date(),label="Kelas hari ini",tambah=0;
 if(d.getDay()===0||d.getDay()===6){tambah=d.getDay()===6?2:1;label="Kelas Isnin"}
 const hn=NH[(d.getDay()+tambah)%7];
 const M=hn==="JUMAAT"?(D.masaJ||D.masa||[]):(D.masa||[]);
 const L=(J.h[hn]||[]).slice().sort((a,b)=>a.s-b.s);
 $("#kl-h").textContent=label;
 const f=t=>{if(!t)return"";let[hh,mm]=t.split(":").map(Number);if(hh<7)hh+=12;return hh%12===0?12+"."+String(mm).padStart(2,"0"):(hh>12?hh-12:hh)+"."+String(mm).padStart(2,"0")};
 const mins=t=>{let[hh,mm]=t.split(":").map(Number);if(hh<7)hh+=12;return hh*60+mm};
 const kini=tambah?-1:d.getHours()*60+d.getMinutes();
 box.innerHTML=L.length?L.map(c=>{const a=M[c.s-1],b=M[c.e];const now=a&&b&&kini>=mins(a)&&kini<mins(b);
  return `<li class="${now?"now":""}"><span class="tm">${f(a)} hingga ${f(b)}</span><span><b>${esc(c.m)}</b>${c.k?" · "+esc(c.k):""}</span></li>`}).join(""):'<li class="empty" style="display:block">Tiada kelas.</li>';
}

document.addEventListener("click",e=>{
 const b=e.target.closest(".box");if(b){tanda(b.dataset.id,b.getAttribute("aria-pressed")!=="true");return}
 const k=e.target.closest("#kelompok button,#tapis button");if(k){TAPIS=TAPIS===k.dataset.k&&k.closest("#kelompok")?"":k.dataset.k;document.querySelectorAll("details.mo").forEach(d=>d.removeAttribute("open"));lukis();if(k.closest("#kelompok"))$("#b-tahun").scrollIntoView({behavior:"smooth"});const m=document.querySelector("details.mo");if(m&&TAPIS)m.open=true;return}
});
$("#f-more").onclick=()=>{semua=!semua;lukis()};
$("#g-ok").onclick=()=>buka($("#g-kod").value.trim());
$("#g-kod").addEventListener("keydown",e=>{if(e.key==="Enter")buka($("#g-kod").value.trim())});
$("#keluar").onclick=()=>{buangKod();location.reload()};
const k0=kodLama();if(k0)buka(k0,true);
})();
