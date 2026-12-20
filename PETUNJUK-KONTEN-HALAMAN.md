# Update: Menu Baru "Konten Halaman" di Admin Panel

Sebelumnya teks, daftar, kartu, dan gambar di halaman website hanya bisa diubah lewat kode.
Sekarang semuanya bisa diatur dari admin.html > tab **Konten Halaman**.

## Langkah pasang (urut)
1. Timpa file bernama sama dari zip ini, lalu commit dan push.
2. Apps Script: ganti isi Code.gs > Deploy > Kelola deployment > pensil > Versi baru > Deploy.
   (Wajib, supaya kunci baru dan fitur unggah gambar aktif. Sheet tidak perlu diubah.)
3. Buka admin.html (Ctrl+Shift+R) > tab Konten Halaman.

## Cara pakai
- Klik nama grup untuk membuka, ubah isian, lalu klik **Simpan Semua Perubahan** (tombol di bawah).
- Isian yang tidak diubah tetap memakai teks asli halaman. Tombol "bawaan" di tiap isian mengembalikannya.
- Lencana kuning "n diubah" di judul grup menandai isian yang sudah berbeda dari bawaan.
- Tulisan bisa memakai **tebal** dan *miring* (tulis `**tebal**` dan `*miring*`).
- Daftar (misi, tujuan, dll): satu poin per baris.
- Kartu (menu cepat, program, testimoni, rekening, dll): tambah, hapus, dan ubah urutan dengan tombol di tiap item.
  Ikon memakai nama Bootstrap Icons, contoh `bi-star-fill` (daftar lengkap: icons.getbootstrap.com).
- Gambar: pilih file, otomatis diperkecil dan diunggah ke Google Drive (folder "Foto Pengaturan Website").
  PNG tetap transparan.

## Yang bisa diatur
- Umum: logo (menu, footer, ikon tab), foto kepala madrasah.
- Beranda: hero (teks, tombol, gambar), kartu menu cepat, sambutan, kartu PPDB, judul tiap bagian, testimoni,
  serta tampil/sembunyikan tiap bagian (kartu menu, sambutan, statistik, berita, pengumuman, galeri, prestasi, testimoni, lokasi).
- Profil: sekapur sirih, visi, misi, tujuan, program rutin, tiga kartu bawah.
- Akademik: header, tiga kartu, Kelas Reguler dan Intensif (keterangan dan jam).
- Kesiswaan: pembuka, program unggulan, angka ringkasan, bidang pembinaan, galeri kesiswaan, tata tertib (termasuk tautan PDF),
  layanan konseling, kontak bidang kesiswaan.
- Program Rutin, Ekstrakurikuler (header), Kontak (header), judul halaman Guru/Berita/Pengumuman/Galeri/PPDB.
- PPDB: rekening pembayaran dan nomor WhatsApp admin untuk konfirmasi pendaftaran.

## Yang tetap di menu lamanya
Berita, Pengumuman, Galeri, Guru, Ekstrakurikuler (daftar), Prestasi, Pengaturan Pendaftaran (kuota, biaya, persyaratan),
serta Pengaturan Website (identitas, alamat, telepon, email, sosial media, peta, menu, banner, statistik beranda).

## Catatan
- Perubahan terlihat pengunjung setelah halaman dimuat ulang (isi disimpan di browser lalu disegarkan dari server).
- Tombol Muat Ulang membuang perubahan yang belum disimpan.
- Foto lama "assets/img/..." tetap dipakai sampai Anda mengunggah penggantinya.
