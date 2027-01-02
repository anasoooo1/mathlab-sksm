/* Pasang aplikasi (PWA) SK Seri Mendapat */
(()=>{"use strict";
if("serviceWorker" in navigator&&location.protocol==="https:")navigator.serviceWorker.register("/sw.js").catch(()=>{});
const ada=matchMedia("(display-mode: standalone)").matches||navigator.standalone;
if(ada)return;
const K="sksm-pasang-tutup",tutup=()=>{try{return +localStorage.getItem(K)||0}catch(e){return 0}};
if(Date.now()-tutup()<14*864e5)return;
const ios=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1);
const telefon=matchMedia("(max-width:759px)").matches;
let ev=null;
const css=`.pwa{position:fixed;left:12px;right:12px;bottom:calc(78px + env(safe-area-inset-bottom));z-index:60;max-width:460px;margin:0 auto;background:#1d1a16;color:#fff;border-radius:18px;padding:12px 12px 12px 14px;display:flex;gap:12px;align-items:center;box-shadow:0 14px 34px rgba(0,0,0,.28);font:600 14px/1.35 "Plus Jakarta Sans",system-ui,sans-serif;animation:pwaup .3s ease-out}
@keyframes pwaup{from{transform:translateY(20px);opacity:0}}
.pwa img{width:42px;height:42px;border-radius:11px;background:#f6f1e7;padding:3px}
.pwa div{flex:1}.pwa b{display:block;font-size:15px}.pwa small{color:#d9d2c6;font-weight:500}
.pwa .pa{border:0;background:#ffd84d;color:#1d1a16;font:800 14px inherit;font-family:inherit;border-radius:12px;padding:9px 14px;cursor:pointer}
.pwa .px{border:0;background:none;color:#d9d2c6;font-size:22px;line-height:1;cursor:pointer;padding:4px}
@media(min-width:760px){.pwa{bottom:20px;right:20px;left:auto}}`;
function tunjuk(iosMode){
 if(document.querySelector(".pwa"))return;
 const st=document.createElement("style");st.textContent=css;document.head.appendChild(st);
 const d=document.createElement("div");d.className="pwa";d.setAttribute("role","dialog");d.setAttribute("aria-label","Pasang aplikasi");
 d.innerHTML=`<img src="/gambar/ikon-192.png" alt=""><div><b>Pasang di telefon</b><small>${iosMode?"Tekan butang Kongsi di Safari, kemudian pilih Tambah ke Skrin Utama.":"Buka laman sekolah terus dari skrin utama, juga tanpa internet."}</small></div>${iosMode?"":'<button type="button" class="pa">Pasang</button>'}<button type="button" class="px" aria-label="Tutup">×</button>`;
 document.body.appendChild(d);
 d.querySelector(".px").onclick=()=>{try{localStorage.setItem(K,Date.now())}catch(e){}d.remove()};
 const p=d.querySelector(".pa");if(p)p.onclick=async()=>{if(!ev)return;ev.prompt();try{await ev.userChoice}catch(e){}ev=null;d.remove()};
}
addEventListener("beforeinstallprompt",e=>{e.preventDefault();ev=e;setTimeout(()=>tunjuk(false),4000)});
addEventListener("appinstalled",()=>{const d=document.querySelector(".pwa");if(d)d.remove()});
if(ios&&telefon)setTimeout(()=>tunjuk(true),5000);
window.SKSMPasang=()=>{if(ev){ev.prompt();return}tunjuk(ios)};
})();
