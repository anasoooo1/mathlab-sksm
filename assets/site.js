/* Kod bersama semua laman panitia. Tetapan setiap panitia ada dalam window.PANITIA di halaman panitia itu. */
{
const P=window.PANITIA||{};
const SHEET_ID=P.sheetId||"";
const API_URL=P.apiUrl||"";
const $=id=>document.getElementById(id);
const esc=t=>String(t??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const DEF=P.DEF;
let D=DEF;
const ST={"dibuka":"open","slot terhad":"full","akan datang":"soon","sedang dibina":"build","selesai":"done"};
const COL={murid:"#1f3fbf",guru:"#e5352b",ibubapa:"#16a35a"},AV=["#e5352b","#1f3fbf","#16a35a","#c98a00","#7b3fbf","#0e8a8a"];
const NAMES=P.NAMES||{};
let filt="semua",photos=[],notes={},ALL=[],ACTS=[],cur="klinik",OPRS=[],kat="",TEAM=[];
const okImg=v=>{v=String(v??"").trim();if(/^https:\/\//i.test(v))return v;if(/^[\w.\-\/ ]+$/.test(v)&&!v.includes("..")&&v)return "/gambar/"+v.replace(/^gambar\//,"");return ""};
const okLink=v=>{v=String(v??"").trim();return /^https:\/\//i.test(v)?v:""};
function tab(t){const a=D[t]||[];if(!a.length)return[];const h=a[0].map(x=>String(x??"").trim());return a.slice(1).filter(r=>r.some(c=>String(c??"").trim()!=="")).map(r=>{const o={};h.forEach((k,i)=>o[k]=r[i]??"");return o})}
const g=(o,k)=>{if(k in o)return String(o[k]??"");const key=Object.keys(o).find(x=>x.startsWith(k+" (")||x.startsWith(k+"("));return key?String(o[key]??""):""};
const T=k=>{const r=tab("Tetapan").find(x=>g(x,"Perkara").trim().toLowerCase()===k.toLowerCase());return r?g(r,"Nilai"):""};
const loop=a=>{if(!a.length)return"";let r=a;while(r.length<8)r=r.concat(a);return r.map(t=>`<span>${esc(t)}</span>`).join("")+r.map(t=>`<span class="dup" aria-hidden="true">${esc(t)}</span>`).join("")};
const MON={jan:0,feb:1,mac:2,mar:2,apr:3,mei:4,may:4,jun:5,jul:6,ogo:7,ogos:7,aug:7,sep:8,okt:9,oct:9,nov:10,dis:11,dec:11};
function layPins(){const w=$("tlw"),W=w.clientWidth||800;let a=-99,b=-99,up=false;w.querySelectorAll(".mk").forEach(m=>{const x=Math.min(W-15,Math.max(15,+m.dataset.p/100*W));let u=false;if(x-a>=32)a=x;else if(x-b>=32){b=x;u=true}else a=x;m.classList.toggle("up",u);if(u)up=true});w.classList.toggle("stk",up)}
addEventListener("resize",()=>{clearTimeout(window.__lp);window.__lp=setTimeout(layPins,150)});
function dayOfYear(s){s=String(s||"").toLowerCase().trim();const m=s.match(/(\d{1,2})?\s*([a-z]+)/);if(!m)return null;const k=Object.keys(MON).find(x=>m[2].startsWith(x));if(k==null)return null;const mo=MON[k];const d=m[1]?+m[1]:15;const dt=new Date(2027,mo,d),st=new Date(2027,0,1);return Math.round((dt-st)/864e5)}

function render(){
 const sch=T("Nama sekolah")||"SK Seri Mendapat";
 $("sch-name").textContent=sch;$("sch-loc").textContent=T("Lokasi");
 {let mi=T("Misi").trim();if(!mi||(P.misiLama||[]).includes(mi))mi=P.misi||"";$("lead").textContent=`${P.brand} merupakan laman sesawang rasmi ${P.panitia} ${sch}, tempat murid, ibu bapa dan guru mengikuti program, takwim dan pencapaian panitia. ${mi}`.trim()}
 {const kp=kpNama();if(kp)$("f-kp").textContent=kp;else $("f-kp").innerHTML='<span class="upd">Dalam kemas kini</span>'}$("f-bilik").textContent=T("Bilik");$("f-sal").textContent=T("Saluran");$("f-bal").textContent=T("Balasan");
 $("samaran").hidden=T("Tunjuk label data samaran").trim().toUpperCase()==="TIDAK";
 $("tick").innerHTML=loop(tab("Topik").map(r=>g(r,"Topik")));
 const sp=tab("Penyokong").map(r=>g(r,"Nama")),h=Math.ceil(sp.length/2);$("m1").innerHTML=loop(sp.slice(0,h));$("m2").innerHTML=loop(sp.slice(h).length?sp.slice(h):sp);
 photos=tab("Galeri").map((r,n)=>({id:"s"+n,act:g(r,"ID aktiviti").trim(),src:okImg(g(r,"Gambar")),cap:g(r,"Kapsyen"),by:g(r,"Dimuat naik oleh"),at:n})).filter(p=>p.src).concat((window.GALERI||[]).map((p,n)=>({id:"g"+n,at:1000+n,...p,src:okImg(p.src)})).filter(p=>p.src));
 TEAM=tab("Pasukan");
 drawCrew();
 ACTS=tab("Program").map(r=>({id:g(r,"ID").trim(),grp:g(r,"Kumpulan").trim().toLowerCase(),t:g(r,"Nama program"),m:g(r,"Jadual"),w:g(r,"Penyelaras"),d:g(r,"Penerangan"),s:ST[g(r,"Status").trim().toLowerCase()]||"open",sl:g(r,"Status").trim()||"Dibuka",img:okImg(g(r,"Gambar"))}));
 const ev=tab("Acara");
 ALL=ACTS.map(a=>({id:a.id,t:a.t}));
 ev.forEach(e=>{const id=g(e,"ID aktiviti").trim();if(id&&!ALL.find(a=>a.id===id))ALL.push({id,t:NAMES[id]||g(e,"Acara")})});
 if(!ALL.find(a=>a.id===cur))cur=ALL[0]?ALL[0].id:"";
 drawCards();
 const tk=tab("Takwim"),days=tk.map(t=>+g(t,"Bilangan hari")||0),tot=days.reduce((a,b)=>a+b,0)+3;
 $("tl").innerHTML=`<div class="c" style="width:${3/tot*100}%"></div>`+tk.map((t,i)=>{const nm=g(t,"Penggal atau cuti"),c=/^cuti/i.test(nm)?"c":"p";return `<div class="${c}" style="width:${days[i]/tot*100}%" title="${esc(nm)}: ${esc(g(t,"Mula"))} hingga ${esc(g(t,"Tamat"))}">${c==="p"?esc(nm.replace(/penggal\s*/i,"P")):""}</div>`}).join("");
 $("mks").innerHTML=ev.map((e,i)=>{const d=dayOfYear(g(e,"Tarikh"));if(d==null)return"";return `<button class="mk" style="left:clamp(15px,${(d/tot*100).toFixed(2)}%,calc(100% - 15px))" data-p="${d/tot*100}" data-ev="${i}" aria-label="${esc(g(e,"Acara"))}, ${esc(g(e,"Tarikh"))}">${i+1}</button>`}).join("");
 layPins();window.__EV=ev;
 const yr=T("Sesi");
 $("tt").innerHTML=tk.map(t=>`<tr><td>${esc(g(t,"Penggal atau cuti"))}</td><td>${esc(g(t,"Mula"))} ${esc(yr)}</td><td>${esc(g(t,"Tamat"))} ${esc(yr)}</td></tr>`).join("");
 $("events").innerHTML=ev.map((e,i)=>{const id=g(e,"ID aktiviti").trim(),more=[g(e,"Masa"),g(e,"Tempat")].filter(Boolean).join(" · ");return `<div class="ev"><div class="d">${esc(g(e,"Tarikh"))}<small>${esc(g(e,"Hari"))}</small></div><div><b>${i+1}. ${esc(g(e,"Acara"))}</b>${more?`<div class="note">${esc(more)}</div>`:""}${g(e,"Butiran")?`<div class="note">${esc(g(e,"Butiran"))}</div>`:""}</div>${id?`<button class="btn ghost sm" data-go="${esc(id)}">Gambar</button>`:""}</div>`}).join("");
 drawPcp();
 if($("bengkel"))drawBengkel();
 if($("alatan"))drawAlatan();
 $("stats").innerHTML=tab("Statistik").map(s=>`<div class="stat"><div class="n">${esc(g(s,"Angka"))}</div>${esc(g(s,"Penerangan"))}</div>`).join("");
 $("yrs").innerHTML=tab("Sasaran").map(y=>{const b=(v,c,tc)=>v===""||isNaN(+v)?"":`<span><i style="width:${Math.max(0,Math.min(100,+v))}%;background:${c};color:${tc}">${esc(v)}%</i></span>`;return `<div class="yr"><b>Tahun ${esc(g(y,"Tahun"))}</b><div class="b">${b(g(y,"TOV %"),"#9fb2ec","#141b3d")}${b(g(y,"ETR %"),"#1f3fbf","#fff")}${b(g(y,"AR1 %"),"#ffe14d","#141b3d")}</div></div>`}).join("");
 $("links").innerHTML=tab("Pautan").map(l=>{const on=g(l,"Aktif").trim().toUpperCase()==="YA";let u=g(l,"Pautan").trim();if(u&&!/^https?:\/\//i.test(u))u="https://"+u;const ok=on&&/^https:\/\//i.test(u);return ok?`${esc(g(l,"Nama"))}: <a href="${esc(u)}" target="_blank" rel="noopener">${esc(g(l,"Pautan").replace(/^https?:\/\//i,""))}</a>`:`${esc(g(l,"Nama"))}: <code>${esc(g(l,"Pautan"))}</code> <span class="upd">Dalam kemas kini</span>`}).join(" · ");
 notes=Object.assign({},window.CATATAN||{});tab("Catatan").forEach(r=>{notes[g(r,"ID aktiviti").trim()]={tarikh:g(r,"Tarikh"),catatan:g(r,"Catatan atau laporan ringkas")||g(r,"Catatan")}});
 OPRS=tab("OPR").reverse();drawOprs();drawRes();
 const opts=ALL.map(a=>`<option value="${esc(a.id)}">${esc(a.t)}</option>`).join("");
 document.querySelectorAll(".actsel").forEach(s=>{const v=s.value;s.innerHTML=opts;if(v)s.value=v});
 const pf=$("pf-nama"),pv=pf.value;pf.innerHTML=TEAM.map(t=>`<option>${esc(g(t,"Nama").trim())}</option>`).join("");if(pv)pf.value=pv;
 drawActs();drawGal();
}
const firstImg=id=>{const a=ACTS.find(x=>x.id===id);if(a&&a.img)return{src:a.img,cap:a.t};return photos.find(p=>p.act===id)};
const drawCards=()=>{$("cards").innerHTML=ACTS.filter(p=>filt==="semua"||p.grp===filt).map((p,n)=>{const f=firstImg(p.id),cnt=photos.filter(x=>x.act===p.id).length;
 const cover=f?`<div class="cover"><img src="${esc(f.src)}" alt="${esc(f.cap||p.t)}" loading="lazy"></div><div class="pop"><img src="${esc(f.src)}" alt=""><p>${esc(f.cap||p.t)}</p></div>`:`<div class="cover none" style="--c:${COL[p.grp]||"#1f3fbf"}"><div>${esc(p.t)}<small>Gambar akan ditambah</small></div></div>`;
 return `<article class="card" style="animation-delay:${n*.07}s"><div class="top" tabindex="0">${cover}<span class="cnt">${cnt} gambar</span></div><div class="body"><span class="badge ${p.s}">${esc(p.sl)}</span><h3>${esc(p.t)}</h3><div class="meta">${esc(p.m)}</div><div class="who">Penyelaras: ${esc(p.w)}</div><p>${esc(p.d)}</p><div class="row" style="margin-top:auto">${p.id==="dashboard"?`<a class="btn ghost sm" href="#panduan">Lihat panduan</a>`:""}<button class="btn ghost sm" data-go="${esc(p.id)}">Gambar &amp; catatan</button></div></div></article>`}).join("")};
document.querySelectorAll(".tabs button").forEach(b=>b.addEventListener("click",()=>{document.querySelectorAll(".tabs button").forEach(x=>x.setAttribute("aria-pressed",x===b));filt=b.dataset.f;drawCards()}));
const acts=$("acts");
const drawActs=()=>{acts.innerHTML=ALL.map(a=>`<button data-a="${esc(a.id)}" aria-pressed="${a.id===cur}">${esc(a.t)}</button>`).join("")};
acts.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;cur=b.dataset.a;acts.querySelectorAll("button").forEach(x=>x.setAttribute("aria-pressed",x===b));drawGal()});
document.addEventListener("click",e=>{const gg=e.target.closest("[data-go]");if(!gg)return;cur=gg.dataset.go;acts.querySelectorAll("button").forEach(x=>{const on=x.dataset.a===cur;x.setAttribute("aria-pressed",on);if(on)x.scrollIntoView({block:"nearest",inline:"center"})});drawGal();$("galeri").scrollIntoView()});
const el=(tag,props={},kids=[])=>{const n=document.createElement(tag);Object.assign(n,props);kids.forEach(k=>n.append(k));return n};
const name=id=>(ALL.find(a=>a.id===id)||{}).t||"";
const openLb=(src,cap)=>{$("lbimg").src=src;$("lbcap").textContent=cap||"";$("lb").showModal()};
function drawGal(){
 const box=$("gnote"),n=notes[cur]||{};box.replaceChildren(el("h3",{textContent:name(cur)}),el("label",{textContent:"Tarikh"}),el("div",{textContent:n.tarikh||"Belum diisi"}),el("label",{textContent:"Catatan / laporan ringkas"}),el("div",{className:"view",textContent:n.catatan||"Belum ada catatan untuk aktiviti ini."}));
 const rel=OPRS.filter(o=>g(o,"ID aktiviti").trim()===cur);
 if(rel.length){const b=el("button",{className:"btn ghost sm",textContent:`Lihat ${rel.length} OPR`});b.onclick=()=>openOpr(rel[0]);box.append(el("div",{className:"row"},[b]))}
 const gr=$("grid"),list=photos.filter(p=>p.act===cur);gr.replaceChildren();
 list.forEach(p=>{const img=el("img",{src:p.src,alt:p.cap||name(cur),loading:"lazy"});const ib=el("button",{className:"img",ariaLabel:"Besarkan gambar"},[img]);ib.onclick=()=>openLb(p.src,p.cap);const cap=el("div",{className:"cap"});if(p.cap)cap.append(el("div",{textContent:p.cap}));if(p.by)cap.append(el("div",{className:"note",textContent:"Oleh Cikgu "+p.by}));gr.append(el("div",{className:"ph2"},[ib,cap]))});
 if(!list.length)gr.append(el("div",{className:"empty",textContent:"Belum ada gambar untuk aktiviti ini. Guru boleh menambahnya di Ruang Guru."}));
}
$("lb").addEventListener("click",()=>$("lb").close());
document.addEventListener("click",e=>{const im=e.target.closest(".card .cover img");if(im)openLb(im.src,im.alt)});

/* takwim tooltip */
const tip=$("tip");
function showTip(btn){const e=(window.__EV||[])[+btn.dataset.ev];if(!e)return;tip.replaceChildren(el("b",{textContent:g(e,"Acara")}),el("div",{textContent:[g(e,"Tarikh"),g(e,"Hari")].filter(Boolean).join(" · ")}));const more=[g(e,"Masa"),g(e,"Tempat")].filter(Boolean).join(" · ");if(more)tip.append(el("div",{textContent:more}));if(g(e,"Butiran"))tip.append(el("p",{textContent:g(e,"Butiran")}));tip.hidden=false;const w=$("tlw").getBoundingClientRect(),r=btn.getBoundingClientRect();let x=r.left-w.left+r.width/2-tip.offsetWidth/2;x=Math.max(0,Math.min(w.width-tip.offsetWidth,x));tip.style.left=x+"px";tip.style.top=($("tl").getBoundingClientRect().bottom-w.top+6)+"px";tip.dataset.for=btn.dataset.ev;tip.dataset.at=Date.now()}
const hideTip=()=>{tip.hidden=true};
$("mks").addEventListener("mouseover",e=>{const b=e.target.closest(".mk");if(b)showTip(b)});
$("mks").addEventListener("mouseout",hideTip);
$("mks").addEventListener("focusin",e=>{const b=e.target.closest(".mk");if(b)showTip(b)});
$("mks").addEventListener("focusout",hideTip);
$("mks").addEventListener("click",e=>{const b=e.target.closest(".mk");if(b){(tip.hidden||tip.dataset.for!==b.dataset.ev||Date.now()-(+tip.dataset.at||0)<600)?showTip(b):hideTip()}});

/* OPR */
function drawOprs(){const box=$("oprs");if(!OPRS.length){box.innerHTML=`<div class="empty" style="color:var(--soft);border-color:var(--line)">Belum ada OPR. Guru boleh mengisinya di Ruang Guru, dan laporan akan muncul di sini.</div>`;return}
 box.innerHTML=OPRS.map((o,i)=>{const im=okImg(g(o,"Gambar").split(";")[0]);return `<button class="oc" data-opr="${i}">${im?`<img src="${esc(im)}" alt="" loading="lazy">`:""}<div class="ob"><b>${esc(g(o,"Nama program"))}</b><span>${esc([g(o,"Tarikh"),g(o,"Tempat")].filter(Boolean).join(" · "))}</span><span>${esc(g(o,"Disediakan oleh"))}</span></div></button>`}).join("")}
$("oprs").addEventListener("click",e=>{const b=e.target.closest("[data-opr]");if(!b)return;const o=OPRS[+b.dataset.opr];if(window.OPRStudio)window.OPRStudio.view(o);else openOpr(o)});
function openOpr(o,opt){opt=opt||{};const body=$("oprbody");body.replaceChildren();const s=el("div",{className:"sheet"});if(opt.preview)s.append(el("p",{className:"draft",textContent:"Pratonton. OPR belum dihantar."}));
 const logo=document.querySelector(".school img");const sek=T("Nama sekolah")||"SK Seri Mendapat";
 const full=/^SK\s/i.test(sek)?"Sekolah Kebangsaan "+sek.replace(/^SK\s+/i,""):sek;
 s.append(el("div",{className:"hd"},[el("img",{src:logo?logo.src:"",alt:"Logo sekolah"}),el("div",{className:"ht"},[el("b",{textContent:full.toUpperCase()}),el("span",{textContent:(T("Lokasi")||"").split("·")[0].trim()}),el("i",{textContent:P.panitia.toUpperCase()+" "+(T("Sesi")||"")})])]));
 s.append(el("div",{className:"tb",textContent:"LAPORAN SATU MUKA SURAT (OPR)"}));
 s.append(el("h3",{textContent:g(o,"Nama program").toUpperCase()}));
 const kv=el("table",{className:"kv"});const rows=[["Tarikh","Tarikh"],["Masa","Masa"],["Tempat","Tempat"],["Sasaran","Sasaran"],["Bilangan peserta","Peserta"],["Aktiviti panitia","ID aktiviti"]].map(([l,k])=>{let v=g(o,k);if(k==="ID aktiviti")v=name(v.trim())||v;return[l,v||"-"]});
 for(let r=0;r<rows.length;r+=2){const tr=el("tr");[rows[r],rows[r+1]].forEach(c=>{if(!c)return;tr.append(el("th",{textContent:c[0]}),el("td",{textContent:c[1]}))});kv.append(tr)}s.append(kv);
 const sec=el("table",{className:"secs"});[["Objektif","Objektif"],["Ringkasan aktiviti","Aktiviti"],["Hasil / impak","Hasil"],["Kekuatan","Kekuatan"],["Penambahbaikan","Penambahbaikan"]].forEach(([l,k])=>{const v=g(o,k);if(v)sec.append(el("tr",{},[el("th",{textContent:l}),el("td",{textContent:v})]))});s.append(sec);
 const ims=(opt.imgs||g(o,"Gambar").split(";").map(okImg).filter(Boolean)).slice(0,8);if(ims.length){const ph=el("div",{className:"ph"+(ims.length>4?" many":"")});ims.forEach(u=>ph.append(el("img",{src:u,alt:"Gambar aktiviti"})));s.append(el("div",{className:"phw"},[el("b",{textContent:"Gambar aktiviti"}),ph]))}
 const sig=(t,n)=>el("div",{className:"sig"},[el("span",{textContent:t}),el("div",{className:"ln"}),el("b",{textContent:n}),el("small",{textContent:"Tarikh:"})]);
 s.append(el("div",{className:"sigs"},[sig("Disediakan oleh:",g(o,"Disediakan oleh")),sig("Disemak oleh:",(kpNama()||"Ketua Panitia")+" (Ketua "+P.panitia+")")]));
 s.append(el("div",{className:"ft"},[el("span",{textContent:P.brand+" · "+P.panitia+" "+sek}),el("span",{textContent:[g(o,"ID"),g(o,"Dihantar")].filter(Boolean).join(" · ")})]));
 body.append(s);$("oprok").hidden=!opt.preview;$("oprprint").hidden=!!opt.preview;$("oprclose").textContent=opt.preview?"Kembali ubah":"Tutup";$("oprdlg").showModal()}
$("oprclose").onclick=()=>$("oprdlg").close();
$("oprprint").onclick=()=>window.print();

const CREW=P.CREW||[];
let crewOn=0,crewBuilt=false;
function crewPlace(){const n=CREW.length,others=[];for(let k=1;k<n;k++)others.push((crewOn+k)%n);
 const offs=[];others.forEach((idx,k)=>{const o=Math.ceil((k+1)/2)*(k%2?1:-1);offs.push([idx,o])});
 const narrow=matchMedia("(max-width:600px)").matches,step=(narrow?16:14)*Math.min(1,6/n);
 document.querySelectorAll("#crew .fig").forEach(f=>{const i=+f.dataset.i;let o=0;offs.forEach(([idx,oo])=>{if(idx===i)o=oo});
  const a=Math.abs(o),sc=i===crewOn?(CREW[i].lead?1.06:1):Math.max(.58,1-.13*a);
  f.style.setProperty("--x",(o*step)+"%");f.style.setProperty("--s",sc);f.style.setProperty("--z",i===crewOn?20:10-a);f.style.setProperty("--b",i===crewOn?1:.93);f.classList.toggle("on",i===crewOn)});
 document.querySelectorAll("#crewtabs button").forEach(b=>b.setAttribute("aria-pressed",+b.dataset.i===crewOn));
 {const tb=$("crewtabs"),ab=tb.querySelector('[aria-pressed="true"]');if(ab&&tb.scrollWidth>tb.clientWidth)tb.scrollTo({left:ab.offsetLeft-tb.clientWidth/2+ab.offsetWidth/2,behavior:"smooth"})}
 const c=CREW[crewOn];const row=TEAM.find(t=>g(t,"Nama").trim().toLowerCase()===c.n.toLowerCase());const tags=row?g(row,"Program diselaras").split(";").map(x=>x.trim()).filter(Boolean):[];
 const cap=$("crewcap");cap.replaceChildren(el("b",{textContent:c.full}));if(c.lead)cap.append(el("span",{textContent:"Ketua "+P.panitia}));
 if(tags.length){const tg=el("div",{className:"tags"});tags.forEach(x=>tg.append(el("span",{textContent:x})));cap.append(tg)}}
/* Ahli panitia: gabung tab Pasukan Sheet dengan senarai rasmi 2027 (Buku Pengurusan dan jadual waktu) dalam P.AHLI */
function kpNama(){const t=T("Ketua Panitia");if(t)return t;const k=(P.AHLI||[]).filter(a=>/^(ketua panitia|kp\b)/i.test(a[1]||""));return k.map(a=>{const x=a[1].replace(/^(ketua panitia|kp)\s*/i,"").trim();return a[0]+(x?" ("+x+")":"")}).join(" dan ")}
function ahliSemua(){const nk=x=>String(x||"").toLowerCase().replace(/\b(bin|binti|bt|hj|haji|hajah)\b/g,"").replace(/[^a-z]/g,"");const out=[];const add=(n,r)=>{n=String(n||"").trim();if(!n)return;const k=nk(n),j=out.findIndex(o=>{const a=nk(o.n);return a===k||(Math.min(a.length,k.length)>=4&&(a.includes(k)||k.includes(a)))});const gen=x=>!x||/^ahli panitia$/i.test(x)||/^guru\b/i.test(x)&&!/ketua|setiausaha/i.test(x);if(j<0)out.push({n,r:r||""});else{if(n.length>out[j].n.length)out[j].n=n;if(gen(out[j].r)&&r&&!gen(r))out[j].r=r;else if(!out[j].r)out[j].r=r}};
 (P.AHLI||[]).forEach(a=>add(a[0],a[1]));(TEAM||[]).filter(r=>g(r,"Nama").trim()).forEach(r=>add(g(r,"Nama"),g(r,"Peranan")));
 const rk=o=>/ketua/i.test(o.r)?0:/setiausaha/i.test(o.r)?1:/ajk/i.test(o.r)?2:3;return out.sort((a,b)=>rk(a)-rk(b))}
const ahliHTML=L=>`<span class="tmlist">${L.map(o=>`<span class="tmc${/ketua/i.test(o.r)?" kp":""}">${esc(o.n)}<small>${esc(o.r||"Ahli panitia")}</small></span>`).join("")}</span>`;
function drawCrew(){const AH=ahliSemua();if(!CREW.length){$("team-n").textContent=AH.length?AH.length+" guru":"Guru";$("crewcap").innerHTML=AH.length?`<b>${esc(AH.length)} guru ${esc(P.panitia)}</b>${ahliHTML(AH)}`:'<b>Senarai guru akan dikemas kini.</b> <span class="upd">Dalam kemas kini</span>';return}
 if(AH.length){let bx=document.getElementById("ahli27");if(!bx){bx=el("div",{id:"ahli27",className:"ahli27"});$("crewcap").after(bx)}bx.innerHTML=`<b>Ahli ${esc(P.panitia)} 2027</b>${ahliHTML(AH)}`}if(!crewBuilt){const cw=$("crew"),tb=$("crewtabs");CREW.forEach((c,i)=>{const f=el("button",{type:"button",className:"fig"});f.dataset.i=i;f.setAttribute("aria-label","Cikgu "+c.full);
  f.append(el("img",{src:"/gambar/pasukan/"+c.id+".webp",alt:"",loading:"lazy"}));if(c.lead)f.append(el("span",{className:"crown",textContent:"★ Ketua Panitia"}));f.onclick=()=>{crewOn=i;crewPlace()};cw.append(f);
  const b=el("button",{type:"button",textContent:c.n});b.dataset.i=i;b.onclick=()=>{crewOn=i;crewPlace()};tb.append(b)});
  addEventListener("resize",crewPlace);crewBuilt=true}
 $("team-n").textContent=["Seorang","Dua","Tiga","Empat","Lima","Enam","Tujuh","Lapan"][CREW.length-1]+" guru";crewPlace()}
/* Pencapaian */
let pcK="";
function drawPcp(){const all=tab("Pencapaian").filter(r=>g(r,"Pencapaian").trim());const num=v=>{const n=parseInt(String(v).replace(/[^0-9]/g,""),10);return isNaN(n)?0:n};
 const sm=k=>all.reduce((a,r)=>a+num(g(r,k)),0);
 $("pcsum").innerHTML=`<div><b>${all.length}</b>pencapaian direkod</div><div><b>${sm("Murid terlibat")}</b>murid terlibat</div><div><b>${sm("Guru terlibat")}</b>guru terlibat</div>`;
 const list=all.filter(r=>!pcK||g(r,"Kategori").trim()===pcK).reverse();
 $("pcl").innerHTML=list.length?list.map(r=>{const m=num(g(r,"Murid terlibat")),gu=num(g(r,"Guru terlibat"));const inv=[m?m+" murid":"",gu?gu+" guru":""].filter(Boolean).join(" · ");return `<div class="pc">${g(r,"Peringkat")?`<span class="lv">${esc(g(r,"Peringkat"))}</span>`:""}<b>${esc(g(r,"Pencapaian"))}</b>${g(r,"Penerima")?`<div>${esc(g(r,"Penerima"))}</div>`:""}<small>${[esc(g(r,"Kategori")),esc(g(r,"Tarikh")),inv?inv+" terlibat":""].filter(Boolean).join(" · ")}</small></div>`}).join(""):`<div class="empty" style="color:var(--soft);border-color:var(--line)">${all.length?"Belum ada pencapaian untuk pilihan ini.":"Belum ada pencapaian direkodkan. Guru boleh menambahnya di Ruang Guru."}</div>`}
$("pcf").addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;pcK=b.dataset.k;document.querySelectorAll("#pcf button").forEach(x=>x.setAttribute("aria-pressed",x===b));drawPcp()});
/* Sumber */
const SUMBER_ASAS=P.SUMBER||[];
function drawRes(){const ty=$("s-tahun").value;const seen=new Set(tab("Sumber").map(r=>g(r,"Pautan").trim()));const all=tab("Sumber").concat(SUMBER_ASAS.filter(r=>!seen.has(r.Pautan)));document.querySelectorAll("#slots .sn").forEach(x=>{const n=all.filter(r=>g(r,"Kategori").trim()===x.dataset.n).length;x.textContent=n+" fail"});$("s-sel").hidden=!kat;if(!kat){$("res").innerHTML=`<div class="empty" style="color:var(--soft);border-color:var(--line)">Tekan DSKP, RPT atau Bantuan guru di atas untuk melihat fail. Tekan sekali lagi untuk menutupnya.</div>`;return}const list=all.filter(r=>g(r,"Kategori").trim()===kat&&(!ty||g(r,"Tahun").trim()===ty));
 $("res").innerHTML=list.length?list.map(r=>{const u=okLink(g(r,"Pautan"));return `<a class="rc" ${u?`href="${esc(u)}" target="_blank" rel="noopener"`:""}><div class="tg"><span>${esc(g(r,"Kategori"))}</span><span>${esc(g(r,"Tahun"))}</span></div><b>${esc(g(r,"Tajuk"))}</b><small>${g(r,"Dimuat naik oleh")?"Oleh Cikgu "+esc(g(r,"Dimuat naik oleh"))+" · ":""}${esc(g(r,"Tarikh"))}</small></a>`}).join(""):`<div class="empty" style="color:var(--soft);border-color:var(--line)">Belum ada dokumen untuk pilihan ini. Guru boleh menambahnya di Ruang Guru.</div>`}
$("slots").addEventListener("click",e=>{const b=e.target.closest(".slot");if(!b)return;kat=kat===b.dataset.k?"":b.dataset.k;document.querySelectorAll(".slot").forEach(x=>x.setAttribute("aria-pressed",x.dataset.k===kat));drawRes()});
$("s-tahun").addEventListener("change",drawRes);

/* Bengkel: murid bertugas harian dan tempahan bengkel (hanya laman yang ada #bengkel) */
const HARI=["Isnin","Selasa","Rabu","Khamis","Jumaat"];
const BLN=["Jan","Feb","Mac","Apr","Mei","Jun","Jul","Ogos","Sep","Okt","Nov","Dis"];
const iso=d=>d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");
function isoOf(v){v=String(v||"").trim().replace(/^'/,"");let m=v.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);if(m)return m[1]+"-"+m[2].padStart(2,"0")+"-"+m[3].padStart(2,"0");m=v.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/);if(m)return m[3]+"-"+m[2].padStart(2,"0")+"-"+m[1].padStart(2,"0");return ""}
function monday(d){d=new Date(d.getFullYear(),d.getMonth(),d.getDate());const w=d.getDay();d.setDate(d.getDate()+(w===0?1:w===6?2:1-w));return d}
let wk0=monday(new Date());
const SLOT_ASAS=["7.30 - 8.30","8.30 - 9.30","9.30 - 10.30","10.30 - 11.30","11.30 - 12.30","12.30 - 1.30"];
const slots=()=>{const t=T("Slot bengkel").split(";").map(x=>x.trim()).filter(Boolean);return t.length?t:SLOT_ASAS};
function cutiPada(d){if(d.getFullYear()!==2027)return "";const n=Math.round((d-new Date(2027,0,1))/864e5);const r=tab("Takwim").find(r=>/cuti/i.test(g(r,"Penggal atau cuti"))&&dayOfYear(g(r,"Mula"))!=null&&n>=dayOfYear(g(r,"Mula"))&&n<=dayOfYear(g(r,"Tamat")));return r?g(r,"Penggal atau cuti"):""}
function drawBengkel(){
 const today=new Date(),tIso=iso(today),hariIni=today.getDay()-1;
 const tugas=tab("Bertugas").filter(r=>g(r,"Nama").trim());
 $("duty").replaceChildren(...HARI.map((h,i)=>{const list=tugas.filter(r=>g(r,"Hari").trim().toLowerCase()===h.toLowerCase());const c=el("div",{className:"dday"+(i===hariIni?" now":"")},[el("b",{textContent:h})]);
  if(!list.length)c.append(el("span",{className:"none",textContent:"Belum ditetapkan"}));
  list.forEach(r=>{const u=okImg(g(r,"Gambar"));const nm=g(r,"Nama").trim();c.append(el("div",{className:"stu"},[u?el("img",{src:u,alt:"Gambar "+nm,loading:"lazy"}):el("i",{textContent:nm.charAt(0).toUpperCase()}),el("span",{},[el("b",{textContent:nm}),el("small",{textContent:g(r,"Kelas")})])]))});return c}));
 const days=HARI.map((h,i)=>{const d=new Date(wk0);d.setDate(d.getDate()+i);return d});
 $("wk-lbl").textContent=days[0].getDate()+" "+BLN[days[0].getMonth()]+" hingga "+days[4].getDate()+" "+BLN[days[4].getMonth()]+" "+days[4].getFullYear();
 const book=tab("Tempahan").filter(r=>isoOf(g(r,"Tarikh"))&&g(r,"Slot").trim());
 const S=slots(),tb=el("table",{className:"bk"}),hr=el("tr",{},[el("th",{textContent:"Masa"})]);
 days.forEach((d,i)=>hr.append(el("th",{className:iso(d)===tIso?"now":""},[document.createTextNode(HARI[i]),el("small",{textContent:d.getDate()+" "+BLN[d.getMonth()]})])));
 tb.append(el("thead",{},[hr]));const body=el("tbody");let kosong=0,penuh=0;
 S.forEach(s=>{const tr=el("tr",{},[el("td",{textContent:s})]);days.forEach(d=>{const di=iso(d),cu=cutiPada(d),td=el("td",{className:cu?"cuti":""});
  const b=book.find(r=>isoOf(g(r,"Tarikh"))===di&&g(r,"Slot").trim()===s);
  if(b){penuh++;const x=el("div",{className:"bkd",title:g(b,"Tujuan")},[el("b",{textContent:"Cikgu "+g(b,"Guru")}),el("span",{textContent:[g(b,"Kelas"),g(b,"Tujuan")].filter(Boolean).join(" · ")})]);
   if(di>=tIso){const c=el("button",{type:"button",textContent:"Batal"});c.onclick=()=>bukaBatal(b,di,s);x.append(c)}td.append(x)}
  else if(cu)td.append(el("div",{className:"off",textContent:cu}));
  else if(di<tIso)td.append(el("div",{className:"off",textContent:"-"}));
  else{kosong++;const f=el("button",{type:"button",className:"free",textContent:"Kosong · Tempah"});f.setAttribute("aria-label","Tempah bengkel "+HARI[days.indexOf(d)]+" "+d.getDate()+" "+BLN[d.getMonth()]+", "+s);f.onclick=()=>bukaTempah(di,s);td.append(f)}
  tr.append(td)});body.append(tr)});
 tb.append(body);$("bk").replaceChildren(tb);
 $("bk-note").textContent=penuh+" slot sudah ditempah dan "+kosong+" slot masih kosong minggu ini."+(API_URL?"":" Tempahan dibuka selepas Ruang Guru disambungkan.");
 const sel=$("tp-slot");if(sel&&sel.options.length!==S.length){sel.replaceChildren(...S.map(x=>el("option",{textContent:x,value:x})))}
}
function bukaForm(id){const d=$("gdlg");document.querySelectorAll("#gdlg .gform").forEach(f=>f.hidden=f.id!==id);document.querySelectorAll("#gdlg .msg").forEach(m=>{m.textContent="";m.className="msg"});const t=document.querySelector(`.gtile[data-t="${id}"] b`);$("gdlg-t").textContent=t?t.textContent:"Bengkel RBT";if(d.showModal)d.showModal();else d.setAttribute("open","")}
function bukaTempah(di,s){bukaForm("f-tempah");$("tp-tarikh").value=di;$("tp-slot").value=s;($("g-kod").value?$("tp-kelas"):$("g-kod")).focus()}
function bukaBatal(b,di,s){bukaForm("f-batal");$("bt-id").value=g(b,"ID");$("bt-info").textContent="Cikgu "+g(b,"Guru")+" · "+di.split("-").reverse().join("/")+" · "+s+(g(b,"Kelas")?" · "+g(b,"Kelas"):"");$("f-batal").querySelector("button[type=submit]").focus()}
if($("bengkel")){
 $("wk-prev").onclick=()=>{wk0.setDate(wk0.getDate()-7);drawBengkel()};
 $("wk-next").onclick=()=>{wk0.setDate(wk0.getDate()+7);drawBengkel()};
 $("wk-now").onclick=()=>{wk0=monday(new Date());drawBengkel()};
 $("f-tempah").addEventListener("submit",e=>{e.preventDefault();const di=$("tp-tarikh").value,s=$("tp-slot").value,m=$("tp-msg");m.className="msg";
  if(!di){m.textContent="Pilih tarikh.";m.classList.add("err");return}const dw=new Date(di+"T00:00").getDay();if(dw===0||dw===6){m.textContent="Bengkel hanya boleh ditempah Isnin hingga Jumaat.";m.classList.add("err");return}
  if(di<iso(new Date())){m.textContent="Tarikh itu sudah lepas.";m.classList.add("err");return}
  const ada=tab("Tempahan").find(r=>isoOf(g(r,"Tarikh"))===di&&g(r,"Slot").trim()===s);if(ada){m.textContent="Slot ini sudah ditempah oleh Cikgu "+g(ada,"Guru")+".";m.classList.add("err");return}
  send({action:"tempahan",tarikh:di,slot:s,kelas:$("tp-kelas").value.trim(),tujuan:$("tp-tujuan").value.trim()},"tp-msg",e.target)});
 $("f-batal").addEventListener("submit",e=>{e.preventDefault();send({action:"batalTempahan",id:$("bt-id").value},"bt-msg",e.target).then(ok=>{if(ok)$("bt-info").textContent="Tempahan dibatalkan."})});
 $("f-tugas").addEventListener("submit",async e=>{e.preventDefault();const m=$("tg-msg");if(!$("tg-nama").value.trim()){m.className="msg err";m.textContent="Isi nama panggilan murid.";return}const f=$("tg-file").files[0];m.className="msg";m.textContent=f?"Menyediakan gambar…":"";
  send({action:"bertugas",hari:$("tg-hari").value,nama:$("tg-nama").value.trim(),kelas:$("tg-kelas").value.trim(),file:f?await toB64(f,true):null},"tg-msg",e.target)});
}

/* Pinjaman alatan bengkel dengan QR (hanya laman yang ada #alatan) */
const qAlat=(new URLSearchParams(location.search).get("alat")||"").trim().toUpperCase();let alatBuka=false,alCari="";
const alatList=()=>tab("Alatan").filter(r=>g(r,"Nama alatan").trim());
const pinjamLuar=()=>tab("Pinjaman").filter(r=>g(r,"ID").trim()&&!g(r,"Dipulangkan").trim());
const n1=v=>{const x=parseInt(String(v||"").replace(/[^0-9]/g,""),10);return isNaN(x)?0:x};
const tkh=v=>{const i=isoOf(v);return i?i.split("-").reverse().join("/"):""};
function adaAlat(r){const id=g(r,"ID").trim();const keluar=pinjamLuar().filter(p=>g(p,"ID alatan").trim()===id).reduce((a,p)=>a+(n1(g(p,"Kuantiti"))||1),0);const jum=n1(g(r,"Kuantiti"))||1;return{jum,keluar,ada:Math.max(0,jum-keluar)}}
function lewat(p){const j=isoOf(g(p,"Jangka pulang"));return j&&j<iso(new Date())}
function barisPinjam(p,denganNama){const lw=lewat(p);const li=el("div",{className:"lnr"+(lw?" late":"")},[el("div",{},[el("b",{textContent:(denganNama?g(p,"Alatan")+" ":"")+"× "+(n1(g(p,"Kuantiti"))||1)}),el("span",{textContent:"Cikgu "+g(p,"Guru")+" · sejak "+g(p,"Dipinjam")+(g(p,"Tujuan")?" · "+g(p,"Tujuan"):"")}),el("small",{textContent:lw?"Lewat: sepatutnya dipulangkan "+tkh(g(p,"Jangka pulang")):(g(p,"Jangka pulang")?"Pulang sebelum "+tkh(g(p,"Jangka pulang")):"Tiada tarikh pulang")})])]);
 const b=el("button",{type:"button",className:"btn ghost sm",textContent:"Pulangkan"});b.onclick=()=>bukaPulang(p);li.append(b);return li}
function drawAlatan(){
 const A=alatList(),L=pinjamLuar();
 const unit=L.reduce((a,p)=>a+(n1(g(p,"Kuantiti"))||1),0),lw=L.filter(lewat).length;
 $("al-sum").replaceChildren(...[[A.length,"jenis alatan"],[unit,"unit sedang dipinjam"],[lw,"pinjaman lewat"]].map(([n,t],i)=>el("div",{className:"als"+(i===2&&n?" late":"")},[el("b",{textContent:n}),document.createTextNode(t)])));
 $("al-luar").replaceChildren(...(L.length?L.map(p=>barisPinjam(p,true)):[el("p",{className:"empty",textContent:"Tiada alatan sedang dipinjam."})]));
 const q=alCari.toLowerCase();const S=A.filter(r=>!q||[g(r,"Nama alatan"),g(r,"Kategori"),g(r,"ID"),g(r,"Lokasi")].join(" ").toLowerCase().includes(q));
 $("al-grid").replaceChildren(...(S.length?S.map(r=>{const id=g(r,"ID").trim(),nm=g(r,"Nama alatan").trim(),u=okImg(g(r,"Gambar")),st=adaAlat(r);
  const c=el("article",{className:"alc"},[u?el("img",{src:u,alt:nm,loading:"lazy"}):el("div",{className:"alph",textContent:nm.charAt(0).toUpperCase()}),el("div",{className:"alb"},[el("b",{textContent:nm}),el("small",{textContent:[id,g(r,"Kategori"),g(r,"Lokasi")].filter(Boolean).join(" · ")}),el("span",{className:"alst "+(st.ada?"ok":"no"),textContent:st.ada?"Ada "+st.ada+" daripada "+st.jum:"Semua sedang dipinjam"})])]);
  if(id){const a=el("div",{className:"alact"});const pb=el("button",{type:"button",className:"btn red sm",textContent:"Pinjam / pulang"});pb.onclick=()=>bukaAlat(r);const qb=el("button",{type:"button",className:"btn ghost sm",textContent:"QR"});qb.onclick=()=>cetakQR([r]);a.append(pb,qb);c.append(a)}
  else c.append(el("small",{className:"alno",textContent:"Belum ada kod. Ketua Panitia boleh menjana kod melalui menu 4 dalam Google Sheet."}));return c}):[el("p",{className:"empty",textContent:A.length?"Tiada alatan sepadan dengan carian.":"Belum ada alatan. Guru boleh menambahnya di Ruang Guru, Tambah alatan."})]));
 $("al-note").textContent=API_URL?"":"Pinjaman dibuka selepas Ruang Guru disambungkan.";
 if(qAlat&&!alatBuka){const r=A.find(x=>g(x,"ID").trim().toUpperCase()===qAlat);if(r){alatBuka=true;bukaAlat(r)}}
}
function bukaAlat(r){bukaForm("f-pinjam");$("gdlg-t").textContent="Pinjam atau pulang alatan";const st=adaAlat(r),id=g(r,"ID").trim();$("pj-id").value=id;
 $("pj-info").textContent=g(r,"Nama alatan")+" ("+id+") · ada "+st.ada+" daripada "+st.jum+(g(r,"Lokasi")?" · "+g(r,"Lokasi"):"");
 $("pj-qty").max=Math.max(1,st.ada);$("pj-qty").value=1;$("pj-go").disabled=!st.ada;$("pj-go").textContent=st.ada?"Pinjam alatan":"Semua unit sedang dipinjam";
 const L=pinjamLuar().filter(p=>g(p,"ID alatan").trim()===id);$("pj-luar").replaceChildren(...(L.length?[el("b",{textContent:"Sedang dipinjam. Tekan Pulangkan apabila alatan sudah kembali."}),...L.map(p=>barisPinjam(p,false))]:[]));
 ($("g-kod").value?$("pj-tujuan"):$("g-kod")).focus()}
function bukaPulang(p){bukaForm("f-pulang");$("gdlg-t").textContent="Pulangkan alatan";$("pl-id").value=g(p,"ID");$("pl-info").textContent=g(p,"Alatan")+" × "+(n1(g(p,"Kuantiti"))||1)+" · dipinjam oleh Cikgu "+g(p,"Guru")+" · "+g(p,"Dipinjam");$("f-pulang").querySelector("button[type=submit]").focus()}
let qrLib=null;function muatQR(){if(window.qrcode)return Promise.resolve();if(qrLib)return qrLib;qrLib=new Promise((ok,no)=>{const s=document.createElement("script");s.src="/assets/qrcode.js?v=1";s.onload=ok;s.onerror=no;document.head.append(s)});return qrLib}
async function cetakQR(rows){rows=rows.filter(r=>g(r,"ID").trim());if(!rows.length){alert("Belum ada alatan yang berkod.");return}
 const w=window.open("","_blank");try{await muatQR()}catch(e){if(w)w.close();alert("Kod QR tidak dapat dimuatkan. Cuba lagi.");return}if(!w){alert("Benarkan tetingkap timbul untuk mencetak label QR.");return}
 const base=location.origin+location.pathname;
 const lab=rows.map(r=>{const id=g(r,"ID").trim(),u=base+"?alat="+encodeURIComponent(id);const q=qrcode(0,"M");q.addData(u);q.make();return `<div class="lb">${q.createSvgTag({cellSize:4,margin:2,scalable:true})}<b>${esc(g(r,"Nama alatan"))}</b><span>${esc(id)}${g(r,"Lokasi")?" · "+esc(g(r,"Lokasi")):""}</span><small>Imbas untuk pinjam atau pulang · ${esc(P.brand||"")}</small></div>`}).join("");
 w.document.write(`<!doctype html><html lang="ms"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Label QR alatan · ${esc(P.brand||"")}</title><style>body{font-family:system-ui,sans-serif;margin:24px;color:#141b3d}.bar{display:flex;gap:12px;align-items:center;margin-bottom:18px}.bar button{font:700 15px system-ui;padding:10px 18px;border-radius:12px;border:0;background:#e5352b;color:#fff;cursor:pointer}.g{display:grid;grid-template-columns:repeat(auto-fill,minmax(5.6cm,1fr));gap:10px}.lb{border:2px dashed #b9c1dd;border-radius:12px;padding:10px;text-align:center;break-inside:avoid;display:grid;gap:3px}.lb svg{width:4cm;height:4cm;margin:0 auto}.lb b{font-size:15px}.lb span{font-size:13px}.lb small{font-size:10px;color:#4a5275}@media print{.bar{display:none}body{margin:8mm}}</style></head><body><div class="bar"><button onclick="print()">Cetak label</button><span>${rows.length} label. Gunting dan lekatkan pada alatan atau raknya.</span></div><div class="g">${lab}</div></body></html>`);w.document.close()}
if($("alatan")){
 $("al-cari").addEventListener("input",e=>{alCari=e.target.value.trim();drawAlatan()});
 $("al-qr").onclick=()=>cetakQR(alatList());
 $("f-pinjam").addEventListener("submit",e=>{e.preventDefault();const id=$("pj-id").value,r=alatList().find(x=>g(x,"ID").trim()===id),m=$("pj-msg"),q=n1($("pj-qty").value)||1,j=$("pj-jangka").value;m.className="msg";
  if(r){const st=adaAlat(r);if(q>st.ada){m.textContent=st.ada?"Hanya "+st.ada+" unit ada sekarang.":"Semua unit sedang dipinjam.";m.classList.add("err");return}}
  if(j&&j<iso(new Date())){m.textContent="Tarikh pulang sudah lepas.";m.classList.add("err");return}
  send({action:"pinjam",id,kuantiti:q,tujuan:$("pj-tujuan").value.trim(),jangka:j},"pj-msg",e.target).then(ok=>{if(ok){$("pj-id").value=id;$("pj-go").disabled=true;$("pj-go").textContent="Sudah dipinjam"}})});
 $("f-pulang").addEventListener("submit",e=>{e.preventDefault();const id=$("pl-id").value;send({action:"pulang",id},"pl-msg",e.target).then(ok=>{if(ok)$("pl-info").textContent="Pemulangan direkodkan. Terima kasih."})});
 $("f-alat").addEventListener("submit",async e=>{e.preventDefault();const m=$("al-msg");if(!$("al-nama").value.trim()){m.className="msg err";m.textContent="Isi nama alatan.";return}const f=$("al-file").files[0];m.className="msg";m.textContent=f?"Menyediakan gambar…":"";
  send({action:"alatan",nama:$("al-nama").value.trim(),kategori:$("al-kat").value.trim(),kuantiti:n1($("al-qty").value)||1,lokasi:$("al-lok").value.trim(),file:f?await toB64(f,true):null},"al-msg",e.target)});
}

/* Menu atas */
if($("menu")){const mn=$("menu"),mb=$("menub");const set=o=>{mn.classList.toggle("open",o);mb.setAttribute("aria-expanded",o)};
 mb.addEventListener("click",e=>{e.stopPropagation();set(!mn.classList.contains("open"))});
 $("menul").addEventListener("click",e=>{if(e.target.closest("a"))set(false)});
 document.addEventListener("click",e=>{if(!mn.contains(e.target))set(false)});
 document.addEventListener("keydown",e=>{if(e.key==="Escape"&&mn.classList.contains("open")){set(false);mb.focus()}});
 mn.addEventListener("mouseleave",()=>{if(matchMedia("(hover:hover)").matches)set(false)})}
/* Ruang Guru */
document.querySelectorAll(".gtile").forEach(b=>b.addEventListener("click",()=>{const d=$("gdlg");document.querySelectorAll("#gdlg .gform").forEach(f=>f.hidden=f.id!==b.dataset.t);$("gdlg-t").textContent=b.querySelector("b").textContent;document.querySelectorAll("#gdlg .msg").forEach(m=>{m.textContent="";m.className="msg"});if(d.showModal)d.showModal();else d.setAttribute("open","");const first=$(b.dataset.t).querySelector("input,select,textarea");if(!$("g-kod").value)$("g-kod").focus();else if(first)first.focus()}));
$("gdlg-x").addEventListener("click",()=>$("gdlg").close());
if(/[?&]guru\b/.test(location.search)){document.body.classList.add("guruonly");$("ruang-guru").scrollIntoView()}
try{const k=localStorage.getItem(P.kodKey);if(k)$("g-kod").value=k}catch(e){}
$("gconn").textContent=API_URL?"":"Borang di bawah akan aktif selepas Ketua Panitia menyambungkan perkhidmatan muat naik.";
async function toB64(file,shrinkImg){if(shrinkImg&&/^image\//.test(file.type)&&!/gif/.test(file.type)){try{const bm=await createImageBitmap(file);const s=Math.min(1,1600/Math.max(bm.width,bm.height));const cv=document.createElement("canvas");cv.width=Math.round(bm.width*s);cv.height=Math.round(bm.height*s);cv.getContext("2d").drawImage(bm,0,0,cv.width,cv.height);const u=cv.toDataURL("image/jpeg",.85);return{name:file.name.replace(/\.\w+$/,"")+".jpg",type:"image/jpeg",data:u.split(",")[1]}}catch(e){}}
 const buf=await file.arrayBuffer();let bin="";const by=new Uint8Array(buf);for(let i=0;i<by.length;i+=32768)bin+=String.fromCharCode.apply(null,by.subarray(i,i+32768));return{name:file.name,type:file.type||"application/octet-stream",data:btoa(bin)}}
async function send(body,msgEl,form){const m=$(msgEl);m.className="msg";if(!API_URL){m.textContent="Perkhidmatan muat naik belum disambungkan.";m.classList.add("err");return}
 const kod=$("g-kod").value.trim().toUpperCase();if(!kod){m.textContent="Masukkan kod guru dahulu.";m.classList.add("err");$("g-kod").focus();return}
 try{localStorage.setItem(P.kodKey,kod)}catch(e){}
 const btn=form.querySelector("button[type=submit]");btn.disabled=true;m.textContent="Menghantar…";
 try{const r=await fetch(API_URL,{method:"POST",headers:{"Content-Type":"text/plain;charset=utf-8"},body:JSON.stringify({...body,kod})});const j=await r.json();
  if(j.ok){m.textContent=j.msg||"Berjaya.";m.classList.add("ok");form.reset();load();btn.disabled=false;return true}else{m.textContent=j.error||"Tidak berjaya.";m.classList.add("err")}}
 catch(e){m.textContent="Tidak dapat menghubungi perkhidmatan. Cuba lagi.";m.classList.add("err")}
 btn.disabled=false;return false}
$("f-gambar").addEventListener("submit",async e=>{e.preventDefault();const fs=[...$("gm-file").files].slice(0,10);if(!fs.length){$("gm-msg").textContent="Pilih sekurang-kurangnya satu gambar.";return}$("gm-msg").textContent="Menyediakan gambar…";const files=[];for(const f of fs)files.push(await toB64(f,true));send({action:"gambar",act:$("gm-act").value,cap:$("gm-cap").value,files},"gm-msg",e.target)});
/* OPR: gambar, draf AI, pratonton, pengesahan */
let opFiles=[];const OPMAX=8;
function drawThumbs(){const t=$("op-thumbs");t.replaceChildren();opFiles.forEach((f,i)=>{const u=URL.createObjectURL(f);const x=el("button",{type:"button",textContent:"×",title:"Buang gambar"});x.setAttribute("aria-label","Buang gambar "+(i+1));x.onclick=()=>{opFiles.splice(i,1);drawThumbs()};t.append(el("figure",{},[el("img",{src:u,alt:"Gambar "+(i+1)}),x]))});if(opFiles.length)t.append(el("small",{textContent:opFiles.length+" / "+OPMAX+" gambar"}))}
$("op-file").addEventListener("change",e=>{for(const f of e.target.files){if(opFiles.length>=OPMAX)break;if(/^image\//.test(f.type))opFiles.push(f)}e.target.value="";drawThumbs();if(opFiles.length>=OPMAX){$("op-msg").className="msg";$("op-msg").textContent="Had 8 gambar dicapai."}});
const opv=id=>$(id).value.trim();
function opData(){return{program:opv("op-program"),act:opv("op-act"),tarikh:opv("op-tarikh"),masa:opv("op-masa"),tempat:opv("op-tempat"),sasaran:opv("op-sasaran"),peserta:opv("op-peserta"),nota:opv("op-nota"),objektif:opv("op-objektif"),aktiviti:opv("op-aktiviti"),hasil:opv("op-hasil"),kekuatan:opv("op-kekuatan"),penambahbaikan:opv("op-penambahbaikan")}}
const DRAF=["objektif","aktiviti","hasil","kekuatan","penambahbaikan"];
function templat(o){const sas=o.sasaran||"murid yang terlibat",bila=[o.tarikh&&"pada "+o.tarikh,o.masa&&"("+o.masa+")",o.tempat&&"di "+o.tempat].filter(Boolean).join(" ");
 return{objektif:"1. Membantu "+sas+" menguasai kemahiran "+P.subjek+" melalui "+o.program+".\n2. Meningkatkan minat dan keyakinan murid terhadap mata pelajaran "+P.subjek+".\n3. Memberi peluang murid belajar secara aktif dan menyeronokkan.",
 aktiviti:o.program+" telah dilaksanakan"+(bila?" "+bila:"")+" melibatkan "+(o.peserta||sas)+". "+(o.nota?o.nota.replace(/\s*$/,"")+(/[.!?]$/.test(o.nota)?"":".")+" ":"")+"Guru membimbing murid melalui penerangan, latihan dan perbincangan. Sesi diakhiri dengan rumusan dan refleksi bersama murid.",
 hasil:"Murid menunjukkan penglibatan yang aktif sepanjang aktiviti. Kebanyakan murid dapat menyelesaikan latihan yang diberikan dengan bimbingan guru.",
 kekuatan:"Aktiviti dirancang dengan teratur dan mendapat kerjasama yang baik daripada murid serta guru.",
 penambahbaikan:"Masa aktiviti boleh dipanjangkan dan bahan bantu belajar yang lebih pelbagai boleh digunakan pada sesi akan datang."}}
function isiDraf(d){DRAF.forEach(k=>{if(d[k])$("op-"+k).value=d[k]})}
$("op-ai").addEventListener("click",async()=>{const m=$("op-aimsg");m.className="msg";const o=opData();if(!o.program){m.textContent="Isi nama program dahulu.";m.classList.add("err");$("op-program").focus();return}
 if(DRAF.some(k=>o[k])&&!confirm("Gantikan teks draf yang sedia ada dengan draf baharu?"))return;
 const kod=$("g-kod").value.trim().toUpperCase();const btn=$("op-ai");
 if(API_URL&&kod){btn.disabled=true;m.textContent="AI sedang menulis draf…";
  try{const r=await fetch(API_URL,{method:"POST",headers:{"Content-Type":"text/plain;charset=utf-8"},body:JSON.stringify({action:"draf",opr:o,kod})});const j=await r.json();
   if(j.ok&&j.draf){isiDraf(j.draf);m.textContent="Draf AI siap. Semak dan ubah sebelum mengesahkan.";m.classList.add("ok");btn.disabled=false;return}
   if(!j.nokey){m.textContent=(j.error||"AI tidak berjaya.")+" Draf templat digunakan.";}}
  catch(e){m.textContent="AI tidak dapat dihubungi. Draf templat digunakan."}
  btn.disabled=false}
 isiDraf(templat(o));if(!m.textContent||m.textContent==="AI sedang menulis draf…")m.textContent=kod?"Draf asas daripada templat (AI belum disediakan). Semak dan ubah sebelum mengesahkan.":"Draf asas daripada templat. Masukkan kod guru untuk draf AI.";m.classList.add("ok")});
$("f-opr").addEventListener("submit",e=>{e.preventDefault();const o=opData();const m=$("op-msg");m.className="msg";if(!o.program){m.textContent="Isi nama program.";m.classList.add("err");return}
 if(!o.objektif&&!o.aktiviti){m.textContent="Isi objektif dan ringkasan aktiviti, atau tekan Jana draf OPR dengan AI.";m.classList.add("err");return}
 openOpr({"Nama program":o.program,"Tarikh":o.tarikh,"Masa":o.masa,"Tempat":o.tempat,"Sasaran":o.sasaran,"Peserta":o.peserta,"ID aktiviti":o.act,"Objektif":o.objektif,"Aktiviti":o.aktiviti,"Hasil":o.hasil,"Kekuatan":o.kekuatan,"Penambahbaikan":o.penambahbaikan,"Disediakan oleh":"Cikgu (anda)","ID":"Draf","Dihantar":""},{preview:true,imgs:opFiles.map(f=>URL.createObjectURL(f))})});
$("oprok").addEventListener("click",async()=>{$("oprdlg").close();const o=opData();delete o.nota;const m=$("op-msg");m.className="msg";m.textContent="Menyediakan gambar…";const files=[];for(const f of opFiles)files.push(await toB64(f,true));
 if(await send({action:"opr",opr:o,files},"op-msg",$("f-opr"))){opFiles=[];drawThumbs();$("op-aimsg").textContent=""}});
$("f-sumber").addEventListener("submit",async e=>{e.preventDefault();const f=$("sb-file").files[0];if(f&&f.size>10*1024*1024){$("sb-msg").textContent="Fail melebihi 10 MB. Guna pautan Google Drive.";return}const file=f?await toB64(f,false):null;send({action:"sumber",kategori:$("sb-kat").value,tahun:$("sb-tahun").value,tajuk:$("sb-tajuk").value.trim(),pautan:$("sb-link").value.trim(),file},"sb-msg",e.target)});
$("f-acara").addEventListener("submit",e=>{e.preventDefault();const v=id=>$(id).value.trim();send({action:"acara",acara:v("ac-acara"),tarikh:v("ac-tarikh"),hari:v("ac-hari"),masa:v("ac-masa"),tempat:v("ac-tempat"),act:v("ac-act"),butiran:v("ac-butiran")},"ac-msg",e.target)});
$("f-pcp").addEventListener("submit",e=>{e.preventDefault();const v=id=>$(id).value.trim();if(!v("pc-nama")){const m=$("pc-msg");m.className="msg err";m.textContent="Isi nama pencapaian atau aktiviti.";return}send({action:"pencapaian",pencapaian:v("pc-nama"),kategori:v("pc-kat"),peringkat:v("pc-lv"),tarikh:v("pc-tarikh"),penerima:v("pc-siapa"),murid:v("pc-m"),guru:v("pc-g")},"pc-msg",e.target)});
$("f-profil").addEventListener("submit",async e=>{e.preventDefault();const f=$("pf-file").files[0];if(!f){$("pf-msg").textContent="Pilih gambar.";return}send({action:"profil",nama:$("pf-nama").value,file:await toB64(f,true)},"pf-msg",e.target)});

function csv(t){const out=[];let row=[],f="",q=false;for(let i=0;i<t.length;i++){const c=t[i];if(q){if(c==='"'){if(t[i+1]==='"'){f+='"';i++}else q=false}else f+=c}else if(c==='"')q=true;else if(c===","){row.push(f);f=""}else if(c==="\n"){row.push(f);out.push(row);row=[];f=""}else if(c!=="\r")f+=c}if(f!==""||row.length){row.push(f);out.push(row)}return out}

/* kesan kursor blok piksel */
if(matchMedia("(hover:hover) and (pointer:fine)").matches&&!matchMedia("(prefers-reduced-motion: reduce)").matches){
 const cv=document.createElement("canvas");cv.setAttribute("aria-hidden","true");cv.style.cssText="position:fixed;inset:0;pointer-events:none;z-index:9999";document.body.append(cv);
 const cx=cv.getContext("2d");let W,H;const rs=()=>{W=cv.width=innerWidth;H=cv.height=innerHeight};rs();addEventListener("resize",rs);
 const CL=[["#1f3fbf","#4f6ce0","#132a85"],["#e5352b","#ff6a5f","#a3221a"],["#ffe14d","#fff08f","#c9a800"],["#16a35a","#3fd184","#0d6b3a"]];
 const P=[];let lx=0,ly=0,run=false;
 addEventListener("mousemove",e=>{const d=Math.hypot(e.clientX-lx,e.clientY-ly);if(d<14)return;lx=e.clientX;ly=e.clientY;if(P.length>60)P.shift();const s=6+Math.random()*6|0;P.push({x:lx,y:ly,s,vx:(Math.random()-.5)*1.6,vy:-1-Math.random()*1.5,c:CL[Math.random()*4|0],l:1});if(!run){run=true;requestAnimationFrame(tick)}});
 function tick(){cx.clearRect(0,0,W,H);for(let i=P.length-1;i>=0;i--){const p=P[i];p.vy+=.12;p.x+=p.vx;p.y+=p.vy;p.l-=.018;if(p.l<=0||p.y>H+20){P.splice(i,1);continue}
  const x=Math.round(p.x),y=Math.round(p.y),s=p.s,q=Math.max(2,s/4|0);cx.globalAlpha=Math.max(0,p.l);
  cx.fillStyle=p.c[0];cx.fillRect(x,y,s,s);cx.fillStyle=p.c[1];cx.fillRect(x,y,s,q);cx.fillRect(x,y,q,s);cx.fillStyle=p.c[2];cx.fillRect(x,y+s-q,s,q);cx.fillRect(x+s-q,y,q,s)}
  cx.globalAlpha=1;if(P.length)requestAnimationFrame(tick);else{run=false;cx.clearRect(0,0,W,H)}}
}
render();
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add("in");io.unobserve(e.target)}}),{rootMargin:"0px 0px -8% 0px"});
document.querySelectorAll(".rv").forEach(x=>io.observe(x));
async function load(){
 if(API_URL){for(let n=0;n<3;n++){try{const ac=new AbortController();const tm=setTimeout(()=>ac.abort(),20000);const r=await fetch(API_URL+(API_URL.includes("?")?"&":"?")+"t="+Date.now(),{cache:"no-store",signal:ac.signal});clearTimeout(tm);const j=await r.json();if(j&&j.ok&&j.data){const jd={};Object.keys(j.data).forEach(k=>{const v=j.data[k];if(Array.isArray(v)&&(v.length>1||!DEF[k]))jd[k]=v});D=Object.assign({},DEF,jd);render();$("src").textContent="Kandungan dikemas kini dari Google Sheet panitia.";return}}catch(e){}await new Promise(r=>setTimeout(r,1500))}}
 if(!SHEET_ID)return;
 const tabs=[...new Set(Object.keys(DEF).concat(["OPR","Sumber","Pencapaian"]))],nd={};let got=0;
 await Promise.all(tabs.map(async t=>{try{const r=await fetch(`https://docs.google.com/spreadsheets/d/${SHEET_ID}/gviz/tq?tqx=out:csv&headers=1&sheet=${encodeURIComponent(t)}`,{cache:"no-store"});if(!r.ok)return;const tx=await r.text();if(/^\s*</.test(tx))return;const a=csv(tx);if(a.length&&a[0].length>1||t==="Penyokong"||t==="Topik"){nd[t]=a;got++}}catch(e){}}));
 if(got){D=Object.assign({},DEF,nd);render();$("src").textContent="Kandungan dikemas kini dari Google Sheet panitia."}
}
window.SITE={T,acts:()=>ALL,load};
load();
}
