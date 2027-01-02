/* Kawan laman: figura asli yang bergerak, ada perasaan, dan boleh ditukar. Tiada watak berhak cipta. */
(function(){
if(window.__maskot)return;window.__maskot=1;
const KS="sksm-maskot",HS="sksm-maskot-sorok";
const MOOD=["gembira","sedih","marah","terkejut","mengantuk"];
const MLABEL={gembira:"Gembira",sedih:"Sedih",marah:"Marah",terkejut:"Terkejut",mengantuk:"Mengantuk"};
const F={
 oyen:{nama:"Oyen",ciri:"Kucing oren yang manja dan suka tidur",
  warna:"#f28c28",
  badan:`<g class="mk-ekor"><path d="M92 96 Q114 86 108 62" fill="none" stroke="#f28c28" stroke-width="9" stroke-linecap="round"/><path d="M108 66 Q110 60 107 56" stroke="#1d1a16" stroke-width="3" fill="none" stroke-linecap="round"/></g>
   <path d="M30 44 L36 14 L56 34 Z M90 44 L84 14 L64 34 Z" fill="#f28c28" stroke="#1d1a16" stroke-width="3" stroke-linejoin="round"/><path d="M36 38 L38 22 L49 33 Z M84 38 L82 22 L71 33 Z" fill="#ffb3c1"/>
   <circle cx="60" cy="64" r="36" fill="#f28c28" stroke="#1d1a16" stroke-width="3"/>
   <path d="M52 30 L54 40 M60 29 L60 40 M68 30 L66 40" stroke="#c85f0a" stroke-width="4" stroke-linecap="round"/>
   <ellipse cx="60" cy="76" rx="16" ry="11" fill="#fff3e0"/>
   <path d="M56 69 L64 69 L60 73 Z" fill="#ff6b8b" stroke="#1d1a16" stroke-width="1.5" stroke-linejoin="round"/>
   <path d="M24 70 L42 72 M24 78 L42 76 M96 70 L78 72 M96 78 L78 76" stroke="#1d1a16" stroke-width="1.6" stroke-linecap="round"/>`,
  ayat:{gembira:["Meow! Hari ni seronok!","Purrr... terima kasih datang!","Jom belajar, lepas tu main!"],sedih:["Ikan goreng saya dah habis...","Tiada siapa usap kepala saya hari ni..."],marah:["Hssss! Jangan tarik ekor saya!","Siapa duduk atas kusyen saya?!"],terkejut:["Meow?! Apa bunyi tu?","Eh! Ada tikus ke?"],mengantuk:["Zzz... lima minit lagi...","Tidur siang itu sunnah kucing..."]}},
 bolt:{nama:"Bolt",ciri:"Robot rajin yang suka mengira",
  warna:"#5b8def",
  badan:`<line x1="60" y1="26" x2="60" y2="12" stroke="#1d1a16" stroke-width="3"/><circle class="mk-lampu" cx="60" cy="10" r="6" fill="#ffd84d" stroke="#1d1a16" stroke-width="2.5"/>
   <rect x="20" y="52" width="10" height="22" rx="4" fill="#9fb4d9" stroke="#1d1a16" stroke-width="3"/><rect x="90" y="52" width="10" height="22" rx="4" fill="#9fb4d9" stroke="#1d1a16" stroke-width="3"/>
   <rect x="28" y="26" width="64" height="70" rx="18" fill="#cfdcf5" stroke="#1d1a16" stroke-width="3"/>
   <rect x="36" y="44" width="48" height="30" rx="10" fill="#1d2b4a"/>
   <circle cx="36" cy="34" r="2.5" fill="#1d1a16"/><circle cx="84" cy="34" r="2.5" fill="#1d1a16"/><circle cx="36" cy="88" r="2.5" fill="#1d1a16"/><circle cx="84" cy="88" r="2.5" fill="#1d1a16"/>`,
  mata:"#7fe3ff",kelip:"#1d2b4a",
  ayat:{gembira:["Bip bup! Semua sistem OK!","Kiraan saya: 100% semangat!","Sedia membantu, cikgu!"],sedih:["Bateri tinggal 3%... perlukan pelukan.","Skru saya hilang satu..."],marah:["RALAT! Siapa tekan butang merah?","Jangan tuang air atas saya!"],terkejut:["Memproses... memproses...","Data baharu dikesan!"],mengantuk:["Mod jimat tenaga diaktifkan...","Sedang mengecas... zzz"]}},
 hoot:{nama:"Cik Hoot",ciri:"Burung hantu bijak penjaga perpustakaan",
  warna:"#8b5e3c",
  badan:`<path d="M30 40 L26 18 L46 32 Z M90 40 L94 18 L74 32 Z" fill="#8b5e3c" stroke="#1d1a16" stroke-width="3" stroke-linejoin="round"/>
   <g class="mk-sayap"><ellipse cx="24" cy="76" rx="9" ry="20" fill="#6f4529" stroke="#1d1a16" stroke-width="3"/><ellipse cx="96" cy="76" rx="9" ry="20" fill="#6f4529" stroke="#1d1a16" stroke-width="3"/></g>
   <ellipse cx="60" cy="66" rx="36" ry="38" fill="#8b5e3c" stroke="#1d1a16" stroke-width="3"/>
   <ellipse cx="48" cy="58" rx="14" ry="14" fill="#f3e2c7"/><ellipse cx="72" cy="58" rx="14" ry="14" fill="#f3e2c7"/>
   <ellipse cx="60" cy="88" rx="16" ry="12" fill="#c49a6c"/><path d="M52 86 Q56 90 60 86 Q64 90 68 86" stroke="#6f4529" stroke-width="2" fill="none"/>
   <path d="M60 64 L55 70 L60 74 L65 70 Z" fill="#ffb02e" stroke="#1d1a16" stroke-width="1.8" stroke-linejoin="round"/>
   <path d="M34 24 L60 14 L86 24 L60 34 Z" fill="#1d1a16"/><rect x="50" y="24" width="20" height="8" fill="#1d1a16"/><path d="M84 24 L88 40" stroke="#ffd84d" stroke-width="2.5"/><circle cx="88" cy="41" r="3" fill="#ffd84d"/>`,
  mulut:88,kelip:"#f3e2c7",
  ayat:{gembira:["Hoo hoo! Ilmu itu pelita hidup.","Sudah baca buku hari ini?","Bijak bukan kerana pandai, tapi rajin."],sedih:["Buku saya basah kena hujan...","Perpustakaan sunyi hari ni..."],marah:["Shhh! Ini kawasan senyap!","Siapa koyakkan muka surat ni?!"],terkejut:["Hoo?! Dah pukul berapa ni?","Wah, buku baharu sampai!"],mengantuk:["Saya burung malam, siang saya tidur...","Hoo... hoo... zzz"]}},
 dino:{nama:"Dino",ciri:"Dinosaur kecil yang gila sukan",
  warna:"#3fae6a",
  badan:`<path d="M36 34 L42 20 L48 32 L54 16 L60 30 L66 16 L72 32 L78 20 L84 34" fill="#ffd84d" stroke="#1d1a16" stroke-width="3" stroke-linejoin="round"/>
   <g class="mk-ekor"><path d="M90 88 Q112 92 112 74" fill="none" stroke="#3fae6a" stroke-width="10" stroke-linecap="round"/></g>
   <rect x="24" y="30" width="72" height="72" rx="34" fill="#3fae6a" stroke="#1d1a16" stroke-width="3"/>
   <ellipse cx="60" cy="84" rx="22" ry="14" fill="#c7f0d3"/>
   <circle cx="40" cy="42" r="3" fill="#2d8550"/><circle cx="80" cy="40" r="4" fill="#2d8550"/><circle cx="72" cy="34" r="2.5" fill="#2d8550"/>
   <path d="M30 84 q-8 0 -8 6 M90 84 q8 0 8 6" stroke="#1d1a16" stroke-width="3" fill="none" stroke-linecap="round"/>`,
  ayat:{gembira:["RAWR! Jom bersukan!","Larian pagi, siapa ikut?","Dino sedia untuk Sukan Sekolah!"],sedih:["Tangan saya pendek, tak sampai rak...","Pasukan saya kalah tadi..."],marah:["RAAAWR! Siapa ambil bola saya?","Jangan potong barisan!"],terkejut:["Meteor?! Oh, kapal terbang rupanya.","Wisel dah bunyi ke?"],mengantuk:["Dino pun perlu rehat...","Lepas merentas desa, zzz..."]}},
 pipi:{nama:"Pipi",ciri:"Raksasa pi yang cinta nombor",
  warna:"#8a55c9",
  badan:`<g class="mk-pi"><path d="M44 18 H76 M52 18 V34 M68 18 Q68 30 74 34" stroke="#1d1a16" stroke-width="4" fill="none" stroke-linecap="round"/></g>
   <path d="M24 70 Q22 36 60 34 Q98 36 96 70 Q98 100 80 102 Q74 96 68 102 Q62 96 56 102 Q50 96 44 102 Q38 96 32 102 Q22 98 24 70 Z" fill="#a97be0" stroke="#1d1a16" stroke-width="3" stroke-linejoin="round"/>
   <text x="60" y="96" text-anchor="middle" font-size="12" font-weight="800" fill="#5b2f94" font-family="system-ui,sans-serif">3.14</text>
   <circle cx="36" cy="48" r="3" fill="#ffffff" opacity=".6"/>`,
  mulut:76,kelip:"#a97be0",
  ayat:{gembira:["3.14159... sedapnya nombor!","Matematik itu boleh!","Satu tambah satu, kita kawan!"],sedih:["Tiada siapa suka pecahan...","Saya tak rasional, tapi saya baik..."],marah:["Jangan bahagi dengan sifar!","Siapa tulis 2 + 2 = 5?!"],terkejut:["Wah, nombor perdana!","Sudut tegak! Tepat 90 darjah!"],mengantuk:["Kira biri-biri... 1, 2, 3...","Tak terhingga... zzz..."]}}
};
const ID=Object.keys(F);
function muka(f,m){
 const ey=58,mx=60,my=f.mulut||78,wh=f.mata?f.mata:"#fff";
 const ket=m==="mengantuk";
 let mata=ket?`<path d="M41 ${ey} Q48 ${ey+4} 55 ${ey} M65 ${ey} Q72 ${ey+4} 79 ${ey}" stroke="${f.mata||"#1d1a16"}" stroke-width="3" fill="none" stroke-linecap="round"/>`
  :`<g class="mk-mata"><ellipse cx="48" cy="${ey}" rx="${m==="terkejut"?8.5:7}" ry="${m==="terkejut"?9:7.5}" fill="${wh}" stroke="#1d1a16" stroke-width="2.2"/><ellipse cx="72" cy="${ey}" rx="${m==="terkejut"?8.5:7}" ry="${m==="terkejut"?9:7.5}" fill="${wh}" stroke="#1d1a16" stroke-width="2.2"/>
   <g class="mk-anak"><circle cx="48" cy="${ey}" r="${m==="terkejut"?2.4:3.4}" fill="#1d1a16"/><circle cx="72" cy="${ey}" r="${m==="terkejut"?2.4:3.4}" fill="#1d1a16"/><circle cx="49.3" cy="${ey-1.4}" r="1" fill="#fff"/><circle cx="73.3" cy="${ey-1.4}" r="1" fill="#fff"/></g>
   <g class="mk-kelip"><rect x="39" y="${ey-9}" width="18" height="18" fill="${f.kelip||f.warna}"/><rect x="63" y="${ey-9}" width="18" height="18" fill="${f.kelip||f.warna}"/></g></g>`;
 const kening={gembira:`M41 ${ey-12} Q48 ${ey-16} 55 ${ey-12} M65 ${ey-12} Q72 ${ey-16} 79 ${ey-12}`,sedih:`M42 ${ey-10} L54 ${ey-14} M78 ${ey-10} L66 ${ey-14}`,marah:`M41 ${ey-15} L55 ${ey-9} M79 ${ey-15} L65 ${ey-9}`,terkejut:`M41 ${ey-16} Q48 ${ey-20} 55 ${ey-16} M65 ${ey-16} Q72 ${ey-20} 79 ${ey-16}`,mengantuk:`M42 ${ey-10} L54 ${ey-10} M66 ${ey-10} L78 ${ey-10}`}[m];
 const mulut={gembira:`<path d="M${mx-9} ${my} Q${mx} ${my+11} ${mx+9} ${my} Z" fill="#7a1f2b" stroke="#1d1a16" stroke-width="2.2" stroke-linejoin="round"/><path d="M${mx-5} ${my+5} Q${mx} ${my+8} ${mx+5} ${my+5}" fill="#ff8fa3"/>`,
  sedih:`<path d="M${mx-8} ${my+6} Q${mx} ${my-2} ${mx+8} ${my+6}" fill="none" stroke="#1d1a16" stroke-width="2.6" stroke-linecap="round"/>`,
  marah:`<path d="M${mx-9} ${my+5} L${mx-4} ${my+1} L${mx} ${my+5} L${mx+4} ${my+1} L${mx+9} ${my+5}" fill="none" stroke="#1d1a16" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"/>`,
  terkejut:`<ellipse cx="${mx}" cy="${my+3}" rx="4.5" ry="6" fill="#7a1f2b" stroke="#1d1a16" stroke-width="2.2"/>`,
  mengantuk:`<path d="M${mx-5} ${my+3} Q${mx} ${my+6} ${mx+5} ${my+3}" fill="none" stroke="#1d1a16" stroke-width="2.4" stroke-linecap="round"/>`}[m];
 const extra={gembira:`<ellipse cx="36" cy="${ey+12}" rx="6" ry="3.5" fill="#ff7f9f" opacity=".55"/><ellipse cx="84" cy="${ey+12}" rx="6" ry="3.5" fill="#ff7f9f" opacity=".55"/>`,
  sedih:`<path class="mk-air" d="M42 ${ey+8} q-3 6 0 9 q3 -3 0 -9 Z" fill="#5bc0ff" stroke="#1d1a16" stroke-width="1"/>`,
  marah:`<path class="mk-urat" d="M84 ${ey-26} l4 4 m0 -4 l-4 4 M90 ${ey-24} l4 4" stroke="#e0513a" stroke-width="2.6" stroke-linecap="round"/>`,
  terkejut:`<path class="mk-peluh" d="M88 ${ey-14} q-3 5 0 8 q3 -3 0 -8 Z" fill="#8fd6ff" stroke="#1d1a16" stroke-width="1"/>`,
  mengantuk:`<g class="mk-zzz" font-family="system-ui,sans-serif" font-weight="800" fill="#1d1a16"><text x="88" y="30" font-size="11">z</text><text x="96" y="20" font-size="14">Z</text><text x="104" y="8" font-size="17">Z</text></g>`}[m];
 return `${mata}<path d="${kening}" stroke="#1d1a16" stroke-width="3" fill="none" stroke-linecap="round"/>${mulut}${extra}`;
}
function svg(id,m,cls){const f=F[id];return `<svg viewBox="-6 -6 132 124" class="${cls||""}" aria-hidden="true"><g class="mk-tubuh">${f.badan}${muka(f,m)}</g></svg>`}

const css=`
.mk{position:fixed;left:14px;bottom:14px;z-index:60;font-family:inherit;--mk:96px}
@media(max-width:759px){.mk.bn{bottom:calc(80px + env(safe-area-inset-bottom))}}
@media(max-width:700px){.mk{--mk:70px;left:8px}}
.mk-fig{width:var(--mk);height:var(--mk);border:0;background:none;padding:0;cursor:pointer;display:block;filter:drop-shadow(0 4px 0 rgba(29,26,22,.18));-webkit-tap-highlight-color:transparent}
.mk-fig svg{width:100%;height:100%;overflow:visible}
.mk-fig .mk-tubuh{transform-origin:60px 104px;animation:mkNafas 3.2s ease-in-out infinite}
.mk[data-m="gembira"] .mk-tubuh{animation:mkLompat 1.4s ease-in-out infinite}
.mk[data-m="marah"] .mk-tubuh{animation:mkGegar .35s linear infinite}
.mk[data-m="sedih"] .mk-tubuh{animation:mkSedih 3.6s ease-in-out infinite}
.mk[data-m="terkejut"] .mk-tubuh{animation:mkKejut .6s ease-out 1}
.mk[data-m="mengantuk"] .mk-tubuh{animation:mkLena 4s ease-in-out infinite}
.mk-kelip rect{transform:scaleY(0);transform-box:fill-box;transform-origin:center;animation:mkKelip 4.6s infinite}
.mk-anak{transition:transform .12s}
.mk-ekor{transform-origin:92px 96px;animation:mkEkor 1.6s ease-in-out infinite}
.mk[data-m="marah"] .mk-ekor{animation-duration:.4s}
.mk-sayap ellipse:first-child{transform-origin:30px 62px;animation:mkSayapK 1.2s ease-in-out infinite}
.mk-sayap ellipse:last-child{transform-origin:90px 62px;animation:mkSayapN 1.2s ease-in-out infinite}
.mk-lampu{animation:mkLampu 1.2s infinite}
.mk[data-m="marah"] .mk-lampu{fill:#e0513a}.mk[data-m="sedih"] .mk-lampu{fill:#5bc0ff}.mk[data-m="mengantuk"] .mk-lampu{fill:#888;animation:none}
.mk-pi{transform-origin:60px 26px;animation:mkPi 2.4s ease-in-out infinite}
.mk-air{animation:mkAir 1.8s ease-in infinite}
.mk-zzz text{animation:mkZ 2.4s ease-in-out infinite}.mk-zzz text:nth-child(2){animation-delay:.4s}.mk-zzz text:nth-child(3){animation-delay:.8s}
.mk-urat{animation:mkUrat .5s ease-in-out infinite alternate;transform-origin:90px 34px}
.mk-bual{position:absolute;left:calc(var(--mk) - 8px);bottom:calc(var(--mk) - 26px);background:#fffdf8;color:#1d1a16;border:2px solid #1d1a16;border-radius:16px 16px 16px 4px;padding:8px 12px;font-size:14px;font-weight:700;line-height:1.3;width:max-content;max-width:min(230px,60vw);box-shadow:0 3px 0 #1d1a16;opacity:0;transform:translateY(6px) scale(.96);transition:.22s;pointer-events:none}
.mk-bual.on{opacity:1;transform:none}
.mk-bual small{display:block;font-size:11px;font-weight:600;color:#6b6257;margin-bottom:2px}
.mk-panel{position:absolute;left:0;bottom:calc(var(--mk) + 10px);background:#fffdf8;color:#1d1a16;border:2px solid #1d1a16;border-radius:20px;box-shadow:0 5px 0 #1d1a16;padding:12px;width:min(300px,calc(100vw - 24px))}
.mk-panel[hidden]{display:none}
.mk-panel h4{margin:0 0 6px;font-size:13px;font-weight:800;color:#6b6257}
.mk-pilih{display:grid;grid-template-columns:repeat(5,1fr);gap:6px;margin-bottom:10px}
.mk-pilih button{border:2px solid #e5dccb;border-radius:14px;background:#fff;padding:2px;cursor:pointer;display:flex;flex-direction:column;align-items:center;font-size:10px;font-weight:800;color:#1d1a16}
.mk-pilih button[aria-pressed="true"]{border-color:#1d1a16;background:#fff6cc}
.mk-pilih svg{width:44px;height:44px}
.mk-rasa{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:10px}
.mk-rasa button{border:2px solid #1d1a16;border-radius:999px;background:#fff;padding:4px 10px;font-size:12px;font-weight:800;cursor:pointer;color:#1d1a16}
.mk-rasa button[aria-pressed="true"]{background:#1d1a16;color:#fff}
.mk-ciri{font-size:12px;color:#6b6257;margin:0 0 10px}
.mk-bawah{display:flex;justify-content:space-between;gap:8px}
.mk-bawah button{border:0;background:none;font-weight:800;font-size:13px;cursor:pointer;color:#9a4a1f;padding:4px}
.mk-kecil{width:44px;height:44px;border-radius:50%;border:2px solid #1d1a16;background:#fffdf8;box-shadow:0 3px 0 #1d1a16;padding:2px;cursor:pointer;display:none}
.mk-kecil svg{width:100%;height:100%}
.mk.sorok .mk-fig,.mk.sorok .mk-bual{display:none}.mk.sorok .mk-kecil{display:block}
@keyframes mkNafas{0%,100%{transform:scale(1,1)}50%{transform:scale(1.03,.97)}}
@keyframes mkLompat{0%,100%{transform:translateY(0) scale(1,1)}40%{transform:translateY(-10px) scale(.97,1.04)}60%{transform:translateY(0) scale(1.05,.95)}}
@keyframes mkGegar{0%,100%{transform:translateX(0)}25%{transform:translateX(-2px) rotate(-2deg)}75%{transform:translateX(2px) rotate(2deg)}}
@keyframes mkSedih{0%,100%{transform:translateY(3px) rotate(-2deg)}50%{transform:translateY(4px) rotate(2deg)}}
@keyframes mkKejut{0%{transform:translateY(0) scale(1)}30%{transform:translateY(-16px) scale(1.08)}100%{transform:none}}
@keyframes mkLena{0%,100%{transform:rotate(-4deg) translateY(2px)}50%{transform:rotate(4deg) translateY(2px)}}
@keyframes mkKelip{0%,93%,100%{transform:scaleY(0)}95%,97%{transform:scaleY(1)}}
@keyframes mkEkor{0%,100%{transform:rotate(-8deg)}50%{transform:rotate(10deg)}}
@keyframes mkSayapK{0%,100%{transform:rotate(0)}50%{transform:rotate(18deg)}}
@keyframes mkSayapN{0%,100%{transform:rotate(0)}50%{transform:rotate(-18deg)}}
@keyframes mkLampu{0%,100%{opacity:1}50%{opacity:.45}}
@keyframes mkPi{0%,100%{transform:rotate(-6deg)}50%{transform:rotate(6deg)}}
@keyframes mkAir{0%{transform:translateY(0);opacity:1}100%{transform:translateY(14px);opacity:0}}
@keyframes mkZ{0%,100%{opacity:.2;transform:translateY(2px)}50%{opacity:1;transform:translateY(-3px)}}
@keyframes mkUrat{to{transform:scale(1.2)}}
.mk.jalan .mk-tubuh{animation:mkJalan .42s ease-in-out infinite!important}
.mk.balik .mk-fig svg{transform:scaleX(-1)}
.mk.kanan .mk-bual{left:auto;right:calc(var(--mk) - 8px);border-radius:16px 16px 4px 16px}
.mk.kanan .mk-panel{left:auto;right:0}
.mk-tanya{position:absolute;left:calc(var(--mk) - 8px);bottom:calc(var(--mk) - 10px);background:#fffdf8;color:#1d1a16;border:2px solid #1d1a16;border-radius:16px;padding:10px 12px;box-shadow:0 3px 0 #1d1a16;width:max-content;max-width:min(250px,70vw);font-size:14px;font-weight:700}
.mk-tanya[hidden]{display:none}
.mk.kanan .mk-tanya{left:auto;right:calc(var(--mk) - 8px)}
.mk-tanya div{display:flex;gap:6px;margin-top:8px;flex-wrap:wrap}
.mk-tanya button{border:2px solid #1d1a16;border-radius:999px;padding:4px 10px;font-weight:800;font-size:12px;cursor:pointer;background:#fff;color:#1d1a16}
.mk-tanya button.utama{background:#e0513a;color:#fff;border-color:#e0513a}
.mk-kacau{border-top:1px dashed #e5dccb;padding-top:10px;margin-bottom:10px}
.mk-kacau p{margin:0 0 6px;font-size:12px;color:#6b6257}
.mk-kacau .mk-rasa{margin:0}
.mk-nota{position:fixed;z-index:59;width:170px;min-height:110px;background:#fff59d;color:#1d1a16;border:2px solid #1d1a16;box-shadow:3px 4px 0 rgba(29,26,22,.35);padding:22px 12px 12px;font:700 15px/1.35 "Plus Jakarta Sans",system-ui,sans-serif;transform:rotate(var(--r,-3deg));animation:mkNota .5s cubic-bezier(.3,1.6,.5,1)}
.mk-nota button{position:absolute;top:2px;right:4px;border:0;background:none;font-size:18px;font-weight:800;cursor:pointer;color:#1d1a16}
.mk-nota small{display:block;margin-top:8px;font-size:11px;color:#6b6257;font-weight:600}
.mk-tapak{position:fixed;z-index:58;width:14px;height:14px;pointer-events:none;opacity:.55;animation:mkTapak 4s forwards}
.mk-tapak svg{width:100%;height:100%}
.mk.kejar .mk-tubuh{animation:mkJalan .3s ease-in-out infinite!important}
body.mk-gegar{animation:mkGegarBadan .5s}
@keyframes mkNota{from{transform:scale(.2) rotate(40deg);opacity:0}}
@keyframes mkTapak{0%{opacity:.6}80%{opacity:.4}100%{opacity:0}}
@keyframes mkGegarBadan{0%,100%{transform:none}20%{transform:translateX(-4px)}40%{transform:translateX(4px)}60%{transform:translateX(-3px)}80%{transform:translateX(2px)}}
@keyframes mkJalan{0%,100%{transform:translateY(0) rotate(-6deg)}50%{transform:translateY(-6px) rotate(6deg)}}
@media (prefers-reduced-motion:reduce){.mk *{animation:none!important;transition:none!important}}
@media (prefers-reduced-motion:reduce){.mk{transition:none!important}}
.mk-fig{touch-action:none;user-select:none;-webkit-user-select:none}
.mk.angkat .mk-fig{cursor:grabbing;filter:drop-shadow(0 14px 8px rgba(29,26,22,.28))}
.mk.angkat .mk-tubuh{animation:mkAngkat .5s ease-in-out infinite!important}
.mk.sedia .mk-fig{transform:scale(1.08);transition:transform .15s}
@keyframes mkAngkat{0%,100%{transform:rotate(-8deg) translateY(-4px)}50%{transform:rotate(8deg) translateY(-8px)}}
@media print{.mk{display:none}}`;

let id=ID[0],m="gembira",tBual=null,tRawak=null,tLena=null,cucuk=[],kunciRasa=0;
try{const s=JSON.parse(localStorage.getItem(KS)||"null");if(s&&F[s.id])id=s.id}catch(e){}
const st=document.createElement("style");st.textContent=css;document.head.append(st);
const box=document.createElement("div");box.className="mk";box.setAttribute("data-m",m);
box.innerHTML=`<div class="mk-bual" role="status" aria-live="polite"></div><div class="mk-panel" hidden role="dialog" aria-label="Pilih kawan"></div><div class="mk-tanya" hidden role="dialog" aria-label="Kawan sedang mengacau"></div><button type="button" class="mk-fig" aria-label="Kawan laman. Tekan untuk tukar figura atau perasaan." aria-expanded="false"></button><button type="button" class="mk-kecil" aria-label="Tunjuk kawan laman"></button>`;
const tanya=box.querySelector(".mk-tanya"),fig=box.querySelector(".mk-fig"),bual=box.querySelector(".mk-bual"),panel=box.querySelector(".mk-panel"),kecil=box.querySelector(".mk-kecil");
function simpan(){try{localStorage.setItem(KS,JSON.stringify({id}))}catch(e){}}
function lukis(){box.setAttribute("data-m",m);fig.innerHTML=svg(id,m);kecil.innerHTML=svg(id,"gembira");if(!panel.hidden)lukisPanel()}
function cakap(teks,lama){if(!panel.hidden)return;const f=F[id];bual.innerHTML=`<small>${f.nama}</small>${teks}`;bual.classList.add("on");clearTimeout(tBual);tBual=setTimeout(()=>bual.classList.remove("on"),lama||3600)}
function ayat(){const a=F[id].ayat[m];return a[Math.floor(Math.random()*a.length)]}
function rasa(x,senyap,tetap){m=x;lukis();if(!senyap)cakap(ayat());if(tetap)kunciRasa=Date.now()+20000}
function lukisPanel(){
 const f=F[id];
 panel.innerHTML=`<h4>Pilih kawan</h4><div class="mk-pilih">${ID.map(k=>`<button type="button" data-id="${k}" aria-pressed="${k===id}" title="${F[k].nama}: ${F[k].ciri}">${svg(k,"gembira")}${F[k].nama}</button>`).join("")}</div>
 <p class="mk-ciri"><b>${f.nama}</b>: ${f.ciri}.</p><h4>Perasaan</h4><div class="mk-rasa">${MOOD.map(x=>`<button type="button" data-m="${x}" aria-pressed="${x===m}">${MLABEL[x]}</button>`).join("")}</div>
 <div class="mk-kacau"><h4>Mod kacau</h4><p>${kacauHidup()?"Hidup: "+f.nama+" akan mengusik cikgu semasa bekerja.":(rehatHingga()>Date.now()?"Berehat hingga "+new Date(rehatHingga()).toLocaleTimeString("ms-MY",{hour:"numeric",minute:"2-digit"})+".":"Mati: "+f.nama+" duduk diam.")}</p><div class="mk-rasa">${kacauHidup()?'<button type="button" data-a="henti">Berhenti kacau</button><button type="button" data-a="rehat">Rehat 30 minit</button>':'<button type="button" data-a="mula">Hidupkan kacau</button>'}</div></div>
 <div class="mk-bawah"><button type="button" data-a="sorok">Sorokkan</button><button type="button" data-a="tutup">Tutup</button></div>`;
}
function bukaPanel(v){panel.hidden=!v;if(v){bual.classList.remove("on");clearTimeout(tBual)}fig.setAttribute("aria-expanded",String(v));if(v)lukisPanel()}
// ---------- Tekan lama dan seret ke tempat lain ----------
let sr=null,abaiKlik=false,tRehatJalan=0;
const ANGKAT={oyen:"Meow! Turunkan saya!",bolt:"Mod terbang diaktifkan!",hoot:"Hoo! Saya boleh terbang sendiri...",dino:"RAWR! Tinggi sangat!",pipi:"Wah, koordinat baharu!"};
const LETAK={oyen:"Tempat baharu. Boleh tidur sini.",bolt:"Koordinat disimpan.",hoot:"Pemandangan bagus dari sini.",dino:"Dino suka tempat ni!",pipi:"Kedudukan tepat. Simetri!"};
fig.addEventListener("pointerdown",e=>{
 if(e.button!==0||sr)return;
 const r=box.getBoundingClientRect();
 sr={id:e.pointerId,x0:e.clientX,y0:e.clientY,dx:e.clientX-r.left,dy:r.bottom-e.clientY,aktif:false,t:setTimeout(()=>mulaAngkat(),320)};
 box.classList.add("sedia");
});
function mulaAngkat(){
 if(!sr||sr.aktif)return;sr.aktif=true;box.classList.remove("sedia");
 if(sedangKacau){sedangKacau=false;cancelAnimationFrame(rafK);box.classList.remove("kejar");tanya.hidden=true}
 bukaPanel(false);box.classList.remove("jalan","balik");box.style.transition="none";box.classList.add("angkat");
 try{fig.setPointerCapture(sr.id)}catch(e){}
 rasa("terkejut",true);cakap(ANGKAT[id]||"Wah!",2400);if(navigator.vibrate)try{navigator.vibrate(15)}catch(e){}
}
function gerakAngkat(x,y){
 const w=fig.offsetWidth||96;
 const L=Math.max(4,Math.min(x-sr.dx,innerWidth-w-4)),B=Math.max(8,Math.min(innerHeight-y-sr.dy,innerHeight-w-8));
 box.style.left=Math.round(L)+"px";box.style.bottom=Math.round(B)+"px";box.classList.toggle("kanan",L>innerWidth/2);
}
fig.addEventListener("pointermove",e=>{
 if(!sr||e.pointerId!==sr.id)return;
 if(!sr.aktif){if(Math.hypot(e.clientX-sr.x0,e.clientY-sr.y0)>10){clearTimeout(sr.t);mulaAngkat()}else return}
 e.preventDefault();gerakAngkat(e.clientX,e.clientY);
});
function habisAngkat(e){
 if(!sr||(e&&e.pointerId!==sr.id))return;
 clearTimeout(sr.t);box.classList.remove("sedia");
 if(sr.aktif){
  abaiKlik=true;setTimeout(()=>{abaiKlik=false},400);
  box.classList.remove("angkat");box.style.transition="";
  const r=box.getBoundingClientRect();
  try{sessionStorage.setItem("sksm-maskot-x",String(Math.round(r.left)));sessionStorage.setItem("sksm-maskot-b",String(Math.round(innerHeight-r.bottom)))}catch(err){}
  tRehatJalan=Date.now()+60000;rasa("gembira",true,true);cakap(LETAK[id]||"Terima kasih!",2600);
 }
 sr=null;
}
fig.addEventListener("pointerup",habisAngkat);fig.addEventListener("pointercancel",habisAngkat);
fig.addEventListener("contextmenu",e=>{if(sr)e.preventDefault()});
fig.addEventListener("click",e=>{
 if(abaiKlik){e.preventDefault();e.stopImmediatePropagation();return}
 if(sedangKacau){tanyaKacau();return}
 const now=Date.now();cucuk=cucuk.filter(t=>now-t<1500);cucuk.push(now);
 if(cucuk.length>=4){cucuk=[];bukaPanel(false);rasa("marah",false,true);return}
 if(m==="mengantuk"){rasa("terkejut");setTimeout(()=>rasa("gembira",true),1400);return}
 bukaPanel(panel.hidden);if(panel.hidden)cakap(ayat(),2600);
});
panel.addEventListener("click",e=>{
 const b=e.target.closest("button");if(!b)return;
 if(b.dataset.id){id=b.dataset.id;simpan();lukis()}
 else if(b.dataset.m){rasa(b.dataset.m,true,true)}
 else if(b.dataset.a==="sorok"){bukaPanel(false);box.classList.add("sorok");try{localStorage.setItem(HS,"1")}catch(e){}}
 else if(b.dataset.a==="henti"){setKacau("0");lukisPanel();}
 else if(b.dataset.a==="mula"){setKacau("1");lukisPanel();}
 else if(b.dataset.a==="rehat"){rehat(30);lukisPanel();}
 else if(b.dataset.a==="tutup"){bukaPanel(false);cakap((m==="gembira"?"Hai! Saya "+F[id].nama+". ":"")+ayat(),4000)}
});
kecil.addEventListener("click",()=>{box.classList.remove("sorok");try{localStorage.removeItem(HS)}catch(e){}rasa("gembira")});
document.addEventListener("click",e=>{if(!box.contains(e.target)&&!panel.hidden){bukaPanel(false);cakap(ayat(),3000)}});
document.addEventListener("keydown",e=>{if(e.key==="Escape"){if(!panel.hidden)bukaPanel(false);if(sedangKacau)tamatKacau()}});
// Mata ikut kursor
let raf=0;document.addEventListener("pointermove",e=>{if(raf||m==="mengantuk"||box.classList.contains("sorok"))return;raf=requestAnimationFrame(()=>{raf=0;const r=fig.getBoundingClientRect();const dx=e.clientX-(r.left+r.width/2),dy=e.clientY-(r.top+r.height*.45),d=Math.hypot(dx,dy)||1;const a=fig.querySelector(".mk-anak");if(a)a.style.transform=`translate(${(dx/d*2.6).toFixed(2)}px,${(dy/d*2.6).toFixed(2)}px)`});segar()},{passive:true});
// Perasaan hidup: mengantuk bila lama tiada aktiviti, terkejut bila skrol laju, berubah sendiri sekali-sekala
function segar(){clearTimeout(tLena);if(m==="mengantuk"&&Date.now()>kunciRasa)rasa("gembira",true);tLena=setTimeout(()=>{if(Date.now()>kunciRasa)rasa("mengantuk")},45000)}
let yL=scrollY,tS=0;addEventListener("scroll",()=>{const dy=Math.abs(scrollY-yL);yL=scrollY;segar();if(dy>260&&Date.now()>tS&&Date.now()>kunciRasa&&!box.classList.contains("sorok")){tS=Date.now()+8000;const lama=m;rasa("terkejut");setTimeout(()=>{if(m==="terkejut")rasa(lama==="mengantuk"?"gembira":lama,true)},1800)}},{passive:true});
document.addEventListener("keydown",segar);
tRawak=setInterval(()=>{if(document.hidden||Date.now()<kunciRasa||!panel.hidden||box.classList.contains("sorok")||m==="mengantuk")return;const p=Math.random();rasa(p<.55?"gembira":p<.7?"sedih":p<.82?"terkejut":"marah",Math.random()<.4);setTimeout(()=>{if(Date.now()>kunciRasa&&m!=="mengantuk")rasa("gembira",true)},5000)},26000);
// Berjalan sendiri di bahagian bawah skrin
const kurangGerak=matchMedia("(prefers-reduced-motion: reduce)").matches;let tJalan=null;
const JALAN={oyen:["Jalan-jalan cari ikan...","Meow, tempat ni lebih cerah."],bolt:["Bergerak ke koordinat baharu.","Bip, roda saya laju!"],hoot:["Meronda perpustakaan...","Hoo, nak tengok sebelah sana."],dino:["Pemanasan badan dulu!","Lari, lari, lari!"],pipi:["Mengukur jarak... 3.14 langkah!","Jom cari nombor tersembunyi."]};
function hadX(){const w=box.querySelector(".mk-fig").offsetWidth||96;return Math.max(8,innerWidth-w-84)}
function letak(x,animasi){box.style.left=Math.round(Math.min(Math.max(8,x),hadX()))+"px";box.classList.toggle("kanan",x>innerWidth/2)}
function jalan(){
 clearTimeout(tJalan);tJalan=setTimeout(jalan,18000+Math.random()*20000);
 if(kurangGerak||document.hidden||sedangKacau||sr||Date.now()<tRehatJalan||box.classList.contains("sorok")||!panel.hidden||m==="mengantuk"||m==="marah")return;
 const x0=box.getBoundingClientRect().left,x1=8+Math.random()*(hadX()-8),jarak=Math.abs(x1-x0);if(jarak<60)return;
 const saat=Math.min(7,Math.max(1.6,jarak/70));
 box.classList.toggle("balik",x1>x0&&id!=="pipi");box.classList.add("jalan");box.style.transition=`left ${saat}s linear`;
 if(Math.random()<.45){const a=JALAN[id];cakap(a[Math.floor(Math.random()*a.length)],2400)}
 letak(x1);
 setTimeout(()=>{box.classList.remove("jalan","balik");box.style.transition="";try{sessionStorage.setItem("sksm-maskot-x",String(Math.round(x1)))}catch(e){}},saat*1000);
}
addEventListener("resize",()=>letak(box.getBoundingClientRect().left));
// ---------- Mod kacau: figura mengusik semasa cikgu bekerja ----------
const KK="sksm-maskot-kacau",KR="sksm-maskot-rehat";
const halamanKerja=/^\/saya\//.test(location.pathname)||/[?&]guru\b/.test(location.search);
function kacauTetapan(){try{return localStorage.getItem(KK)}catch(e){return null}}
function rehatHingga(){try{return +localStorage.getItem(KR)||0}catch(e){return 0}}
function kacauHidup(){const t=kacauTetapan();const on=t==="1"||(t===null&&halamanKerja);return on&&rehatHingga()<Date.now()}
function setKacau(v){try{localStorage.setItem(KK,v);localStorage.removeItem(KR)}catch(e){}if(v==="0"){tamatKacau();cakap("Baiklah... saya duduk diam. Tekan saya kalau rindu.",3600)}else{cakap("Hehe. Bersedialah!",2600);jadualKacau(8000)}}
function rehat(min){try{localStorage.setItem(KR,String(Date.now()+min*60000))}catch(e){}tamatKacau();cakap("Saya rehat "+min+" minit. Lepas tu saya datang balik!",3600);jadualKacau(min*60000+2000)}
let sedangKacau=false,tKacau=null,rafK=0,tuju={x:0,y:0};
const NOTA=["Dah minum air hari ni?","Rehat mata 20 saat. Pandang jauh!","Senyum sikit, cikgu!","Jangan lupa tanda siap!","Saya lapar... ada biskut?","Regang badan kejap, jom!","Kerja banyak? Satu-satu dulu.","Hari ni hebat. Esok lagi hebat!","Dah semak RPH esok?","Siapa makan kuih saya?!"];
const KATA={oyen:{kejar:"Tikus! Eh, tetikus!",duduk:"Saya nak tidur atas kerja cikgu.",nota:"Nah, surat cinta daripada Oyen.",gegar:"Meow! Saya tolak meja!",taip:"Tulis apa tu? Nak tengok!"},
 bolt:{kejar:"Sasaran dikesan: tetikus.",duduk:"Memasang kem di tengah skrin.",nota:"Mencetak nota penting...",gegar:"Gegaran 2.0 skala Bolt!",taip:"Mengimbas ketikan... 97% typo."},
 hoot:{kejar:"Hoo! Nak ikut cikgu.",duduk:"Saya jaga halaman ini. Shhh.",nota:"Nota kecil untuk cikgu bijak.",gegar:"Hoo! Siapa hentak rak buku?",taip:"Ejaan itu betul ke?"},
 dino:{kejar:"Kejar! Siapa lambat, dia kalah!",duduk:"Dino berehat di sini. RAWR.",nota:"Surat daripada Dino. Jangan gigit.",gegar:"RAWR! Gempa Dino!",taip:"Taip laju lagi! Lumba dengan saya!"},
 pipi:{kejar:"Jarak ke tetikus: π sentimeter.",duduk:"Saya duduk tepat di tengah. Simetri!",nota:"Nota: 1 + 1 = kawan.",gegar:"Bergetar seperti graf sinus!",taip:"Ada nombor dalam ayat tu?"}};
function kata(k){return (KATA[id]||KATA.oyen)[k]}
function jadualKacau(ms){clearTimeout(tKacau);tKacau=setTimeout(kacau,ms==null?(25000+Math.random()*30000):ms)}
function bolehKacau(){return kacauHidup()&&!sr&&Date.now()>tRehatJalan&&!kurangGerak&&!document.hidden&&!box.classList.contains("sorok")&&panel.hidden&&tanya.hidden&&!sedangKacau}
function pindah(x,yBawah,saat){box.style.transition=`left ${saat}s ease-in-out,bottom ${saat}s ease-in-out`;box.style.left=Math.round(Math.max(4,Math.min(x,innerWidth-(fig.offsetWidth||96)-4)))+"px";box.style.bottom=Math.round(Math.max(8,Math.min(yBawah,innerHeight-(fig.offsetHeight||96)-70)))+"px";box.classList.toggle("kanan",x>innerWidth/2)}
function balikBawah(){try{sessionStorage.removeItem("sksm-maskot-b")}catch(e){}const x=box.getBoundingClientRect().left;box.classList.add("jalan");pindah(x,14,1.6);setTimeout(()=>{box.classList.remove("jalan","kejar");box.style.transition="";box.style.bottom="";},1700)}
function tapak(x,y){const t=document.createElement("span");t.className="mk-tapak";t.style.left=x+"px";t.style.top=y+"px";t.innerHTML='<svg viewBox="0 0 20 20"><ellipse cx="10" cy="13" rx="5" ry="4" fill="#6b4a2f"/><circle cx="4" cy="7" r="2.2" fill="#6b4a2f"/><circle cx="9" cy="4" r="2.2" fill="#6b4a2f"/><circle cx="15" cy="6" r="2.2" fill="#6b4a2f"/></svg>';document.body.append(t);setTimeout(()=>t.remove(),4100)}
function tamatKacau(){if(!sedangKacau)return;sedangKacau=false;cancelAnimationFrame(rafK);box.classList.remove("kejar");tanya.hidden=true;balikBawah();rasa("gembira",true)}
function kejar(){ // kejar kursor selama 6 saat, tinggalkan tapak
 rasa("gembira",true);cakap(kata("kejar"),2600);box.classList.add("kejar");box.style.transition="none";
 const w=fig.offsetWidth||96,mula=Date.now();let r=box.getBoundingClientRect(),x=r.left,yb=innerHeight-r.bottom,lastT=0;
 (function langkah(){if(!sedangKacau)return;const tx=tuju.x-w/2,tyb=innerHeight-tuju.y-w*.2;x+=(tx-x)*.045;yb+=(tyb-yb)*.045;box.style.left=Math.round(Math.max(4,Math.min(x,innerWidth-w-4)))+"px";box.style.bottom=Math.round(Math.max(8,Math.min(yb,innerHeight-w-70)))+"px";box.classList.toggle("balik",tx>x&&id!=="pipi");
  if(Date.now()-lastT>260){lastT=Date.now();tapak(x+w/2,innerHeight-yb-8)}
  if(Date.now()-mula<6500)rafK=requestAnimationFrame(langkah);else{cakap("Hehe, penat!",2000);setTimeout(selesai,800)}})();
}
function duduk(){ // duduk di tengah skrin sehingga dihalau
 const w=fig.offsetWidth||96;box.classList.add("jalan");pindah(innerWidth/2-w/2,innerHeight/2-w/2,2.4);
 setTimeout(()=>{box.classList.remove("jalan");rasa("mengantuk",true);cakap(kata("duduk")+" Tekan saya untuk halau.",5000)},2500);
 setTimeout(()=>{if(sedangKacau)selesai()},22000);
}
function nota(){ // bawa nota kuning ke skrin
 const w=fig.offsetWidth||96,nx=60+Math.random()*(innerWidth-300),ny=90+Math.random()*(innerHeight-300);
 box.classList.add("jalan");pindah(nx-w+20,innerHeight-ny-140,2.2);
 setTimeout(()=>{box.classList.remove("jalan");if(!sedangKacau)return;if(document.querySelectorAll(".mk-nota").length>=3)document.querySelector(".mk-nota").remove();
  const n=document.createElement("div");n.className="mk-nota";n.style.left=Math.round(nx)+"px";n.style.top=Math.round(ny)+"px";n.style.setProperty("--r",(Math.random()*8-4).toFixed(1)+"deg");
  n.innerHTML=`<button type="button" aria-label="Buang nota">×</button>${NOTA[Math.floor(Math.random()*NOTA.length)]}<small>daripada ${F[id].nama}</small>`;n.querySelector("button").onclick=()=>n.remove();document.body.append(n);
  rasa("gembira",true);cakap(kata("nota"),2800);setTimeout(selesai,2600)},2300);
}
function gegar(){rasa("marah",true);cakap(kata("gegar"),2400);document.body.classList.add("mk-gegar");setTimeout(()=>document.body.classList.remove("mk-gegar"),520);setTimeout(selesai,2200)}
function selesai(){if(!sedangKacau)return;sedangKacau=false;tanya.hidden=true;balikBawah();setTimeout(()=>rasa("gembira",true),1700);jadualKacau()}
function kacau(){
 if(!bolehKacau()){jadualKacau(kacauHidup()?15000:60000);return}
 sedangKacau=true;clearTimeout(tJalan);const p=Math.random();
 if(p<.3)kejar();else if(p<.55)nota();else if(p<.8)duduk();else gegar();
}
function tanyaKacau(){
 cancelAnimationFrame(rafK);box.classList.remove("kejar","jalan");box.style.transition="";
 tanya.innerHTML=`Alamak, kantoi! Nak saya berhenti kacau?<div><button type="button" class="utama" data-k="henti">Berhenti kacau</button><button type="button" data-k="rehat">Rehat 30 minit</button><button type="button" data-k="terus">Teruskan</button></div>`;
 bual.classList.remove("on");tanya.hidden=false;rasa("terkejut",true);
}
tanya.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;const k=b.dataset.k;tanya.hidden=true;
 if(k==="henti"){sedangKacau=false;setKacau("0");balikBawah()}else if(k==="rehat"){sedangKacau=false;rehat(30);balikBawah()}else{sedangKacau=false;cakap("Yeay! Saya sambung main.",2200);balikBawah();jadualKacau()}});
document.addEventListener("pointermove",e=>{tuju.x=e.clientX;tuju.y=e.clientY},{passive:true});
// Komen kecil bila cikgu menaip lama (tidak mengubah apa-apa teks)
let taipN=0,taipT=0;document.addEventListener("input",e=>{if(!kacauHidup()||sedangKacau||!e.target.matches("textarea,input[type=text],input:not([type])"))return;taipN++;if(taipN>60&&Date.now()>taipT){taipN=0;taipT=Date.now()+90000;rasa("terkejut",true);cakap(kata("taip"),2600);setTimeout(()=>rasa("gembira",true),2600)}},true);
function pasang(){document.body.append(box);if(document.querySelector(".bnav"))box.classList.add("bn");try{if(localStorage.getItem(HS))box.classList.add("sorok")}catch(e){}lukis();segar();let x0=14;try{x0=+sessionStorage.getItem("sksm-maskot-x")||14;const b0=+sessionStorage.getItem("sksm-maskot-b");if(b0>20)box.style.bottom=Math.min(b0,innerHeight-120)+"px"}catch(e){}letak(x0);tJalan=setTimeout(jalan,7000);jadualKacau(halamanKerja?20000:null);if(!box.classList.contains("sorok"))setTimeout(()=>cakap(F[id].ayat.gembira[0],3200),1800)}
if(document.body)pasang();else document.addEventListener("DOMContentLoaded",pasang);
window.SKSMKawan={kacau:()=>{try{localStorage.setItem(KK,"1")}catch(e){}sedangKacau=false;kacau()},tukar:k=>{if(F[k]){id=k;simpan();lukis()}},rasa:x=>MOOD.includes(x)&&rasa(x,false,true),senarai:ID};
})();
