/* Cerita lencana: setiap lambang dipaparkan satu demi satu, gaya slaid yang boleh dileret. */
(function(){
const box=document.getElementById("lstory");if(!box)return;
const O='stroke="#1d1a16" stroke-width="3" stroke-linejoin="round"';
const S=[
 {n:"SK Seri Mendapat",m:"Leret ke tepi atau tekan anak panah untuk mengenal setiap lambang.",w:"#1d1a16",penuh:1},
 {n:"Bulan sabit dan bintang",m:"Agama Islam sebagai agama Persekutuan dan asas pembentukan akhlak murid.",w:"#f2c94c",
  a:`<circle cx="100" cy="100" r="78" fill="#2f55b8" ${O}/><path d="M112 55 A52 52 0 1 0 112 145 A46 46 0 1 1 112 55 Z" fill="#f7e36b" ${O}/><path class="ls-kilau" d="M128 80 l7 15 16 2 -12 11 3 16 -14 -8 -14 8 3 -16 -12 -11 16 -2 Z" fill="#f7e36b" ${O}/>`},
 {n:"Merah",m:"Berani menghadapi cabaran dan sentiasa bersemangat.",w:"#d8432f",
  a:`<rect x="62" y="24" width="76" height="152" rx="6" fill="#e8322b" ${O}/><path d="M74 36 V162" stroke="#ff8a7a" stroke-width="8" stroke-linecap="round" opacity=".7"/>`},
 {n:"Biru",m:"Perpaduan dan keharmonian warga sekolah.",w:"#2f55b8",
  a:`<path d="M30 40 H120 V118 H30 Z" fill="#2f55b8" ${O}/><path d="M30 118 H120 V150 Q75 178 30 150 Z" fill="#fff" ${O}/><path d="M40 52 H108" stroke="#6f93ef" stroke-width="7" stroke-linecap="round" opacity=".8"/><path d="M130 160 Q150 170 178 150 V40 H130 Z" fill="#1c3b8f" ${O} opacity=".9"/>`},
 {n:"Buku terbuka",m:"Ilmu pengetahuan dan budaya suka membaca.",w:"#f5f1e6",
  a:`<circle cx="100" cy="100" r="78" fill="#27a24a" ${O}/><path d="M100 66 Q74 52 40 60 V138 Q74 130 100 144 Z" fill="#fff" ${O}/><path d="M100 66 Q126 52 160 60 V138 Q126 130 100 144 Z" fill="#fff" ${O}/><g class="ls-muka"><path d="M52 78 Q72 74 90 82 M52 92 Q72 88 90 96 M52 106 Q72 102 90 110" stroke="#9aa" stroke-width="3" fill="none"/><path d="M110 82 Q128 74 148 78 M110 96 Q128 88 148 92 M110 110 Q128 102 148 106" stroke="#9aa" stroke-width="3" fill="none"/></g>`},
 {n:"Gelang dan hijau",m:"Sukan, kesihatan dan kecergasan murid.",w:"#3fa45b",
  a:`<circle cx="100" cy="100" r="82" fill="#27a24a" ${O}/><g fill="none" stroke="#111" stroke-width="7"><circle class="ls-g" cx="58" cy="92" r="20"/><circle class="ls-g" cx="100" cy="92" r="20"/><circle class="ls-g" cx="142" cy="92" r="20"/><circle class="ls-g" cx="79" cy="114" r="20"/><circle class="ls-g" cx="121" cy="114" r="20"/></g>`},
 {n:"Rajin Usaha",m:"Moto sekolah: berusaha bersungguh-sungguh untuk berjaya.",w:"#ffe98a",
  a:`<path d="M12 84 L40 76 V124 L12 116 L24 100 Z M188 84 L160 76 V124 L188 116 L176 100 Z" fill="#e9e3d2" ${O}/><rect x="34" y="70" width="132" height="60" rx="6" fill="#fff" ${O}/><text x="100" y="106" text-anchor="middle" font-size="17" font-weight="800" font-family="Plus Jakarta Sans,system-ui,sans-serif" fill="#1d1a16">RAJIN USAHA</text>`}
];
const art=box.querySelector(".lsart"),tx=box.querySelector(".lstx"),dots=box.querySelector(".lsdots"),bg=box.querySelector(".lsbg"),pb=box.querySelector(".lsp"),frame=box.querySelector(".lsf");
const kurang=matchMedia("(prefers-reduced-motion: reduce)").matches;
let i=0,main=!kurang,t=null,mula=0;const LAMA=4800;
dots.innerHTML=S.map((x,k)=>`<button type="button" role="tab" aria-label="${x.n}"><i></i></button>`).join("");
function tunjuk(k,arah){
 i=(k+S.length)%S.length;const x=S[i];
 box.classList.toggle("penuh",!!x.penuh);box.dataset.arah=arah||"kanan";
 art.classList.remove("masuk");void art.offsetWidth;
 art.innerHTML=x.penuh?`<img src="/gambar/logo.png" alt="Lencana SK Seri Mendapat">`:`<svg viewBox="0 0 200 200">${x.a}</svg>`;
 art.classList.add("masuk");
 tx.querySelector("b").innerHTML=(x.penuh?"":`<i style="background:${x.w}"></i>`)+x.n;tx.querySelector("span").textContent=x.m;
 tx.classList.remove("masuk");void tx.offsetWidth;tx.classList.add("masuk");
 dots.querySelectorAll("button").forEach((d,k)=>{d.setAttribute("aria-selected",k===i);d.classList.toggle("on",k===i);d.classList.toggle("lalu",k<i)});
 mula=Date.now();jadual();
}
function jadual(){clearTimeout(t);box.style.setProperty("--lama",LAMA+"ms");box.classList.toggle("main",main);if(main)t=setTimeout(()=>tunjuk(i+1,"kanan"),LAMA)}
box.querySelector(".prev").onclick=()=>tunjuk(i-1,"kiri");
box.querySelector(".next").onclick=()=>tunjuk(i+1,"kanan");
dots.addEventListener("click",e=>{const b=e.target.closest("button");if(b){const k=[...dots.children].indexOf(b);tunjuk(k,k<i?"kiri":"kanan")}});
pb.onclick=()=>{main=!main;pb.textContent=main?"❚❚":"▶";pb.setAttribute("aria-label",main?"Jeda":"Main");jadual()};
frame.addEventListener("keydown",e=>{if(e.key==="ArrowRight")tunjuk(i+1,"kanan");if(e.key==="ArrowLeft")tunjuk(i-1,"kiri")});
let x0=null;frame.addEventListener("pointerdown",e=>{x0=e.clientX});frame.addEventListener("pointerup",e=>{if(x0==null)return;const dx=e.clientX-x0;x0=null;if(Math.abs(dx)>40)tunjuk(i+(dx<0?1:-1),dx<0?"kanan":"kiri")});
frame.addEventListener("mouseenter",()=>{if(main){clearTimeout(t);box.classList.add("tahan")}});
frame.addEventListener("mouseleave",()=>{box.classList.remove("tahan");if(main)jadual()});
// mula bila kelihatan
tunjuk(0);clearTimeout(t);
if("IntersectionObserver" in window){const io=new IntersectionObserver(es=>{es.forEach(e=>{if(e.isIntersecting){tunjuk(i);io.disconnect()}})},{threshold:.3});io.observe(box)}else jadual();
})();
