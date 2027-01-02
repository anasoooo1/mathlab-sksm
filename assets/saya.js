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
  try{pelekat()}catch(e){}lukis();pilih(idxDari((location.hash||"").slice(1)),{tanpaHash:!location.hash});try{gelembung()}catch(e){}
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
 const jj=!opt.tanpaJ&&P.peranan?(petaJawatan()[x.id]||[]):[];
 return `<li class="${siap(x.id)?"done":""} ${lewat?"late":""}">${kotak(x.id,x.t)}<div class="it"><div class="t">${opt.tanpaJ?"":`<span class="tg ${esc(x.k.split(" ")[0])}">${esc(x.k)}</span>`}${esc(x.t)}${hintH(x)}</div><div class="w">${w}${jj.length?` · <span class="jwn">${esc(jj.slice(0,2).join(", "))}${jj.length>2?" dan "+(jj.length-2)+" lagi":""}</span>`:""}</div></div></li>`;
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
 rujukan();jawatan();dek();pantas();
}

/* ---------- Dek kad, tab dan pelekat (gaya laman PdP interaktif) ---------- */
const TABS=[
 {id:"hari",t:"Hari ini",e:"☀️",c:"#f2a900",bg:"#fff5d9"},
 {id:"fokus",t:"Fokus",e:"🎯",c:"#e0513a",bg:"#fde9e4"},
 {id:"jawatan",t:"Jawatan",e:"🧭",c:"#0e7490",bg:"#e0f3f7"},
 {id:"rujukan",t:"Rujukan",e:"📂",c:"#1f9d6b",bg:"#e2f5ec"},
 {id:"rph",t:"RPH",e:"📝",c:"#2f6fd6",bg:"#e5eefc"},
 {id:"pbd",t:"PBD",e:"🏆",c:"#8a55c9",bg:"#f0e8fa"},
 {id:"tahun",t:"Tahunan",e:"🗓️",c:"#d9822b",bg:"#fdeedd"},
 {id:"lain",t:"Lain-lain",e:"⚙️",c:"#5b6470",bg:"#ecebe7"}
];
let AKTIF=0,seret=0;
function idxDari(h){const i=TABS.findIndex(t=>t.id===h);return i<0?0:i}
function statTab(id){
 const T=P.tugas||[];
 if(id==="hari"){const n=document.querySelectorAll("#kelas li:not(.empty)").length;return n?n+" kelas":"Tiada kelas"}
 if(id==="fokus"){const n=fokusList().length;return n?(n>5?"5 perkara dahulu":n+" perkara dekat"):"Tiada yang mendesak"}
 if(id==="jawatan"){const R=P.peranan;if(!R)return "Perlu kemas kini skrip";const ada={};T.forEach(x=>{if(!rehat(x))ada[x.id]=1});const ids=[...new Set(R.flatMap(r=>r.mula.concat(r.tahun)))].filter(i=>ada[i]);return ids.filter(siap).length+"/"+ids.length+" siap"}
 if(id==="rujukan"){const R=P.rujukan;return R?R.j.length+" jawatan":"Perlu kemas kini skrip"}
 if(id==="rph")return J?"Ikut jadual dan RPT":"Perlu jadual";
 if(id==="pbd")return "TP, tugasan, projek";
 if(id==="tahun"){const kj=T.filter(x=>!rehat(x));return kj.filter(x=>siap(x.id)).length+"/"+kj.length+" siap"}
 if(id==="lain")return PER?"Peringatan hidup":"Peringatan belum hidup";
 return "";
}
function dek(){
 const d=$("#deck");
 d.innerHTML=TABS.map((t,i)=>`<button type="button" class="kd" data-i="${i}" style="--c:${t.c};--bg:${t.bg}" aria-label="${esc(t.t)}"><span class="kt">${esc(t.t)}</span><span class="ke">${t.e}</span><span class="ks">${esc(statTab(t.id))}</span><span class="kb">${i===AKTIF?"Sedang dibuka":"Buka"}</span></button>`).join("");
 $("#pills").innerHTML=TABS.map((t,i)=>`<button type="button" role="tab" data-i="${i}" aria-selected="${i===AKTIF}" style="--c:${t.c}">${t.e} ${esc(t.t)}</button>`).join("");
 susun(0);
}
function susun(dx){
 const w=($("#deck").clientWidth||320),sw=Math.min(230,w*.6);
 const geser=dx/sw;
 document.querySelectorAll("#deck .kd").forEach(k=>{
  const off=+k.dataset.i-AKTIF+geser,a=Math.abs(off);
  k.style.transform=`translateX(calc(-50% + ${off*sw*.62}px)) rotateY(${Math.max(-40,Math.min(40,-off*26))}deg) scale(${Math.max(.6,1-a*.15)})`;
  k.style.zIndex=String(100-Math.round(a*10));
  k.style.opacity=a>2.4?"0":String(1-Math.max(0,a-1)*.35);
  k.classList.toggle("on",Math.round(off)===0);
  k.tabIndex=Math.round(off)===0?0:-1;
 });
}
function pilih(i,opt){
 opt=opt||{};i=(i+TABS.length)%TABS.length;AKTIF=i;const t=TABS[i];
 document.documentElement.style.setProperty("--tema",t.c);document.documentElement.style.setProperty("--temabg",t.bg);
 document.querySelectorAll(".pn").forEach(p=>{const on=p.dataset.p===t.id;if(on&&p.hidden){p.hidden=false;p.classList.remove("masuk");void p.offsetWidth;p.classList.add("masuk")}else if(!on)p.hidden=true});
 dek();
 const pb=document.querySelector(`#pills button[data-i="${i}"]`);if(pb&&pb.scrollIntoView)try{pb.scrollIntoView({block:"nearest",inline:"center",behavior:"smooth"})}catch(e){}
 if(!opt.tanpaHash)try{history.replaceState(null,"","#"+t.id)}catch(e){}
 if(opt.tatal)$("#pills").scrollIntoView({behavior:"smooth",block:"start"});
 const rt=$("#rph-tiada");if(rt)rt.hidden=!$("#b-rph").hidden;
}
function pantas(){
 $("#pantas").innerHTML=TABS.filter(t=>t.id!=="hari").map(t=>`<button type="button" data-tab="${t.id}" style="--c:${t.c};--bg:${t.bg}"><span>${t.e}</span><b>${esc(t.t)}</b><small>${esc(statTab(t.id))}</small></button>`).join("");
}
const PELEKAT=["🌈","⭐","🍎","🦋","✏️","🎓","🐝","📐","🏅","💡"];
function bendera(){
 const b=document.querySelector(".bunting");if(!b||b.childElementCount)return;
 const W=24,C=["#f28c8c","#ffd166","#8fd3c1","#a5b4fc","#f9a8d4"];let t="";
 for(let i=0;i<W;i++){const x=i*50;t+=`<path d="M${x+3} ${4+Math.sin(i/2)*1.5}L${x+47} ${4+Math.sin((i+1)/2)*1.5}L${x+25} 30Z" fill="${C[i%5]}" stroke="#1d1a16" stroke-width="1.5" stroke-linejoin="round"/>`}
 b.innerHTML=`<svg viewBox="0 0 1200 34" preserveAspectRatio="none" aria-hidden="true"><path d="M0 4Q600 9 1200 4" fill="none" stroke="#1d1a16" stroke-width="2"/>${t}</svg>`;
}
function pelekat(){bendera();
 const b=$("#stk");if(!b||b.childElementCount)return;
 const pos=[[3,8],[90,6],[6,70],[92,62],[16,38],[84,34],[48,2],[2,40],[95,88],[10,92]];
 b.innerHTML=PELEKAT.map((e,i)=>`<span style="left:${pos[i][0]}%;top:${pos[i][1]}%;animation-delay:${-(i*.7)}s">${e}</span>`).join("");
}
let tGel=null,iGel=0;
function gelembung(){
 const jam=new Date().getHours();
 const sapa=(jam<12?"Selamat pagi":jam<15?"Selamat tengah hari":jam<19?"Selamat petang":"Selamat malam")+", Cikgu Anas! Jom mula kerja 👋";
 const F=fokusList();const L=[sapa];
 if(F.length){const x=F[0].x,d=tgl(x.d);L.push("Paling dekat: "+x.t.replace(/ \(.*\)$/,"")+(d?" ("+(beza(d)>0?beza(d)+" hari lagi":"sedang berjalan")+")":""));}
 const B=(P.belum||[]).filter(x=>!siap(x.id)).length;if(B)L.push(B+" perkara masih perlu disahkan 🔎");
 L.push("Leret kad atau tekan tab untuk tukar bahagian ✨");
 const el=$("#h-sapa");
 const tukar=()=>{el.classList.remove("pop");void el.offsetWidth;el.textContent=L[iGel%L.length];el.classList.add("pop");iGel++};
 clearInterval(tGel);iGel=0;tukar();
 if(!(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches))tGel=setInterval(tukar,6000);
}

/* ---------- Kerja ikut jawatan ---------- */
let JW_K="",JW_Q="",JW_SIAP=false;const JW_BUKA=new Set();
function petaJawatan(){const m={};(P.peranan||[]).forEach(r=>r.mula.concat(r.tahun).forEach(id=>{(m[id]=m[id]||[]).push(r.j)}));return m}
function jawatan(){
 const R=P.peranan,box=$("#jawatan");if(!box)return;
 if(!R){box.innerHTML='<p class="empty">Senarai kerja terperinci bagi 28 jawatan sudah disediakan dalam Drive peribadi cikgu. Ia akan muncul di sini selepas Code.gs terbaharu ditampal dalam Sheet sekolah dan versi baharu di-deploy.</p>';$("#jw-tapis").innerHTML="";$("#jw-ring").textContent="";return}
 const byId={};(P.tugas||[]).forEach(x=>byId[x.id]=x);
 const F=(P.rujukan&&P.rujukan.f)||{};
 $("#jw-tapis").innerHTML=["",...Object.keys(KW)].map(k=>`<button type="button" data-jk="${esc(k)}" aria-pressed="${JW_K===k}">${k||"Semua"}</button>`).join("")+`<button type="button" data-jsiap aria-pressed="${JW_SIAP}">Sembunyi yang siap</button>`;
 const q=JW_Q.toLowerCase();
 const L=R.filter(r=>(!JW_K||r.k===JW_K)&&(!q||r.j.toLowerCase().includes(q)||r.ringkas.toLowerCase().includes(q)||r.mula.concat(r.tahun).some(id=>byId[id]&&byId[id].t.toLowerCase().includes(q))||r.rutin.some(x=>x.toLowerCase().includes(q))));
 let jum=0,ok=0;
 box.innerHTML=L.length?L.map(r=>{
  const ids=r.mula.concat(r.tahun).filter(id=>byId[id]&&!rehat(byId[id]));
  const s=ids.filter(siap).length;jum+=ids.length;ok+=s;
  const pc=ids.length?Math.round(s/ids.length*100):0;
  const li=id=>{const x=byId[id];if(!x||(JW_SIAP&&siap(id)))return"";return itemH(x,{lewat:true,tanpaJ:true})};
  const mula=r.mula.map(li).join("");
  const bul={};r.tahun.forEach(id=>{const x=byId[id];if(x)(bul[x.b]=bul[x.b]||[]).push(id)});
  const tahun=Object.keys(bul).sort((a,b)=>a-b).map(b=>{const h=bul[b].map(li).join("");return h?`<h4>${BLNP[b-1]}</h4><ul class="ck">${h}</ul>`:""}).join("");
  const sb=(r.sumber||[]).map(x=>F[x[1]]&&okId(F[x[1]][1])?`<a class="fc" data-f="${esc(x[1])}" href="${urlF(F[x[1]][1])}" target="_blank" rel="noopener">📁 ${esc(x[0])}</a>`:"").join("");
  const buka=JW_BUKA.has(r.j)||!!q;
  return `<details class="jw" style="--c:${KW[r.k]||"var(--ink)"}" data-j="${esc(r.j)}" ${buka?"open":""}><summary><span class="tg ${esc(r.k.split(" ")[0])}">${esc(r.k)}</span><b>${esc(r.j)}</b><span class="jwp"><i style="width:${pc}%"></i></span><small>${s}/${ids.length}</small></summary>
   <p class="jwr">${esc(r.ringkas)}</p>
   ${mula?`<h4>Mula dahulu</h4><ul class="ck">${mula}</ul>`:""}
   ${tahun?`<div class="jwt">${tahun}</div>`:""}
   ${r.rutin.length?`<h4>Rutin dan peringatan</h4><ul class="jwu">${r.rutin.map(x=>`<li>${esc(x)}</li>`).join("")}</ul>`:""}
   ${sb?`<h4>Sumber</h4><div class="rjf">${sb}</div>`:""}
   ${r.nota?`<p class="leg">${esc(r.nota)}</p>`:""}
  </details>`}).join(""):'<p class="empty">Tiada jawatan atau kerja yang sepadan.</p>';
 $("#jw-ring").textContent=ok+" daripada "+jum+" kerja siap dalam "+L.length+" jawatan";
}

/* ---------- Rujukan ikut jawatan ---------- */
let RJ_K="",RJ_Q="";
const okId=id=>/^[A-Za-z0-9_-]{10,80}$/.test(id||"");
const urlF=id=>"https://drive.google.com/drive/folders/"+id;
function baruDibuka(){try{return JSON.parse(localStorage.getItem("sksm-saya-rj")||"[]")}catch(e){return[]}}
function ingatBuka(code){let a=baruDibuka().filter(x=>x!==code);a.unshift(code);a=a.slice(0,5);try{localStorage.setItem("sksm-saya-rj",JSON.stringify(a))}catch(e){}}
function cipF(code,F){const f=F[code];if(!f||!okId(f[1]))return"";return `<a class="fc" data-f="${esc(code)}" href="${urlF(f[1])}" target="_blank" rel="noopener">📁 ${esc(f[0])}</a>`}
function rujukan(){
 const R=P.rujukan,box=$("#rujukan");
 if(!R||!R.j){box.innerHTML='<p class="empty">Senarai rujukan sudah disediakan dalam Drive peribadi cikgu. Ia akan muncul di sini selepas Code.gs terbaharu ditampal dalam Sheet sekolah dan versi baharu di-deploy (Deploy, Manage deployments, edit, New version).</p>';$("#rj-tapis").innerHTML="";return}
 const F=R.f||{};
 $("#rj-sub").textContent="Daripada folder kongsi "+(R.nama||"")+", disusun ikut "+R.j.length+" jawatan cikgu.";
 $("#rj-tapis").innerHTML=["",...Object.keys(KW)].map(k=>`<button type="button" data-rk="${esc(k)}" aria-pressed="${RJ_K===k}">${k||"Semua"}</button>`).join("");
 const q=RJ_Q.toLowerCase();
 const L=R.j.filter(x=>(!RJ_K||x.k===RJ_K)&&(!q||x.j.toLowerCase().includes(q)||x.f.some(c=>F[c]&&F[c][0].toLowerCase().includes(q))));
 box.innerHTML=L.length?L.map(x=>`<div class="rjk" style="--c:${KW[x.k]||"var(--ink)"}"><div class="rjh"><span class="tg ${esc(x.k.split(" ")[0])}">${esc(x.k)}</span><b>${esc(x.j)}</b>${x.f.length&&!x.tepat?'<span class="hint">Folder paling hampir</span>':""}</div><div class="rjf">${x.f.length?x.f.map(c=>cipF(c,F)).join(""):`<span class="nf">Tiada folder khusus untuk jawatan ini.</span> ${okId(R.induk)?`<a class="fc lain" href="${urlF(R.induk)}" target="_blank" rel="noopener">🔍 Cari dalam folder induk</a>`:""}`}</div></div>`).join(""):'<p class="empty">Tiada jawatan atau folder yang sepadan.</p>';
 const U=(R.umum||[]).map(c=>cipF(c,F)).join("");
 $("#rj-umum").innerHTML=U?`<h3>Umum untuk semua guru</h3><div class="rjf">${U}</div>`:"";
 const B=baruDibuka().filter(c=>F[c]);const bb=$("#rj-baru");
 bb.hidden=!B.length;bb.innerHTML=B.length?`<h3>Baru dibuka</h3><div class="rjf">${B.map(c=>cipF(c,F)).join("")}</div>`:"";
 $("#rj-nota").innerHTML=(okId(R.induk)?`<a href="${urlF(R.induk)}" target="_blank" rel="noopener"><b>Buka folder induk</b></a>. `:"")+"Folder ini milik pihak lain dan dikongsi kepada cikgu. Buat salinan ke Drive sendiri sebelum mengubah mana-mana fail. Label <b>Folder paling hampir</b> bermaksud tiada folder dengan nama jawatan yang sama.";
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
 const kd=e.target.closest("#deck .kd");if(kd){if(Math.abs(seret)>8)return;const i=+kd.dataset.i;if(i===AKTIF)pilih(i,{tatal:true});else pilih(i);return}
 const pl=e.target.closest("#pills button");if(pl){pilih(+pl.dataset.i);return}
 const ap=e.target.closest("[data-tab]");if(ap){pilih(idxDari(ap.dataset.tab),{tatal:true});return}
 const fc=e.target.closest("a.fc[data-f]");if(fc){ingatBuka(fc.dataset.f);setTimeout(rujukan,300);return}
 const jk=e.target.closest("#jw-tapis button");if(jk){if(jk.hasAttribute("data-jsiap"))JW_SIAP=!JW_SIAP;else JW_K=jk.dataset.jk;jawatan();return}
 const rk=e.target.closest("#rj-tapis button");if(rk){RJ_K=rk.dataset.rk;rujukan();return}
 const st=e.target.closest("#stk span");if(st){st.classList.remove("lompat");void st.offsetWidth;st.classList.add("lompat");return}
 const b=e.target.closest(".box");if(b){tanda(b.dataset.id,b.getAttribute("aria-pressed")!=="true");return}
 const k=e.target.closest("#kelompok button,#tapis button");if(k){TAPIS=TAPIS===k.dataset.k&&k.closest("#kelompok")?"":k.dataset.k;document.querySelectorAll("details.mo").forEach(d=>d.removeAttribute("open"));lukis();if(k.closest("#kelompok"))$("#b-tahun").scrollIntoView({behavior:"smooth"});const m=document.querySelector("details.mo");if(m&&TAPIS)m.open=true;return}
});
$("#f-more").onclick=()=>{semua=!semua;lukis()};
$("#rj-cari").addEventListener("input",e=>{RJ_Q=e.target.value.trim();rujukan()});
$("#jw-cari").addEventListener("input",e=>{JW_Q=e.target.value.trim();jawatan()});
document.addEventListener("toggle",e=>{const d=e.target;if(d.classList&&d.classList.contains("jw")){if(d.open)JW_BUKA.add(d.dataset.j);else JW_BUKA.delete(d.dataset.j)}},true);
$("#dk-kiri").onclick=()=>pilih(AKTIF-1);
$("#dk-kanan").onclick=()=>pilih(AKTIF+1);
(function(){
 const d=$("#deck");let x0=null,id=null;
 d.addEventListener("pointerdown",e=>{x0=e.clientX;seret=0;id=e.pointerId});
 d.addEventListener("pointermove",e=>{if(x0===null||e.pointerId!==id)return;seret=e.clientX-x0;if(Math.abs(seret)>8){d.classList.add("seret");susun(seret)}});
 const habis=()=>{if(x0===null)return;d.classList.remove("seret");const s0=seret;x0=null;if(Math.abs(s0)>45)pilih(AKTIF+(s0<0?1:-1));else susun(0);setTimeout(()=>{seret=0},50)};
 d.addEventListener("pointerup",habis);d.addEventListener("pointercancel",habis);d.addEventListener("pointerleave",habis);
 d.addEventListener("keydown",e=>{if(e.key==="ArrowRight"){pilih(AKTIF+1);e.preventDefault();const k=d.querySelector(".kd.on");k&&k.focus()}else if(e.key==="ArrowLeft"){pilih(AKTIF-1);e.preventDefault();const k=d.querySelector(".kd.on");k&&k.focus()}});
 addEventListener("resize",()=>susun(0));
 addEventListener("hashchange",()=>{const i=idxDari(location.hash.slice(1));if(i!==AKTIF)pilih(i,{tanpaHash:true})});
})();
$("#g-ok").onclick=()=>buka($("#g-kod").value.trim());
$("#g-kod").addEventListener("keydown",e=>{if(e.key==="Enter")buka($("#g-kod").value.trim())});
$("#keluar").onclick=()=>{buangKod();location.reload()};
const k0=kodLama();if(k0)buka(k0,true);
})();
