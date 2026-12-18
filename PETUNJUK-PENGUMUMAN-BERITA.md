# Update: Tampilan Pengumuman + Edit Berita & Pengumuman di Admin

ZIP INI KUMULATIF (sudah termasuk update PPDB sebelumnya). Timpa file bernama sama:
- admin.html, pengumuman.html, index.html, ppdb.html
- js/admin.js, js/content.js, js/ppdb.js
- css/style.css
- appscript/Code.gs

Langkah:
1. Timpa file, commit, push.
2. Apps Script: ganti isi Code.gs > Deploy > Kelola deployment > pensil > Versi baru > Deploy.
   (WAJIB, tanpa ini tombol Edit akan gagal menyimpan.)
3. Buka admin.html (Ctrl+Shift+R). Kelola Berita / Kelola Pengumuman: klik tombol Edit pada item.

Catatan: kolom baru "kategori" dan "penting" otomatis ditambahkan ke sheet Pengumuman
saat pertama kali menyimpan. Pengumuman lama otomatis berkategori "Umum".
