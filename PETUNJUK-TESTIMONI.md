# Update: Testimoni dari Publik (dimoderasi admin)

## Langkah pasang (urut)
1. Timpa file bernama sama dari zip ini, lalu commit dan push.
2. Apps Script: ganti isi Code.gs > Deploy > Kelola deployment > pensil > Versi baru > Deploy.
   (Wajib. Sheet baru bernama "Testimoni" dibuat otomatis saat testimoni pertama dikirim atau saat admin membuka tab-nya.)
3. Buka admin.html (Ctrl+Shift+R). Tab baru: **Kelola Testimoni**.

## Alur
1. Di Beranda, bagian Testimoni, pengunjung menekan **Tulis Testimoni Anda** lalu mengisi nama, peran,
   testimoni (20-400 karakter), kontak opsional, dan mencentang persetujuan.
2. Testimoni masuk dengan status **Menunggu**. Belum tampil di website.
3. Admin membuka **Kelola Testimoni**. Angka merah di tab menunjukkan jumlah yang menunggu.
   Tombol: **Setujui**, **Tolak** (atau **Tarik dari website** untuk yang sudah tampil), **Edit** (rapikan salah ketik), **Hapus**.
4. Yang **Disetujui** tampil di slider Beranda, setelah testimoni bawaan (urutan: terbaru lebih dulu, maksimal 30).

## Perlindungan spam
- Kolom jebakan tersembunyi untuk bot, dan batas jeda kirim dari browser yang sama (2 menit).
- Server membatasi 10 kiriman per 10 menit untuk seluruh pengunjung, dan menolak testimoni kembar.
- Antrean "Menunggu" dibatasi 100. Bila penuh, kiriman baru ditolak sampai admin memproses.
- Tautan / alamat website di dalam testimoni ditolak otomatis.
- Teks selalu ditampilkan sebagai teks biasa, jadi tidak bisa menyisipkan kode.

## Pengaturan
- Konten Halaman > "Beranda: Tampilkan / Sembunyikan Bagian" > **Tombol "Tulis Testimoni Anda"**:
  matikan bila ingin menutup sementara kiriman baru (testimoni yang sudah disetujui tetap tampil).
- Testimoni bawaan (4 kartu) tetap diatur di Konten Halaman > Beranda: Testimoni.

## Catatan
- Kontak pengirim (jika diisi) hanya terlihat di tab admin dan tidak pernah dikirim ke halaman publik.
- Foto pengirim tidak diminta. Testimoni publik memakai foto bawaan yang sama dengan kartu lain.
- Belum ada notifikasi email saat ada testimoni baru, jadi lihat angka merah di tab Kelola Testimoni.
