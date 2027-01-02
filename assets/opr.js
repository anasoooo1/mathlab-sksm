/* Studio OPR: laporan satu muka surat A4 dengan pratonton langsung, tema, kawalan paparan dan galeri gambar.
   Dipakai oleh semua laman panitia. Tetapan panitia dibaca dari window.PANITIA, data laman dari window.SITE (assets/site.js). */
(()=>{"use strict";
let P=window.PANITIA||{};
const $=s=>document.querySelector(s);
const esc=t=>String(t??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const HARI=["Ahad","Isnin","Selasa","Rabu","Khamis","Jumaat","Sabtu"];
const BLN=["Januari","Februari","Mac","April","Mei","Jun","Julai","Ogos","September","Oktober","November","Disember"];
const MON={jan:0,feb:1,mac:2,mar:2,apr:3,mei:4,may:4,jun:5,jul:6,ogo:7,aug:7,sep:8,okt:9,oct:9,nov:10,dis:11,dec:11};
const SITE=()=>window.SITE||{};
const API=()=>P.apiUrl||"";
const MAXF=6;let KEY=(P.id||"panitia")+"-opr-draf";

const TEMA=[
 {id:"rasmi",n:"Rasmi biru emas",d:"Biru tua dan emas. Sesuai untuk mesyuarat dan laporan pentadbiran.",p:"#16285f",a:"#c9a227",s:"#f3f5fb",t:"#ffffff"},
 {id:"krim",n:"Krim klasik",d:"Coklat lembut dan krim. Kemas dan tenang.",p:"#6b4f3a",a:"#b89060",s:"#faf6ef",t:"#ffffff"},
 {id:"moden",n:"Biru moden",d:"Biru cerah dan kelabu. Moden untuk program sekolah.",p:"#1f5fd6",a:"#0ea5e9",s:"#eef5ff",t:"#ffffff"},
 {id:"pastel",n:"Pastel ceria",d:"Merah jambu dan kuning lembut. Ceria untuk aktiviti murid.",p:"#b5567a",a:"#e9b949",s:"#fff5f8",t:"#ffffff"},
 {id:"hijau",n:"Hijau pendidikan",d:"Hijau hutan dan hijau lembut. Untuk program ilmu dan alam sekitar.",p:"#1d5b3a",a:"#5fb583",s:"#f1f8f3",t:"#ffffff"},
 {id:"hitam",n:"Hitam emas",d:"Hitam dan emas. Eksklusif untuk majlis rasmi dan program besar.",p:"#151515",a:"#d4af37",s:"#f7f5ef",t:"#ffffff"}];

/* Elemen yang boleh dipapar atau disembunyikan */
const EL=[
 ["Kepala laporan",[["logo","Logo sekolah"],["logo2","Logo kedua"],["sekolah","Nama dan kod sekolah"],["tajuk","Tajuk program"]]],
 ["A. Maklumat program",[["tarikh","Tarikh"],["hari","Hari"],["masa","Masa"],["tempat","Tempat"],["sasaran","Sasaran"],["peserta","Bilangan peserta"],["anjuran","Anjuran"]]],
 ["B. Kandungan laporan",[["objektif","Objektif"],["aktiviti","Aktiviti yang dijalankan"],["impak","Impak program"],["kekuatan","Kekuatan"],["kelemahan","Kelemahan"],["penambahbaikan","Penambahbaikan"],["rumusan","Rumusan"]]],
 ["C. Galeri dan pengesahan",[["galeri","Galeri gambar"],["disediakan","Disediakan oleh"],["disemak","Disemak oleh (Ketua Panitia)"]]]];
const ALLKEYS=EL.flatMap(g=>g[1].map(x=>x[0]));

const FIELDS=["sekolah","kod","program","act","tarikh","hari","masa","tempat","sasaran","peserta","anjuran","nota","objektif","aktiviti","impak","kekuatan","kelemahan","penambahbaikan","rumusan","nama","jawatan","tsedia"];
function kosong(){const sek=(SITE().T&&SITE().T("Nama sekolah"))||"SK Seri Mendapat";
 return{f:{sekolah:(/^SK\s/i.test(sek)?"Sekolah Kebangsaan "+sek.replace(/^SK\s+/i,""):sek).toUpperCase(),kod:"MBA1027",anjuran:P.panitia||"",program:"",act:""},
  hide:["logo2","peserta"],tema:"rasmi",grid:"auto",ratio:"4/3",fit:"cover",photos:[],logo2:""}}
let S=kosong();

/* ---------- Bantuan ---------- */
function pdate(v){v=String(v||"").trim();let m=v.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);if(m)return new Date(+m[1],m[2]-1,+m[3]);
 m=v.match(/^(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{4})$/);if(m)return new Date(+m[3],m[2]-1,+m[1]);
 m=v.match(/^(\d{1,2})\s+([A-Za-z]{3,})\.?\s+(\d{4})$/);if(m&&MON[m[2].slice(0,3).toLowerCase()]!=null)return new Date(+m[3],MON[m[2].slice(0,3).toLowerCase()],+m[1]);return null}
const tgl=d=>d.getDate()+" "+BLN[d.getMonth()]+" "+d.getFullYear();
const tema=()=>TEMA.find(t=>t.id===S.tema)||TEMA[0];
const on=k=>!S.hide.includes(k);
const val=k=>String(S.f[k]||"").trim();
const kp=()=>P.penyemak||(SITE().T?SITE().T("Ketua Panitia"):"")||"";
const logoSek=()=>{const i=document.querySelector(".school img");return i?i.src:"/gambar/logo.png"};
const IC={tarikh:'<path d="M7 3v3M17 3v3M4 9h16M5 5h14a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1z"/>',hari:'<path d="M4 6h16v14H4zM4 10h16M9 14h2v2H9z"/>',masa:'<circle cx="12" cy="12" r="8"/><path d="M12 8v4l3 2"/>',tempat:'<path d="M12 21s-6-5.6-6-11a6 6 0 0 1 12 0c0 5.4-6 11-6 11z"/><circle cx="12" cy="10" r="2"/>',sasaran:'<circle cx="9" cy="9" r="3"/><circle cx="17" cy="10" r="2"/><path d="M3 19c0-3 3-5 6-5s6 2 6 5M15 19c0-2 1.5-3.5 4-3.5"/>',peserta:'<path d="M5 20v-2a4 4 0 0 1 4-4h6a4 4 0 0 1 4 4v2"/><circle cx="12" cy="7" r="3"/>',anjuran:'<path d="M4 20V8l8-4 8 4v12M9 20v-5h6v5"/>',objektif:'<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/><circle cx="12" cy="12" r="1"/>',aktiviti:'<path d="M9 6h11M9 12h11M9 18h11M4 6h1M4 12h1M4 18h1"/>',impak:'<path d="M4 18l5-6 4 3 7-9M14 6h6v6"/>',kekuatan:'<path d="M7 11v9H4v-9zM7 11l4-7c1.5 0 2.5 1 2.2 2.5L12.5 10H19a1.5 1.5 0 0 1 1.5 1.8l-1.4 6.6A2 2 0 0 1 17.2 20H7"/>',kelemahan:'<path d="M12 4l9 16H3zM12 10v4M12 17v.5"/>',penambahbaikan:'<path d="M9 18h6M10 21h4M12 3a6 6 0 0 1 3.5 10.9c-.6.5-1 1.2-1 2V17h-5v-1.1c0-.8-.4-1.5-1-2A6 6 0 0 1 12 3z"/>',rumusan:'<path d="M6 3h9l4 4v14H6zM14 3v5h5M9 13h7M9 17h5"/>',galeri:'<path d="M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4"/><circle cx="15" cy="9" r="1.5"/>'};
const ic=k=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[k]||""}</svg>`;

/* ---------- Lukis halaman A4 ---------- */
function pageHTML(st){const sv=S;S=st;try{return draw()}finally{S=sv}}
function draw(){const th=tema(),f=S.f;
 const info=[["tarikh","Tarikh"],["hari","Hari"],["masa","Masa"],["tempat","Tempat"],["sasaran","Sasaran"],["peserta","Bilangan peserta"],["anjuran","Anjuran"]].filter(([k])=>on(k)&&val(k));
 const box=(k,t)=>on(k)&&val(k)?`<div class="ob"><div class="h4">${ic(k)}<span>${t}</span></div><div class="tx">${esc(val(k))}</div></div>`:"";
 const pair=(a,b)=>{const A=box(...a),B=box(...b);if(!A&&!B)return"";return A&&B?`<div class="row2">${A}${B}</div>`:A||B};
 const ph=S.photos.filter(p=>p.src);const showG=on("galeri")&&ph.length;
 const g=S.grid==="auto"?(ph.length<=2?ph.length:ph.length===4?2:3):S.grid==="satu"?"satu":+S.grid;
 const gal=showG?`<div class="ob galr"><div class="h4">${ic("galeri")}<span>Gambar aktiviti</span><em>${ph.length} gambar</em></div><div class="gg ${g==="satu"?"g-satu":"g"+g}" style="--r:${S.ratio}">${ph.map((p,i)=>`<figure class="${g==="satu"&&i===0?"bg1":""}"><img src="${esc(p.src)}" alt="" style="object-fit:${S.fit==="contain"?"contain":"cover"}">${p.cap?`<figcaption>${esc(p.cap)}</figcaption>`:""}</figure>`).join("")}</div></div>`:"";
 const l2=on("logo2")&&S.logo2;
 const hd=(on("logo")||on("sekolah")||l2)?`<div class="oh${l2?" two":""}">${on("logo")?`<img class="lg" src="${esc(logoSek())}" alt="">`:""}${on("sekolah")?`<div class="ot"><small>LAPORAN SATU MUKA SURAT (OPR)</small><b>${esc(val("sekolah"))}</b><span>${esc([val("kod")&&"KOD SEKOLAH: "+val("kod"),(P.panitia||"").toUpperCase()].filter(Boolean).join(" · "))}</span></div>`:'<div class="ot"><small>LAPORAN SATU MUKA SURAT (OPR)</small></div>'}${l2?`<img class="lg" src="${esc(S.logo2)}" alt="">`:""}</div>`:"";
 const sig=[];if(on("disediakan"))sig.push(`<div class="sg"><small>Disediakan oleh:</small><i></i><b>${esc(val("nama"))}</b><span>${esc(val("jawatan"))}</span></div>`);
 if(on("disemak"))sig.push(`<div class="sg"><small>Disemak oleh:</small><i></i><b>${esc(kp())}</b><span>${esc(P.penyemakJ||"Ketua "+(P.panitia||"Panitia"))}</span></div>`);
 return `<div class="a4" style="--p:${th.p};--a:${th.a};--s:${th.s};--t:${th.t}" data-tema="${th.id}"><div class="pg">
 ${hd}
 ${on("tajuk")&&val("program")?`<div class="tj">${esc(val("program").toUpperCase())}</div>`:""}
 ${info.length?`<div class="inf">${info.map(([k,t])=>`<div class="ic"><i>${ic(k)}</i><div><small>${t}</small><b>${esc(val(k))}</b></div></div>`).join("")}</div>`:""}
 ${pair(["objektif","Objektif program"],["aktiviti","Aktiviti yang dijalankan"])}
 ${box("impak","Impak program")}
 ${pair(["kekuatan","Kekuatan"],["kelemahan","Kelemahan"])}
 ${pair(["penambahbaikan","Penambahbaikan"],["rumusan","Rumusan"])}
 ${gal}
 ${sig.length||val("tsedia")?`<div class="of"><div class="sgs">${sig.join("")}</div><div class="fm">${val("tsedia")?`<span>Tarikh: ${esc(val("tsedia"))}</span>`:""}<span>${esc([P.brand,P.panitia,"SK Seri Mendapat"].filter(Boolean).filter((x,i,a)=>a.indexOf(x)===i).join(" · "))}</span></div></div>`:""}
 </div></div>`}

/* Muatkan kandungan dalam satu halaman A4 dengan mengecilkan saiz tulisan jika perlu */
function fit(a4){if(!a4)return true;const pg=a4.querySelector(".pg");let fs=12.5,gh=1;const set=()=>{a4.style.setProperty("--fs",fs+"px");a4.style.setProperty("--gh",String(gh))};set();
 const over=()=>pg.scrollHeight>a4.clientHeight+1;
 for(let i=0;i<60&&over();i++){if(fs>11)fs-=.25;else if(gh>.5)gh=Math.round((gh-.05)*100)/100;else if(fs>8.5)fs-=.25;else break;set()}
 return !over()}
function scale(wrap){const sc=wrap.querySelector(".sc"),a4=wrap.querySelector(".a4");if(!sc||!a4)return;const w=wrap.clientWidth-28;const k=Math.min(1,w/794);sc.style.transform=`scale(${k})`;sc.style.width="794px";wrap.querySelector(".scw").style.height=(1123*k)+"px";wrap.querySelector(".scw").style.width=(794*k)+"px";const z=wrap.querySelector(".zm");if(z)z.textContent=Math.round(k*100)+"%"}

/* ---------- Studio ---------- */
let built=false,tab="borang";
function build(){if(built)return;built=true;
 const d=document.createElement("div");d.id="ops";d.className="ops";d.hidden=true;d.setAttribute("role","dialog");d.setAttribute("aria-label","Studio OPR");
 d.innerHTML=`<div class="ob-bar"><div class="ob-br"><b>Studio OPR</b><span>${esc(P.brand||"")} · ${esc(P.panitia||"")}</span></div>
 <div class="ob-act"><button type="button" data-x="contoh" class="b2">Contoh</button><button type="button" data-x="simpan" class="b2">Simpan draf</button><button type="button" data-x="cetak" class="b3">Cetak</button><button type="button" data-x="png" class="b4">PNG</button><button type="button" data-x="pdf" class="b5">PDF</button><button type="button" data-x="hantar" class="b6">Hantar ke laman</button><button type="button" data-x="tutup" class="bx" aria-label="Tutup studio">✕</button></div></div>
 <div class="ob-main"><nav class="ob-nav">${[["borang","Borang","✎"],["paparan","Paparan","◐"],["gambar","Gambar","▣"],["tema","Tema","◆"]].map(([k,n,i])=>`<button type="button" data-t="${k}"><i>${i}</i>${n}</button>`).join("")}<button type="button" data-t="pratonton" class="mob"><i>▤</i>Pratonton</button><span class="sp"></span><button type="button" data-x="kosong" class="kz"><i>↺</i>Kosongkan</button></nav>
 <div class="ob-ed" id="ops-ed"></div>
 <div class="ob-pv" id="ops-pv"><div class="pvbar"><span class="chip">A4 potret · 1 halaman</span><span class="chip zm"></span><span class="chip warn" id="ops-warn" hidden>Kandungan terlalu panjang. Pendekkan teks atau kurangkan gambar.</span></div><div class="scw"><div class="sc" id="ops-sc"></div></div></div></div>
 <div class="ob-msg" id="ops-msg" role="status"></div>`;
 document.body.appendChild(d);
 d.addEventListener("click",e=>{const t=e.target.closest("[data-t]");if(t){tab=t.dataset.t;ed();return}const x=e.target.closest("[data-x]");if(x)act(x.dataset.x)});
 d.addEventListener("input",e=>{const k=e.target.dataset.f;if(k){S.f[k]=e.target.value;if(k==="tarikh"){const dt=pdate(e.target.value);const h=d.querySelector('[data-f="hari"]');if(dt&&h&&(!S.f.hari||S.f._autoHari)){S.f.hari=HARI[dt.getDay()];S.f._autoHari=1;h.value=S.f.hari}}if(k==="hari")S.f._autoHari=0;pv()}
  const c=e.target.dataset.cap;if(c!=null){S.photos[+c].cap=e.target.value;pv()}
  const o=e.target.dataset.o;if(o){S[o]=e.target.value;pv()}});
 d.addEventListener("change",e=>{if(e.target.id==="ops-file")addFiles(e.target.files,e.target);if(e.target.id==="ops-logo2")addLogo(e.target.files[0],e.target);const t=e.target.dataset.tog;if(t){S.hide=e.target.checked?S.hide.filter(x=>x!==t):S.hide.concat(t);pv()}});
 addEventListener("resize",()=>{if(!d.hidden)scale($("#ops-pv"))});
 document.addEventListener("keydown",e=>{if(e.key==="Escape"&&!d.hidden&&!document.querySelector("dialog[open]"))tutup()})}
function inp(k,l,ph,ta,full){const v=esc(S.f[k]||"");return `<label class="${full||ta?"fw":""}">${l}${ta?`<textarea data-f="${k}" placeholder="${esc(ph||"")}" rows="${ta}">${v}</textarea>`:`<input data-f="${k}" value="${v}" placeholder="${esc(ph||"")}">`}</label>`}
function ed(){const E=$("#ops-ed"),ops=$("#ops");ops.querySelectorAll(".ob-nav [data-t]").forEach(b=>b.classList.toggle("on",b.dataset.t===tab));ops.classList.toggle("pvmode",tab==="pratonton");if(tab==="pratonton"){pv();return}
 if(tab==="borang"){const acts=(SITE().acts?SITE().acts():[]).map(a=>`<option value="${esc(a.id)}"${a.id===S.f.act?" selected":""}>${esc(a.t)}</option>`).join("");
  E.innerHTML=`<div class="cd"><h3><span>1</span>Kepala laporan</h3><div class="gr">${inp("sekolah","Nama sekolah","SEKOLAH KEBANGSAAN SERI MENDAPAT",0,1)}${inp("kod","Kod sekolah","MBA1027")}<label>Logo kedua (pilihan)<input type="file" id="ops-logo2" accept="image/*"></label>${inp("program","Nama program / tajuk OPR","Contoh: Klinik "+(P.subjek||"")+" Minggu 1",0,1)}${acts?`<label class="fw">Aktiviti panitia (untuk galeri laman)<select data-f="act"><option value="">Pilih aktiviti</option>${acts}</select></label>`:""}</div></div>
  <div class="cd"><h3><span>A</span>Maklumat program</h3><div class="gr">${inp("tarikh","Tarikh","Contoh: 18 Jan 2027")}${inp("hari","Hari","Diisi sendiri dari tarikh")}${inp("masa","Masa","Contoh: 8.00 pagi hingga 10.00 pagi")}${inp("tempat","Tempat","Contoh: Dewan sekolah")}${inp("sasaran","Sasaran","Contoh: Murid Tahun 4")}${inp("peserta","Bilangan peserta","Contoh: 32 murid dan 3 guru")}${inp("anjuran","Anjuran",P.panitia||"",0,1)}</div></div>
  <div class="cd"><h3><span>B</span>Kandungan laporan</h3><div class="gr">${inp("nota","Catatan ringkas untuk AI (pilihan)","Contoh: murid berlatih dalam kumpulan, ada kuiz pendek di akhir sesi",2)}<div class="fw aib"><button type="button" data-x="ai" class="b6">Jana draf dengan AI</button><small id="ops-aim">AI menulis draf objektif hingga rumusan. Semak sebelum hantar.</small></div>
  ${inp("objektif","Objektif program","1. ...\n2. ...",3)}${inp("aktiviti","Aktiviti yang dijalankan","1. ...\n2. ...",3)}${inp("impak","Impak program","Keberhasilan kepada murid atau warga sekolah",2)}${inp("kekuatan","Kekuatan","",2)}${inp("kelemahan","Kelemahan","",2)}${inp("penambahbaikan","Penambahbaikan","",2)}${inp("rumusan","Rumusan","Secara keseluruhannya, ...",2)}</div></div>
  <div class="cd"><h3><span>C</span>Pengesahan</h3><div class="gr">${inp("nama","Disediakan oleh","Contoh: MUHAMMAD ANAS BIN NAZMI",0,1)}${inp("jawatan","Jawatan","Contoh: Guru "+(P.subjek||""))}${inp("tsedia","Tarikh penyediaan","Contoh: 20 Jan 2027")}<label>Kod guru (untuk AI dan hantar)<input id="ops-kod" type="password" autocomplete="off" value="${esc(kod())}" placeholder="Kod anda"></label></div><p class="nt">Disemak oleh: ${esc(kp()||"Ketua Panitia")} (boleh disembunyikan di tab Paparan).</p></div>`}
 if(tab==="paparan"){E.innerHTML=`<div class="cd"><h3>Kawalan paparan</h3><p class="nt">Matikan elemen yang tidak perlu. Ruang kosong akan hilang dan laporan disusun semula.</p><div class="row"><button type="button" class="b2" data-x="semua">Papar semua</button><button type="button" class="b2" data-x="reset">Tetapan asal</button></div></div>
  ${EL.map(([g,L])=>`<div class="cd"><h3>${g}</h3><div class="tgl">${L.map(([k,n])=>`<label class="sw"><span>${n}</span><input type="checkbox" data-tog="${k}"${on(k)?" checked":""}><i></i></label>`).join("")}</div></div>`).join("")}`}
 if(tab==="gambar"){E.innerHTML=`<div class="cd"><h3>Galeri gambar aktiviti</h3><p class="nt">Sehingga ${MAXF} gambar (${S.photos.length}/${MAXF}). Gambar dikecilkan sebelum dihantar.</p>
  <label class="up"><input type="file" id="ops-file" accept="image/*" multiple${S.photos.length>=MAXF?" disabled":""}><b>＋ Pilih gambar</b><span>JPG, PNG atau WEBP. Boleh pilih beberapa sekali gus.</span></label>
  <div class="gr"><label>Susunan<select data-o="grid">${[["auto","Automatik"],["2","2 lajur"],["3","3 lajur"],["satu","1 besar + kecil"]].map(([v,n])=>`<option value="${v}"${S.grid===v?" selected":""}>${n}</option>`).join("")}</select></label>
  <label>Nisbah<select data-o="ratio">${[["4/3","4:3 biasa"],["16/9","16:9 lebar"],["3/2","3:2 kamera"],["1/1","1:1 segi empat"]].map(([v,n])=>`<option value="${v}"${S.ratio===v?" selected":""}>${n}</option>`).join("")}</select></label>
  <label class="fw">Paparan gambar<select data-o="fit"><option value="cover"${S.fit==="cover"?" selected":""}>Penuh kemas (dipotong sedikit)</option><option value="contain"${S.fit==="contain"?" selected":""}>Tanpa potongan</option></select></label></div></div>
  ${S.photos.map((p,i)=>`<div class="cd phc"><img src="${esc(p.src)}" alt=""><div><input data-cap="${i}" value="${esc(p.cap||"")}" placeholder="Kapsyen gambar (pilihan)"><div class="row"><button type="button" class="b2" data-x="up:${i}"${i?"":" disabled"}>↑</button><button type="button" class="b2" data-x="dn:${i}"${i<S.photos.length-1?"":" disabled"}>↓</button><button type="button" class="b7" data-x="del:${i}">Buang</button></div></div></div>`).join("")}
  <p class="nt">Pastikan ada kebenaran ibu bapa untuk gambar yang menunjukkan wajah murid, kerana OPR yang dihantar boleh dilihat umum.</p>`}
 if(tab==="tema"){E.innerHTML=`<div class="cd"><h3>Pilih tema</h3><p class="nt">Tukar warna laporan. Pratonton berubah serta-merta.</p></div><div class="tms">${TEMA.map(t=>`<button type="button" class="tm${t.id===S.tema?" on":""}" data-x="tema:${t.id}"><span class="dt"><i style="background:${t.p}"></i><i style="background:${t.a}"></i><i style="background:${t.s}"></i></span><b>${t.n}</b><small>${t.d}</small></button>`).join("")}</div>`}
 pv()}
let pvT=null;
function pv(){clearTimeout(pvT);pvT=setTimeout(()=>{const sc=$("#ops-sc");if(!sc)return;sc.innerHTML=draw();const a4=sc.querySelector(".a4");const imgs=[...a4.querySelectorAll("img")];const go=()=>{const ok=fit(a4);$("#ops-warn").hidden=ok;scale($("#ops-pv"))};go();imgs.forEach(i=>{if(!i.complete)i.addEventListener("load",go,{once:true})})},60)}
function msg(t,k){const m=$("#ops-msg");m.textContent=t;m.className="ob-msg on "+(k||"");clearTimeout(m._t);m._t=setTimeout(()=>m.className="ob-msg",k==="err"?6000:3500)}
async function shrink(file,max){const bm=await createImageBitmap(file);const s=Math.min(1,max/Math.max(bm.width,bm.height));const cv=document.createElement("canvas");cv.width=Math.round(bm.width*s);cv.height=Math.round(bm.height*s);cv.getContext("2d").drawImage(bm,0,0,cv.width,cv.height);return cv.toDataURL("image/jpeg",.82)}
async function addFiles(list,inputEl){const L=[...list].filter(f=>/^image\//.test(f.type));for(const f of L){if(S.photos.length>=MAXF){msg("Had "+MAXF+" gambar dicapai.","err");break}try{S.photos.push({src:await shrink(f,1400),cap:""})}catch(e){msg("Satu gambar tidak dapat dibaca.","err")}}inputEl.value="";ed()}
async function addLogo(f,inputEl){if(!f)return;try{S.logo2=await shrink(f,400);S.hide=S.hide.filter(x=>x!=="logo2");msg("Logo kedua ditambah.","ok");pv()}catch(e){msg("Logo tidak dapat dibaca.","err")}inputEl.value=""}
function contoh(){const sj=P.subjek||"Matematik";S.f=Object.assign(S.f,{program:"Klinik "+sj+" Minggu Pertama 2027",tarikh:"19 Jan 2027",hari:"Selasa",masa:"10.10 pagi hingga 10.40 pagi",tempat:"Bilik "+(P.panitia||"Panitia"),sasaran:"Murid Tahun 4 dan Tahun 5",peserta:"28 murid dan 2 guru",
 objektif:"1. Membantu murid menguasai kemahiran asas "+sj+" melalui bimbingan kecil.\n2. Meningkatkan keyakinan murid untuk bertanya dan mencuba.\n3. Mengenal pasti murid yang memerlukan sokongan tambahan.",
 aktiviti:"1. Taklimat ringkas dan pembahagian kumpulan mengikut tahap.\n2. Latihan berpandu bersama guru dan rakan sebaya.\n3. Kuiz pendek dan refleksi di akhir sesi.",
 impak:"Kebanyakan murid dapat menyelesaikan latihan dengan bimbingan minimum dan lebih berani bertanya. Sebahagian murid menyatakan mahu hadir pada sesi seterusnya.",
 kekuatan:"Kerjasama guru yang baik dan bilangan murid yang kecil memudahkan bimbingan.",kelemahan:"Masa rehat yang singkat menghadkan bilangan latihan yang dapat dibuat.",
 penambahbaikan:"Menyediakan lembaran latihan berperingkat dan menjadualkan sesi tambahan selepas waktu sekolah.",rumusan:"Secara keseluruhannya, klinik berjalan lancar dan mencapai objektif yang ditetapkan.",
 nama:"NAMA PENUH GURU",jawatan:"Guru "+sj,tsedia:"20 Jan 2027",_autoHari:1});msg("Contoh dimuatkan. Gantikan dengan maklumat program anda.","ok");ed()}
function simpan(){try{localStorage.setItem(KEY,JSON.stringify(S));msg("Draf disimpan dalam peranti ini.","ok")}catch(e){msg("Draf terlalu besar untuk disimpan. Buang satu atau dua gambar.","err")}}
function muatDraf(){try{const j=JSON.parse(localStorage.getItem(KEY)||"null");if(j&&j.f){S=Object.assign(kosong(),j);S.f=Object.assign(kosong().f,j.f);return true}}catch(e){}return false}
function lib(src,name){return new Promise((res,rej)=>{if(window[name])return res(window[name]);const s=document.createElement("script");s.src=src;s.onload=()=>res(window[name]);s.onerror=()=>rej(new Error("x"));document.head.appendChild(s)})}
async function canvas(a4){const h2c=await lib("https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js","html2canvas");
 const box=document.createElement("div");box.className="ops-snap";box.innerHTML=a4.outerHTML;document.body.appendChild(box);const c=box.querySelector(".a4");
 await Promise.all([...c.querySelectorAll("img")].map(i=>i.complete?0:new Promise(r=>{i.onload=i.onerror=r})));fit(c);
 try{return await h2c(c,{scale:2,useCORS:true,backgroundColor:"#ffffff",logging:false})}finally{box.remove()}}
const fname=()=>("OPR "+(val("program")||"laporan")).replace(/[^\w\- ]+/g,"").trim().slice(0,60)||"OPR";
async function png(a4){msg("Menyediakan PNG…");try{const c=await canvas(a4);const a=document.createElement("a");a.download=fname()+".png";a.href=c.toDataURL("image/png");a.click();msg("PNG dimuat turun.","ok")}catch(e){msg("PNG tidak dapat disediakan. Guna Cetak, kemudian Simpan sebagai PDF.","err")}}
async function pdf(a4){msg("Menyediakan PDF…");try{const c=await canvas(a4);await lib("https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js","jspdf");const doc=new window.jspdf.jsPDF({unit:"mm",format:"a4",orientation:"portrait"});doc.addImage(c.toDataURL("image/jpeg",.92),"JPEG",0,0,210,297);doc.save(fname()+".pdf");msg("PDF dimuat turun.","ok")}catch(e){msg("PDF tidak dapat disediakan. Guna Cetak, kemudian Simpan sebagai PDF.","err")}}
function cetak(a4){const box=document.createElement("div");box.className="ops-print";box.innerHTML=a4.outerHTML;document.body.appendChild(box);document.body.classList.add("opr-printing");const c=box.querySelector(".a4");fit(c);
 const done=()=>{document.body.classList.remove("opr-printing");box.remove();removeEventListener("afterprint",done)};addEventListener("afterprint",done);setTimeout(()=>window.print(),120)}
function kod(){const o=document.getElementById("ops-kod");let s=o&&o.value.trim()?o.value.trim().toUpperCase():"";if(!s)s=((document.getElementById("g-kod")||{}).value||"").trim().toUpperCase();if(!s&&P.kodSesi){try{s=(sessionStorage.getItem(P.kodSesi)||"").toUpperCase()}catch(e){}}if(!s){try{s=(localStorage.getItem(P.kodKey)||"").toUpperCase()}catch(e){}}return s}
async function ai(){const m=$("#ops-aim");if(!val("program")){msg("Isi nama program dahulu.","err");return}
 const K=["objektif","aktiviti","impak","kekuatan","kelemahan","penambahbaikan","rumusan"];if(K.some(k=>val(k))&&!confirm("Gantikan teks yang sedia ada dengan draf baharu?"))return;
 const k=kod();if(!API()||!k){msg(API()?"Masukkan kod guru di bahagian C (Pengesahan) untuk draf AI.":"Ruang Guru panitia ini belum disambungkan.","err");return}
 m.textContent="AI sedang menulis draf…";try{const r=await fetch(API(),{method:"POST",headers:{"Content-Type":"text/plain;charset=utf-8"},body:JSON.stringify({action:"draf",kod:k,opr:{program:val("program"),tarikh:val("tarikh"),masa:val("masa"),tempat:val("tempat"),sasaran:val("sasaran"),peserta:val("peserta"),nota:val("nota")}})});const j=await r.json();
  if(j.ok&&j.draf){const d=j.draf;S.f.objektif=d.objektif||S.f.objektif;S.f.aktiviti=d.aktiviti||S.f.aktiviti;S.f.impak=d.hasil||d.impak||S.f.impak;S.f.kekuatan=d.kekuatan||S.f.kekuatan;S.f.kelemahan=d.kelemahan||S.f.kelemahan;S.f.penambahbaikan=d.penambahbaikan||S.f.penambahbaikan;S.f.rumusan=d.rumusan||S.f.rumusan;ed();msg("Draf AI siap. Semak dan ubah sebelum hantar.","ok")}
  else{m.textContent=j.error||"AI tidak berjaya.";msg(j.error||"AI tidak berjaya.","err")}}catch(e){m.textContent="AI tidak dapat dihubungi.";msg("AI tidak dapat dihubungi. Cuba lagi.","err")}}
async function hantar(){if(!API()){msg("Ruang Guru panitia ini belum disambungkan, jadi OPR belum boleh dihantar. Guna Cetak, PNG atau PDF dahulu.","err");return}
 const k=kod();if(!k){msg("Masukkan kod guru di bahagian C (Pengesahan) dahulu.","err");tab="borang";ed();return}
 try{if(P.kodKey)localStorage.setItem(P.kodKey,k);if(P.kodSesi)sessionStorage.setItem(P.kodSesi,k)}catch(e){}
 if(!val("program")){msg("Isi nama program dahulu.","err");tab="borang";ed();return}
 if(!val("objektif")&&!val("aktiviti")){msg("Isi objektif dan aktiviti, atau tekan Jana draf dengan AI.","err");return}
 if(!confirm("Hantar OPR ini ke laman "+(P.brand||"panitia")+"? OPR dan gambarnya akan boleh dilihat umum."))return;
 const btn=$('#ops [data-x="hantar"]');btn.disabled=true;msg("Menghantar OPR…");
 const o={};FIELDS.forEach(x=>{if(x!=="nota")o[x]=val(x)});o.hasil=o.impak;if(P.unit)o.unit=P.unit;o.caps=S.photos.map(p=>String(p.cap||"").replace(/\|/g,"/"));o.tema=S.tema;o.tetapan=JSON.stringify({hide:S.hide,grid:S.grid,ratio:S.ratio,fit:S.fit});
 const files=S.photos.map((p,i)=>({name:"opr-"+(i+1)+".jpg",type:"image/jpeg",data:p.src.split(",")[1]}));
 try{const r=await fetch(API(),{method:"POST",headers:{"Content-Type":"text/plain;charset=utf-8"},body:JSON.stringify({action:"opr",kod:k,opr:o,files})});const j=await r.json();
  if(j.ok){msg("OPR dihantar. Ia akan muncul dalam senarai OPR laman dalam seminit.","ok");try{localStorage.removeItem(KEY)}catch(e){}if(SITE().load)SITE().load();if(P.selepasHantar)P.selepasHantar()}else msg(j.error||"OPR tidak berjaya dihantar.","err")}
 catch(e){msg("Tidak dapat menghubungi perkhidmatan. Cuba lagi.","err")}btn.disabled=false}
function act(x){const a4=$("#ops-sc .a4");
 if(x==="tutup")return tutup();if(x==="contoh")return contoh();if(x==="simpan")return simpan();if(x==="cetak")return cetak(a4);if(x==="png")return png(a4);if(x==="pdf")return pdf(a4);if(x==="hantar")return hantar();if(x==="ai")return ai();
 if(x==="kosong"){if(confirm("Kosongkan semua maklumat dan gambar?")){S=kosong();ed();msg("Studio dikosongkan.","ok")}return}
 if(x==="semua"){S.hide=[];return ed()}if(x==="reset"){S.hide=kosong().hide;return ed()}
 const [c,n]=x.split(":");if(c==="tema"){S.tema=n;return ed()}const i=+n;
 if(c==="del"){S.photos.splice(i,1);return ed()}if(c==="up"&&i>0){[S.photos[i-1],S.photos[i]]=[S.photos[i],S.photos[i-1]];return ed()}if(c==="dn"&&i<S.photos.length-1){[S.photos[i+1],S.photos[i]]=[S.photos[i],S.photos[i+1]];return ed()}}
function buka(cfg){if(cfg&&typeof cfg==="object"&&!cfg.target){const baru=(cfg.id||"")!==(P.id||"");P=Object.assign({},window.PANITIA||{},cfg);KEY=(P.id||"panitia")+"-opr-draf";if(baru){S=kosong();S._loaded=0}const br=document.querySelector("#ops .ob-br span");if(br)br.textContent=[P.brand,P.panitia].filter(Boolean).join(" · ")}
 build();const d=$("#ops");if(!S._loaded){S._loaded=1;if(muatDraf())setTimeout(()=>msg("Draf terakhir dimuatkan.","ok"),300)}d.hidden=false;document.body.classList.add("ops-open");tab=innerWidth<900&&tab==="pratonton"?"borang":tab;ed()}
function tutup(){const d=$("#ops");if(!d)return;d.hidden=true;document.body.classList.remove("ops-open")}

/* ---------- Paparan OPR yang sudah dihantar ---------- */
function dariBaris(o){const g=k=>{if(!o)return"";if(k in o)return String(o[k]||"");const key=Object.keys(o).find(x=>x.startsWith(k+" (")||x.startsWith(k+"("));return key?String(o[key]||""):""};
 const st=kosong();let t={};try{t=JSON.parse(g("Tetapan paparan")||"{}")}catch(e){}
 st.f=Object.assign(st.f,{program:g("Nama program"),tarikh:g("Tarikh"),hari:g("Hari"),masa:g("Masa"),tempat:g("Tempat"),sasaran:g("Sasaran"),peserta:g("Peserta"),anjuran:g("Anjuran")||P.panitia||"",
  objektif:g("Objektif"),aktiviti:g("Aktiviti"),impak:g("Hasil"),kekuatan:g("Kekuatan"),kelemahan:g("Kelemahan"),penambahbaikan:g("Penambahbaikan"),rumusan:g("Rumusan"),nama:g("Disediakan oleh"),jawatan:g("Jawatan"),tsedia:g("Tarikh penyediaan")});
 if(Array.isArray(t.hide))st.hide=t.hide.filter(x=>ALLKEYS.includes(x));if(!g("Peserta"))st.hide=st.hide.filter(x=>x!=="peserta");else st.hide=st.hide.filter(x=>x!=="peserta"||(t.hide||[]).includes("peserta"));
 if(["auto","2","3","satu"].includes(t.grid))st.grid=t.grid;if(["4/3","16/9","3/2","1/1"].includes(t.ratio))st.ratio=t.ratio;if(t.fit==="contain")st.fit="contain";
 if(TEMA.some(x=>x.id===g("Tema")))st.tema=g("Tema");
 const caps=g("Kapsyen").split("|").map(x=>x.trim());
 st.photos=g("Gambar").split(";").map(x=>x.trim()).filter(u=>/^https:\/\//i.test(u)).slice(0,MAXF).map((u,i)=>({src:u,cap:caps[i]||""}));return st}
let vw=null;
function view(o,cfg){if(cfg&&typeof cfg==="object")P=Object.assign({},window.PANITIA||{},cfg);const st=dariBaris(o);if(!vw){vw=document.createElement("div");vw.className="opv";vw.hidden=true;vw.innerHTML=`<div class="opv-bar"><b>Laporan OPR</b><span class="sp"></span><button type="button" data-v="cetak" class="b3">Cetak / simpan PDF</button><button type="button" data-v="tutup" class="bx" aria-label="Tutup">✕</button></div><div class="opv-pv" id="opv-pv"><div class="scw"><div class="sc" id="opv-sc"></div></div></div>`;document.body.appendChild(vw);
  vw.addEventListener("click",e=>{const b=e.target.closest("[data-v]");if(!b){if(e.target===vw)tv();return}if(b.dataset.v==="tutup")tv();if(b.dataset.v==="cetak")cetak($("#opv-sc .a4"))});addEventListener("resize",()=>{if(!vw.hidden)scale($("#opv-pv"))});document.addEventListener("keydown",e=>{if(e.key==="Escape"&&!vw.hidden)tv()})}
 function tv(){vw.hidden=true;document.body.classList.remove("ops-open")}
 const sc=$("#opv-sc");sc.innerHTML=pageHTML(st);vw.hidden=false;document.body.classList.add("ops-open");const a4=sc.querySelector(".a4");const go=()=>{fit(a4);scale($("#opv-pv"))};go();a4.querySelectorAll("img").forEach(i=>{if(!i.complete)i.addEventListener("load",go,{once:true})})}

window.OPRStudio={buka,view};
/* Tile "Isi OPR" di Ruang Guru membuka studio, bukan borang kecil */
document.addEventListener("click",e=>{const t=e.target.closest('.gtile[data-t="f-opr"]');if(!t)return;e.preventDefault();e.stopImmediatePropagation();buka()},true);
})();
