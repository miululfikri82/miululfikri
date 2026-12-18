# Update: foto bawaan dipindah ke Google Drive (website lebih ringan)

Isi zip = HANYA file yang berubah. Timpa file bernama sama di proyek Anda.
Baru   : js/bawaan.js, daftar-asset-aman-dihapus.txt, hapus-asset.sh
Diubah : admin.html, js/admin.js, js/content.js, appscript/Code.gs,
         galeri.html, index.html, guru.html, ekstrakulikuler.html, berita.html, pengumuman.html

## Langkah (urut, jangan dibalik)
1. Timpa file, commit, push. (JANGAN hapus folder assets dulu.)
2. Apps Script: ganti isi Code.gs > Deploy > Kelola deployment > pensil > Versi baru > Deploy.
3. Buka admin.html (Ctrl+Shift+R). Pastikan galeri/prestasi/guru sudah diimpor (kotak kuning hilang).
4. Tab Kelola Galeri & Kelola Guru: akan muncul kotak BIRU "Foto masih disimpan di hosting".
   Klik "Pindahkan ke Google Drive" dan tunggu sampai selesai (jangan tutup halaman).
   Foto otomatis dikecilkan (maks 1600 px, JPEG) lalu disimpan di Drive.
5. Cek halaman Galeri dan Guru di website: semua foto harus tampil.
6. Baru hapus file asset: di folder proyek jalankan  bash hapus-asset.sh
   lalu  git commit  dan  git push.  (Daftar file ada di daftar-asset-aman-dihapus.txt)

## Penting
- Isi bawaan di galeri.html, guru.html, dan galeri beranda sudah DIKOSONGKAN dan kini sepenuhnya
  dimuat dari Google Sheet. Jangan pakai versi file ini sebelum galeri & guru diimpor.
- Foto yang gagal dipindah (mis. file sudah terhapus) tampil di daftar "gagal": ganti lewat tombol Ubah.
- Hanya 39 file yang tidak dipakai halaman mana pun yang ada di daftar hapus. File yang masih dipakai
  halaman lain (HERO.png, logo.png, kepala-sekolah.png, folder kesiswaan, PDF tata tertib) TIDAK dihapus.
- Gambar tidak lagi disimpan di Sheet; Sheet hanya menyimpan tautan, fotonya ada di folder Google Drive
  "Foto Galeri Website" dan "Foto Guru Website".
