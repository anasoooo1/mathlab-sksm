# MathSemenda · Panitia Matematik SK Seri Mendapat 2027

Laman Panitia Matematik SK Seri Mendapat, Merlimau, Melaka.

## Kandungan
- `index.html`: laman utama (pasukan, program, takwim, galeri, dashboard, pencapaian)
- `galeri.js`: senarai gambar dan catatan aktiviti
- `gambar/`: fail gambar aktiviti

## Tambah gambar
1. Muat naik gambar ke folder `gambar/` (Add file > Upload files).
2. Sunting `galeri.js` dan tambah satu baris:
   `{ act: "klinik", src: "gambar/klinik-1.jpg", cap: "Kapsyen" },`

Jangan letak data murid dalam repository ini. Semua fail boleh dibaca oleh sesiapa.

## Kemas kini tanpa coding
Kandungan laman (tetapan, pasukan, program, acara, takwim, sasaran, pautan, galeri, catatan, penyokong, topik) dibaca dari Google Sheet panitia.
Ubah Sheet itu, dan laman akan menunjukkan perubahan apabila dibuka semula. Jika Sheet tidak dapat dibaca, laman memaparkan kandungan asal dalam `index.html`.
