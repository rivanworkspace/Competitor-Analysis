# Competitor Analysis

Analisis dokumen legal website broker kompetitor (About Us, Terms of Service, Privacy Policy, AML Policy).

> Cakupan: baru versi web (website di browser). Versi aplikasi mobile belum dicek. Ubah `SCOPE_NOTE` di `index.html` kalau versi app sudah ditambahkan.

Link: https://rivanworkspace.github.io/Competitor-Analysis/ (GitHub Pages, branch main, folder root). Setiap push ke main otomatis memperbarui halaman dalam 1–2 menit.

## File download

- `downloads/Competitor-Analysis.pdf` — versi PDF untuk dibagikan/dicetak.
- `downloads/Competitor-Analysis.docx` — versi Word yang bisa langsung diedit.

Keduanya bisa diunduh lewat tombol di bagian atas halaman. Kalau isi `index.html` diupdate, ganti juga kedua file ini supaya isinya sama.

## Cara update

1. Buka `index.html`, cari blok `<script>` paling atas.
2. Ubah `LAST_UPDATE` ke tanggal pengecekan terbaru.
3. Ubah data di `BROKERS`:
   - `status`: `"ada"`, `"sebagian"`, atau `"tidak"`
   - `location`, `points`: lokasi dan poin penjelasan
   - `shots`: daftar `["nama-file.jpg", "keterangan"]`
4. Screenshot baru ditaruh di folder `assets/`.
5. Untuk menambah broker baru, salin satu objek broker di `BROKERS` lalu ganti isinya.
6. Commit dan push.
