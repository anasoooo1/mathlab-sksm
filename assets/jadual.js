/* Jadual waktu interaktif. Data dalam window.SKSM27 (assets/data-2027.js). */
(()=>{"use strict";
const D=window.SKSM27;if(!D)return;
const $=s=>document.querySelector(s),$$=(s,r)=>[...(r||document).querySelectorAll(s)];
const esc=t=>String(t??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const HARI=["ISNIN","SELASA","RABU","KHAMIS","JUMAAT"],HN=["Isnin","Selasa","Rabu","Khamis","Jumaat"];
const slug=s=>String(s).toLowerCase().replace(/\(.*?\)/g,"").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
const mp=k=>D.mp[k]||k;
const WARNA={BM:"#ffd9a8",BI:"#cfe3ff",MT:"#ffe58a",BA:"#d8f1d0",PI:"#c9f0e6",TASMIK:"#c9f0e6",SC:"#e2d6ff",ADM:"#e2d6ff","SEJ.":"#f7d2c4",PJ:"#ffcfd6","PJ(1)":"#ffcfd6",PK:"#ffe0ec",PSV:"#f6ddff",PMZ:"#f6ddff",RBT:"#d6f0ff",TMK:"#d6f0ff","PER.":"#eee6d6","P.AL-QURAN":"#c9f0e6",PPK:"#efe9df",CI:"#efe9df"};
const warna=k=>WARNA[k]||"#ece6da";
/* masa: Isnin hingga Khamis dan Jumaat berbeza */
const masaArr=h=>h===4?D.masaJ:D.masa;
const minit=t=>{let[h,m]=t.split(":").map(Number);if(h<7)h+=12;return h*60+m};
const fmt=t=>{let[h,m]=t.split(":").map(Number);const pm=h<7||h===12;return `${h}:${String(m).padStart(2,"0")}${pm?(h===12?" tgh":" ptg"):" pg"}`};
const rehatSlot=h=>h===4?6:7;
const rentang=(h,s,e)=>{const A=masaArr(h);return[A[s-1],A[e]]};
function kini(){
 const f=new Intl.DateTimeFormat("en-GB",{timeZone:"Asia/Kuala_Lumpur",weekday:"short",hour:"2-digit",minute:"2-digit",hour12:false,year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(new Date());
 const g=k=>(f.find(p=>p.type===k)||{}).value;const wd=["Mon","Tue","Wed","Thu","Fri","Sat","Sun"].indexOf(g("weekday"));
 const q=new URLSearchParams(location.search);
 let hari=wd,min=(+g("hour"))%24*60+(+g("minute")),iso=`${g("year")}-${g("month")}-${g("day")}`;
 if(q.get("hari")&&/^\d$/.test(q.get("hari")))hari=+q.get("hari");if(q.get("jam")&&/^\d{1,2}:\d{2}$/.test(q.get("jam")))min=minit(q.get("jam"));
 return{hari,min,iso}}
function cuti(iso){return (D.cuti||[]).find(c=>iso>=c[0]&&iso<=c[1])}
function slotKini(h,min){const A=masaArr(h);for(let i=0;i<A.length-1;i++){if(min>=minit(A[i])&&min<minit(A[i+1]))return i+1}return 0}

let mode="kelas",pilih=null,hariPilih=0;
const K=D.kelas;let G=D.guru||[];
const API=()=>(D.api||"").trim();
let mahuGuru=null;
const cariKelas=s=>K.find(k=>slug(k.n)===s),cariGuru=s=>G.find(g=>slug(g.n)===s);
const keGuru=s=>{const g=cariGuru(s);if(g){sel("guru",g);return}mahuGuru=s;mode="guru";pilih=null;simpan();lukis()};
function sel(m,x){mode=m;pilih=x;simpan();lukis();
 const u=new URL(location.href);u.searchParams.delete("kelas");u.searchParams.delete("guru");if(x)u.searchParams.set(m,slug(x.n));history.replaceState(null,"",u)}
function simpan(){try{localStorage.setItem("jadual-pilih",JSON.stringify([mode,pilih?slug(pilih.n):""]))}catch(e){}}

/* pemilih */
function pemilih(){
 const pk=$("#pick-kelas");
 const kump=[["Tahap 1",K.filter(k=>/^[123] /.test(k.n))],["Tahap 2",K.filter(k=>/^[456] /.test(k.n))],["Prasekolah dan PPKI",K.filter(k=>!/^\d /.test(k.n))]];
 pk.innerHTML=kump.map(([t,L])=>`<div class="grp"><small>${t}</small><div class="chips">${L.map(k=>`<button type="button" class="kc" data-k="${esc(slug(k.n))}"><b>${esc(k.n.replace(/\s*\(PPKI\)/,""))}</b><span>${esc(k.gk)}</span></button>`).join("")}</div></div>`).join("");
 pk.addEventListener("click",e=>{const b=e.target.closest("[data-k]");if(b)sel("kelas",cariKelas(b.dataset.k))});
 senaraiGuru();
 $("#cari-guru").addEventListener("input",e=>{const q=e.target.value.trim().toLowerCase();$$(".gc",$("#guru-list")).forEach(b=>b.hidden=q&&!b.textContent.toLowerCase().includes(q))});
 $("#guru-list").addEventListener("click",e=>{const b=e.target.closest("[data-g]");if(b){sel("guru",cariGuru(b.dataset.g));$("#kad").scrollIntoView({behavior:"smooth",block:"start"})}});
 $$(".mode [data-mode]").forEach(b=>b.onclick=()=>{mode=b.dataset.mode;const x=mode==="kelas"?(pilih&&K.includes(pilih)?pilih:null):(pilih&&G.includes(pilih)?pilih:null);sel(mode,x||(mode==="kelas"?K[0]:null))});
}
function senaraiGuru(){
 const gl=$("#guru-list");
 const pimpin=["Khairani","Maziah","Norjarina","Faiq"];
 const urut=G.slice().sort((a,b)=>{const pa=pimpin.findIndex(p=>a.n.includes(p)),pb=pimpin.findIndex(p=>b.n.includes(p));return (pa<0?9:pa)-(pb<0?9:pb)||a.n.localeCompare(b.n)});
 gl.innerHTML=urut.map(g=>`<button type="button" class="gc" data-g="${esc(slug(g.n))}"><b>${esc(g.n)}</b><span>${g.w} waktu seminggu</span></button>`).join("");
}
/* Jadual guru hanya dibuka dengan kod guru (disemak oleh Web app sekolah) */
function kunci(){
 const box=$("#kunci");if(!box)return;
 box.hidden=!(mode==="guru"&&!G.length);$("#cari-guru").parentElement.hidden=!G.length;
}
async function buka_kunci(kod,senyap){
 const m=$("#k-msg");if(!API()){m.textContent="Jadual guru belum disambungkan. Cuba lagi kemudian.";return}
 if(!kod){m.textContent="Masukkan kod guru.";return}
 m.textContent=senyap?"":"Menyemak kod...";$("#k-ok").disabled=true;
 try{const r=await fetch(API(),{method:"POST",headers:{"Content-Type":"text/plain;charset=utf-8"},body:JSON.stringify({action:"jadualGuru",kod})});const j=await r.json();
  if(!j.ok){m.textContent=senyap?"":j.error||"Kod tidak sah.";try{sessionStorage.removeItem("sksm-kod-guru")}catch(e){}return}
  G=(j.data&&j.data.guru)||[];try{sessionStorage.setItem("sksm-kod-guru",kod)}catch(e){}
  senaraiGuru();m.textContent="";const g=mahuGuru&&cariGuru(mahuGuru);mahuGuru=null;sel("guru",g||null);
 }catch(e){m.textContent=senyap?"":"Tidak dapat menghubungi pelayan. Semak internet dan cuba lagi."}finally{$("#k-ok").disabled=false}
}

/* petak */
function isi(c){return mode==="kelas"?(c.g||[]).map(n=>n.replace(/ bin(ti)? .*/,"")).join(" / "):(c.k||"")}
function lukis(){
 $$(".mode [data-mode]").forEach(b=>b.setAttribute("aria-selected",b.dataset.mode===mode?"true":"false"));
 $("#pick-kelas").hidden=mode!=="kelas";$("#pick-guru").hidden=mode!=="guru";kunci();
 $$(".kc").forEach(b=>b.classList.toggle("on",!!pilih&&mode==="kelas"&&b.dataset.k===slug(pilih.n)));
 $$(".gc").forEach(b=>b.classList.toggle("on",!!pilih&&mode==="guru"&&b.dataset.g===slug(pilih.n)));
 const kad=$("#kad");
 if(!pilih){kad.hidden=mode==="guru"&&!G.length;kad.classList.add("kosong");$("#k-jenis").textContent=mode==="kelas"?"Jadual kelas":"Jadual guru";$("#k-nama").textContent=mode==="kelas"?"Pilih kelas di atas":"Pilih nama guru di atas";$("#k-sub").textContent="";$("#grid").innerHTML="";$("#list").innerHTML="";$("#leg").innerHTML="";$("#live").innerHTML="";$("#days").innerHTML="";return}
 kad.hidden=false;kad.classList.remove("kosong");
 $("#k-jenis").textContent=mode==="kelas"?"Jadual kelas":"Jadual guru";
 $("#k-nama").textContent=pilih.n;
 $("#k-sub").innerHTML=mode==="kelas"?`Guru kelas: <b>${esc(pilih.gk)}</b>`:`${pilih.w} waktu seminggu`;
 const n=kini();
 /* grid minggu (komputer) */
 const hd=`<div class="c hd"></div>`+D.masa.slice(0,13).map((t,i)=>`<div class="c hd${i+1===7?" rh":""}"><b>${i+1}</b><small>${esc(t)}</small></div>`).join("");
 let body="";
 HARI.forEach((h,hi)=>{
  const cells=pilih.h[h]||[];const ada={};
  body+=`<div class="c dy${n.hari===hi?" today":""}" style="grid-row:${hi+2}">${HN[hi]}</div>`;
  const rs=rehatSlot(hi);
  cells.forEach(c=>{for(let s=c.s;s<=c.e;s++)ada[s]=1;
   const live=n.hari===hi&&!cuti(n.iso)&&(()=>{const k=slotKini(hi,n.min);return k>=c.s&&k<=c.e})();
   body+=`<button type="button" class="c sl${live?" live":""}" style="grid-row:${hi+2};grid-column:${c.s+1}/${c.e+2};--w:${warna(c.m)}" data-h="${hi}" data-s="${c.s}"><b>${esc(c.m)}</b><span>${esc(isi(c))}</span>${c.b?`<small>${esc(c.b)}</small>`:""}</button>`});
  for(let s=1;s<=13;s++){if(ada[s])continue;
   if(s===rs)body+=`<div class="c rh" style="grid-row:${hi+2};grid-column:${s+1}">${hi===4?"REHAT 9:45":"REHAT"}</div>`;
   else if(hi===4&&s>10)body+=`<div class="c off" style="grid-row:${hi+2};grid-column:${s+1}"></div>`;
   else body+=`<div class="c em" style="grid-row:${hi+2};grid-column:${s+1}"></div>`}
 });
 $("#grid").innerHTML=hd+body;
 /* senarai harian (telefon) */
 if(hariPilih<0||hariPilih>4)hariPilih=0;
 $("#days").innerHTML=HN.map((d,i)=>`<button type="button" role="tab" data-d="${i}" aria-selected="${i===hariPilih}">${d.slice(0,3)}${n.hari===i?'<i class="td"></i>':""}</button>`).join("");
 senarai();
 /* sekarang */
 liveBar();
 /* legenda */
 if(mode==="kelas"&&pilih.leg)$("#leg").innerHTML=`<h3>Mata pelajaran dan guru</h3><table><thead><tr><th>Subjek</th><th>Guru</th><th>Waktu</th></tr></thead><tbody>${pilih.leg.map(r=>`<tr><td><i style="background:${warna(r[0])}"></i>${esc(r[0])}<small>${esc(mp(r[0])!==r[0]?mp(r[0]):"")}</small></td><td>${r[1].split(", ").map(nm=>`<button type="button" class="lk" data-g="${esc(slug(nm))}">${esc(nm)}</button>`).join(", ")}</td><td>${esc(r[2])}</td></tr>`).join("")}</tbody></table>`;
 else{const kira={};HARI.forEach(h=>(pilih.h[h]||[]).forEach(c=>{if(c.m==="PER.")return;const k=c.m+"|"+(c.k||"");kira[k]=(kira[k]||0)+(c.e-c.s+1)}));
  $("#leg").innerHTML=`<h3>Ringkasan</h3><table><thead><tr><th>Subjek</th><th>Kelas</th><th>Waktu</th></tr></thead><tbody>${Object.entries(kira).sort().map(([k,v])=>{const[m,kl]=k.split("|");const kk=K.find(x=>x.n===kl);return`<tr><td><i style="background:${warna(m)}"></i>${esc(m)}<small>${esc(mp(m)!==m?mp(m):"")}</small></td><td>${kk?`<button type="button" class="lk" data-k="${esc(slug(kk.n))}">${esc(kl)}</button>`:esc(kl||"-")}</td><td>${v}</td></tr>`}).join("")}</tbody></table>`}
}
function senarai(){
 const n=kini(),hi=hariPilih,cells=(pilih.h[HARI[hi]]||[]).slice().sort((a,b)=>a.s-b.s),rs=rehatSlot(hi);
 const items=cells.map(c=>({t:"c",s:c.s,c}));items.push({t:"r",s:rs});items.sort((a,b)=>a.s-b.s);
 $("#list").innerHTML=items.map(it=>{
  if(it.t==="r"){const[a,b]=rentang(hi,rs,rs);return`<li class="rh"><span class="tm">${fmt(a)}</span><div><b>Rehat</b><span>${fmt(a)} hingga ${fmt(b)}</span></div></li>`}
  const c=it.c,[a,b]=rentang(hi,c.s,c.e);const live=n.hari===hi&&!cuti(n.iso)&&(()=>{const k=slotKini(hi,n.min);return k>=c.s&&k<=c.e})();
  return`<li class="${live?"live":""}"><span class="tm">${fmt(a)}</span><button type="button" style="--w:${warna(c.m)}" data-h="${hi}" data-s="${c.s}"><b>${esc(mp(c.m))}${mp(c.m)!==c.m?` <em>${esc(c.m)}</em>`:""}</b><span>${fmt(a)} hingga ${fmt(b)}${isi(c)?" · "+esc(mode==="kelas"?(c.g||[]).join(", "):c.k):""}${c.b?" · "+esc(c.b):""}</span>${live?'<i class="now-b">Sekarang</i>':""}</button></li>`}).join("")||'<li class="kosong">Tiada kelas pada hari ini.</li>';
}
function liveBar(){
 const n=kini(),el=$("#live");if(!pilih){el.innerHTML="";return}
 const c0=cuti(n.iso);
 if(n.hari<0||n.hari>4||c0){el.innerHTML=`<b>${c0?esc(c0[2]):"Hujung minggu"}</b><span>Tiada kelas hari ini.</span>`;el.className="live off";return}
 const k=slotKini(n.hari,n.min),cells=pilih.h[HARI[n.hari]]||[];
 if(!k){el.innerHTML=`<b>Di luar waktu sekolah</b><span>Waktu persekolahan bermula 7:30 pagi.</span>`;el.className="live off";return}
 if(k===rehatSlot(n.hari)){el.innerHTML=`<b>Sekarang: Rehat</b>`;el.className="live";return}
 const c=cells.find(x=>k>=x.s&&k<=x.e),nx=cells.filter(x=>x.s>k).sort((a,b)=>a.s-b.s)[0];
 const txt=c?`${esc(mp(c.m))}${isi(c)?" · "+esc(mode==="kelas"?(c.g||[]).join(", "):c.k):""}${c.b?" · "+esc(c.b):""}`:(mode==="guru"?"Tiada kelas (waktu lapang)":"Tiada kelas");
 el.innerHTML=`<b>Sekarang, waktu ${k}</b><span>${txt}</span>${nx?`<small>Seterusnya ${fmt(rentang(n.hari,nx.s,nx.e)[0])}: ${esc(mp(nx.m))}${nx.k?" · "+esc(nx.k):""}</small>`:""}`;el.className="live"
}
function jam(){const n=kini(),c0=cuti(n.iso);const t=new Intl.DateTimeFormat("ms-MY",{timeZone:"Asia/Kuala_Lumpur",weekday:"long",day:"numeric",month:"long",hour:"numeric",minute:"2-digit"}).format(new Date());
 $("#now").innerHTML=`<i></i>${esc(t)}${c0?` · ${esc(c0[2])}`:n.hari>4?" · Hujung minggu":""}`}

/* butiran */
function buka(hi,s){
 const c=(pilih.h[HARI[hi]]||[]).find(x=>x.s===s);if(!c)return;const[a,b]=rentang(hi,c.s,c.e);
 $("#pop-k").textContent=`${HN[hi]} · waktu ${c.s}${c.e>c.s?" hingga "+c.e:""}`;$("#pop-h").textContent=mp(c.m);
 let d=`<dt>Masa</dt><dd>${fmt(a)} hingga ${fmt(b)}</dd>`;
 if(mode==="kelas"){d+=`<dt>Kelas</dt><dd>${esc(pilih.n)}</dd>`;if((c.g||[]).length)d+=`<dt>Guru</dt><dd>${c.g.map(nm=>`<button type="button" class="lk" data-g="${esc(slug(nm))}">${esc(nm)}</button>`).join("<br>")}</dd>`}
 else{d+=`<dt>Guru</dt><dd>${esc(pilih.n)}</dd>`;if(c.k){const kk=K.find(x=>x.n===c.k);d+=`<dt>Kelas</dt><dd>${kk?`<button type="button" class="lk" data-k="${esc(slug(kk.n))}">${esc(c.k)}</button>`:esc(c.k)}</dd>`;
  if(kk){const kc=(kk.h[HARI[hi]]||[]).find(x=>x.s<=s&&x.e>=s);if(kc&&kc.b)d+=`<dt>Tempat</dt><dd>${esc(kc.b)}</dd>`}}}
 if(c.b)d+=`<dt>Tempat</dt><dd>${esc(c.b)}</dd>`;
 if(mp(c.m)!==c.m)d+=`<dt>Kod</dt><dd>${esc(c.m)}</dd>`;
 $("#pop-d").innerHTML=d;$("#pop").hidden=false;$("#pop-x").focus()}
document.addEventListener("click",e=>{
 const s=e.target.closest("[data-h][data-s]");if(s){buka(+s.dataset.h,+s.dataset.s);return}
 const lg=e.target.closest(".lk[data-g]");if(lg){$("#pop").hidden=true;keGuru(lg.dataset.g);(G.length?$("#kad"):$(".jh")).scrollIntoView({behavior:"smooth"});return}
 const lk=e.target.closest(".lk[data-k]");if(lk){$("#pop").hidden=true;sel("kelas",cariKelas(lk.dataset.k));$("#kad").scrollIntoView({behavior:"smooth"});return}
 const d=e.target.closest("#days [data-d]");if(d){hariPilih=+d.dataset.d;$$("#days [data-d]").forEach(x=>x.setAttribute("aria-selected",x===d?"true":"false"));senarai();return}
 if(e.target.id==="pop"||e.target.id==="pop-x")$("#pop").hidden=true});
document.addEventListener("keydown",e=>{if(e.key==="Escape")$("#pop").hidden=true});
$("#b-cetak").onclick=()=>window.print();
$("#b-kongsi").onclick=async()=>{const url=location.href,t=`Jadual ${pilih?pilih.n:""} · SK Seri Mendapat`;
 try{if(navigator.share){await navigator.share({title:t,url});return}await navigator.clipboard.writeText(url);$("#b-kongsi").textContent="Pautan disalin"}catch(e){}
 setTimeout(()=>$("#b-kongsi").textContent="Kongsi",2000)};

/* mula */
pemilih();
const q=new URLSearchParams(location.search);let st=null;try{st=JSON.parse(localStorage.getItem("jadual-pilih")||"null")}catch(e){}
const n0=kini();hariPilih=n0.hari>=0&&n0.hari<=4?n0.hari:0;
if(q.get("guru")){mode="guru";pilih=cariGuru(q.get("guru"))||null;if(!pilih)mahuGuru=q.get("guru")}
else if(q.get("kelas")&&cariKelas(q.get("kelas"))){mode="kelas";pilih=cariKelas(q.get("kelas"))}
else if(st&&st[0]==="guru"&&G.length&&cariGuru(st[1])){mode="guru";pilih=cariGuru(st[1])}
else if(st&&st[0]==="kelas"&&cariKelas(st[1])){mode="kelas";pilih=cariKelas(st[1])}
else if(q.get("mod")==="guru"){mode="guru"}
else{mode="kelas";pilih=K[0]}
$("#k-ok").onclick=()=>buka_kunci($("#k-kod").value.trim());$("#k-kod").addEventListener("keydown",e=>{if(e.key==="Enter")buka_kunci($("#k-kod").value.trim())});
lukis();jam();
{let k0="";try{k0=sessionStorage.getItem("sksm-kod-guru")||""}catch(e){}if(k0&&!G.length)buka_kunci(k0,true)}setInterval(()=>{jam();if(pilih){liveBar();lukisLive()}},30000);
function lukisLive(){const n=kini();$$("#grid .sl").forEach(b=>{const hi=+b.dataset.h,s=+b.dataset.s,c=(pilih.h[HARI[hi]]||[]).find(x=>x.s===s);const k=slotKini(hi,n.min);b.classList.toggle("live",!!c&&n.hari===hi&&!cuti(n.iso)&&k>=c.s&&k<=c.e)});senarai()}
})();
