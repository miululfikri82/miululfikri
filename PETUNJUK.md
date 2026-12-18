# Update: Galeri, Prestasi & Guru bisa diubah/dihapus dari Admin Panel

Isi zip ini = HANYA file yang berubah. Timpa file dengan nama yang sama di folder proyek Anda (gambar tidak ikut).

File baru : js/bawaan.js
File ubah : admin.html, js/admin.js, js/content.js, appscript/Code.gs,
            guru.html, index.html, galeri.html, ekstrakulikuler.html, berita.html, pengumuman.html

## Langkah (urut)
1. Salin semua file ke proyek, commit & push ke hosting.
2. Buka Apps Script > ganti isi Code.gs dengan appscript/Code.gs terbaru >
   Deploy > Kelola deployment > ikon pensil > Versi: "Versi baru" > Deploy.
   (URL Web App tetap sama.)
3. Buka admin.html, login. Di tab Kelola Galeri, Kelola Prestasi, dan Kelola Guru
   akan muncul kotak kuning "Impor Bawaan". Klik tombolnya satu per satu.
4. Selesai: foto/prestasi/guru bawaan HTML kini muncul di daftar admin
   dan bisa diubah (termasuk ganti foto) serta dihapus.

## Yang perlu diketahui
- Sebelum diimpor, website tampil seperti biasa. Setelah diimpor, halaman publik hanya
  menampilkan data dari daftar admin. Jika Sheet gagal dimuat, isi HTML lama jadi cadangan.
- Impor aman diulang: data yang sudah ada tidak digandakan.
- Prestasi punya pilihan baru "Tampil di" (Beranda / Ekstrakurikuler / keduanya).
  Prestasi bawaan sudah diatur sesuai halaman asalnya.
- Guru: urutan diatur dengan tombol panah; tampilan foto (dipotong/utuh, fokus, warna latar)
  bisa diatur per orang.
- Beranda kini menampilkan 6 foto galeri teratas (sebelumnya 3 dari admin + 6 bawaan).
