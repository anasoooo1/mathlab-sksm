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
