# Update: Galeri per Kegiatan (banyak foto, bisa digeser, ada caption)

Isi zip = HANYA file yang berubah. Timpa file bernama sama di proyek Anda.
Diubah : appscript/Code.gs, js/content.js, js/admin.js, admin.html, css/style.css,
         dan semua halaman *.html (hanya angka versi ?v= di tag CSS/JS supaya cache browser diperbarui).

## Langkah (urut)
1. Timpa file, commit, push.
2. Apps Script: ganti isi Code.gs > Deploy > Kelola deployment > pensil > Versi baru > Deploy.
   (Kolom baru `foto_list` di sheet Galeri dibuat otomatis, tidak perlu mengubah Sheet.)
3. Buka admin.html (Ctrl+Shift+R) > tab Kelola Galeri.

## Cara pakai di Admin
- Kegiatan baru: pilih "+ Kegiatan baru", isi Tanggal, Kategori, Nama kegiatan (mis. Paskibra), pilih BANYAK foto,
  isi caption di bawah tiap foto (boleh kosong), klik Simpan Kegiatan. Foto pertama jadi sampul.
- Tambah foto ke kegiatan yang sudah ada: di kolom "Simpan ke" pilih kegiatannya, atau klik Ubah > Tambah foto.
- Ubah caption / urutan / hapus satu foto: klik Ubah pada kegiatan. Foto yang dibuang baru dihapus dari Google Drive
  saat klik Simpan.
- Gabungkan kegiatan: centang kotak di pojok kiri atas beberapa kartu (minimal 2) > klik "Gabungkan kegiatan" >
  pilih kegiatan utama (nama, kategori, tanggalnya yang dipakai) > Gabungkan. Foto + caption dari kartu lain
  dipindahkan ke kegiatan utama (urut dari yang paling lama), kartu lainnya dihapus, file foto di Google Drive TETAP ada.
  Maksimal 60 foto per kegiatan.
- Hapus: tombol tong sampah menghapus SELURUH kegiatan beserta semua fotonya.

## Tampilan website
- Satu kegiatan = satu kartu. Foto digeser ke samping (usap di HP, panah di komputer), muncul penghitung "1/5" dan titik penanda.
- Caption tampil di bagian bawah foto. Klik foto untuk memperbesar; panah di pembesar hanya berpindah di dalam kegiatan itu.

## Foto lama
- Foto yang sudah diunggah sebelumnya tetap tampil (sebagai kegiatan berisi 1 foto). Tidak ada data yang hilang.
- Jika foto lama satu kegiatan terpecah jadi banyak kartu (mis. 5 kartu "Paskibra"), centang kartunya lalu
  klik Gabungkan kegiatan. Setelah itu caption tiap foto bisa diisi lewat tombol Ubah.
