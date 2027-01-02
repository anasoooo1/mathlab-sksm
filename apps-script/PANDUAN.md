# Sambungkan perkhidmatan muat naik MathSemenda

Perkhidmatan ini membolehkan guru memuat naik gambar, mengisi OPR, menambah DSKP/RPT/bahan dan aktiviti takwim terus dari laman. Ia berjalan percuma dalam akaun Google pemilik Sheet.

1. Buka Sheet "MathSemenda SK Seri Mendapat · Kandungan Laman 2027".
2. Menu **Sambungan (Extensions) > Apps Script**.
3. Padam kod sedia ada, tampal semua kod dari `Code.gs`, tekan **Simpan**.
4. Kembali ke Sheet dan muat semula. Menu **MathSemenda** akan muncul.
5. **MathSemenda > 1. Sediakan Sheet dan folder**. Benarkan akses apabila diminta.
6. **MathSemenda > 2. Jana kod guru**. Catat kod dan beri setiap guru kod mereka sendiri.
7. Dalam Apps Script: **Deploy > New deployment > Web app**. Execute as: **Me**. Who has access: **Anyone**. Tekan **Deploy** dan salin **Web app URL**.
8. Masukkan URL itu dalam `index.html` pada baris `const API_URL=""`. (Sudah dimasukkan, 28 Dis 2026.)

Gambar dan fail yang dimuat naik disimpan dalam folder Drive "MathSemenda Gambar" dan "MathSemenda Sumber", dan boleh dilihat oleh sesiapa yang ada pautannya, kerana laman perlu memaparkannya.

## Draf OPR dengan AI (pilihan)

Tanpa langkah ini, butang "Jana draf OPR dengan AI" masih mengisi draf asas daripada templat.

1. Dapatkan kunci API Gemini percuma di https://aistudio.google.com/apikey (log masuk dengan akaun Google, tekan Create API key).
2. Dalam Apps Script: ikon gear **Project Settings > Script Properties > Add script property**. Nama: `GEMINI_KEY`. Nilai: tampal kunci itu. Simpan. Jangan kongsi kunci ini dengan sesiapa.
3. Jalankan fungsi **ujiAI** dari editor dan benarkan akses baharu. Log akan menulis "AI berfungsi".
4. **Deploy > Manage deployments >** ikon pensel **> Version: New version > Deploy**.

Untuk menukar model, tambah property `GEMINI_MODEL` (lalai: `gemini-flash-latest`). Jangan masukkan nama murid dalam catatan, kerana catatan dihantar ke Google untuk dijana.

## Kemas kini keselamatan (29 Dis 2026)
- Web app kini hanya menghantar tab yang laman perlukan: Tetapan, Pasukan, Program, Acara, Takwim, Sasaran, Statistik, Pautan, Galeri, Catatan, Penyokong, Topik, OPR, Sumber, Pencapaian, Tempahan, Bertugas, Alatan dan Pinjaman. Tab lain dalam Sheet tidak lagi boleh dibaca melalui pautan Web app.
- Lajur yang tajuknya bermula dengan `_` atau mengandungi perkataan "dalaman" tidak dihantar. Baris Tetapan yang bermula dengan `_` atau menyebut kunci, key, kata laluan atau token juga disembunyikan.
- Selepas 8 kod salah untuk nama yang sama, atau 40 kod salah keseluruhan, dalam 15 minit, semakan kod disekat selama 15 minit.
- Untuk memakai kod ini: tampal semula Code.gs, Simpan, kemudian Deploy > Manage deployments > pensel > Version: New version > Deploy. Pautan Web app kekal sama.
- Jana kod guru baharu (menu 2) jika kod lama pernah dikongsi di tempat terbuka.

## Paparan TV: tab tambahan dalam Sheet laman utama
- Tab **Segera**: lajur Mesej, Aktif (YA atau TIDAK), Tamat (pilihan, contoh 29/12/2026 3.00 ptg). Mesej aktif muncul sebagai jalur merah di atas skrin TV dalam masa seminit.
- Tab **Video**: lajur Tajuk, Pautan YouTube, Saat (pilihan, tempoh tayangan), Aktif. Jika tab ini tiada, TV memainkan beberapa video TV PSS Semenda yang ditetapkan dalam assets/tv.js.

## Sheet laman utama sekolah (pentadbiran dan 5 panitia baharu)

Kod yang sama (Code.gs) juga dipasang dalam Sheet "Laman SK Seri Mendapat · Kandungan Laman Utama 2027".
Kod mengenal Sheet ini sebagai Sheet sekolah kerana ada tab IbuBapa.

1. Buka Sheet sekolah > Sambungan > Apps Script. Padam kod lama, tampal Code.gs, Simpan.
2. Muat semula Sheet. Menu "Laman SKSM" muncul.
3. Laman SKSM > 1. Sediakan Sheet dan folder. Tab Pasukan diisi dengan senarai guru. Lajur "Boleh kemas kini laman (YA)" menentukan siapa boleh siar berita, acara, pengumuman segera, pencapaian dan video.
4. Laman SKSM > 5. Sediakan 5 laman panitia baharu. Sheet Bahasa, PJK, Sejarah, Muzik dan Pendidikan Islam dicipta dalam Drive.
5. Laman SKSM > 2. Jana kod guru. Setiap guru dapat satu kod untuk Ruang guru sekolah, jadual guru dan 5 laman panitia baharu.
6. Deploy > New deployment > Web app. Execute as: Me. Who has access: Anyone. Salin URL Web app dan beri kepada pentadbir laman.

Jadual guru disimpan dalam fail peribadi "SKSM jadual guru 2027 (sulit, jangan kongsi).json" dalam Drive pemilik. Jangan kongsi fail itu.

## Papan kerja peribadi (/saya/)
- Halaman skserimendapat.org/saya/ hanya dibuka dengan kod guru sekolah milik Muhammad Anas bin Nazmi. Kod guru lain ditolak.
- Kandungan disimpan dalam fail Drive peribadi "SKSM papan peribadi Anas 2027 (peribadi, jangan kongsi).json". Jangan kongsi fail ini.
- Tanda siap disimpan dalam skrip (Script properties, SAYA_TANDA), jadi sama di telefon dan komputer.
- Perlu Code.gs versi 2 Jan atau lebih baharu dalam Sheet sekolah, dengan deploy versi baharu.
- Pembina RPH di /saya/: cadangan isi daripada RPT 2027 (assets/rpt-2027.js) ikut minggu dan jadual. RPH disimpan dalam fail Drive peribadi "SKSM RPH Anas 2027 (peribadi, jangan kongsi).json" (dicipta sendiri oleh skrip). Butang AI guna GEMINI_KEY.
- Menu skrip Sheet sekolah: "Papan saya: hidupkan peringatan e-mel" (e-mel sekitar 6 pagi pada hari yang ada kerja, ringkasan setiap Ahad), "hentikan peringatan e-mel", dan "masukkan tarikh penting ke Google Calendar".

## Perkembangan Murid (/pbd/)

Laman guru untuk rekod TP, tugasan, projek (dengan gambar), pelaporan keseluruhan dan catatan murid.

- Perlu Code.gs terbaharu dalam Sheet sekolah (Deploy > Urus penggunaan > Versi baharu).
- Guru masuk dengan kod sekolah masing-masing. Setiap guru mendapat fail JSON sendiri dalam folder
  "SKSM Perkembangan Murid 2027 (sulit, jangan kongsi)" di Drive pemilik skrip. Jangan kongsi folder ini.
- Gambar projek disimpan dalam subfolder "Gambar <nama guru>" di folder yang sama, tidak dikongsi,
  dan hanya dihantar semula kepada guru yang memuat naiknya.
- Tiada data murid dalam Sheet awam atau repositori laman.
- Kali pertama skrip mencipta folder, Google mungkin minta kebenaran Drive: pilih Allow.
