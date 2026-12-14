# Competitor Analysis

Analisis dokumen legal website broker kompetitor (About Us, Terms of Service, Privacy Policy, AML Policy).

Buka `index.html` di browser, atau aktifkan GitHub Pages (Settings > Pages > Branch: main, folder: / (root)).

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
