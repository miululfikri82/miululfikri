# Update: Halaman Guru & Tenaga Kependidikan

Timpa 3 file (content.js & style.css bersifat kumulatif: sudah termasuk update Pengumuman sebelumnya):
- guru.html
- js/content.js
- css/style.css

Tidak perlu deploy ulang Apps Script. Cukup commit + push, lalu Ctrl+Shift+R.

Pengelompokan otomatis dari kolom "Jabatan":
- diawali "Kepala" / "Wakil"                       -> Pimpinan Madrasah
- mengandung Guru / Wali Kelas / Tahfidz / dst      -> Dewan Guru
- selain itu (Staf TU, Operator, dst)               -> Tenaga Kependidikan
Urutan di dalam kelompok mengikuti urutan di Admin > Kelola Guru.
