# Competitor Analysis

Analisis dokumen legal website broker kompetitor (About Us, Terms of Service, Privacy Policy, AML Policy).

> Cakupan: versi web + aplikasi MIFX dan aplikasi Finex (menu Lainnya dan Dokumen legal). Ubah `SCOPE_NOTE` di `index.html` kalau cakupan berubah.

Link: https://rivanworkspace.github.io/Competitor-Analysis/ (GitHub Pages, branch main, folder root). Setiap push ke main otomatis memperbarui halaman dalam 1–2 menit.

## File download

- `downloads/Competitor-Analysis.pdf` — versi PDF untuk dibagikan/dicetak.
- `downloads/Competitor-Analysis.docx` — versi Word yang bisa langsung diedit.
- `downloads/finex/` — Word versi edit dari dokumen yang dibuka di aplikasi Finex (Kebijakan Privasi dan Pernyataan Menerima Kondisi Default). Isinya ringkasan per bagian dengan struktur yang sama; teks resmi ada di tautan dalam dokumen.
- `downloads/panen/` — dokumen Panen (klien): Kebijakan Privasi dan Kebijakan APU-PPT versi usulan, serta ringkasan S&K 28 bagian. Kuning = placeholder, biru = sudah diisi dari website Panen tapi perlu dikonfirmasi.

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

## Update tindak lanjut Panen & riwayat
- Buka `index.html` di GitHub, klik ikon pensil, cari `const TODO`.
- Isi `pic` (nama), `due` (tenggat) dan `status` (`"belum"`, `"proses"`, atau `"selesai"`), lalu Commit. Halaman Tindak lanjut, skor, dan export Excel ikut berubah dalam 1–2 menit.
- Riwayat perubahan ada di `const CHANGELOG` (format: tanggal, broker, perubahan, sumber).

## Halaman Download
Halaman `#download` berisi semua Word per dokumen (Panen, Finex, MIFX). File "ringkasan" ada di `downloads/<broker>/…-ringkasan.docx`, ditulis ulang dari dokumen resmi (bukan salinan).
