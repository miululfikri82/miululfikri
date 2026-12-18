# Update: Tampilan Berita gaya artikel

Isi zip = file yang berubah (sudah termasuk update galeri sebelumnya). Timpa file bernama sama, commit, push.
Tidak ada perubahan Apps Script untuk update berita ini.

Yang baru di berita:
- berita.html: berita terbaru tampil besar, di bawahnya kartu berisi gambar, tanggal, judul, dan ringkasan.
  Ada kolom cari dan tombol "Muat berita lainnya" (9 berita per halaman).
- Klik berita membuka halaman baca (berita.html?id=...): judul besar, tanggal + estimasi waktu baca, foto utama,
  isi per paragraf yang nyaman dibaca, tombol bagikan (WhatsApp, Facebook, salin link), dan "Berita Lainnya".
- Beranda: 3 berita terbaru tampil sebagai kartu ringkas yang mengarah ke halaman baca.
- Berita tanpa gambar memakai logo madrasah sebagai pengganti.

Tips menulis di Admin > Kelola Berita:
- Kosongkan satu baris untuk membuat paragraf baru. Teks panjang tanpa jeda dipecah otomatis per beberapa kalimat.
- Link yang diawali https:// otomatis bisa diklik.
