/* Perkembangan Murid: ruang guru untuk rekod TP, tugasan, projek, pelaporan keseluruhan dan catatan.
   Fail ini tidak mengandungi data murid. Semua rekod datang daripada Web app sekolah (action "pbd"),
   yang menyimpannya dalam fail sulit setiap guru di Drive sekolah dan hanya menjawab kod guru itu sendiri. */
(function(){
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const D=window.SKSM27||{};
const API=()=>(D.api||"").trim();
const esc=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const BLN=["Jan","Feb","Mac","Apr","Mei","Jun","Jul","Ogos","Sep","Okt","Nov","Dis"];
const KS="sksm-kod-pbd";
const TPS=["TP1","TP2","TP3","TP4","TP5","TP6","TD"];
const TPC={TP1:"c1",TP2:"c2",TP3:"c3",TP4:"c4",TP5:"c5",TP6:"c6",TD:"cd"};
const TPBG={TP1:"bg1",TP2:"bg2",TP3:"bg3",TP4:"bg4",TP5:"bg5",TP6:"bg6",TD:"bgd"};
const TGS={L:["Lengkap","tl"],S:["Tidak lengkap","ts"],H:["Tidak hantar","th"]};

let kod="", WHO="", DATA={}, TAB="utama";
const S={tp:{mode:"isi",kelas:"",subjek:"",sk:"",sp:"",tarikh:"",m:{},asal:"{}",dari:"",hingga:"",vsub:"",vsk:"",vsp:""},
 tg:{id:"",kelas:"",subjek:"",tajuk:"",tarikh:"",m:{},asal:"{}"},
 pj:{mode:"isi",id:"",kelas:"",subjek:"",topik:"",tarikh:"",ahli:{},gambar:[],baru:[],markah:"",ulasan:""},
 sm:{mode:"kelas",kelas:"",subjek:"",dari:"",hingga:"",pilih:{},ulasan:{},murid:""},
 ct:{kelas:"",murid:"",tarikh:"",teks:""},
 ts:{edit:""}};
const GMB={}; // cache gambar projek (id -> data URL)

/* ---------- Alat kecil ---------- */
const hariIso=(d=new Date())=>d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");
const fd=iso=>{if(!iso)return"";const p=iso.split("-");return +p[2]+" "+BLN[+p[1]-1]+" "+p[0]};
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const kelasSaya=()=>Object.keys(DATA.kelas||{});
const murid=k=>((DATA.kelas||{})[k]||[]);
const subjekSaya=()=>Object.keys(DATA.subjek||{});
const sksp=sub=>{const s=(DATA.subjek||{})[sub]||{};return{sk:s.sk||[],sp:s.sp||[]}};
const tpNum=v=>/^TP[1-6]$/.test(v)?+v.slice(2):null;
function toast(t){const e=$("#toast");e.textContent=t;e.classList.add("on");clearTimeout(toast.t);toast.t=setTimeout(()=>e.classList.remove("on"),2600)}
function sedang(on,t){$("#sedang").hidden=!on;if(t)$("#sedang-t").textContent=t}
function opsi(list,val,kosong){return(kosong!=null?`<option value="">${esc(kosong)}</option>`:"")+list.map(x=>{const v=typeof x==="string"?x:x[0],l=typeof x==="string"?x:x[1];return`<option value="${esc(v)}"${v===val?" selected":""}>${esc(l)}</option>`}).join("")}
function kosongKad(t,butang){return`<div class="kad kosong"><div class="tunas"></div><p>${esc(t)}</p>${butang||""}</div>`}
const keTetapan=`<button type="button" class="btn kecil garis" data-go="tetapan">Buka Tetapan</button>`;

/* ---------- Hubungan dengan Web app ---------- */
async function panggil(body){
 const r=await fetch(API(),{method:"POST",headers:{"Content-Type":"text/plain;charset=utf-8"},body:JSON.stringify(Object.assign({action:"pbd",kod},body))});
 return r.json();
}
async function simpan(bahagian,nilai,files,msg){
 sedang(true,files&&files.length?"Memuat naik gambar...":"Menyimpan...");
 try{
  const j=await panggil({op:"simpan",bahagian,nilai,files:files||[]});
  if(!j.ok)throw new Error(j.error||"Tidak dapat disimpan.");
  DATA=j.data||DATA;toast(msg||"Disimpan.");return true;
 }catch(e){toast(e.message||"Tidak dapat menghubungi perkhidmatan sekolah.");return false}
 finally{sedang(false)}
}

/* ---------- Pintu masuk ---------- */
function kodLama(){try{return sessionStorage.getItem(KS)||localStorage.getItem(KS)||""}catch(e){return""}}
function simpanKod(k,ingat){try{sessionStorage.setItem(KS,k);if(ingat)localStorage.setItem(KS,k)}catch(e){}}
function buangKod(){try{sessionStorage.removeItem(KS);localStorage.removeItem(KS)}catch(e){}}
async function masuk(k,senyap){
 const m=$("#g-msg");
 if(!API()){m.textContent="Perkhidmatan sekolah belum disambungkan.";return}
 if(!k){m.textContent="Masukkan kod guru.";return}
 m.textContent=senyap?"Membuka...":"Menyemak kod...";$("#g-ok").disabled=true;
 try{
  kod=k;
  const j=await panggil({op:"muat"});
  if(!j.ok){
   buangKod();kod="";const e=j.error||"";
   m.textContent=/Tindakan tidak dikenali/i.test(e)?"Skrip sekolah perlu dikemas kini dahulu. Minta pentadbir laman tampal Code.gs terbaharu.":(e||"Tidak dapat dibuka.");
   return;
  }
  WHO=j.who||"";DATA=j.data||{};
  simpanKod(k,$("#g-ingat").checked||!!(function(){try{return localStorage.getItem(KS)}catch(e){}})());
  $("#gate").hidden=true;$("#app").hidden=false;m.textContent="";
  $("#h-guru").textContent="Cikgu "+WHO;
  const h0=(location.hash||"").slice(1);pilihTab(!kelasSaya().length?"tetapan":/^(tp|tugasan|projek|semua|catatan)$/.test(h0)?h0:"utama");
 }catch(e){kod="";m.textContent="Tidak dapat menghubungi perkhidmatan sekolah. Cuba lagi."}
 finally{$("#g-ok").disabled=false}
}
$("#g-ok").onclick=()=>masuk($("#g-kod").value.trim().toUpperCase());
$("#g-kod").addEventListener("keydown",e=>{if(e.key==="Enter")$("#g-ok").click()});
$("#b-kunci").onclick=()=>{if(adaBelumSimpan()&&!confirm("Ada tanda yang belum disimpan. Kunci juga?"))return;buangKod();kod="";DATA={};location.reload()};
$("#b-muat").onclick=async()=>{sedang(true,"Memuat semula...");try{const j=await panggil({op:"muat"});if(j.ok){DATA=j.data||{};lukis();toast("Rekod terkini dimuatkan.")}}catch(e){toast("Tidak dapat memuat semula.")}finally{sedang(false)}};

/* ---------- Tab ---------- */
function pilihTab(t){
 if(t!==TAB&&adaBelumSimpan()&&!confirm("Ada tanda yang belum disimpan. Tinggalkan juga?"))return;
 if(t!==TAB){S.tp.m=JSON.parse(S.tp.asal);S.tg.m=JSON.parse(S.tg.asal)}
 TAB=t;
 $$(".tab button").forEach(b=>b.setAttribute("aria-selected",b.dataset.t===t));
 $$(".pane").forEach(p=>p.hidden=p.id!=="p-"+t);
 lukis();window.scrollTo({top:0,behavior:"smooth"});
}
$$(".tab button").forEach(b=>b.onclick=()=>pilihTab(b.dataset.t));
document.addEventListener("click",e=>{const g=e.target.closest("[data-go]");if(g)pilihTab(g.dataset.go)});
window.addEventListener("beforeunload",e=>{if(adaBelumSimpan()){e.preventDefault();e.returnValue=""}});

function adaBelumSimpan(){
 return (TAB==="tp"&&S.tp.mode==="isi"&&JSON.stringify(S.tp.m)!==S.tp.asal)||(TAB==="tugasan"&&JSON.stringify(S.tg.m)!==S.tg.asal);
}
function bar(teks,label,fn){
 const b=$("#bar");if(!teks){b.hidden=true;return}
 b.hidden=false;$("#bar-t").innerHTML=teks;$("#bar-b").textContent=label;$("#bar-b").onclick=fn;
}
function lukis(){
 bar(null);
 ({utama:lukisUtama,tp:lukisTP,tugasan:lukisTugasan,projek:lukisProjek,semua:lukisSemua,catatan:lukisCatatan,tetapan:lukisTetapan})[TAB]();
}

/* ---------- Utama ---------- */
function lukisUtama(){
 const p=$("#p-utama"),kls=kelasSaya();
 if(!kls.length){p.innerHTML=kosongKad("Mula dengan mendaftar kelas dan subjek cikgu di Tetapan.",keTetapan);return}
 const jm=kls.reduce((a,k)=>a+murid(k).length,0);
 const tp=DATA.tp||[],tg=DATA.tugasan||[],pj=DATA.projek||[];
 const tanda=tp.reduce((a,r)=>a+Object.keys(r.m||{}).length,0);
 const baru=[].concat(tp.map(r=>({t:r.tarikh,j:"Rekod TP",d:`${r.kelas} · ${r.subjek} · ${r.sp}`,go:"tp"})),
  tg.map(r=>({t:r.tarikh,j:"Tugasan",d:`${r.kelas} · ${r.tajuk}`,go:"tugasan"})),
  pj.map(r=>({t:r.tarikh,j:"Projek",d:`${r.kelas} · ${r.topik||"Projek"}`,go:"projek"}))).sort((a,b)=>(b.t||"").localeCompare(a.t||"")).slice(0,6);
 p.innerHTML=`<div class="ph"><h2>Selamat datang, Cikgu ${esc(WHO.split(" ")[0])}.</h2><span class="chip">${fd(hariIso())}</span></div>
 <div class="stat"><div><b>${kls.length}</b><span>Kelas</span></div><div><b>${jm}</b><span>Murid</span></div><div><b>${tanda}</b><span>Tanda TP</span></div><div><b>${tg.length+pj.length}</b><span>Tugasan dan projek</span></div></div>
 <div class="kad"><div class="ph"><h2 style="font-size:16px">Mula merekod</h2></div>
  <div class="chips"><button class="btn kecil garis" data-go="tp">Isi TP hari ini</button><button class="btn kecil garis" data-go="tugasan">Tanda tugasan</button><button class="btn kecil garis" data-go="projek">Rekod projek</button><button class="btn kecil garis" data-go="semua">Pelaporan keseluruhan</button></div></div>
 <div class="kad"><div class="ph"><h2 style="font-size:16px">Rekod terkini</h2></div>
  ${baru.length?`<div class="lama">${baru.map(x=>`<div class="it"><div><b>${esc(x.j)}</b><span>${esc(fd(x.t))} · ${esc(x.d)}</span></div><button class="btn kecil garis" data-go="${x.go}">Buka</button></div>`).join("")}</div>`:`<p class="kosong">Belum ada rekod. Tekan "Isi TP hari ini" untuk mula.</p>`}</div>
 <p class="nota" style="font-size:12px;color:var(--soft)">Rekod disimpan dalam folder sulit di Drive sekolah. Gambar murid hanya untuk kegunaan guru, dan perlu kebenaran ibu bapa sebelum dikongsi di mana-mana.</p>`;
}

/* ---------- Rekod TP ---------- */
function cariTP(){const s=S.tp;return(DATA.tp||[]).find(r=>r.kelas===s.kelas&&r.subjek===s.subjek&&r.sp===s.sp&&r.tarikh===s.tarikh)}
function lukisTP(){
 const p=$("#p-tp"),s=S.tp;
 if(!kelasSaya().length||!subjekSaya().length){p.innerHTML=kosongKad("Daftar kelas dan subjek (dengan SK dan SP) di Tetapan dahulu.",keTetapan);return}
 const seg=`<div class="seg"><button data-m="isi" aria-pressed="${s.mode==="isi"}">Isi rekod</button><button data-m="lihat" aria-pressed="${s.mode==="lihat"}">Rekod TP</button></div>`;
 if(s.mode==="lihat"){lukisRekodTP(p,seg);return}
 if(!s.tarikh)s.tarikh=hariIso();
 const {sk,sp}=sksp(s.subjek),spSk=sp.filter(x=>!s.sk||x.sk===s.sk);
 let html=`<div class="ph"><h2>Rekod TP murid</h2>${seg}</div>
 <div class="kad"><div class="grid">
  <div class="f"><label>Kelas</label><select id="tp-kelas">${opsi(kelasSaya(),s.kelas,"Pilih kelas")}</select></div>
  <div class="f"><label>Subjek</label><select id="tp-sub">${opsi(subjekSaya(),s.subjek,"Pilih subjek")}</select></div>
  <div class="f"><label>Standard kandungan</label><select id="tp-sk"${s.subjek?"":" disabled"}>${opsi(sk.map(x=>[x.k,x.k+" "+x.t]),s.sk,s.subjek?"Semua SK":"Pilih subjek dahulu")}</select></div>
  <div class="f"><label>Standard pembelajaran</label><select id="tp-sp"${s.subjek?"":" disabled"}>${opsi(spSk.map(x=>[x.k,x.k+" "+x.t]),s.sp,s.subjek?"Pilih SP":"Pilih subjek dahulu")}</select></div>
  <div class="f"><label>Tarikh</label><input type="date" id="tp-tarikh" value="${esc(s.tarikh)}"></div>
 </div></div>`;
 const senarai=murid(s.kelas);
 if(!s.kelas||!s.subjek||!s.sp){html+=kosongKad("Pilih kelas, subjek dan SP. Senarai murid akan keluar di sini.")}
 else{
  const ada=cariTP();
  html+=`<div class="kad">${ada?`<p class="chip" style="display:inline-block;margin:0 0 8px">Rekod ${esc(fd(s.tarikh))} sudah ada. Tanda yang diubah akan menggantikannya.</p>`:""}
   <div class="chips" style="justify-content:flex-end"><button class="btn kecil garis" id="tp-semua">Tanda semua TP4</button><button class="btn kecil garis" id="tp-kosong">Kosongkan</button></div>
   ${senarai.map((n,i)=>`<div class="murid"><span class="no">${i+1}</span><span class="nm">${esc(n)}</span><span class="tpb">${TPS.map(t=>`<button type="button" class="${TPC[t]}" data-n="${esc(n)}" data-v="${t}" aria-pressed="${s.m[n]===t}">${t}</button>`).join("")}</span></div>`).join("")}
   ${ada?`<div style="margin-top:10px;text-align:right"><button class="btn kecil bahaya" id="tp-padam">Padam rekod ini</button></div>`:""}</div>`;
 }
 p.innerHTML=html;
 p.querySelector(".seg").onclick=e=>{const b=e.target.closest("button");if(b){if(b.dataset.m==="lihat"&&adaBelumSimpan()&&!confirm("Ada tanda yang belum disimpan. Tinggalkan juga?"))return;s.mode=b.dataset.m;lukis()}};
 const muatAda=()=>{const a=cariTP();s.m=a?Object.assign({},a.m):{};s.asal=JSON.stringify(s.m)};
 $("#tp-kelas").onchange=e=>{s.kelas=e.target.value;muatAda();lukis()};
 $("#tp-sub").onchange=e=>{s.subjek=e.target.value;s.sk="";s.sp="";muatAda();lukis()};
 $("#tp-sk")&&($("#tp-sk").onchange=e=>{s.sk=e.target.value;s.sp="";muatAda();lukis()});
 $("#tp-sp")&&($("#tp-sp").onchange=e=>{s.sp=e.target.value;if(!s.sk){const x=sp.find(y=>y.k===s.sp);if(x)s.sk=x.sk}muatAda();lukis()});
 $("#tp-tarikh").onchange=e=>{s.tarikh=e.target.value||hariIso();muatAda();lukis()};
 p.querySelectorAll(".tpb button").forEach(b=>b.onclick=()=>{const n=b.dataset.n;s.m[n]=s.m[n]===b.dataset.v?undefined:b.dataset.v;if(!s.m[n])delete s.m[n];lukis()});
 $("#tp-semua")&&($("#tp-semua").onclick=()=>{senarai.forEach(n=>{if(!s.m[n])s.m[n]="TP4"});lukis()});
 $("#tp-kosong")&&($("#tp-kosong").onclick=()=>{s.m={};lukis()});
 $("#tp-padam")&&($("#tp-padam").onclick=async()=>{if(!confirm("Padam rekod TP ini?"))return;const a=cariTP();if(await simpan("tp",{id:a.id,padam:true},null,"Rekod dipadam.")){s.m={};s.asal="{}";lukis()}});
 if(s.kelas&&s.subjek&&s.sp){
  const n=Object.keys(s.m).length,ubah=JSON.stringify(s.m)!==s.asal;
  bar(`<b>${n}/${senarai.length}</b> murid ditanda${ubah?", belum disimpan":""}`,"Simpan rekod",async()=>{
   const a=cariTP();const spx=sp.find(y=>y.k===s.sp)||{};
   const rec={id:a?a.id:uid(),kelas:s.kelas,subjek:s.subjek,sk:s.sk||spx.sk||"",sp:s.sp,spt:spx.t||"",tarikh:s.tarikh,m:s.m};
   if(!n&&!a){toast("Tanda sekurang-kurangnya seorang murid.");return}
   if(await simpan("tp",n?rec:{id:rec.id,padam:true},null,n?"Rekod TP disimpan.":"Rekod dipadam.")){s.asal=JSON.stringify(s.m);lukis()}
  });
 }
}
function tapisTP(){
 const s=S.tp;
 return(DATA.tp||[]).filter(r=>(!s.kelas||r.kelas===s.kelas)&&(!s.vsub||r.subjek===s.vsub)&&(!s.vsk||r.sk===s.vsk)&&(!s.vsp||r.sp===s.vsp)&&(!s.dari||r.tarikh>=s.dari)&&(!s.hingga||r.tarikh<=s.hingga));
}
function jadualTP(){
 const s=S.tp,recs=tapisTP().sort((a,b)=>(a.tarikh||"").localeCompare(b.tarikh||""));
 const sps=[];recs.forEach(r=>{const k=r.subjek+"|"+r.sp;if(!sps.find(x=>x.k===k))sps.push({k,sub:r.subjek,sp:r.sp,t:r.spt||""})});
 const nama=murid(s.kelas);
 const sel={};nama.forEach(n=>{sel[n]={};recs.forEach(r=>{const v=(r.m||{})[n];if(v)sel[n][r.subjek+"|"+r.sp]={v,t:r.tarikh}})});
 const bil={};TPS.forEach(t=>bil[t]=0);let jum=0,nTP=0,tot=0;
 nama.forEach(n=>Object.values(sel[n]).forEach(x=>{bil[x.v]++;jum++;const q=tpNum(x.v);if(q){nTP++;tot+=q}}));
 return{recs,sps,nama,sel,bil,jum,purata:nTP?(tot/nTP):0};
}
function purataMurid(o){const v=Object.values(o).map(x=>tpNum(x.v)).filter(Boolean);return v.length?(v.reduce((a,b)=>a+b,0)/v.length).toFixed(1):"-"}
function lukisRekodTP(p,seg){
 const s=S.tp;if(!s.kelas)s.kelas=kelasSaya()[0]||"";
 const {sk,sp}=sksp(s.vsub);
 const J=jadualTP();
 p.innerHTML=`<div class="ph"><h2>Rekod TP murid</h2>${seg}</div>
 <div class="kad"><div class="grid">
  <div class="f"><label>Kelas</label><select id="v-kelas">${opsi(kelasSaya(),s.kelas)}</select></div>
  <div class="f"><label>Subjek</label><select id="v-sub">${opsi(subjekSaya(),s.vsub,"Semua subjek")}</select></div>
  <div class="f"><label>Standard kandungan</label><select id="v-sk"${s.vsub?"":" disabled"}>${opsi(sk.map(x=>[x.k,x.k+" "+x.t]),s.vsk,s.vsub?"Semua SK":"Pilih subjek dahulu")}</select></div>
  <div class="f"><label>Standard pembelajaran</label><select id="v-sp"${s.vsub?"":" disabled"}>${opsi(sp.filter(x=>!s.vsk||x.sk===s.vsk).map(x=>[x.k,x.k+" "+x.t]),s.vsp,s.vsub?"Semua SP":"Pilih subjek dahulu")}</select></div>
  <div class="f"><label>Dari tarikh</label><input type="date" id="v-dari" value="${esc(s.dari)}"></div>
  <div class="f"><label>Hingga tarikh</label><input type="date" id="v-hingga" value="${esc(s.hingga)}"></div>
 </div></div>
 <div class="stat"><div><b>${J.jum}</b><span>Jumlah rekod</span></div><div><b>${J.nama.length}</b><span>Murid</span></div><div><b>${J.purata?J.purata.toFixed(1):"-"}</b><span>Purata TP</span></div><div><b>${J.sps.length}</b><span>Standard pembelajaran</span></div></div>
 <div class="chips">${TPS.map(t=>`<span class="chip ${TPBG[t]} ${TPC[t]}">${t}: ${J.bil[t]}</span>`).join("")}<span style="flex:1"></span><button class="btn kecil garis" id="v-cetak">Cetak / Simpan PDF</button></div>
 ${J.sps.length?`<div class="jw"><table class="rk"><thead><tr><th>Bil</th><th>Nama murid</th>${J.sps.map(x=>`<th style="text-align:center">${esc(x.sp)}<small>${esc(x.sub)}</small><small>${esc((x.t||"").slice(0,40))}</small></th>`).join("")}<th style="text-align:center">Purata TP</th></tr></thead><tbody>
  ${J.nama.map((n,i)=>`<tr><td>${i+1}</td><td>${esc(n)}</td>${J.sps.map(x=>{const c=J.sel[n][x.k];return c?`<td class="v ${TPBG[c.v]} ${TPC[c.v]}">${c.v}<small>${esc(fd(c.t).replace(/ \d{4}$/,""))}</small></td>`:`<td class="v">·</td>`}).join("")}<td class="v">${purataMurid(J.sel[n])}</td></tr>`).join("")}
 </tbody></table></div>`:kosongKad("Tiada rekod TP dalam tapisan ini.")}`;
 p.querySelector(".seg").onclick=e=>{const b=e.target.closest("button");if(b){s.mode=b.dataset.m;lukis()}};
 $("#v-kelas").onchange=e=>{s.kelas=e.target.value;lukis()};
 $("#v-sub").onchange=e=>{s.vsub=e.target.value;s.vsk="";s.vsp="";lukis()};
 $("#v-sk").onchange=e=>{s.vsk=e.target.value;s.vsp="";lukis()};
 $("#v-sp").onchange=e=>{s.vsp=e.target.value;lukis()};
 $("#v-dari").onchange=e=>{s.dari=e.target.value;lukis()};
 $("#v-hingga").onchange=e=>{s.hingga=e.target.value;lukis()};
 $("#v-cetak").onclick=()=>cetak(`Rekod TP · ${s.kelas}${s.vsub?" · "+s.vsub:""}`,
  `<table><tr><th>Bil</th><th>Nama murid</th>${J.sps.map(x=>`<th>${esc(x.sp)}<br>${esc(x.sub)}</th>`).join("")}<th>Purata</th></tr>${J.nama.map((n,i)=>`<tr><td>${i+1}</td><td>${esc(n)}</td>${J.sps.map(x=>{const c=J.sel[n][x.k];return`<td class="v">${c?c.v:""}</td>`}).join("")}<td class="v">${purataMurid(J.sel[n])}</td></tr>`).join("")}</table>`);
}

/* ---------- Tugasan ---------- */
function lukisTugasan(){
 const p=$("#p-tugasan"),s=S.tg;
 if(!kelasSaya().length){p.innerHTML=kosongKad("Daftar kelas di Tetapan dahulu.",keTetapan);return}
 if(!s.tarikh)s.tarikh=hariIso();
 const senarai=murid(s.kelas);
 const lama=(DATA.tugasan||[]).filter(r=>!s.kelas||r.kelas===s.kelas).sort((a,b)=>(b.tarikh||"").localeCompare(a.tarikh||"")).slice(0,12);
 p.innerHTML=`<div class="ph"><h2>Tugasan murid</h2>${s.id?`<button class="btn kecil garis" id="tg-baru">+ Tugasan baharu</button>`:""}</div>
 <div class="kad"><div class="grid">
  <div class="f"><label>Kelas</label><select id="tg-kelas">${opsi(kelasSaya(),s.kelas,"Pilih kelas")}</select></div>
  <div class="f"><label>Subjek (tidak wajib)</label><select id="tg-sub">${opsi(subjekSaya(),s.subjek,"Tiada")}</select></div>
  <div class="f"><label>Tarikh</label><input type="date" id="tg-tarikh" value="${esc(s.tarikh)}"></div>
  <div class="f" style="grid-column:1/-1"><label>Tajuk tugasan</label><input id="tg-tajuk" maxlength="120" placeholder="Contoh: Latihan buku teks muka surat 12" value="${esc(s.tajuk)}"></div>
 </div></div>
 ${s.kelas?`<div class="kad"><div class="chips" style="justify-content:flex-end"><button class="btn kecil garis" id="tg-semua">Semua lengkap</button></div>
  ${senarai.map((n,i)=>`<div class="murid"><span class="no">${i+1}</span><span class="nm">${esc(n)}</span><span class="tpb">${Object.keys(TGS).map(k=>`<button type="button" class="${TGS[k][1]}" style="min-width:96px" data-n="${esc(n)}" data-v="${k}" aria-pressed="${s.m[n]===k}">${TGS[k][0]}</button>`).join("")}</span></div>`).join("")}
  ${s.id?`<div style="margin-top:10px;text-align:right"><button class="btn kecil bahaya" id="tg-padam">Padam tugasan ini</button></div>`:""}</div>`:kosongKad("Pilih kelas untuk menanda tugasan.")}
 ${lama.length?`<div class="kad"><div class="ph"><h2 style="font-size:16px">Tugasan lepas</h2></div><div class="lama">${lama.map(r=>{const v=Object.values(r.m||{});return`<div class="it"><div><b>${esc(r.tajuk||"Tugasan")}</b><span>${esc(fd(r.tarikh))} · ${esc(r.kelas)}${r.subjek?" · "+esc(r.subjek):""} · ${v.filter(x=>x==="L").length}/${murid(r.kelas).length} lengkap</span></div><button class="btn kecil garis" data-tg="${esc(r.id)}">Buka</button></div>`}).join("")}</div></div>`:""}`;
 $("#tg-kelas").onchange=e=>{Object.assign(s,{id:"",kelas:e.target.value,m:{},asal:"{}"});lukis()};
 $("#tg-sub").onchange=e=>{s.subjek=e.target.value};
 $("#tg-tarikh").onchange=e=>{s.tarikh=e.target.value||hariIso()};
 $("#tg-tajuk").oninput=e=>{s.tajuk=e.target.value};
 $("#tg-baru")&&($("#tg-baru").onclick=()=>{Object.assign(s,{id:"",tajuk:"",m:{},asal:"{}",tarikh:hariIso()});lukis()});
 $("#tg-semua")&&($("#tg-semua").onclick=()=>{senarai.forEach(n=>s.m[n]="L");lukis()});
 p.querySelectorAll(".tpb button").forEach(b=>b.onclick=()=>{const n=b.dataset.n;if(s.m[n]===b.dataset.v)delete s.m[n];else s.m[n]=b.dataset.v;lukis()});
 p.querySelectorAll("[data-tg]").forEach(b=>b.onclick=()=>{if(adaBelumSimpan()&&!confirm("Ada tanda yang belum disimpan. Tinggalkan juga?"))return;const r=(DATA.tugasan||[]).find(x=>x.id===b.dataset.tg);Object.assign(s,{id:r.id,kelas:r.kelas,subjek:r.subjek||"",tajuk:r.tajuk||"",tarikh:r.tarikh,m:Object.assign({},r.m),asal:JSON.stringify(r.m||{})});lukis();window.scrollTo({top:0,behavior:"smooth"})});
 $("#tg-padam")&&($("#tg-padam").onclick=async()=>{if(!confirm("Padam tugasan ini?"))return;if(await simpan("tugasan",{id:s.id,padam:true},null,"Tugasan dipadam.")){Object.assign(s,{id:"",tajuk:"",m:{},asal:"{}"});lukis()}});
 if(s.kelas){
  const n=Object.keys(s.m).length,ubah=JSON.stringify(s.m)!==s.asal;
  bar(`<b>${n}/${senarai.length}</b> murid ditanda${ubah?", belum disimpan":""}`,"Simpan rekod",async()=>{
   if(!s.tajuk.trim()){toast("Isi tajuk tugasan.");$("#tg-tajuk").focus();return}
   if(!n){toast("Tanda sekurang-kurangnya seorang murid.");return}
   const rec={id:s.id||uid(),kelas:s.kelas,subjek:s.subjek,tajuk:s.tajuk.trim(),tarikh:s.tarikh,m:s.m};
   if(await simpan("tugasan",rec,null,"Tugasan disimpan.")){s.id=rec.id;s.asal=JSON.stringify(s.m);lukis()}
  });
 }
}

/* ---------- Projek ---------- */
function kecilkan(file){return new Promise((ok,no)=>{
 const r=new FileReader();r.onerror=()=>no(new Error("Gambar tidak dapat dibaca."));
 r.onload=()=>{const im=new Image();im.onerror=()=>no(new Error("Gambar tidak dapat dibaca."));im.onload=()=>{
  const M=1000,sk=Math.min(1,M/Math.max(im.width,im.height)),c=document.createElement("canvas");
  c.width=Math.round(im.width*sk);c.height=Math.round(im.height*sk);c.getContext("2d").drawImage(im,0,0,c.width,c.height);
  ok(c.toDataURL("image/jpeg",.8))};im.src=r.result};r.readAsDataURL(file)})}
async function muatGambar(ids){
 const perlu=ids.filter(id=>!GMB[id]);if(!perlu.length)return;
 try{const j=await panggil({op:"gambar",ids:perlu});if(j.ok)Object.assign(GMB,j.gambar||{})}catch(e){}
}
function lukisProjek(){
 const p=$("#p-projek"),s=S.pj;
 if(!kelasSaya().length){p.innerHTML=kosongKad("Daftar kelas di Tetapan dahulu.",keTetapan);return}
 const seg=`<div class="seg"><button data-m="isi" aria-pressed="${s.mode==="isi"}">Isi rekod</button><button data-m="lihat" aria-pressed="${s.mode==="lihat"}">Markah projek</button></div>`;
 if(s.mode==="lihat"){lukisMarkahProjek(p,seg);return}
 if(!s.tarikh)s.tarikh=hariIso();
 const senarai=murid(s.kelas),nAhli=Object.keys(s.ahli).filter(k=>s.ahli[k]).length;
 const gmb=s.gambar.map(id=>({id,src:GMB[id]||""})).concat(s.baru.map((src,i)=>({baru:i,src})));
 p.innerHTML=`<div class="ph"><h2>Penghantaran projek</h2>${seg}</div>
 <div class="kad"><div class="grid">
  <div class="f"><label>Kelas</label><select id="pj-kelas">${opsi(kelasSaya(),s.kelas,"Pilih kelas")}</select></div>
  <div class="f"><label>Subjek (tidak wajib)</label><select id="pj-sub">${opsi(subjekSaya(),s.subjek,"Tiada")}</select></div>
  <div class="f"><label>Topik projek</label><input id="pj-topik" maxlength="120" placeholder="Contoh: Model sistem suria" value="${esc(s.topik)}"></div>
  <div class="f"><label>Tarikh</label><input type="date" id="pj-tarikh" value="${esc(s.tarikh)}"></div>
 </div></div>
 ${s.kelas?`<div class="kad"><div class="ph"><h2 style="font-size:15px">Ahli kumpulan</h2><span class="chip">Tanda seorang atau lebih murid</span></div>
  <div class="ahli">${senarai.map(n=>`<label><input type="checkbox" data-n="${esc(n)}"${s.ahli[n]?" checked":""}><span>${esc(n)}</span></label>`).join("")}</div></div>
 <div class="kad"><div class="ph"><h2 style="font-size:15px">Gambar projek</h2><span class="chip">Sehingga 6 gambar, disimpan sulit</span></div>
  <div class="gmb">${gmb.map(g=>`<figure>${g.src?`<img src="${g.src}" alt="Gambar projek">`:'<div class="kosong" style="padding:30px 0">...</div>'}<button type="button" data-buang="${g.id!=null?"i:"+esc(g.id):"b:"+g.baru}" aria-label="Buang gambar">×</button></figure>`).join("")}
  ${gmb.length<6?`<label class="tambah">+ Tambah gambar<input type="file" accept="image/*" multiple hidden id="pj-fail"></label>`:""}</div></div>
 <div class="kad"><div class="grid">
  <div class="f"><label>Markah (0 hingga 100)</label><input type="number" min="0" max="100" id="pj-markah" value="${esc(s.markah)}"></div>
  <div class="f" style="grid-column:span 2"><label>Ulasan (tidak wajib)</label><input id="pj-ulasan" maxlength="300" placeholder="Contoh: Murid bekerjasama dengan baik" value="${esc(s.ulasan)}"></div>
 </div>${s.id?`<div style="margin-top:10px;display:flex;gap:8px;justify-content:flex-end"><button class="btn kecil garis" id="pj-baru">+ Projek baharu</button><button class="btn kecil bahaya" id="pj-padam">Padam projek ini</button></div>`:""}</div>`:kosongKad("Pilih kelas untuk merekod projek.")}`;
 p.querySelector(".seg").onclick=e=>{const b=e.target.closest("button");if(b){s.mode=b.dataset.m;lukis()}};
 $("#pj-kelas").onchange=e=>{Object.assign(s,{id:"",kelas:e.target.value,ahli:{},gambar:[],baru:[],markah:"",ulasan:""});lukis()};
 $("#pj-sub").onchange=e=>{s.subjek=e.target.value};
 $("#pj-topik").oninput=e=>{s.topik=e.target.value};
 $("#pj-tarikh").onchange=e=>{s.tarikh=e.target.value||hariIso()};
 $("#pj-markah")&&($("#pj-markah").oninput=e=>{s.markah=e.target.value});
 $("#pj-ulasan")&&($("#pj-ulasan").oninput=e=>{s.ulasan=e.target.value});
 p.querySelectorAll(".ahli input").forEach(c=>c.onchange=()=>{s.ahli[c.dataset.n]=c.checked;lukis()});
 $("#pj-fail")&&($("#pj-fail").onchange=async e=>{
  const fs=[...e.target.files].slice(0,6-s.gambar.length-s.baru.length);
  sedang(true,"Menyediakan gambar...");
  try{for(const f of fs)s.baru.push(await kecilkan(f))}catch(er){toast(er.message)}finally{sedang(false)}
  lukis();
 });
 p.querySelectorAll("[data-buang]").forEach(b=>b.onclick=()=>{const v=b.dataset.buang;if(v.startsWith("i:"))s.gambar=s.gambar.filter(x=>x!==v.slice(2));else s.baru.splice(+v.slice(2),1);lukis()});
 $("#pj-baru")&&($("#pj-baru").onclick=()=>{Object.assign(s,{id:"",topik:"",ahli:{},gambar:[],baru:[],markah:"",ulasan:"",tarikh:hariIso()});lukis()});
 $("#pj-padam")&&($("#pj-padam").onclick=async()=>{if(!confirm("Padam projek ini berserta gambarnya?"))return;if(await simpan("projek",{id:s.id,padam:true},null,"Projek dipadam.")){Object.assign(s,{id:"",topik:"",ahli:{},gambar:[],baru:[],markah:"",ulasan:""});lukis()}});
 if(s.gambar.some(id=>!GMB[id]))muatGambar(s.gambar).then(()=>{if(TAB==="projek"&&S.pj.mode==="isi")lukis()});
 if(s.kelas){
  bar(`<b>${nAhli}</b> murid dipilih`,"Simpan rekod",async()=>{
   if(!nAhli){toast("Pilih sekurang-kurangnya seorang murid.");return}
   const mk=s.markah===""?"":Math.max(0,Math.min(100,+s.markah||0));
   const rec={id:s.id||uid(),kelas:s.kelas,subjek:s.subjek,topik:s.topik.trim(),tarikh:s.tarikh,ahli:Object.keys(s.ahli).filter(k=>s.ahli[k]),markah:mk,ulasan:s.ulasan.trim(),gambarKekal:s.gambar};
   const files=s.baru.map(d=>({type:"image/jpeg",data:d.split(",")[1]}));
   if(await simpan("projek",rec,files,"Projek disimpan.")){
    const r=(DATA.projek||[]).find(x=>x.id===rec.id)||{};
    s.baru.forEach((d,i)=>{const id=(r.gambar||[])[s.gambar.length+i];if(id)GMB[id]=d});
    Object.assign(s,{id:rec.id,gambar:r.gambar||[],baru:[]});lukis();
   }
  });
 }
}
function lukisMarkahProjek(p,seg){
 const s=S.pj;
 const list=(DATA.projek||[]).filter(r=>!s.kelas||r.kelas===s.kelas).sort((a,b)=>(b.tarikh||"").localeCompare(a.tarikh||""));
 p.innerHTML=`<div class="ph"><h2>Markah projek</h2>${seg}</div>
 <div class="kad"><div class="grid"><div class="f"><label>Kelas</label><select id="mp-kelas">${opsi(kelasSaya(),s.kelas,"Semua kelas")}</select></div></div></div>
 ${list.length?`<div class="lama">${list.map(r=>`<div class="it"><div><b>${esc(r.topik||"Projek")} · ${r.markah===""||r.markah==null?"Tiada markah":esc(r.markah)+"/100"}</b><span>${esc(fd(r.tarikh))} · ${esc(r.kelas)}${r.subjek?" · "+esc(r.subjek):""} · ${(r.ahli||[]).length} murid · ${(r.gambar||[]).length} gambar</span><span>${esc((r.ahli||[]).join(", "))}</span></div><button class="btn kecil garis" data-pj="${esc(r.id)}">Buka</button></div>`).join("")}</div>`:kosongKad("Belum ada projek direkod.")}`;
 p.querySelector(".seg").onclick=e=>{const b=e.target.closest("button");if(b){s.mode=b.dataset.m;lukis()}};
 $("#mp-kelas").onchange=e=>{s.kelas=e.target.value;lukis()};
 p.querySelectorAll("[data-pj]").forEach(b=>b.onclick=()=>{const r=(DATA.projek||[]).find(x=>x.id===b.dataset.pj);const ahli={};(r.ahli||[]).forEach(n=>ahli[n]=true);
  Object.assign(s,{mode:"isi",id:r.id,kelas:r.kelas,subjek:r.subjek||"",topik:r.topik||"",tarikh:r.tarikh,ahli,gambar:(r.gambar||[]).slice(),baru:[],markah:r.markah==null?"":String(r.markah),ulasan:r.ulasan||""});lukis()});
}

/* ---------- Keseluruhan ---------- */
function ringkasMurid(n,kelas,sub,dari,hingga){
 const dlm=r=>r.kelas===kelas&&(!dari||r.tarikh>=dari)&&(!hingga||r.tarikh<=hingga);
 const tp=(DATA.tp||[]).filter(r=>dlm(r)&&(!sub||r.subjek===sub)).map(r=>(r.m||{})[n]).filter(v=>tpNum(v));
 let cad="";
 if(tp.length){const c={};tp.forEach(v=>c[v]=(c[v]||0)+1);const mx=Math.max(...Object.values(c));const calon=Object.keys(c).filter(k=>c[k]===mx);cad=calon.includes(tp[tp.length-1])?tp[tp.length-1]:calon.sort().pop()}
 const tg=(DATA.tugasan||[]).filter(r=>dlm(r)&&(!sub||!r.subjek||r.subjek===sub)).map(r=>(r.m||{})[n]).filter(Boolean);
 const tgp=tg.length?Math.round(tg.reduce((a,v)=>a+(v==="L"?1:v==="S"?.5:0),0)/tg.length*100):null;
 const pj=(DATA.projek||[]).filter(r=>dlm(r)&&(!sub||!r.subjek||r.subjek===sub)&&(r.ahli||[]).includes(n)&&r.markah!==""&&r.markah!=null).map(r=>+r.markah);
 const pjp=pj.length?(pj.reduce((a,b)=>a+b,0)/pj.length).toFixed(1):null;
 return{n:tp.length,cad,tgp,pjp};
}
function lukisSemua(){
 const p=$("#p-semua"),s=S.sm;
 if(!kelasSaya().length){p.innerHTML=kosongKad("Daftar kelas di Tetapan dahulu.",keTetapan);return}
 if(!s.kelas)s.kelas=kelasSaya()[0];
 const seg=`<div class="seg"><button data-m="kelas" aria-pressed="${s.mode==="kelas"}">Kelas</button><button data-m="individu" aria-pressed="${s.mode==="individu"}">Individu</button></div>`;
 const kunci=s.kelas+"|"+(s.subjek||"*");
 const simpanan=((DATA.akhir||{})[kunci])||{};
 if(s.mode==="individu"){lukisIndividu(p,seg);return}
 const senarai=murid(s.kelas);
 senarai.forEach(n=>{if(s.pilih[n]===undefined&&simpanan[n])s.pilih[n]=simpanan[n].tp||"";if(s.ulasan[n]===undefined&&simpanan[n])s.ulasan[n]=simpanan[n].ulasan||""});
 const R={};senarai.forEach(n=>R[n]=ringkasMurid(n,s.kelas,s.subjek,s.dari,s.hingga));
 const dipilih=senarai.filter(n=>s.pilih[n]).length;
 p.innerHTML=`<div class="ph"><h2>Pelaporan keseluruhan</h2>${seg}</div>
 <div class="kad"><div class="grid">
  <div class="f"><label>Kelas</label><select id="sm-kelas">${opsi(kelasSaya(),s.kelas)}</select></div>
  <div class="f"><label>Subjek</label><select id="sm-sub">${opsi(subjekSaya(),s.subjek,"Semua subjek")}</select></div>
  <div class="f"><label>Kira rekod dari</label><input type="date" id="sm-dari" value="${esc(s.dari)}"></div>
  <div class="f"><label>Hingga</label><input type="date" id="sm-hingga" value="${esc(s.hingga)}"></div>
 </div><p style="font-size:12px;color:var(--soft);margin:10px 0 0">Lihat bukti setiap murid, kemudian pilih TP keseluruhan. Cadangan ialah TP yang paling kerap dicapai. Tugasan dan projek ialah rujukan tambahan dan tidak mengubah cadangan.</p></div>
 <div class="chips"><button class="btn kecil garis" id="sm-cad">Guna cadangan untuk yang kosong</button><span style="flex:1"></span><button class="btn kecil garis" id="sm-cetak">Cetak / Simpan PDF</button></div>
 <div class="kad">${senarai.map((n,i)=>{const r=R[n];return`<div class="km"><div class="kt"><div class="kn"><b>${i+1}. ${esc(n)}</b><em>${r.n?r.n+" rekod TP":"Belum ada TP"}</em><small>${[r.tgp!=null?"Tugasan "+r.tgp+"%":"",r.pjp!=null?"Projek "+r.pjp:""].filter(Boolean).join(" · ")||"Tiada tugasan atau projek"}</small></div>
  <div><span class="tpb">${TPS.slice(0,6).map(t=>`<button type="button" class="${TPC[t]}" data-n="${esc(n)}" data-v="${t}" aria-pressed="${s.pilih[n]===t}">${t}</button>`).join("")}</span><div class="cad">${r.cad?"Cadangan: "+r.cad:"Tiada cadangan"}</div></div></div>
  <input data-u="${esc(n)}" maxlength="200" placeholder="Ulasan (tidak wajib)" value="${esc(s.ulasan[n]||"")}"></div>`}).join("")}</div>`;
 p.querySelector(".seg").onclick=e=>{const b=e.target.closest("button");if(b){s.mode=b.dataset.m;lukis()}};
 const reset=()=>{s.pilih={};s.ulasan={}};
 $("#sm-kelas").onchange=e=>{s.kelas=e.target.value;reset();lukis()};
 $("#sm-sub").onchange=e=>{s.subjek=e.target.value;reset();lukis()};
 $("#sm-dari").onchange=e=>{s.dari=e.target.value;lukis()};
 $("#sm-hingga").onchange=e=>{s.hingga=e.target.value;lukis()};
 p.querySelectorAll(".tpb button").forEach(b=>b.onclick=()=>{const n=b.dataset.n;s.pilih[n]=s.pilih[n]===b.dataset.v?"":b.dataset.v;lukis()});
 p.querySelectorAll("[data-u]").forEach(x=>x.oninput=()=>{s.ulasan[x.dataset.u]=x.value});
 $("#sm-cad").onclick=()=>{let c=0;senarai.forEach(n=>{if(!s.pilih[n]&&R[n].cad){s.pilih[n]=R[n].cad;c++}});toast(c?c+" murid diisi dengan cadangan.":"Tiada murid kosong yang ada cadangan.");lukis()};
 $("#sm-cetak").onclick=()=>cetak(`Pelaporan keseluruhan · ${s.kelas} · ${s.subjek||"Semua subjek"}`,
  `<table><tr><th>Bil</th><th>Nama murid</th><th>TP keseluruhan</th><th>Rekod TP</th><th>Tugasan</th><th>Projek</th><th>Ulasan</th></tr>${senarai.map((n,i)=>`<tr><td>${i+1}</td><td>${esc(n)}</td><td class="v">${esc(s.pilih[n]||"")}</td><td class="v">${R[n].n}</td><td class="v">${R[n].tgp!=null?R[n].tgp+"%":""}</td><td class="v">${R[n].pjp!=null?R[n].pjp:""}</td><td>${esc(s.ulasan[n]||"")}</td></tr>`).join("")}</table>`);
 bar(`<b>${dipilih}/${senarai.length}</b> TP keseluruhan dipilih`,"Simpan pelaporan",async()=>{
  const akhir=Object.assign({},DATA.akhir||{}),o={};
  senarai.forEach(n=>{if(s.pilih[n]||s.ulasan[n])o[n]={tp:s.pilih[n]||"",ulasan:(s.ulasan[n]||"").trim()}});
  akhir[kunci]=o;
  await simpan("akhir",akhir,null,"Pelaporan disimpan.");lukis();
 });
}
function lukisIndividu(p,seg){
 const s=S.sm,senarai=murid(s.kelas);if(!s.murid||!senarai.includes(s.murid))s.murid=senarai[0]||"";
 const n=s.murid;
 const tp=(DATA.tp||[]).filter(r=>r.kelas===s.kelas&&(r.m||{})[n]).sort((a,b)=>(a.tarikh||"").localeCompare(b.tarikh||""));
 const tg=(DATA.tugasan||[]).filter(r=>r.kelas===s.kelas&&(r.m||{})[n]);
 const pj=(DATA.projek||[]).filter(r=>r.kelas===s.kelas&&(r.ahli||[]).includes(n));
 const ct=(DATA.catatan||[]).filter(r=>r.kelas===s.kelas&&r.murid===n);
 const ak=Object.keys(DATA.akhir||{}).filter(k=>k.startsWith(s.kelas+"|")).map(k=>[k.split("|")[1],(DATA.akhir[k]||{})[n]]).filter(x=>x[1]&&x[1].tp);
 const isi=`<h3 style="font-size:15px;margin:2px 0 8px">TP keseluruhan</h3>${ak.length?ak.map(x=>`<span class="chip ${TPBG[x[1].tp]} ${TPC[x[1].tp]}">${esc(x[0]==="*"?"Semua subjek":x[0])}: ${esc(x[1].tp)}</span> `).join(""):"<p style='color:var(--soft);margin:0'>Belum dipilih.</p>"}
  <h3 style="font-size:15px;margin:14px 0 8px">Rekod TP (${tp.length})</h3>${tp.length?`<div class="jw"><table class="rk"><tr><th>Tarikh</th><th>Subjek</th><th>SP</th><th style="text-align:center">TP</th></tr>${tp.map(r=>`<tr><td>${esc(fd(r.tarikh))}</td><td>${esc(r.subjek)}</td><td>${esc(r.sp)} ${esc((r.spt||"").slice(0,50))}</td><td class="v ${TPBG[r.m[n]]} ${TPC[r.m[n]]}">${esc(r.m[n])}</td></tr>`).join("")}</table></div>`:"<p style='color:var(--soft);margin:0'>Tiada.</p>"}
  <h3 style="font-size:15px;margin:14px 0 8px">Tugasan (${tg.length})</h3>${tg.length?tg.map(r=>`<div>${esc(fd(r.tarikh))} · ${esc(r.tajuk)}: <b>${esc(TGS[r.m[n]][0])}</b></div>`).join(""):"<p style='color:var(--soft);margin:0'>Tiada.</p>"}
  <h3 style="font-size:15px;margin:14px 0 8px">Projek (${pj.length})</h3>${pj.length?pj.map(r=>`<div>${esc(fd(r.tarikh))} · ${esc(r.topik||"Projek")}: <b>${r.markah===""||r.markah==null?"tiada markah":esc(r.markah)+"/100"}</b>${r.ulasan?" · "+esc(r.ulasan):""}</div>`).join(""):"<p style='color:var(--soft);margin:0'>Tiada.</p>"}
  <h3 style="font-size:15px;margin:14px 0 8px">Catatan (${ct.length})</h3>${ct.length?ct.map(r=>`<div>${esc(fd(r.tarikh))}: ${esc(r.teks)}</div>`).join(""):"<p style='color:var(--soft);margin:0'>Tiada.</p>"}`;
 p.innerHTML=`<div class="ph"><h2>Profil murid</h2>${seg}</div>
 <div class="kad"><div class="grid"><div class="f"><label>Kelas</label><select id="iv-kelas">${opsi(kelasSaya(),s.kelas)}</select></div><div class="f" style="grid-column:span 2"><label>Murid</label><select id="iv-murid">${opsi(senarai,n)}</select></div></div></div>
 <div class="chips" style="justify-content:flex-end"><button class="btn kecil garis" id="iv-cetak">Cetak / Simpan PDF</button></div>
 <div class="kad">${n?isi:"Tiada murid dalam kelas ini."}</div>`;
 p.querySelector(".seg").onclick=e=>{const b=e.target.closest("button");if(b){s.mode=b.dataset.m;lukis()}};
 $("#iv-kelas").onchange=e=>{s.kelas=e.target.value;s.murid="";s.pilih={};s.ulasan={};lukis()};
 $("#iv-murid").onchange=e=>{s.murid=e.target.value;lukis()};
 $("#iv-cetak").onclick=()=>cetak(`Profil murid · ${n} · ${s.kelas}`,isi.replace(/class="[^"]*"/g,""));
}

/* ---------- Catatan ---------- */
function lukisCatatan(){
 const p=$("#p-catatan"),s=S.ct;
 if(!kelasSaya().length){p.innerHTML=kosongKad("Daftar kelas di Tetapan dahulu.",keTetapan);return}
 if(!s.kelas)s.kelas=kelasSaya()[0];if(!s.tarikh)s.tarikh=hariIso();
 const senarai=murid(s.kelas);
 const list=(DATA.catatan||[]).filter(r=>r.kelas===s.kelas&&(!s.murid||r.murid===s.murid)).sort((a,b)=>(b.tarikh||"").localeCompare(a.tarikh||""));
 p.innerHTML=`<div class="ph"><h2>Catatan murid</h2></div>
 <div class="kad"><div class="grid">
  <div class="f"><label>Kelas</label><select id="ct-kelas">${opsi(kelasSaya(),s.kelas)}</select></div>
  <div class="f"><label>Murid</label><select id="ct-murid">${opsi(senarai,s.murid,"Pilih murid")}</select></div>
  <div class="f"><label>Tarikh</label><input type="date" id="ct-tarikh" value="${esc(s.tarikh)}"></div>
  <div class="f" style="grid-column:1/-1"><label>Catatan</label><textarea id="ct-teks" maxlength="800" placeholder="Contoh: Sudah boleh membaca nombor hingga 100 tanpa bantuan.">${esc(s.teks)}</textarea></div>
 </div><div style="margin-top:10px;text-align:right"><button class="btn kecil" style="background:var(--pk);color:#fff" id="ct-simpan">Simpan catatan</button></div></div>
 ${list.length?`<div class="lama">${list.map(r=>`<div class="it"><div><b>${esc(r.murid)}</b><span>${esc(fd(r.tarikh))}</span><span style="color:var(--ink);font-size:13px;display:block;margin-top:3px">${esc(r.teks)}</span></div><button class="btn kecil bahaya" data-ctp="${esc(r.id)}">Padam</button></div>`).join("")}</div>`:kosongKad(s.murid?"Belum ada catatan untuk murid ini.":"Belum ada catatan untuk kelas ini.")}`;
 $("#ct-kelas").onchange=e=>{s.kelas=e.target.value;s.murid="";lukis()};
 $("#ct-murid").onchange=e=>{s.murid=e.target.value;lukis()};
 $("#ct-tarikh").onchange=e=>{s.tarikh=e.target.value||hariIso()};
 $("#ct-teks").oninput=e=>{s.teks=e.target.value};
 $("#ct-simpan").onclick=async()=>{
  if(!s.murid){toast("Pilih murid dahulu.");return}if(!s.teks.trim()){toast("Tulis catatan dahulu.");return}
  if(await simpan("catatan",{id:uid(),kelas:s.kelas,murid:s.murid,tarikh:s.tarikh,teks:s.teks.trim()},null,"Catatan disimpan.")){s.teks="";lukis()}
 };
 p.querySelectorAll("[data-ctp]").forEach(b=>b.onclick=async()=>{if(!confirm("Padam catatan ini?"))return;if(await simpan("catatan",{id:b.dataset.ctp,padam:true},null,"Catatan dipadam."))lukis()});
}

/* ---------- Tetapan: kelas dan subjek ---------- */
function parseSKSP(teks){
 const sk=[],sp=[];let skNow="";
 String(teks||"").split(/\r?\n/).map(x=>x.trim()).filter(Boolean).forEach(l=>{
  const m=l.match(/^(\d+\.\d+\.\d+)\s*(.*)$/),k=l.match(/^(\d+\.\d+)(?!\.\d)\s*(.*)$/);
  if(m){const induk=m[1].split(".").slice(0,2).join(".");if(!sk.find(x=>x.k===induk))sk.push({k:induk,t:""});sp.push({k:m[1],t:m[2],sk:induk})}
  else if(k){skNow=k[1];const a=sk.find(x=>x.k===k[1]);if(a){if(!a.t)a.t=k[2]}else sk.push({k:k[1],t:k[2]})}
 });
 return{sk,sp};
}
function teksSKSP(o){
 const {sk=[],sp=[]}=o||{};
 return sk.map(s=>[s.k+" "+s.t].concat(sp.filter(p=>p.sk===s.k).map(p=>p.k+" "+p.t)).join("\n")).join("\n");
}
async function dariRPT(kunci){
 if(!window.RPT27){await new Promise((ok,no)=>{const sc=document.createElement("script");sc.src="/assets/rpt-2027.js?v=20270102a";sc.onload=ok;sc.onerror=no;document.head.appendChild(sc)})}
 const r=(window.RPT27||{})[kunci];if(!r)return"";
 const baris=[];const ada=new Set();
 r.rows.forEach(x=>{
  const sks=String(x.sk||"").split(/\n+/),sps=String(x.sp||"").split(/\n+/);
  sks.forEach(s=>{s=s.trim();if(/^\d+\.\d+\s/.test(s)&&!ada.has(s.split(" ")[0])){ada.add(s.split(" ")[0]);baris.push(s)}});
  sps.forEach(s=>{s=s.trim();if(/^\d+\.\d+\.\d+/.test(s)&&!ada.has(s.split(" ")[0])){ada.add(s.split(" ")[0]);baris.push(s)}});
 });
 return teksSKSP(parseSKSP(baris.join("\n")));
}
function lukisTetapan(){
 const p=$("#p-tetapan"),s=S.ts,kls=kelasSaya(),subs=subjekSaya();
 const ed=s.edit||"";
 const kelasSekolah=(D.kelas||[]).map(x=>typeof x==="string"?x:(x.n||x.k||x.nama)).filter(Boolean);
 p.innerHTML=`<div class="ph"><h2>Tetapan</h2><span class="chip">Hanya cikgu yang nampak senarai ini</span></div>
 <div class="kad"><div class="ph"><h2 style="font-size:16px">Kelas saya</h2><button class="btn kecil garis" id="ts-kbaru">+ Tambah kelas</button></div>
  ${kls.length?`<div class="lama">${kls.map(k=>`<div class="it"><div><b>${esc(k)}</b><span>${murid(k).length} murid</span></div><button class="btn kecil garis" data-ke="${esc(k)}">Ubah</button></div>`).join("")}</div>`:`<p style="color:var(--soft);margin:0">Belum ada kelas. Tekan "Tambah kelas".</p>`}
  <div id="ts-kform"></div></div>
 <div class="kad"><div class="ph"><h2 style="font-size:16px">Subjek saya</h2><button class="btn kecil garis" id="ts-sbaru">+ Tambah subjek</button></div>
  ${subs.length?`<div class="lama">${subs.map(k=>{const o=sksp(k);return`<div class="it"><div><b>${esc(k)}</b><span>${o.sk.length} SK · ${o.sp.length} SP</span></div><button class="btn kecil garis" data-se="${esc(k)}">Ubah</button></div>`}).join("")}</div>`:`<p style="color:var(--soft);margin:0">Belum ada subjek. Tekan "Tambah subjek".</p>`}
  <div id="ts-sform"></div></div>
 <div class="kad" style="font-size:13px;color:var(--soft)">Rekod disimpan dalam fail sulit cikgu sendiri di Drive sekolah (folder "SKSM Perkembangan Murid 2027"). Guru lain tidak dapat membukanya melalui laman ini. Tukar kod guru jika kod cikgu pernah dilihat orang lain.</div>`;
 const kform=(nama)=>{
  const f=$("#ts-kform");const asal=nama?murid(nama).join("\n"):"";
  f.innerHTML=`<div class="grid" style="margin-top:12px"><div class="f"><label>Nama kelas</label><input id="kf-nama" list="kf-senarai" maxlength="40" value="${esc(nama||"")}" placeholder="Contoh: 4 Ibnu Khaldun"><datalist id="kf-senarai">${kelasSekolah.map(k=>`<option value="${esc(k)}">`).join("")}</datalist></div>
   <div class="f" style="grid-column:1/-1"><label>Nama murid (satu nama setiap baris, boleh tampal dari Excel atau APDM)</label><textarea id="kf-murid" style="min-height:180px">${esc(asal)}</textarea></div></div>
   <div style="display:flex;gap:8px;justify-content:flex-end;margin-top:8px">${nama?`<button class="btn kecil bahaya" id="kf-padam">Buang kelas</button>`:""}<button class="btn kecil garis" id="kf-batal">Batal</button><button class="btn kecil" style="background:var(--pk);color:#fff" id="kf-simpan">Simpan kelas</button></div>`;
  $("#kf-batal").onclick=()=>{f.innerHTML=""};
  $("#kf-simpan").onclick=async()=>{
   const n=$("#kf-nama").value.trim().replace(/\|/g,"/");if(!n){toast("Isi nama kelas.");return}
   const senarai=[...new Set($("#kf-murid").value.split(/\r?\n/).map(x=>x.replace(/^\s*\d+[\.\)]?\s+/,"").replace(/\t.*$/,"").trim().toUpperCase()).filter(Boolean))].slice(0,60);
   if(!senarai.length){toast("Masukkan sekurang-kurangnya seorang murid.");return}
   const k=Object.assign({},DATA.kelas||{});if(nama&&nama!==n)delete k[nama];k[n]=senarai;
   if(await simpan("kelas",k,null,"Kelas disimpan."))lukis();
  };
  $("#kf-padam")&&($("#kf-padam").onclick=async()=>{if(!confirm("Buang kelas "+nama+" daripada senarai? Rekod lama kelas ini kekal tersimpan."))return;const k=Object.assign({},DATA.kelas||{});delete k[nama];if(await simpan("kelas",k,null,"Kelas dibuang."))lukis()});
  $("#kf-nama").focus();
 };
 const sform=(nama)=>{
  const f=$("#ts-sform");
  f.innerHTML=`<div class="grid" style="margin-top:12px"><div class="f"><label>Nama subjek</label><input id="sf-nama" maxlength="40" value="${esc(nama||"")}" placeholder="Contoh: SAINS"></div>
   <div class="f"><label>Ambil SK dan SP daripada RPT</label><select id="sf-rpt">${opsi([["mt1","Matematik Tahun 1"],["mt4","Matematik Tahun 4"],["rbt4","RBT Tahun 4"],["rbt5","RBT Tahun 5"],["rbt6","RBT Tahun 6"]],"","Tidak, saya isi sendiri")}</select></div>
   <div class="f" style="grid-column:1/-1"><label>SK dan SP (satu setiap baris; baris "2.1 ..." ialah SK, baris "2.1.1 ..." ialah SP)</label><textarea id="sf-sksp" style="min-height:200px" placeholder="2.1 Peraturan bilik sains&#10;2.1.1 Mematuhi peraturan bilik sains&#10;2.1.2 ...">${esc(nama?teksSKSP(sksp(nama)):"")}</textarea></div></div>
   <div style="display:flex;gap:8px;justify-content:flex-end;margin-top:8px">${nama?`<button class="btn kecil bahaya" id="sf-padam">Buang subjek</button>`:""}<button class="btn kecil garis" id="sf-batal">Batal</button><button class="btn kecil" style="background:var(--pk);color:#fff" id="sf-simpan">Simpan subjek</button></div>`;
  $("#sf-batal").onclick=()=>{f.innerHTML=""};
  $("#sf-rpt").onchange=async e=>{if(!e.target.value)return;sedang(true,"Membaca RPT...");try{const t=await dariRPT(e.target.value);$("#sf-sksp").value=t;if(!$("#sf-nama").value.trim())$("#sf-nama").value=/^mt/.test(e.target.value)?"MATEMATIK":"RBT";}catch(er){toast("RPT tidak dapat dibaca.")}finally{sedang(false)}};
  $("#sf-simpan").onclick=async()=>{
   const n=$("#sf-nama").value.trim().toUpperCase().replace(/\|/g,"/");if(!n){toast("Isi nama subjek.");return}
   const o=parseSKSP($("#sf-sksp").value);if(!o.sp.length){toast("Masukkan sekurang-kurangnya satu SP, contoh 2.1.1 ...");return}
   const sub=Object.assign({},DATA.subjek||{});if(nama&&nama!==n)delete sub[nama];sub[n]=o;
   if(await simpan("subjek",sub,null,"Subjek disimpan."))lukis();
  };
  $("#sf-padam")&&($("#sf-padam").onclick=async()=>{if(!confirm("Buang subjek "+nama+"? Rekod lama kekal tersimpan."))return;const sub=Object.assign({},DATA.subjek||{});delete sub[nama];if(await simpan("subjek",sub,null,"Subjek dibuang."))lukis()});
  $("#sf-nama").focus();
 };
 $("#ts-kbaru").onclick=()=>kform("");
 $("#ts-sbaru").onclick=()=>sform("");
 p.querySelectorAll("[data-ke]").forEach(b=>b.onclick=()=>kform(b.dataset.ke));
 p.querySelectorAll("[data-se]").forEach(b=>b.onclick=()=>sform(b.dataset.se));
}

/* ---------- Cetak ---------- */
function cetak(tajuk,isi){
 $("#cetak").innerHTML=`<h1>${esc(tajuk)}</h1><p>Cikgu ${esc(WHO)} · SK Seri Mendapat · Dicetak ${esc(fd(hariIso()))}</p>${isi}`;
 window.print();
}

/* Buka terus jika kod diingat */
const lama=kodLama();if(lama){$("#g-kod").value="";masuk(lama,true)}
})();
