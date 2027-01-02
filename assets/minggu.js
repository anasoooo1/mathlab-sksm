/* Guru bertugas dan takwim minggu ini. Data: window.SKSM27 (assets/data-2027.js) */
(()=>{"use strict";
const D=window.SKSM27,el=document.getElementById("minggu");if(!D||!el)return;
const esc=t=>String(t??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const BLN=["Jan","Feb","Mac","Apr","Mei","Jun","Jul","Ogo","Sep","Okt","Nov","Dis"],HN=["Isnin","Selasa","Rabu","Khamis","Jumaat"];
const iso=d=>d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");
const dt=s=>{const[y,m,d]=s.split("-").map(Number);return new Date(y,m-1,d)};
const tambah=(s,n)=>{const d=dt(s);d.setDate(d.getDate()+n);return iso(d)};
const cantik=s=>{const d=dt(s);return d.getDate()+" "+BLN[d.getMonth()]};
const slug=s=>String(s).toLowerCase().replace(/\(.*?\)/g,"").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
const q=new URLSearchParams(location.search);
const kini=()=>{if(/^\d{4}-\d{2}-\d{2}$/.test(q.get("hari")||""))return q.get("hari");
 const f=new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Kuala_Lumpur",year:"numeric",month:"2-digit",day:"2-digit"});return f.format(new Date())};
const HARI_INI=kini();
const UNITW={Pentadbiran:"#e8822e",HEM:"#d9506a",Kurikulum:"#2f86d6",Kokurikulum:"#2e9e4f",Cuti:"#8a7f70"};
const TUGAS=["Perhimpunan","Pengurusan murid","Kebersihan dan keceriaan","Kantin","RMT","Susu sekolah"];
/* minggu semasa: minggu yang Isninnya paling hampir sebelum atau pada hari ini, atau minggu 1 sebelum sesi */
function indeksMinggu(h){let k=-1;D.minggu.forEach((m,i)=>{if(m[1]<=h)k=i});
 if(k<0)return 0;const m=D.minggu[k];if(h>tambah(m[1],6)){const nx=D.minggu.findIndex(x=>x[1]>h);return nx<0?D.minggu.length-1:nx}return k}
const cutiPada=h=>(D.cuti||[]).filter(c=>h>=c[0]&&h<=c[1]);
let idx=indeksMinggu(HARI_INI);
const NAMA=[...new Set(D.kelas.flatMap(k=>(k.leg||[]).flatMap(r=>String(r[1]).split(", ")).concat(Object.values(k.h).flat().flatMap(c=>c.g||[]))))].filter(Boolean).map(n=>({n}));
const guruAda=n=>{const G=NAMA,k=n.replace(/^(Pn|En|Cik|Tn)\.?\s+/i,"").toLowerCase();return G.find(g=>g.n.toLowerCase().includes(k.split(" binti ")[0].split(" bin ")[0]))};
function lukis(){
 const m=D.minggu[idx],mula=m[1],akhir=tambah(mula,4),k=m[2],ahli=k?D.kump[String(k)]||[]:[];
 const minggu0=HARI_INI<D.minggu[0][1];
 const dlmMinggu=HARI_INI>=mula&&HARI_INI<=tambah(mula,6);
 const cuK=cutiPada(HARI_INI)[0];
 const label=minggu0&&idx===0?"Bermula Isnin":dlmMinggu?"Minggu ini":HARI_INI<mula?(cuK&&idx===indeksMinggu(HARI_INI)?"Selepas cuti":"Akan datang"):"Lepas";
 const cm=!k?cutiPada(mula).concat(cutiPada(tambah(mula,1)))[0]:null;
 /* hari dalam minggu */
 const hari=HN.map((n,i)=>{const h=tambah(mula,i),cu=cutiPada(h),ev=D.acara.filter(a=>h>=a[0]&&h<=(a[1]||a[0]));
  return{n,h,cu,ev}});
 const pd=document.getElementById("panduan");if(pd)pd.remove();
 el.innerHTML=`<div class="wrap">
 <div class="mgg">
  <div class="gb">
   <div class="gbh"><span class="gbk">Guru bertugas</span><span class="gbt">${esc(label)}</span></div>
   <h3>Minggu ${m[0]} <span>· ${cantik(mula)} hingga ${cantik(akhir)}</span></h3>
   ${k?`<p class="gbs">Kumpulan ${k}</p><ul class="gbl">${ahli.map((a,i)=>{const g=guruAda(a);return`<li><i>${esc(a.replace(/^(Pn|En|Cik)\.?\s+/i,"").charAt(0))}</i><span>${esc(a)}</span>${g?`<a href="/jadual/?guru=${esc(slug(g.n))}" aria-label="Jadual ${esc(a)}">Jadual</a>`:""}</li>`}).join("")}</ul>
   <div class="gbtg"><small>Tugas mingguan</small>${TUGAS.map(t=>`<span>${esc(t)}</span>`).join("")}</div>`
   :`<p class="gbs">Tiada kumpulan bertugas${cm?` · ${esc(cm[2])}`:""}</p><p class="gbn">Minggu ini ada cuti perayaan, jadi jadual guru bertugas tidak ditetapkan dalam buku pengurusan.</p>`}
   <div class="gbnav"><button type="button" data-d="-1" ${idx?"":"disabled"} aria-label="Minggu sebelum">‹</button><button type="button" data-d="0">Minggu ini</button><button type="button" data-d="1" ${idx<D.minggu.length-1?"":"disabled"} aria-label="Minggu seterusnya">›</button></div>
  </div>
  <div class="mgk"><div class="tm">
   <div class="tmh"><div><span class="kick">Takwim minggu ini</span><h3>Minggu ${m[0]} di sekolah<span class="dot">.</span></h3></div><a class="btn ghost" href="/jadual/">Jadual waktu</a></div>
   <div class="tmd">${hari.map(x=>`<div class="tmx${x.h===HARI_INI?" kini":""}${x.cu.length?" cuti":""}"><b>${x.n}<small>${cantik(x.h)}</small></b>${x.cu.map(c=>`<span class="ev" style="--u:${UNITW.Cuti}">${esc(c[2])}</span>`).join("")}${x.ev.map(a=>`<span class="ev" style="--u:${UNITW[a[3]]||"#6b6257"}"><em>${esc(a[3])}</em>${esc(a[2])}</span>`).join("")}${!x.cu.length&&!x.ev.length?'<span class="nil">Tiada acara</span>':""}</div>`).join("")}</div>
   <div class="tml">${Object.entries(UNITW).filter(([u])=>u!=="Cuti").map(([u,w])=>`<span style="--u:${w}">${u}</span>`).join("")}</div>
  </div><div class="pd-slot"></div></div>
 </div></div>`;
 if(pd)el.querySelector(".pd-slot").appendChild(pd);
 el.querySelectorAll(".gbnav button").forEach(b=>b.onclick=()=>{const d=+b.dataset.d;idx=d?Math.max(0,Math.min(D.minggu.length-1,idx+d)):indeksMinggu(HARI_INI);lukis()});
}
lukis();
/* untuk bahagian takwim utama: acara rasmi akan datang */
window.SKSM27.akanDatang=(n=8)=>D.acara.filter(a=>(a[1]||a[0])>=HARI_INI&&!/^Perjumpaan Kokurikulum|^Badan Beruniform|^Kelab dan Persatuan/.test(a[2])).slice(0,n).map(a=>[a[1]&&a[1]!==a[0]?`${cantik(a[0])} hingga ${cantik(a[1])}`:cantik(a[0]),a[2],a[3]]);
})();
