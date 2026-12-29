# Laman Panitia SK Seri Mendapat 2027

Laman panitia SK Seri Mendapat, Merlimau, Melaka, di skserimendapat.org.

## Kandungan
- `index.html` + `assets/sekolah.css` + `assets/sekolah.js`: laman utama sekolah. Tab unit (Pend. Khas, HEM, Utama, Kurikulum, Kokurikulum) menukar warna, barisan pentadbir dan Ruang Guru unit itu. Bahagian Utama: media sosial, latar belakang, sejarah (gambar dalam `gambar/sejarah/`), lencana, moto/visi/misi, berita, takwim, ibu bapa, pencapaian, peta sekolah, lagu (`media/`), Ruang Panitia dan hubungi. Pentadbir, kelas, enrolmen, unit kokurikulum, peta, lagu dan alat guru disetkan dalam `D0` di atas `assets/sekolah.js`; untuk gambar sebenar pentadbir, letak fail dalam `gambar/pentadbir/` dan isi `foto`. Alat Ruang Guru ialah versi contoh: kod DEMO, rekod disimpan dalam peranti (localStorage) sahaja, belum ke Sheet. Berita, Takwim, Acara, IbuBapa, Soalan, Pencapaian dan Pautan datang dari Google Sheet "Laman SK Seri Mendapat · Kandungan Laman Utama 2027" (sheetId dalam `window.SEKOLAH`); jika tidak dapat dibaca, `window.SEKOLAH.DEF` dipaparkan. Pautan lama `/?guru` dan `/#...` yang tidak dikenali dibawa ke `/matematik/`.
- `matematik/index.html`: MathSemenda, laman Panitia Matematik.
- `rbt/index.html`: RBT Semenda, laman Panitia Reka Bentuk dan Teknologi.
- `bahasa/`, `pjk/`, `sejarah/`, `muzik/`, `pendidikan-islam/`: laman Panitia Bahasa, PJK, Sejarah, Muzik dan Pendidikan Islam (29 Dis 2026). Kandungan contoh sahaja; belum ada Sheet, Web app, pasukan atau DSKP/RPT.
- `assets/site.css` dan `assets/site.js`: reka bentuk dan kod yang dikongsi oleh semua laman panitia. Ubah sekali, semua laman berubah.
- Tetapan setiap panitia (nama, Google Sheet, Web app Apps Script, kandungan asal, pasukan, DSKP/RPT asal) ada dalam `window.PANITIA` di bahagian bawah halaman panitia itu.
- `galeri.js`: senarai gambar dan catatan aktiviti Matematik (cara lama, pilihan).
- `gambar/`: logo, gambar pasukan (`gambar/pasukan/`) dan gambar aktiviti.
- `apps-script/Code.gs`: kod Google Apps Script untuk Ruang Guru.

## Bengkel RBT (laman /rbt/ sahaja)
- Tempahan bengkel disimpan dalam tab Tempahan, dan murid bertugas dalam tab Bertugas, dalam Sheet RBT. Kedua-dua tab dibuat sendiri pada penggunaan pertama.
- Slot masa boleh diubah dengan menambah baris "Slot bengkel" dalam tab Tetapan, contoh: 7.30 - 8.30; 8.30 - 9.30; 9.30 - 10.30
- Kod bengkel ada dalam assets/site.js dan hanya berjalan pada laman yang ada bahagian #bengkel.
- Nota: build.py lama tidak lagi digunakan; ubah fail terus.
- Selepas mengubah assets/site.css atau site.js, tukar nombor ?v= pada pautan fail itu dalam setiap laman panitia, supaya pelayar mengambil versi baharu.

## Pinjaman alatan dengan QR (laman /rbt/ sahaja)
- Alatan disimpan dalam tab Alatan (ID, Nama alatan, Kategori, Kuantiti, Lokasi, Gambar) dan rekod pinjaman dalam tab Pinjaman.
- Tambah alatan melalui Ruang Guru (Tambah alatan) atau taip terus dalam tab Alatan, kemudian jalankan menu 4 dalam Sheet supaya baris baharu diberi kod.
- Setiap label QR membuka skserimendapat.org/rbt/?alat=KOD, yang terus membuka borang pinjam atau pulang untuk alatan itu.
- Pustaka QR: assets/qrcode.js (Kazuhiko Arase, lesen MIT), dimuatkan hanya semasa mencetak label.

## Tambah panitia baharu
1. Salin folder `rbt/` kepada nama baharu, contoh `sains/`.
2. Dalam `sains/index.html`, tukar teks halaman dan `window.PANITIA` (id, brand, panitia, subjek, kodKey, DEF, CREW, SUMBER).
3. Tambah satu kad `.pan` dalam bahagian Ruang Panitia dan satu pautan dalam menu `index.html` di akar.
4. Untuk Ruang Guru, buat salinan Google Sheet panitia (Apps Script ikut sekali), Deploy Web app, kemudian isi `sheetId` dan `apiUrl`.

## Tambah gambar
1. Muat naik gambar ke folder `gambar/` (Add file > Upload files).
2. Sunting `galeri.js` dan tambah satu baris:
   `{ act: "klinik", src: "gambar/klinik-1.jpg", cap: "Kapsyen" },`

Jangan letak data murid dalam repository ini. Semua fail boleh dibaca oleh sesiapa.

## Kemas kini tanpa coding
Kandungan laman (tetapan, pasukan, program, acara, takwim, sasaran, pautan, galeri, catatan, penyokong, topik) dibaca dari Google Sheet panitia.
Ubah Sheet itu, dan laman akan menunjukkan perubahan apabila dibuka semula. Jika Sheet tidak dapat dibaca, laman memaparkan kandungan asal dalam `index.html`.
