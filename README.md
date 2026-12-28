# Laman Panitia SK Seri Mendapat 2027

Laman panitia SK Seri Mendapat, Merlimau, Melaka, di skserimendapat.org.

## Kandungan
- `index.html`: halaman pilihan panitia (butang Matematik dan RBT). Pautan lama `/?guru` dan `/#...` dibawa ke `/matematik/`.
- `matematik/index.html`: MathSemenda, laman Panitia Matematik.
- `rbt/index.html`: RBT Semenda, laman Panitia Reka Bentuk dan Teknologi.
- `assets/site.css` dan `assets/site.js`: reka bentuk dan kod yang dikongsi oleh semua laman panitia. Ubah sekali, semua laman berubah.
- Tetapan setiap panitia (nama, Google Sheet, Web app Apps Script, kandungan asal, pasukan, DSKP/RPT asal) ada dalam `window.PANITIA` di bahagian bawah halaman panitia itu.
- `galeri.js`: senarai gambar dan catatan aktiviti Matematik (cara lama, pilihan).
- `gambar/`: logo, gambar pasukan (`gambar/pasukan/`) dan gambar aktiviti.
- `apps-script/Code.gs`: kod Google Apps Script untuk Ruang Guru.

## Tambah panitia baharu
1. Salin folder `rbt/` kepada nama baharu, contoh `sains/`.
2. Dalam `sains/index.html`, tukar teks halaman dan `window.PANITIA` (id, brand, panitia, subjek, kodKey, DEF, CREW, SUMBER).
3. Tambah satu kad dalam `index.html` di akar.
4. Untuk Ruang Guru, buat salinan Google Sheet panitia (Apps Script ikut sekali), Deploy Web app, kemudian isi `sheetId` dan `apiUrl`.

## Tambah gambar
1. Muat naik gambar ke folder `gambar/` (Add file > Upload files).
2. Sunting `galeri.js` dan tambah satu baris:
   `{ act: "klinik", src: "gambar/klinik-1.jpg", cap: "Kapsyen" },`

Jangan letak data murid dalam repository ini. Semua fail boleh dibaca oleh sesiapa.

## Kemas kini tanpa coding
Kandungan laman (tetapan, pasukan, program, acara, takwim, sasaran, pautan, galeri, catatan, penyokong, topik) dibaca dari Google Sheet panitia.
Ubah Sheet itu, dan laman akan menunjukkan perubahan apabila dibuka semula. Jika Sheet tidak dapat dibaca, laman memaparkan kandungan asal dalam `index.html`.
