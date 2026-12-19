# Update: Prestasi per Kelompok (Ekstrakurikuler / Non-Ekstrakurikuler)

ZIP KUMULATIF (sudah termasuk update PPDB, Pengumuman/Berita, dan Guru). Timpa file bernama sama:
- admin.html, ekstrakulikuler.html
- js/admin.js, js/content.js
- css/style.css
- appscript/Code.gs

Langkah:
1. Timpa file, commit, push.
2. Apps Script: ganti isi Code.gs > Deploy > Kelola deployment > pensil > Versi baru > Deploy.
   (WAJIB: menambah kolom "jenis" pada sheet Prestasi.)
3. Admin > Kelola Prestasi: tiap prestasi pilih "Kelompok prestasi"
   (Ekstrakurikuler / Non-Ekstrakurikuler), isi nama ekskul / bidang, unggah foto,
   lalu "Tampil di" = Beranda & Ekstrakurikuler atau Ekstrakurikuler saja.

Catatan:
- Prestasi lama tanpa kolom "jenis": bila kolom kategori terisi dianggap Ekstrakurikuler,
  bila kosong dianggap Non-Ekstrakurikuler (bisa diubah lewat tombol edit).
- Nama ekskul dicocokkan otomatis dengan kartu "Pilihan Program"
  (mis. "Tahfidz" -> "Tahfidz Al-Qur'an").
- Prestasi bertanda "Beranda saja" tidak tampil di halaman Ekstrakurikuler.
