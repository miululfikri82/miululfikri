# Update: Menu "Kelola Ekstrakurikuler" di Admin Panel

ZIP KUMULATIF (sudah termasuk update PPDB, Pengumuman/Berita, Guru, Prestasi per kelompok).
Timpa file bernama sama:
- admin.html, ekstrakulikuler.html
- js/admin.js, js/content.js, js/bawaan.js
- css/style.css
- appscript/Code.gs

Langkah:
1. Timpa file, commit, push.
2. Apps Script: ganti isi Code.gs > Deploy > Kelola deployment > pensil > Versi baru > Deploy.
   (Sheet "Ekstrakurikuler" dibuat otomatis saat pertama dipakai.)
3. Buka admin.html (Ctrl+Shift+R) > tab "Kelola Ekstrakurikuler".
4. Klik tombol kuning "Impor 7 Bawaan" SEKALI agar 7 program lama (Pramuka, Paskibra, Tahfidz,
   Calistung, Melukis, Futsal, Taekwondo) masuk ke daftar dan bisa diubah/dihapus/diurutkan.

Fitur: tambah, ubah, hapus, atur urutan (panah), pilih ikon & warna, tandai "WAJIB", pratinjau kartu.
Nama program otomatis menjadi saran pada isian "Nama ekstrakurikuler" di Kelola Prestasi.
Jika nama program diganti, sesuaikan juga nama ekskul pada prestasinya.
