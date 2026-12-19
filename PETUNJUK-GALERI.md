# Update: Tanggal per Foto di Galeri

Isi zip = HANYA file yang berubah. Timpa file bernama sama di proyek Anda.
Diubah : appscript/Code.gs, js/content.js, js/admin.js, admin.html, css/style.css,
         dan halaman *.html yang memuat file tsb (hanya angka versi ?v= supaya cache browser diperbarui).

## Langkah (urut)
1. Timpa file, commit, push.
2. Apps Script: ganti isi Code.gs > Deploy > Kelola deployment > pensil > Versi baru > Deploy.
   (Tidak perlu mengubah Sheet. Tanggal disimpan di dalam kolom `foto_list`.)
3. Buka admin.html (Ctrl+Shift+R) > tab Kelola Galeri.

## Apa yang berubah
- Tanggal sekarang melekat di TIAP FOTO, bukan di kegiatan. Contoh satu bagian "Renang":
  foto 1 + caption + tanggal, foto 2 + caption + tanggal, dst. Tiap foto bisa beda tanggal.
- Kolom "Tanggal kegiatan" di form dan di jendela Ubah dihapus. Kegiatan hanya punya Nama dan Kategori.

## Cara pakai di Admin
- Unggah: pilih banyak foto. Di bawah tiap foto ada kotak TANGGAL (wajib) dan CAPTION (boleh kosong).
  Tanggal terisi otomatis dari tanggal file foto; ubah bila kurang tepat.
- Ubah: klik Ubah pada kegiatan. Tiap foto punya kotak tanggal dan caption, plus tombol geser urutan dan hapus.
- Menambah foto ke kegiatan yang sudah ada: pilih kegiatannya di kolom "Simpan ke", lalu isi tanggal tiap foto baru.
- Kartu kegiatan di admin menampilkan rentang tanggal fotonya (mis. "28 Nov 2026 - 3 Des 2026").

## Tampilan website
- Di tiap slide, bagian bawah foto menampilkan tanggal foto (ikon kalender) lalu caption.
- Kartu hanya menampilkan kategori dan nama kegiatan. Tanggalnya ada di tiap slide.
- Saat foto diperbesar, tanggal dan caption foto itu tampil di bawahnya.

## Foto lama
- Foto yang diunggah sebelum update ini belum punya tanggal sendiri, jadi otomatis memakai tanggal kegiatannya
  dulu. Tidak ada data yang hilang. Tanggalnya bisa dikoreksi per foto lewat tombol Ubah.
- Saat Gabungkan kegiatan, tanggal tiap kegiatan sumber ikut dibawa ke fotonya, jadi tidak hilang.
