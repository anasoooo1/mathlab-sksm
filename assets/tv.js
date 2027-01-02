/* Paparan TV SK Seri Mendapat
   Slaid bertukar sendiri dan mengambil maklumat terus dari laman:
   - Laman utama: tetapan window.SEKOLAH dalam / dan Google Sheet sekolah (Berita, Acara, Takwim, Pencapaian, Pautan)
   - Panitia: tetapan window.PANITIA dalam /matematik/ dan /rbt/, data terkini dari Web app (apiUrl) atau Sheet
   - Panitia baharu (Bahasa, PJK, Sejarah, Muzik, Pendidikan Islam) dipaparkan apabila Sheet atau Web app mereka disambungkan
   - Tab Segera dan Video dalam Sheet sekolah: pengumuman segera dan senarai video TV PSS
   - Waktu solat zon MLK01 (Melaka) dari api.waktusolat.app (data JAKIM)
   Pilihan URL: ?papar=semua|pintu|bengkel|matematik|surau  ?masa=12 (saat setiap slaid)  ?video=60 (saat slaid video)  ?bunyi=1 (video berbunyi)  ?hari=2027-01-18 (uji tarikh lain) */
(()=>{"use strict";
const $=s=>document.querySelector(s);
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const HARI=["Ahad","Isnin","Selasa","Rabu","Khamis","Jumaat","Sabtu"];
const BULAN=["Januari","Februari","Mac","April","Mei","Jun","Julai","Ogos","September","Oktober","November","Disember"];
const BLN=["Jan","Feb","Mac","Apr","Mei","Jun","Jul","Ogos","Sep","Okt","Nov","Dis"];
const Q=new URLSearchParams(location.search);
const MASA=Math.max(6,Math.min(60,+Q.get("masa")||12))*1000;
const SESI=2027;
const UJI=Q.get("hari");
const KL=new Intl.DateTimeFormat("en-GB",{timeZone:"Asia/Kuala_Lumpur",year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",second:"2-digit",hourCycle:"h23"});
const klNow=()=>{try{const p={};KL.formatToParts(new Date()).forEach(x=>p[x.type]=x.value);return new Date(+p.year,+p.month-1,+p.day,+p.hour,+p.minute,+p.second)}catch(e){return new Date()}};
const now=()=>{const d=klNow();if(UJI&&/^\d{4}-\d{2}-\d{2}$/.test(UJI)){const[y,m,dd]=UJI.split("-").map(Number);d.setFullYear(y,m-1,dd)}return d};
const day0=d=>new Date(d.getFullYear(),d.getMonth(),d.getDate());
const iso=d=>d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");
const diffD=(a,b)=>Math.round((day0(a)-day0(b))/864e5);

/* Data tetap dari papan pemuka sekolah (5 Mac 2026), sama seperti laman utama */
const PIMPINAN=[
 ["Encik Muhd Faiq bin Suhaimi","PK Kokurikulum","/gambar/pentadbir/gpk-koko.webp"],
 ["Puan Maziah binti Mazlan","PK Pentadbiran","/gambar/pentadbir/gpk-pentadbiran.webp"],
 ["Hajah Khairani binti Salim","Guru Besar","/gambar/pentadbir/gb.webp",1],
 ["Puan Norjarina binti Taijulddin","PK Hal Ehwal Murid","/gambar/pentadbir/gpk-hem.webp"],
 ["Puan Siti Sawiyah binti Abd Gani","Penyelaras PPKI","/gambar/pentadbir/ppki.webp"]];
const ENROL={"Prasekolah":25,"1 Ibnu Sina":35,"2 Ibnu Bajjah":19,"2 Ibnu Nafis":19,"3 Ibnu Sirin":36,"4 Ibnu Khaldun":32,"5 Ibnu Arabi":17,"5 Ibnu Battuta":21,"6 Ibnu Rusyd":30,"PPKI Al-Farabi":9,"PPKI Al-Biruni":7};
const GURU=21,AKP=4;
const VISI="Pendidikan Bermutu, Insan Terdidik, Negara Sejahtera";
const MISI="Melestarikan Sistem Pendidikan yang Bermutu untuk Membangunkan Potensi Individu bagi Memenuhi Aspirasi Negara";
const FOTO_SEKOLAH=[["/gambar/sejarah/5.jpg","Pintu masuk sekolah hari ini"],["/gambar/sejarah/6.jpg","Bangunan utama SK Seri Mendapat"],["/gambar/sejarah/7.jpg","Laluan masuk yang berwarna-warni"],["/gambar/sejarah/8.jpg","Taman dan laluan berpagar"],["/gambar/sejarah/3.jpg","Bangunan lama bertulis Sek. Keb. Seri Mendapat"],["/gambar/sejarah/4.jpg","Blok lama dengan tiang bendera"]];

const MODES={
 semua:{i:"📺",n:"Semua maklumat",d:"Pengumuman, acara, takwim, bengkel RBT, waktu solat, video TV PSS, pencapaian dan galeri. Sesuai untuk dewan atau bilik guru.",s:["sambut","bertugas","berita","acara","solat","bengkel","pinjaman","takwim","video","program","pentadbir","visi","statistik","pencapaian","galeri","ikuti"],src:null},
 pintu:{i:"🏫",n:"Pintu masuk dan ibu bapa",d:"Pengumuman, acara, takwim, video TV PSS, pentadbir, visi dan misi, pencapaian dan galeri sekolah.",s:["sambut","bertugas","berita","acara","takwim","video","pentadbir","visi","statistik","pencapaian","galeri","ikuti"],src:null},
 bengkel:{i:"🛠️",n:"Bengkel RBT",d:"Murid bertugas, tempahan bengkel hari ini, alatan yang sedang dipinjam dan aktiviti RBT.",s:["bengkel","pinjaman","acara","program","pencapaian","galeri"],src:"RBT"},
 matematik:{i:"π",n:"Panitia Matematik",d:"Aktiviti, program, pencapaian dan galeri Panitia Matematik.",s:["sambut","acara","program","pencapaian","galeri","ikuti"],src:"Matematik"},
 surau:{i:"🕌",n:"Surau",d:"Waktu solat Merlimau dengan kiraan ke waktu seterusnya, pengumuman dan acara sekolah.",s:["solat","berita","acara","solat","video"],src:null}};
/* Panitia. Yang bertanda baru hanya dipaparkan selepas Sheet atau Web app mereka disambungkan, supaya kandungan contoh tidak keluar di TV. */
const PAN=[{k:"mat",u:"/matematik/",s:"Matematik",c:"b"},{k:"rbt",u:"/rbt/",s:"RBT",c:"o"},{k:"bhs",u:"/bahasa/",s:"Bahasa",c:"g",baru:1},{k:"pjk",u:"/pjk/",s:"PJK",c:"o",baru:1},{k:"sej",u:"/sejarah/",s:"Sejarah",c:"b",baru:1},{k:"muz",u:"/muzik/",s:"Muzik",c:"g",baru:1},{k:"pi",u:"/pendidikan-islam/",s:"Pendidikan Islam",c:"g",baru:1}];
const ikut=p=>!M.src||M.src===p.s;

/* ---------- Muat data ---------- */
function csv(t){const out=[];let row=[],f="",q=false;for(let i=0;i<t.length;i++){const c=t[i];if(q){if(c==='"'){if(t[i+1]==='"'){f+='"';i++}else q=false}else f+=c}else if(c==='"')q=true;else if(c===","){row.push(f);f=""}else if(c==="\n"){row.push(f);out.push(row);row=[];f=""}else if(c!=="\r")f+=c}if(f!==""||row.length){row.push(f);out.push(row)}return out}
function rows(a){if(!a||!a.length)return[];const h=a[0].map(x=>String(x??"").trim());return a.slice(1).filter(r=>r.some(c=>String(c??"").trim()!=="")).map(r=>{const o={};h.forEach((k,i)=>o[k]=String(r[i]??"").trim());return o})}
const g=(o,k)=>{if(!o)return"";if(k in o)return o[k];const key=Object.keys(o).find(x=>x.startsWith(k+" (")||x.startsWith(k+"("));return key?o[key]:""};
async function cfg(url,name){try{const t=await(await fetch(url,{cache:"no-store"})).text();const code=[...t.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(x=>x[1]).find(s=>s.includes("window."+name+"="));if(!code)return null;const w={};new Function("window",code)(w);return w[name]||null}catch(e){return null}}
async function gviz(id,tabs){const nd={};if(!id)return nd;await Promise.all(tabs.map(async t=>{try{const r=await fetch(`https://docs.google.com/spreadsheets/d/${encodeURIComponent(id)}/gviz/tq?tqx=out:csv&headers=1&sheet=${encodeURIComponent(t)}`,{cache:"no-store"});if(!r.ok)return;const tx=await r.text();if(/^\s*</.test(tx))return;const a=csv(tx);if(a.length&&a[0].length>1)nd[t]=a}catch(e){}}));return nd}
async function api(url){if(!url)return null;try{const ac=new AbortController(),tm=setTimeout(()=>ac.abort(),25000);const r=await fetch(url+(url.includes("?")?"&":"?")+"t="+Date.now(),{cache:"no-store",signal:ac.signal});clearTimeout(tm);const j=await r.json();return j&&j.ok&&j.data?j.data:null}catch(e){return null}}

const DATA={sk:{},okSk:false,at:null,segera:[],video:null,solat:null};PAN.forEach(p=>DATA[p.k]={});
let CFG={sk:null};
async function loadCfg(){
 if(!CFG.loaded){const all=await Promise.all([CFG.sk||cfg("/","SEKOLAH")].concat(PAN.map(p=>CFG[p.k]||cfg(p.u,"PANITIA"))));CFG.sk=all[0];PAN.forEach((p,i)=>CFG[p.k]=all[i+1]);CFG.loaded=!!CFG.sk}
 if(CFG.sk&&!Object.keys(DATA.sk).length)DATA.sk=Object.assign({},CFG.sk.DEF||{});
 for(const p of PAN)if(!p.baru&&CFG[p.k]&&!Object.keys(DATA[p.k]).length)DATA[p.k]=Object.assign({},CFG[p.k].DEF||{})}
async function loadAll(){
 await loadCfg();
 const job=[];
 if(CFG.sk){const D=CFG.sk.DEF||{};job.push(gviz(CFG.sk.sheetId,Object.keys(D).concat(["Video"])).then(nd=>{const v=nd.Video;delete nd.Video;DATA.sk=Object.assign({},D,nd);DATA.okSk=Object.keys(nd).length>0;DATA.video=v&&v[0].some(h=>/pautan|youtube/i.test(h))?v:null}))}
 for(const p of PAN){const P=CFG[p.k];if(!P)continue;job.push((async()=>{const D=P.DEF||{};let d=await api(P.apiUrl);if(!d&&P.sheetId){const nd=await gviz(P.sheetId,Object.keys(D).concat(["Pencapaian","Galeri","Tempahan","Bertugas","Alatan","Pinjaman"]));if(Object.keys(nd).length)d=nd}
  if(d){DATA[p.k]=Object.assign({},D,d);DATA["ok_"+p.k]=true}else if(!p.baru&&!Object.keys(DATA[p.k]).length)DATA[p.k]=Object.assign({},D)})())}
 job.push(loadSegera(),loadSolat());
 await Promise.all(job);DATA.at=new Date();
}
/* Pengumuman segera: tab Segera dalam Sheet sekolah (Mesej, Aktif YA/TIDAK, Tamat). Disemak setiap minit. */
async function loadSegera(){if(!CFG.sk||!CFG.sk.sheetId){DATA.segera=[];return}const nd=await gviz(CFG.sk.sheetId,["Segera"]);const a=nd.Segera;
 if(!a||!a[0].some(h=>/mesej/i.test(h))){DATA.segera=[];segeraShow();return}const t=klNow();
 DATA.segera=rows(a).filter(r=>g(r,"Mesej")&&!/^(tidak|no|x)$/i.test(g(r,"Aktif"))).filter(r=>{const v=g(r,"Tamat");if(!v)return true;const p=pdate(v);if(!p)return true;const m=v.match(/(\d{1,2})[.:](\d{2})\s*(pagi|ptg|petang|malam|am|pm)?/i);const e=new Date(p.d);if(m&&/[.:]/.test(v.replace(/^\d{4}-\d{2}-\d{2}/,""))){let h=+m[1];if(/ptg|petang|malam|pm/i.test(m[3]||"")&&h<12)h+=12;e.setHours(h,+m[2])}else e.setHours(23,59);return e>t}).map(r=>g(r,"Mesej"));
 segeraShow()}
function segeraShow(){const el=$("#segera");if(!el)return;const L=DATA.segera.slice();const uji=Q.get("ujisegera");if(uji)L.push(uji.slice(0,200));
 if(!L.length){el.hidden=true;document.body.classList.remove("ada-segera");return}const one=L.map(m=>`<span>${esc(m)}</span>`).join("");
 const key=L.join("|");if(el.dataset.k!==key){el.dataset.k=key;el.querySelector(".sg-t").innerHTML=one+one;el.querySelector(".sg-t").style.animationDuration=Math.max(16,L.join("").length*0.28)+"s"}
 el.hidden=false;document.body.classList.add("ada-segera")}
/* Waktu solat zon MLK01 (seluruh Melaka). Data JAKIM melalui api.waktusolat.app, disimpan dalam peranti untuk sebulan. */
async function loadSolat(){const t=klNow(),y=t.getFullYear(),m=t.getMonth()+1,key="tv-solat-"+y+"-"+m;
 let j=null;try{j=JSON.parse(localStorage.getItem(key)||"null")}catch(e){}
 if(!j||!j.prayers||!j.prayers.length){try{const ac=new AbortController(),tm=setTimeout(()=>ac.abort(),15000);const r=await fetch(`https://api.waktusolat.app/v2/solat/MLK01?year=${y}&month=${m}`,{signal:ac.signal});clearTimeout(tm);if(r.ok){j=await r.json();if(j&&j.prayers&&j.prayers.length)try{localStorage.setItem(key,JSON.stringify(j))}catch(e){}}}catch(e){}}
 DATA.solat=j&&j.prayers&&j.prayers.length?j:DATA.solat}

/* ---------- Tarikh ---------- */
const MON={jan:0,feb:1,mac:2,mar:2,apr:3,mei:4,may:4,jun:5,jul:6,ogo:7,aug:7,sep:8,okt:9,oct:9,nov:10,dis:11,dec:11};
function pdate(v){v=String(v||"").trim().replace(/^'/,"");if(!v)return null;let m=v.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);if(m)return{d:new Date(+m[1],m[2]-1,+m[3])};
 m=v.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/);if(m)return{d:new Date(+m[3],m[2]-1,+m[1])};
 m=v.match(/^(\d{1,2})\s+([A-Za-z]{3,})\.?(?:\s+(\d{4}))?/);if(m&&MON[m[2].slice(0,3).toLowerCase()]!=null)return{d:new Date(m[3]?+m[3]:SESI,MON[m[2].slice(0,3).toLowerCase()],+m[1])};
 m=v.match(/^([A-Za-z]{3,})(?:\s+(\d{4}))?$/);if(m&&MON[m[1].slice(0,3).toLowerCase()]!=null)return{d:new Date(m[2]?+m[2]:SESI,MON[m[1].slice(0,3).toLowerCase()],1),bulan:1};
 return null}
function takwim(){return rows(DATA.sk.Takwim).map(r=>{const a=pdate(g(r,"Mula")),b=pdate(g(r,"Tamat"));return a&&b?{n:g(r,"Penggal atau cuti"),a:a.d,b:b.d,cuti:/cuti/i.test(g(r,"Penggal atau cuti"))}:null}).filter(Boolean)}
function fasa(d){const T=takwim();if(!T.length)return null;const x=day0(d);const r=T.find(t=>x>=t.a&&x<=t.b);if(r)return r;if(x<T[0].a)return{n:"Cuti akhir tahun",cuti:true,sebelum:T[0]};if(x>T[T.length-1].b)return{n:"Sesi tamat",cuti:true};return null}
function hariSekolah(d){let x=day0(d);for(let i=0;i<70;i++){const w=x.getDay(),f=fasa(x);if(w>=1&&w<=5&&!(f&&f.cuti))return x;x=new Date(x.getFullYear(),x.getMonth(),x.getDate()+1)}return day0(d)}
const tgl=d=>d.getDate()+" "+BLN[d.getMonth()];
const lagi=n=>n<=0?"Hari ini":n===1?"Esok":n+" hari lagi";

/* ---------- Slaid ---------- */
const S={};
function acaraSemua(src){const out=[],t=day0(now());
 const add=(list,s,c)=>rows(list).forEach(r=>{const p=pdate(g(r,"Tarikh"));const nm=g(r,"Acara");if(!p||!nm)return;const end=p.bulan?new Date(p.d.getFullYear(),p.d.getMonth()+1,0):p.d;if(end<t)return;out.push({d:p.d,bulan:p.bulan,n:nm,k:[g(r,"Keterangan"),g(r,"Masa"),g(r,"Tempat")].filter(Boolean).join(" · "),s,c})});
 if(!src)add(DATA.sk.Acara,"Sekolah","");PAN.forEach(p=>{if(!src||src===p.s)add(DATA[p.k].Acara,p.s,p.c)});
 const seen=new Set();return out.sort((a,b)=>a.d-b.d).filter(e=>{const k=e.n.toLowerCase()+iso(e.d);if(seen.has(k))return false;seen.add(k);return true})}
const ICON={pengumuman:"📢",kurikulum:"📘",pibg:"🤝",sukan:"🏅",kokurikulum:"🏅",hem:"🧒",cuti:"🌴",peperiksaan:"📝"};
S.sambut=()=>{const t=now(),h=t.getHours(),sal=h<12?"Selamat pagi":h<14?"Selamat tengah hari":h<19?"Selamat petang":"Selamat malam";
 const f=fasa(t),ev=acaraSemua(M.src).find(e=>!(f&&f.sebelum&&iso(e.d)===iso(f.sebelum.a)));let fz="",fzk="";
 if(f&&f.sebelum){fz=String(diffD(f.sebelum.a,t));fzk="hari lagi sesi "+SESI+" bermula ("+tgl(f.sebelum.a)+")"}
 else if(f&&!f.cuti){fz="Minggu "+(Math.floor(diffD(t,f.a)/7)+1);fzk=f.n}else if(f){fz="Cuti";fzk=f.n+(f.b?" hingga "+tgl(f.b):"")}
 const murid=Object.values(ENROL).reduce((a,b)=>a+b,0);
 return[{id:"sambut",t:"Selamat datang",h:`<div class="wel"><div class="st"><span class="kick"><i></i>${sal}</span><h1 class="h">Selamat datang ke <em>SK Seri Mendapat</em></h1><p class="big">Rajin Usaha · Merlimau, Melaka</p>
 <div class="cd">${fz?`<div class="card"><b>${esc(fz)}</b><span>${esc(fzk)}</span></div>`:""}${ev?`<div class="card"><b>${esc(lagi(diffD(ev.d,t)))}</b><span>${esc(ev.n)}</span></div>`:""}<div class="card"><b>${murid}</b><span>murid dan ${GURU} guru</span></div></div></div>
 <img class="logo" src="/gambar/logo.png" alt=""></div>`}]};
S.berita=()=>{const B=rows(DATA.sk.Berita).filter(r=>g(r,"Tajuk"));const real=B.filter(r=>!/^ya$/i.test(g(r,"Contoh")));const L=(real.length?real:B).slice(-4).reverse();
 return L.map((r,i)=>{const k=g(r,"Kategori"),ic=ICON[k.toLowerCase()]||"📰",eg=/^ya$/i.test(g(r,"Contoh"));
  return{id:"berita",t:"Berita",h:`<div class="news"><div class="st"><span class="kick"><i></i>Berita &amp; pengumuman${L.length>1?" · "+(i+1)+"/"+L.length:""}</span><div class="meta" style="margin-top:2vh"><span class="chip">${esc(k||"Pengumuman")}</span><span>${esc(g(r,"Tarikh"))}</span>${eg?'<span class="upd">Dalam kemas kini</span>':""}</div><h1 class="h">${esc(g(r,"Tajuk"))}</h1><p class="big">${esc(g(r,"Ringkasan"))}</p></div><div class="ic st"><span>${ic}</span></div></div>`}})};
S.acara=()=>{const L=acaraSemua(M.src).slice(0,6);if(!L.length)return[];const t=now();
 return[{id:"acara",t:"Acara",h:`<div class="st"><span class="kick"><i></i>Akan datang</span><h1 class="h">Acara ${M.src?esc(M.src):"sekolah"} terdekat</h1></div><div class="ev st">${L.map(e=>`<div class="card"><div class="d"><b>${e.bulan?"":e.d.getDate()}</b><span>${BLN[e.d.getMonth()]}</span></div><div class="t"><b>${esc(e.n)}</b><span>${esc([e.s!=="Sekolah"||!M.src?e.s:"",e.k].filter(Boolean).join(" · "))}</span></div><div class="n">${e.bulan?BULAN[e.d.getMonth()]:esc(lagi(diffD(e.d,t)))}</div></div>`).join("")}</div>`}]};
S.bengkel=()=>{if(!CFG.rbt)return[];const t=now(),d=hariSekolah(t),hariIni=iso(d)===iso(t),hn=HARI[d.getDay()];
 const tug=rows(DATA.rbt.Bertugas).filter(r=>g(r,"Nama")&&g(r,"Hari").toLowerCase()===hn.toLowerCase());
 const sl=(rows(DATA.rbt.Tetapan).find(r=>g(r,"Perkara")==="Slot bengkel")||{});const SL=(g(sl,"Nilai")||"").split(";").map(x=>x.trim()).filter(Boolean);const SLOT=SL.length?SL:["7.30 - 8.30","8.30 - 9.30","9.30 - 10.30","10.30 - 11.30","11.30 - 12.30","12.30 - 1.30"];
 const bk=rows(DATA.rbt.Tempahan).filter(r=>{const p=pdate(g(r,"Tarikh"));return p&&iso(p.d)===iso(d)});
 const jam=t.getHours()+t.getMinutes()/60;const inSlot=s=>{const m=s.match(/(\d{1,2})[.:](\d{2})\s*-\s*(\d{1,2})[.:](\d{2})/);if(!m)return false;let a=+m[1]+m[2]/60,b=+m[3]+m[4]/60;if(a<7)a+=12;if(b<7.5)b+=12;return jam>=a&&jam<b};
 const okImg=v=>/^https:\/\//i.test(v)?v:(/^[\w.\-\/ ]+$/.test(v)&&v&&!v.includes("..")?"/gambar/"+v.replace(/^gambar\//,""):"");
 const label=hariIni?"hari ini":(diffD(d,t)===1?"esok":"hari persekolahan seterusnya");
 return[{id:"bengkel",t:"Bengkel RBT",h:`<div class="st"><span class="kick"><i></i>Bengkel RBT · ${esc(label)}</span><h1 class="h">${hn}, ${d.getDate()} ${BULAN[d.getMonth()]}${hariIni?"":` <small>Bengkel ditutup hari ini. Ini jadual untuk ${esc(label)}.</small>`}</h1></div>
 <div class="bk st"><div class="card"><span class="kick" style="font-size:2vh"><i></i>Murid bertugas</span><div class="duty" style="margin-top:2.4vh">${tug.length?tug.map(r=>{const u=okImg(g(r,"Gambar")),nm=g(r,"Nama");return`<div class="stu"><div class="av">${u?`<img src="${esc(u)}" alt="">`:esc(nm.charAt(0).toUpperCase())}</div><b>${esc(nm)}</b><span>${esc(g(r,"Kelas"))}</span></div>`}).join(""):'<p class="empty">Belum ditetapkan.</p>'}</div></div>
 <div class="slots">${SLOT.map(s=>{const b=bk.find(r=>g(r,"Slot")===s);return`<div class="slot${b?" busy":""}${hariIni&&inSlot(s)?" now":""}"><span class="tm">${esc(s)}</span>${b?`<span><b>Cikgu ${esc(g(b,"Guru"))}</b><small>${esc([g(b,"Kelas"),g(b,"Tujuan")].filter(Boolean).join(" · "))}</small></span><span class="chip">Ditempah</span>`:'<span class="free">Kosong</span><span></span>'}</div>`}).join("")}</div></div>`}]};
S.pinjaman=()=>{const A=rows(DATA.rbt.Alatan).filter(r=>g(r,"Nama alatan")),P=rows(DATA.rbt.Pinjaman).filter(r=>g(r,"Alatan")&&!g(r,"Dipulangkan"));if(!A.length&&!P.length)return[];const t=day0(now());
 return[{id:"pinjaman",t:"Pinjaman alatan",h:`<div class="st"><span class="kick"><i></i>Bengkel RBT</span><h1 class="h">Alatan sedang dipinjam<small>${P.length?P.length+" pinjaman belum dipulangkan daripada "+A.length+" jenis alatan.":"Semua "+A.length+" jenis alatan ada di bengkel."}</small></h1></div>
 <div class="ln st">${P.slice(0,8).map(r=>{const j=pdate(g(r,"Jangka pulang")),lew=j&&j.d<t;return`<div class="card"><div class="ico">🧰</div><div><b>${esc(g(r,"Alatan"))}${+g(r,"Kuantiti")>1?" × "+esc(g(r,"Kuantiti")):""}</b><span>Cikgu ${esc(g(r,"Guru"))}${j?" · pulang "+tgl(j.d):""}</span></div>${lew?'<span class="chip r" style="margin-left:auto">Lewat</span>':""}</div>`}).join("")}</div>`}]};
S.takwim=()=>{const T=takwim();if(!T.length)return[];const t=now(),a0=T[0].a,b0=T[T.length-1].b,tot=diffD(b0,a0)+1;const pos=Math.max(0,Math.min(100,diffD(t,a0)/tot*100));let pi=0;
 const cutiSeterus=T.find(x=>x.cuti&&x.a>day0(t)),f=fasa(t);
 return[{id:"takwim",t:"Takwim",h:`<div class="st"><span class="kick"><i></i>Takwim persekolahan ${SESI}</span><h1 class="h">${f?esc(f.n):"Takwim"}<small>${f&&f.sebelum?"Sesi "+SESI+" bermula "+tgl(f.sebelum.a)+", "+diffD(f.sebelum.a,t)+" hari lagi.":cutiSeterus?esc(cutiSeterus.n)+" bermula "+tgl(cutiSeterus.a)+", "+diffD(cutiSeterus.a,t)+" hari lagi.":""}</small></h1></div>
 <div class="tk st"><div class="tkbar">${T.map(x=>{const w=(diffD(x.b,x.a)+1)/tot*100;if(!x.cuti)pi++;return`<div class="${x.cuti?"c":"p"+pi}" style="width:${w}%">${x.cuti?"":"P"+pi}</div>`}).join("")}${t>=a0&&t<=b0?`<span class="tknow" style="left:${pos}%"></span>`:""}</div><div class="tkm">${BLN.map(m=>`<span>${m}</span>`).join("")}</div></div>
 <div class="row st" style="margin-top:4vh">${T.filter(x=>!x.cuti).map(x=>`<div class="card" style="flex:1"><b style="font-size:3vh">${esc(x.n)}</b><div class="muted" style="font-size:2.2vh;margin-top:.6vh">${tgl(x.a)} hingga ${tgl(x.b)}</div></div>`).join("")}</div>`}]};
S.program=()=>{const L=[];const add=(d,s,c)=>rows(d.Program).forEach(r=>{if(g(r,"Nama program"))L.push({r,s,c})});PAN.forEach(p=>{if(ikut(p))add(DATA[p.k],p.s,p.c)});if(!L.length)return[];
 const rank=x=>/dibuka/i.test(g(x.r,"Status"))?0:/akan/i.test(g(x.r,"Status"))?1:2;L.sort((a,b)=>rank(a)-rank(b));
 return[{id:"program",t:"Program panitia",h:`<div class="st"><span class="kick"><i></i>Program ${SESI}</span><h1 class="h">Program ${M.src?"Panitia "+esc(M.src):"panitia"}</h1></div><div class="pg st">${L.slice(0,6).map(x=>`<div class="card"><span class="chip ${/dibuka/i.test(g(x.r,"Status"))?"g":x.c}">${esc(g(x.r,"Status")||x.s)}</span><b>${esc(g(x.r,"Nama program"))}</b><span>${esc(g(x.r,"Jadual"))}</span><span>${esc([M.src?"":x.s,g(x.r,"Penyelaras")?"Penyelaras: "+g(x.r,"Penyelaras"):""].filter(Boolean).join(" · "))}</span></div>`).join("")}</div>`}]};
/* Guru bertugas minggu ini (data rasmi 2027, assets/data-2027.js) */
S.bertugas=()=>{const D=window.SKSM27;if(!D)return[];const h=iso(now());let k=-1;D.minggu.forEach((m,i)=>{if(m[1]<=h)k=i});
 if(k<0)k=0;else{const e=new Date(D.minggu[k][1]);e.setDate(e.getDate()+6);if(h>iso(e)){const nx=D.minggu.findIndex(x=>x[1]>h);if(nx<0)return[];k=nx}}
 const m=D.minggu[k];if(!m[2])return[];const ahli=D.kump[String(m[2])]||[];const a=new Date(m[1]),b=new Date(m[1]);b.setDate(b.getDate()+4);
 const bila=h<m[1]?"Minggu depan":"Minggu ini";
 return[{id:"bertugas",t:"Guru bertugas",h:`<div class="st"><span class="kick"><i></i>Guru bertugas · ${bila}</span><h1 class="h">Minggu ${m[0]}, Kumpulan ${m[2]}<small>${tgl(a)} hingga ${tgl(b)} ${SESI}</small></h1></div><div class="pg st">${ahli.map(n=>`<div class="card"><b>${esc(n)}</b><span>Guru bertugas</span></div>`).join("")}</div>`}]};
S.pentadbir=()=>[{id:"pentadbir",t:"Pentadbir",h:`<div class="st"><span class="kick"><i></i>Barisan pentadbir</span><h1 class="h">Pentadbir SK Seri Mendapat</h1></div><div class="crew st">${PIMPINAN.map(p=>`<div class="pp${p[3]?" lead":""}"><div class="ph"><img src="${p[2]}" alt=""></div><b>${esc(p[0])}</b><span>${esc(p[1])}</span></div>`).join("")}</div>`}];
S.visi=()=>[{id:"visi",t:"Visi & misi",h:`<div class="st"><span class="kick"><i></i>Moto sekolah</span><h1 class="h">Rajin Usaha.</h1></div><div class="vm st"><div class="card"><span>Visi</span><p>${VISI}</p></div><div class="card"><span>Misi</span><p>${MISI}</p></div><div class="gbx card"><img src="/gambar/pentadbir/gb.webp" alt=""><div><b>Hajah Khairani binti Salim</b><span>Guru Besar SK Seri Mendapat</span></div></div></div>`}];
S.statistik=()=>{const v=Object.values(ENROL),mx=Math.max(...v),tot=v.reduce((a,b)=>a+b,0);
 return[{id:"statistik",t:"Statistik",h:`<div class="st"><span class="kick"><i></i>Warga sekolah</span><h1 class="h" style="margin-bottom:1vh">SK Seri Mendapat dalam angka</h1></div><div class="stats st">${[[tot,"murid, termasuk prasekolah dan PPKI"],[GURU,"guru"],[Object.keys(ENROL).length,"kelas"],[AKP,"anggota kumpulan pelaksana"]].map(x=>`<div class="card"><b data-n="${x[0]}">0</b><span>${x[1]}</span></div>`).join("")}</div>
 <div class="bars st">${Object.entries(ENROL).map(([k,n])=>`<div><b>${n}</b><i data-h="${n/mx*78}"></i><span>${esc(k)}</span></div>`).join("")}</div><p class="muted st" style="font-size:1.8vh;margin-top:1vh">Data enrolmen 5 Mac 2026.</p>`,
 on:el=>{el.querySelectorAll("[data-n]").forEach(b=>{const n=+b.dataset.n;let t0=null;const step=t=>{if(t0==null)t0=t;const k=Math.max(0,Math.min(1,(t-t0)/1600));b.textContent=Math.round(n*(1-Math.pow(1-k,3)));if(k<1)requestAnimationFrame(step)};setTimeout(()=>requestAnimationFrame(step),700)});el.querySelectorAll("[data-h]").forEach(i=>i.style.height=i.dataset.h+"%")},
 off:el=>{el.querySelectorAll("[data-h]").forEach(i=>i.style.height=0)}}]};
S.pencapaian=()=>{const L=[];
 if(!M.src)rows(DATA.sk.Pencapaian).forEach(r=>{const tj=g(r,"Tajuk");if(tj&&tj!=="Tajuk pencapaian")L.push({n:tj,p:g(r,"Peringkat"),s:"Sekolah",k:g(r,"Tahun")})});
 const add=(d,s)=>rows(d.Pencapaian).forEach(r=>{if(g(r,"Pencapaian"))L.push({n:g(r,"Pencapaian"),p:g(r,"Peringkat"),s,k:[g(r,"Penerima"),g(r,"Tarikh")].filter(Boolean).join(" · ")})});
 PAN.forEach(p=>{if(ikut(p))add(DATA[p.k],p.s)});if(!L.length)return[];
 return[{id:"pencapaian",t:"Pencapaian",h:`<div class="st"><span class="kick"><i></i>Kebanggaan kita</span><h1 class="h">Tahniah atas pencapaian ini</h1></div><div class="pg st">${L.slice(-6).reverse().map(x=>`<div class="card"><span class="chip">${esc(x.p||x.s)}</span><b>🏆 ${esc(x.n)}</b><span>${esc([x.s,x.k].filter(Boolean).join(" · "))}</span></div>`).join("")}</div>`}]};
S.galeri=()=>{const okImg=v=>/^https:\/\//i.test(v)?v:"";const L=[];
 const add=(d,s)=>rows(d.Galeri).forEach(r=>{const u=okImg(g(r,"Gambar"));if(u)L.push({u,c:g(r,"Kapsyen")||"Aktiviti "+s,s,t:g(r,"Tarikh")})});
 PAN.forEach(p=>{if(ikut(p))add(DATA[p.k],p.s)});
 L.sort((a,b)=>String(b.t).localeCompare(String(a.t)));let G=L.slice(0,6),tajuk="Galeri aktiviti terkini";
 if(!G.length){if(M.src)return[];G=FOTO_SEKOLAH.map(x=>({u:x[0],c:x[1],s:"SK Seri Mendapat"}));tajuk="Galeri sekolah"}
 const each=4500;
 return[{id:"galeri",t:"Galeri",dur:Math.max(MASA,G.length*each),h:`<div class="st"><span class="kick"><i></i>${tajuk}</span></div><div class="gal" style="margin-top:2vh">${G.map((x,i)=>`<img src="${esc(x.u)}" alt="" data-c="${esc(x.c)}" data-s="${esc(x.s)}"${i?' loading="lazy"':""}>`).join("")}<div class="cap"></div></div>`,
 on:el=>{const im=[...el.querySelectorAll(".gal img")],cap=el.querySelector(".cap");let i=0;const sh=()=>{im.forEach((x,k)=>x.classList.toggle("on",k===i));cap.innerHTML=esc(im[i].dataset.c)+"<span>"+esc(im[i].dataset.s)+"</span>";i=(i+1)%im.length};sh();el._gt=setInterval(sh,each)},
 off:el=>clearInterval(el._gt)}]};
S.ikuti=()=>{const live=rows(DATA.sk.Pautan),asal=rows((CFG.sk&&CFG.sk.DEF||{}).Pautan);const P=asal.map(a=>{const l=live.find(r=>g(r,"Nama").toLowerCase()===g(a,"Nama").toLowerCase());return{Nama:g(a,"Nama"),Pautan:l&&/^https:\/\//.test(g(l,"Pautan"))?g(l,"Pautan"):g(a,"Pautan")}}).filter(r=>/^https:\/\//.test(g(r,"Pautan")));const L=[["Laman sekolah","https://skserimendapat.org/"]].concat(P.map(r=>[g(r,"Nama"),g(r,"Pautan")]));
 const qr=u=>{try{const q=qrcode(0,"M");q.addData(u);q.make();return q.createSvgTag({cellSize:6,margin:1,scalable:true})}catch(e){return""}};
 return[{id:"ikuti",t:"Ikuti kami",h:`<div class="st"><span class="kick"><i></i>Ikuti SK Seri Mendapat</span><h1 class="h">Imbas dengan kamera telefon</h1></div><div class="qrs st">${L.slice(0,4).map(x=>`<div class="card">${qr(x[1])}<b>${esc(x[0])}</b><span>${esc(x[1].replace(/^https:\/\/(www\.)?/,"").replace(/\/$/,""))}</span></div>`).join("")}</div>`}]};

/* Waktu solat */
const SOLAT=[["fajr","Subuh"],["syuruk","Syuruk"],["dhuhr","Zohor"],["asr","Asar"],["maghrib","Maghrib"],["isha","Isyak"]];
const HIJRI=["Muharam","Safar","Rabiulawal","Rabiulakhir","Jamadilawal","Jamadilakhir","Rejab","Syaaban","Ramadan","Syawal","Zulkaedah","Zulhijah"];
const KLT=new Intl.DateTimeFormat("en-GB",{timeZone:"Asia/Kuala_Lumpur",hour:"2-digit",minute:"2-digit",hourCycle:"h23"});
const jam12=u=>{const[h,m]=KLT.format(new Date(u*1000)).split(":").map(Number);const hh=h%12||12;return hh+":"+String(m).padStart(2,"0")+" "+(h<12?"pagi":h<19?"ptg":"mlm")};
function solatHari(){const j=DATA.solat;if(!j)return null;const t=klNow();if(j.month_number&&j.month_number!==t.getMonth()+1)return null;return(j.prayers||[]).find(p=>+p.day===t.getDate())||null}
function solatSeterus(){const d=solatHari();if(!d)return null;const s=Date.now()/1000;const L=SOLAT.filter(x=>x[0]!=="syuruk").map(x=>({k:x[0],n:x[0]==="dhuhr"&&klNow().getDay()===5?"Jumaat":x[1],u:+d[x[0]]}));return L.find(x=>x.u>s)||null}
const baki=sec=>{sec=Math.max(0,Math.round(sec/60));const h=Math.floor(sec/60),m=sec%60;return(h?h+" jam ":"")+m+" minit"};
S.solat=()=>{const d=solatHari();if(!d)return[];const nx=solatSeterus(),jum=klNow().getDay()===5;
 const hj=String(d.hijri||"").split("-");const hijri=hj.length===3?(+hj[2])+" "+HIJRI[+hj[1]-1]+" "+hj[0]+"H":"";
 return[{id:"solat",t:"Waktu solat",h:`<div class="st"><span class="kick"><i></i>Waktu solat hari ini · Merlimau, Melaka</span><h1 class="h">${nx?`${esc(nx.n)} <em>${jam12(nx.u)}</em><small data-baki="${nx.u}">dalam ${baki(nx.u-Date.now()/1000)}</small>`:"Waktu solat hari ini<small>Semua waktu solat hari ini telah masuk.</small>"}</h1></div>
 <div class="sol st">${SOLAT.map(x=>`<div class="card${nx&&nx.k===x[0]?" now":""}${x[0]==="syuruk"?" sy":""}"><span>${x[0]==="dhuhr"&&jum?"Jumaat":x[1]}</span><b>${jam12(+d[x[0]])}</b></div>`).join("")}</div>
 <p class="muted st" style="font-size:1.9vh;margin-top:2.4vh">${esc(hijri)}${hijri?" · ":""}Zon MLK01 (seluruh Melaka). Sumber: JAKIM melalui waktusolat.app.</p>`,
 on:el=>{const b=el.querySelector("[data-baki]");if(b)el._bt=setInterval(()=>b.textContent="dalam "+baki(+b.dataset.baki-Date.now()/1000),20000)},off:el=>clearInterval(el._bt)}]};
/* Video TV PSS: senarai dari tab Video dalam Sheet sekolah (Tajuk, Pautan YouTube, Saat, Aktif). Jika tiada, video asal di bawah. */
const VIDEO_ASAL=[["Montaj Semenda 2026","MEc36nx75mY"],["Hari Apresiasi dan Kecemerlangan Semenda 2026","UQ17WlRo-3E"],["Makmal Aktif Lestari Semenda","xX61IUjo24A"],["Siapa yang viralkan?","Fv2ms_2pC04"]];
const ytId=v=>{v=String(v||"").trim();const m=v.match(/(?:youtu\.be\/|[?&]v=|\/embed\/|\/shorts\/|\/live\/)([\w-]{11})/);return m?m[1]:(/^[\w-]{11}$/.test(v)?v:"")};
let vidN=0;
S.video=()=>{let L=VIDEO_ASAL.map(v=>({t:v[0],id:v[1],s:0}));if(DATA.video){const V=rows(DATA.video).filter(r=>!/^(tidak|no|x)$/i.test(g(r,"Aktif"))).map(r=>({t:g(r,"Tajuk"),id:ytId(g(r,"Pautan YouTube")||g(r,"Pautan")),s:+g(r,"Saat")||0})).filter(v=>v.id);if(V.length)L=V}
 if(!L.length)return[];const v=L[vidN%L.length];vidN++;const dur=Math.max(15,Math.min(900,v.s||+Q.get("video")||60))*1000;const bunyi=Q.get("bunyi")==="1"||window.__klik;
 return[{id:"video",t:"Video TV PSS",dur,h:`<div class="vid"><div class="vtop"><span class="kick"><i></i>TV PSS Semenda</span><b>${esc(v.t||"Video terkini")}</b></div><div class="vfr" data-id="${esc(v.id)}" data-b="${bunyi?1:0}"></div></div>`,
 on:el=>{const f=el.querySelector(".vfr");f.innerHTML=`<iframe src="https://www.youtube.com/embed/${encodeURIComponent(f.dataset.id)}?autoplay=1&mute=${f.dataset.b==="1"?0:1}&controls=0&rel=0&playsinline=1&loop=1&playlist=${encodeURIComponent(f.dataset.id)}&origin=${encodeURIComponent(location.origin)}" title="Video TV PSS" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>`},
 off:el=>{setTimeout(()=>{const f=el.querySelector(".vfr");if(f)f.innerHTML=""},900)}}]};

/* ---------- Jalankan ---------- */
let M=MODES.semua,LIST=[],idx=-1,timer=null,paused=false,started=false,startedAt=Date.now();
const stage=$("#stage");
function build(){const out=[];for(const id of M.s){try{(S[id]?S[id]():[]).forEach(x=>out.push(x))}catch(e){console.warn("slaid",id,e)}}return out.length?out:S.sambut()}
function dots(){$("#dots").innerHTML=LIST.map((x,i)=>`<i class="${i===idx?"on":""}" title="${esc(x.t)}"></i>`).join("")}
function show(n){
 const old=stage.querySelector(".sl.on");if(old){old.classList.remove("on");old.classList.add("out");if(old._off)old._off(old);setTimeout(()=>old.remove(),1100)}
 if(n>=LIST.length||n<0||!LIST.length){if(Date.now()-startedAt>6*3600e3){location.reload();return}LIST=build();n=n<0?LIST.length-1:0;tickerFill()}
 idx=n;const s=LIST[n],el=document.createElement("section");el.className="sl";el.innerHTML=s.h;el.setAttribute("aria-label",s.t);if(s.off)el._off=s.off;stage.appendChild(el);
 requestAnimationFrame(()=>requestAnimationFrame(()=>{el.classList.add("on");if(s.on)s.on(el)}));
 dots();const dur=s.dur||MASA;const bar=$("#bar");bar.style.transition="none";bar.style.width="0";void bar.offsetWidth;bar.style.transition=`width ${dur}ms linear`;bar.style.width="100%";
 clearTimeout(timer);if(!paused)timer=setTimeout(()=>show(idx+1),dur)}
function tickerFill(){const t=now(),items=[];rows(DATA.sk.Berita).filter(r=>g(r,"Tajuk")&&!/^ya$/i.test(g(r,"Contoh"))).slice(-3).reverse().forEach(r=>items.push(g(r,"Tajuk")));
 acaraSemua(M.src).slice(0,4).forEach(e=>items.push(e.n+" · "+(e.bulan?BULAN[e.d.getMonth()]:tgl(e.d)+" ("+lagi(diffD(e.d,t)).toLowerCase()+")")));
 if(CFG.rbt&&(M===MODES.semua||M===MODES.bengkel)){const d=hariSekolah(t),n=rows(DATA.rbt.Tempahan).filter(r=>{const p=pdate(g(r,"Tarikh"));return p&&iso(p.d)===iso(d)}).length;items.push("Bengkel RBT: "+n+" tempahan pada "+HARI[d.getDay()]+" "+tgl(d))}
 items.push("Rajin Usaha · SK Seri Mendapat, Merlimau, Melaka");
 const tk=$("#tick"),one=items.map(x=>`<span>${esc(x)}</span>`).join("");tk.innerHTML=one+one;tk.style.animationDuration=Math.max(30,items.join("").length*0.22)+"s"}
function status(){const t=now(),f=fasa(t),el=$("#status"),c=[];if(f){if(f.sebelum)c.push(`<span>Cuti akhir tahun</span><span class="hot">Sekolah dibuka ${tgl(f.sebelum.a)}</span>`);else if(f.cuti)c.push(`<span class="hot">${esc(f.n)}</span>`);else c.push(`<span>${esc(f.n)}</span><span class="hot">Minggu ${Math.floor(diffD(t,f.a)/7)+1}</span>`)}const nx=solatSeterus();if(nx)c.push(`<span class="sol-chip">🕌 ${esc(nx.n)} ${jam12(nx.u)}</span>`);el.innerHTML=c.join("")}
function clock(){const t=now();$("#jam").textContent=String(t.getHours()).padStart(2,"0")+":"+String(t.getMinutes()).padStart(2,"0");$("#tarikh").textContent=HARI[t.getDay()]+", "+t.getDate()+" "+BULAN[t.getMonth()]+" "+t.getFullYear()}
async function wake(){try{if("wakeLock" in navigator){const l=await navigator.wakeLock.request("screen");l.addEventListener("release",()=>{if(document.visibilityState==="visible")setTimeout(wake,2000)})}}catch(e){}}
function fs(){const d=document.documentElement;try{(d.requestFullscreen||d.webkitRequestFullscreen||function(){}).call(d)}catch(e){}}
async function start(key,full){M=MODES[key]||MODES.semua;try{localStorage.setItem("tv-papar",key)}catch(e){}
 const u=new URL(location.href);u.searchParams.set("papar",key);history.replaceState(null,"",u);
 $("#launch").hidden=true;document.body.classList.add("run");if(full)fs();wake();started=true;clearInterval(lt);
 await cfgReady;if(!DATA.at)await Promise.race([first,new Promise(r=>setTimeout(r,4000))]);LIST=build();tickerFill();status();const m0=LIST.findIndex(s=>s.id===Q.get("mula"));show(m0>0?m0:0)}

/* Pelancar */
let lt=null;
$("#lgrid").innerHTML=Object.entries(MODES).map(([k,m])=>`<button type="button" data-k="${k}"><i>${m.i}</i><b>${esc(m.n)}</b><span>${esc(m.d)}</span></button>`).join("");
$("#lgrid").addEventListener("click",e=>{const b=e.target.closest("button[data-k]");if(b){window.__klik=true;start(b.dataset.k,true)}});
const cfgReady=loadCfg(),first=loadAll();
const qk=Q.get("papar");
if(qk&&MODES[qk]){start(qk,false)}else{let saved="";try{saved=localStorage.getItem("tv-papar")||""}catch(e){}const k=MODES[saved]?saved:"semua";let n=saved?10:30;
 const note=()=>$("#lnote").textContent=`"${MODES[k].n}" bermula sendiri dalam ${n} saat.`;note();lt=setInterval(()=>{n--;if(n<=0){clearInterval(lt);start(k,false)}else note()},1000)}

setInterval(clock,1000);clock();
first.then(status);
setInterval(async()=>{await loadAll();status()},5*60e3);
setInterval(status,60e3);
setInterval(loadSegera,60e3);segeraShow();
document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="visible"&&started)wake()});
let mvT=null;document.addEventListener("mousemove",()=>{document.body.classList.add("mv");clearTimeout(mvT);mvT=setTimeout(()=>document.body.classList.remove("mv"),2500)});
$("#fsb").addEventListener("click",fs);
document.addEventListener("keydown",e=>{if(!started)return;if(e.key==="ArrowRight")show(idx+1);else if(e.key==="ArrowLeft")show(idx-1);else if(e.key===" "){e.preventDefault();paused=!paused;if(paused){clearTimeout(timer);$("#bar").style.transition="none"}else show(idx+1)}else if(e.key==="f")fs()});
try{const q=qrcode(0,"M");q.addData("https://skserimendapat.org/");q.make();$("#qrsite").innerHTML=q.createSvgTag({cellSize:4,margin:1,scalable:true})}catch(e){}
})();
