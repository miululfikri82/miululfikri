/* DIHASILKAN OTOMATIS dari isi halaman asli. Skema + nilai bawaan untuk editor Konten Halaman di admin. */
const KONTEN_SKEMA = [
 {
  "id": "umum",
  "judul": "Logo & Foto Utama",
  "ikon": "bi-image",
  "ket": "Gambar yang dipakai di banyak halaman sekaligus.",
  "fields": [
   {
    "k": "logo_url",
    "label": "Logo madrasah",
    "tipe": "foto",
    "hint": "Tampil di menu atas, footer, dan ikon tab browser. Disarankan PNG persegi (mis. 512x512)."
   },
   {
    "k": "kepsek_foto",
    "label": "Foto Kepala Madrasah",
    "tipe": "foto",
    "hint": "Tampil di bagian Sambutan (Beranda) dan halaman Profil."
   }
  ]
 },
 {
  "id": "beranda_hero",
  "judul": "Beranda: Bagian Atas (Hero)",
  "ikon": "bi-house-door",
  "ket": "Tulisan besar, tombol, dan gambar pertama yang dilihat pengunjung.",
  "fields": [
   {
    "k": "hero_badge",
    "label": "Tulisan kecil di atas judul",
    "tipe": "text"
   },
   {
    "k": "hero_judul",
    "label": "Judul besar",
    "tipe": "text"
   },
   {
    "k": "hero_subjudul",
    "label": "Sub judul",
    "tipe": "text"
   },
   {
    "k": "hero_deskripsi",
    "label": "Deskripsi",
    "tipe": "area"
   },
   {
    "k": "hero_btn1_label",
    "label": "Tombol 1: tulisan",
    "tipe": "text"
   },
   {
    "k": "hero_btn1_url",
    "label": "Tombol 1: tujuan tautan",
    "tipe": "url",
    "hint": "Contoh: ppdb.html atau https://..."
   },
   {
    "k": "hero_btn2_label",
    "label": "Tombol 2: tulisan",
    "tipe": "text"
   },
   {
    "k": "hero_btn2_url",
    "label": "Tombol 2: tujuan tautan",
    "tipe": "url"
   },
   {
    "k": "hero_gambar",
    "label": "Gambar hero",
    "tipe": "foto",
    "hint": "Disarankan PNG transparan, lebar sekitar 1000 px."
   }
  ]
 },
 {
  "id": "beranda_fitur",
  "judul": "Beranda: Kartu Menu Cepat",
  "ikon": "bi-grid",
  "ket": "Empat kartu di bawah hero (Akademik, Kesiswaan, dst).",
  "fields": [
   {
    "k": "beranda_fitur",
    "label": "Kartu menu",
    "tipe": "cards",
    "hint": "Urutan kartu bisa diubah dengan panah. Warna ikon mengikuti urutan.",
    "sub": [
     {
      "k": "ikon",
      "label": "Ikon",
      "tipe": "ikon"
     },
     {
      "k": "judul",
      "label": "Judul",
      "tipe": "text"
     },
     {
      "k": "isi",
      "label": "Isi",
      "tipe": "area"
     }
    ],
    "maks": 8
   }
  ]
 },
 {
  "id": "beranda_sambutan",
  "judul": "Beranda: Sambutan Kepala Madrasah",
  "ikon": "bi-chat-quote",
  "ket": "Foto diatur di grup \"Logo & Foto Utama\".",
  "fields": [
   {
    "k": "sambutan_label",
    "label": "Tulisan kecil",
    "tipe": "text"
   },
   {
    "k": "sambutan_judul",
    "label": "Judul",
    "tipe": "text"
   },
   {
    "k": "sambutan_isi",
    "label": "Isi sambutan",
    "tipe": "area"
   },
   {
    "k": "sambutan_tombol",
    "label": "Tombol: tulisan",
    "tipe": "text"
   },
   {
    "k": "sambutan_tombol_url",
    "label": "Tombol: tujuan tautan",
    "tipe": "url"
   }
  ]
 },
 {
  "id": "beranda_ppdb",
  "judul": "Beranda: Kartu PPDB",
  "ikon": "bi-megaphone",
  "ket": "Kartu hijau di samping daftar pengumuman.",
  "fields": [
   {
    "k": "ppdb_kartu_tampil",
    "label": "Tampilkan kartu PPDB",
    "tipe": "onoff"
   },
   {
    "k": "ppdb_kartu_judul",
    "label": "Judul",
    "tipe": "text"
   },
   {
    "k": "ppdb_kartu_isi",
    "label": "Isi",
    "tipe": "area"
   },
   {
    "k": "ppdb_kartu_tombol",
    "label": "Tombol: tulisan",
    "tipe": "text"
   },
   {
    "k": "ppdb_kartu_tombol_url",
    "label": "Tombol: tujuan tautan",
    "tipe": "url"
   }
  ]
 },
 {
  "id": "beranda_judul",
  "judul": "Beranda: Judul Tiap Bagian",
  "ikon": "bi-type-h1",
  "ket": "Judul dan keterangan singkat pada bagian-bagian Beranda.",
  "fields": [
   {
    "k": "pengumuman_judul",
    "label": "Pengumuman: judul",
    "tipe": "text"
   },
   {
    "k": "berita_judul",
    "label": "Berita: judul",
    "tipe": "text"
   },
   {
    "k": "galeri_judul",
    "label": "Galeri: judul",
    "tipe": "text"
   },
   {
    "k": "galeri_deskripsi",
    "label": "Galeri: keterangan",
    "tipe": "text"
   },
   {
    "k": "prestasi_label",
    "label": "Prestasi: tulisan kecil",
    "tipe": "text"
   },
   {
    "k": "prestasi_judul",
    "label": "Prestasi: judul",
    "tipe": "text"
   },
   {
    "k": "prestasi_deskripsi",
    "label": "Prestasi: keterangan",
    "tipe": "text"
   },
   {
    "k": "testimoni_label",
    "label": "Testimoni: tulisan kecil",
    "tipe": "text"
   },
   {
    "k": "testimoni_judul",
    "label": "Testimoni: judul",
    "tipe": "text"
   },
   {
    "k": "testimoni_deskripsi",
    "label": "Testimoni: keterangan",
    "tipe": "text"
   },
   {
    "k": "lokasi_label",
    "label": "Lokasi: tulisan kecil",
    "tipe": "text"
   },
   {
    "k": "lokasi_judul",
    "label": "Lokasi: judul",
    "tipe": "text"
   },
   {
    "k": "lokasi_deskripsi",
    "label": "Lokasi: keterangan",
    "tipe": "text"
   }
  ]
 },
 {
  "id": "beranda_testimoni",
  "judul": "Beranda: Testimoni",
  "ikon": "bi-chat-heart",
  "ket": "Kutipan dari orang tua dan alumni.",
  "fields": [
   {
    "k": "beranda_testimoni",
    "label": "Daftar testimoni",
    "tipe": "cards",
    "hint": "Foto bisa diunggah; jika kosong dipakai foto bawaan.",
    "sub": [
     {
      "k": "isi",
      "label": "Isi testimoni",
      "tipe": "area"
     },
     {
      "k": "nama",
      "label": "Nama",
      "tipe": "text"
     },
     {
      "k": "peran",
      "label": "Keterangan (mis. Orang Tua Siswa)",
      "tipe": "text"
     },
     {
      "k": "foto",
      "label": "Foto",
      "tipe": "foto"
     }
    ],
    "maks": 12
   }
  ]
 },
 {
  "id": "beranda_tampil",
  "judul": "Beranda: Tampilkan / Sembunyikan Bagian",
  "ikon": "bi-eye",
  "ket": "Matikan bagian yang belum ingin ditampilkan. Testimoni kiriman publik dimoderasi di tab Kelola Testimoni.",
  "fields": [
   {
    "k": "tampil_fitur",
    "label": "Kartu menu cepat",
    "tipe": "onoff"
   },
   {
    "k": "tampil_sambutan",
    "label": "Sambutan kepala madrasah",
    "tipe": "onoff"
   },
   {
    "k": "tampil_statistik",
    "label": "Angka statistik",
    "tipe": "onoff"
   },
   {
    "k": "tampil_berita",
    "label": "Berita terbaru",
    "tipe": "onoff"
   },
   {
    "k": "tampil_pengumuman",
    "label": "Pengumuman",
    "tipe": "onoff"
   },
   {
    "k": "tampil_galeri",
    "label": "Galeri kegiatan",
    "tipe": "onoff"
   },
   {
    "k": "tampil_prestasi",
    "label": "Prestasi",
    "tipe": "onoff"
   },
   {
    "k": "tampil_testimoni",
    "label": "Testimoni",
    "tipe": "onoff"
   },
   {
    "k": "tampil_lokasi",
    "label": "Lokasi & kontak",
    "tipe": "onoff"
   },
   {
    "k": "tampil_testimoni_form",
    "label": "Tombol \"Tulis Testimoni Anda\" (form kiriman publik)",
    "tipe": "onoff"
   }
  ]
 },
 {
  "id": "profil",
  "judul": "Halaman Profil",
  "ikon": "bi-person-vcard",
  "ket": "Foto kepala madrasah diatur di grup \"Logo & Foto Utama\".",
  "fields": [
   {
    "k": "profil_label",
    "label": "Tulisan kecil",
    "tipe": "text"
   },
   {
    "k": "profil_judul",
    "label": "Judul halaman",
    "tipe": "text"
   },
   {
    "k": "sekapur_judul",
    "label": "Judul sambutan",
    "tipe": "text"
   },
   {
    "k": "sekapur_p1",
    "label": "Paragraf 1",
    "tipe": "area",
    "hint": "Boleh pakai *miring* dan **tebal**."
   },
   {
    "k": "sekapur_p2",
    "label": "Paragraf 2",
    "tipe": "area"
   },
   {
    "k": "sekapur_catatan",
    "label": "Catatan kecil (yayasan / SK)",
    "tipe": "area"
   },
   {
    "k": "profil_visi",
    "label": "Visi",
    "tipe": "area"
   },
   {
    "k": "profil_misi",
    "label": "Misi (satu poin per baris)",
    "tipe": "list"
   },
   {
    "k": "profil_tujuan",
    "label": "Tujuan (satu poin per baris)",
    "tipe": "list"
   },
   {
    "k": "profil_program_rutin",
    "label": "Program rutin (satu poin per baris)",
    "tipe": "list"
   },
   {
    "k": "profil_kartu",
    "label": "Tiga kartu di bagian bawah",
    "tipe": "cards",
    "sub": [
     {
      "k": "ikon",
      "label": "Ikon",
      "tipe": "ikon"
     },
     {
      "k": "judul",
      "label": "Judul",
      "tipe": "text"
     },
     {
      "k": "isi",
      "label": "Isi",
      "tipe": "area"
     }
    ],
    "maks": 9
   }
  ]
 },
 {"id": "profil_identitas", "judul": "Profil: Identitas Madrasah", "ikon": "bi-card-list", "ket": "Tabel identitas di halaman Profil.", "fields": [{"k": "identitas_judul", "label": "Judul bagian identitas", "tipe": "text"}, {"k": "identitas_list", "label": "Data identitas (bisa ditambah, dihapus, diurutkan)", "tipe": "cards", "maks": 30, "sub": [{"k": "label", "label": "Nama data", "tipe": "text"}, {"k": "isi", "label": "Isi", "tipe": "text"}]}, {"k": "identitas_ban_url", "label": "Tautan cek akreditasi", "tipe": "url"}]},
 {
  "id": "akademik",
  "judul": "Halaman Akademik",
  "ikon": "bi-mortarboard",
  "ket": "",
  "fields": [
   {
    "k": "akademik_label",
    "label": "Tulisan kecil",
    "tipe": "text"
   },
   {
    "k": "akademik_judul",
    "label": "Judul halaman",
    "tipe": "text"
   },
   {
    "k": "akademik_deskripsi",
    "label": "Keterangan",
    "tipe": "text"
   },
   {
    "k": "akademik_kartu",
    "label": "Tiga kartu utama",
    "tipe": "cards",
    "sub": [
     {
      "k": "ikon",
      "label": "Ikon",
      "tipe": "ikon"
     },
     {
      "k": "judul",
      "label": "Judul",
      "tipe": "text"
     },
     {
      "k": "isi",
      "label": "Isi",
      "tipe": "area"
     }
    ],
    "maks": 9
   },
   {
    "k": "kelas_reguler_judul",
    "label": "Kelas Reguler: judul",
    "tipe": "text"
   },
   {
    "k": "kelas_reguler_isi",
    "label": "Kelas Reguler: keterangan",
    "tipe": "area",
    "hint": "Boleh pakai **tebal**."
   },
   {
    "k": "kelas_reguler_jam",
    "label": "Kelas Reguler: jam belajar",
    "tipe": "area"
   },
   {
    "k": "kelas_intensif_judul",
    "label": "Kelas Intensif: judul",
    "tipe": "text"
   },
   {
    "k": "kelas_intensif_isi",
    "label": "Kelas Intensif: keterangan",
    "tipe": "area"
   },
   {
    "k": "kelas_intensif_jam",
    "label": "Kelas Intensif: jam belajar",
    "tipe": "area"
   }
  ]
 },
 {
  "id": "kesiswaan_atas",
  "judul": "Kesiswaan: Pembuka & Program Unggulan",
  "ikon": "bi-people",
  "ket": "",
  "fields": [
   {
    "k": "kesiswaan_label",
    "label": "Tulisan kecil",
    "tipe": "text"
   },
   {
    "k": "kesiswaan_judul",
    "label": "Judul",
    "tipe": "text"
   },
   {
    "k": "kesiswaan_deskripsi",
    "label": "Keterangan",
    "tipe": "area"
   },
   {
    "k": "kesiswaan_kartu",
    "label": "Tiga program unggulan",
    "tipe": "cards",
    "sub": [
     {
      "k": "ikon",
      "label": "Ikon",
      "tipe": "ikon"
     },
     {
      "k": "judul",
      "label": "Judul",
      "tipe": "text"
     },
     {
      "k": "isi",
      "label": "Isi",
      "tipe": "area"
     }
    ],
    "maks": 9
   }
  ]
 },
 {
  "id": "kesiswaan_angka",
  "judul": "Kesiswaan: Angka Ringkasan",
  "ikon": "bi-123",
  "ket": "Empat angka di bar hijau. Tanda + mengikuti tampilan bawaan.",
  "fields": [
   {
    "k": "kesiswaan_stat",
    "label": "Angka & keterangan",
    "tipe": "cards",
    "sub": [
     {
      "k": "ikon",
      "label": "Ikon",
      "tipe": "ikon"
     },
     {
      "k": "angka",
      "label": "Angka",
      "tipe": "num"
     },
     {
      "k": "label",
      "label": "Keterangan",
      "tipe": "text"
     }
    ],
    "tetap": true
   }
  ]
 },
 {
  "id": "kesiswaan_bidang",
  "judul": "Kesiswaan: Bidang Pembinaan",
  "ikon": "bi-list-stars",
  "ket": "",
  "fields": [
   {
    "k": "bidang_label",
    "label": "Tulisan kecil",
    "tipe": "text"
   },
   {
    "k": "bidang_judul",
    "label": "Judul",
    "tipe": "text"
   },
   {
    "k": "bidang_kartu",
    "label": "Kartu bidang pembinaan",
    "tipe": "cards",
    "hint": "Kolom \"Daftar\": satu poin per baris.",
    "sub": [
     {
      "k": "ikon",
      "label": "Ikon",
      "tipe": "ikon"
     },
     {
      "k": "judul",
      "label": "Judul",
      "tipe": "text"
     },
     {
      "k": "daftar",
      "label": "Daftar (satu poin per baris)",
      "tipe": "list"
     }
    ],
    "maks": 9
   }
  ]
 },
 {
  "id": "kesiswaan_galeri",
  "judul": "Kesiswaan: Galeri Kegiatan",
  "ikon": "bi-images",
  "ket": "Foto dokumentasi khusus halaman Kesiswaan (terpisah dari menu Kelola Galeri).",
  "fields": [
   {
    "k": "ks_galeri_label",
    "label": "Tulisan kecil",
    "tipe": "text"
   },
   {
    "k": "ks_galeri_judul",
    "label": "Judul",
    "tipe": "text"
   },
   {
    "k": "ks_galeri_deskripsi",
    "label": "Keterangan",
    "tipe": "text"
   },
   {
    "k": "ks_galeri_foto",
    "label": "Foto kegiatan",
    "tipe": "cards",
    "sub": [
     {
      "k": "foto",
      "label": "Foto",
      "tipe": "foto"
     },
     {
      "k": "label",
      "label": "Label kecil",
      "tipe": "text"
     },
     {
      "k": "judul",
      "label": "Judul",
      "tipe": "text"
     }
    ],
    "maks": 18
   }
  ]
 },
 {
  "id": "kesiswaan_tatib",
  "judul": "Kesiswaan: Tata Tertib",
  "ikon": "bi-clipboard-check",
  "ket": "",
  "fields": [
   {
    "k": "tatib_label",
    "label": "Tulisan kecil",
    "tipe": "text"
   },
   {
    "k": "tatib_judul",
    "label": "Judul",
    "tipe": "text"
   },
   {
    "k": "tatib_deskripsi",
    "label": "Keterangan",
    "tipe": "area"
   },
   {
    "k": "tatib_pdf_label",
    "label": "Tombol unduh: tulisan",
    "tipe": "text"
   },
   {
    "k": "tatib_pdf_url",
    "label": "Tombol unduh: tautan file PDF",
    "tipe": "url",
    "hint": "Boleh tautan Google Drive (atur berbagi ke \"Siapa saja yang memiliki link\") atau nama file di folder assets/pdf."
   },
   {
    "k": "tatib_poin",
    "label": "Poin utama tata tertib (satu poin per baris)",
    "tipe": "list"
   }
  ]
 },
 {
  "id": "kesiswaan_layanan",
  "judul": "Kesiswaan: Layanan Konseling",
  "ikon": "bi-chat-heart",
  "ket": "",
  "fields": [
   {
    "k": "layanan_label",
    "label": "Tulisan kecil",
    "tipe": "text"
   },
   {
    "k": "layanan_judul",
    "label": "Judul",
    "tipe": "text"
   },
   {
    "k": "layanan_deskripsi",
    "label": "Keterangan",
    "tipe": "area"
   },
   {
    "k": "layanan_kartu",
    "label": "Kartu layanan",
    "tipe": "cards",
    "sub": [
     {
      "k": "ikon",
      "label": "Ikon",
      "tipe": "ikon"
     },
     {
      "k": "judul",
      "label": "Judul",
      "tipe": "text"
     },
     {
      "k": "isi",
      "label": "Isi",
      "tipe": "area"
     }
    ],
    "maks": 6
   }
  ]
 },
 {
  "id": "kesiswaan_kontak",
  "judul": "Kesiswaan: Kontak Bidang Kesiswaan",
  "ikon": "bi-telephone",
  "ket": "",
  "fields": [
   {
    "k": "ks_kontak_label",
    "label": "Tulisan kecil",
    "tipe": "text"
   },
   {
    "k": "ks_kontak_judul",
    "label": "Judul",
    "tipe": "text"
   },
   {
    "k": "ks_kontak_sub",
    "label": "Sub judul kartu",
    "tipe": "text"
   },
   {
    "k": "ks_telepon",
    "label": "Telepon / WhatsApp",
    "tipe": "text"
   },
   {
    "k": "ks_email",
    "label": "Email",
    "tipe": "text"
   },
   {
    "k": "ks_jam",
    "label": "Jam layanan",
    "tipe": "text"
   },
   {
    "k": "ks_lokasi",
    "label": "Lokasi",
    "tipe": "text"
   }
  ]
 },
 {
  "id": "program",
  "judul": "Halaman Program Rutin",
  "ikon": "bi-calendar-check",
  "ket": "",
  "fields": [
   {
    "k": "program_label",
    "label": "Tulisan kecil",
    "tipe": "text"
   },
   {
    "k": "program_judul",
    "label": "Judul",
    "tipe": "text"
   },
   {
    "k": "program_deskripsi",
    "label": "Keterangan",
    "tipe": "text"
   },
   {
    "k": "program_kartu",
    "label": "Kartu program",
    "tipe": "cards",
    "sub": [
     {
      "k": "ikon",
      "label": "Ikon",
      "tipe": "ikon"
     },
     {
      "k": "judul",
      "label": "Judul",
      "tipe": "text"
     },
     {
      "k": "isi",
      "label": "Isi",
      "tipe": "area"
     }
    ],
    "maks": 18
   }
  ]
 },
 {
  "id": "ekskul",
  "judul": "Halaman Ekstrakurikuler",
  "ikon": "bi-trophy",
  "ket": "Daftar ekskul dan prestasinya diatur di menu Kelola Ekstrakurikuler / Kelola Prestasi.",
  "fields": [
   {
    "k": "ekskul_label",
    "label": "Tulisan kecil",
    "tipe": "text"
   },
   {
    "k": "ekskul_judul",
    "label": "Judul",
    "tipe": "text"
   },
   {
    "k": "ekskul_deskripsi",
    "label": "Keterangan",
    "tipe": "area"
   },
   {
    "k": "ekskul_prestasi_label",
    "label": "Prestasi: tulisan kecil",
    "tipe": "text"
   },
   {
    "k": "ekskul_prestasi_judul",
    "label": "Prestasi: judul",
    "tipe": "text"
   },
   {
    "k": "ekskul_prestasi_deskripsi",
    "label": "Prestasi: keterangan",
    "tipe": "area"
   }
  ]
 },
 {
  "id": "kontak",
  "judul": "Halaman Kontak",
  "ikon": "bi-geo-alt",
  "ket": "Alamat, telepon, email, jam, dan peta diatur di menu Pengaturan Website.",
  "fields": [
   {
    "k": "kontak_label",
    "label": "Tulisan kecil",
    "tipe": "text"
   },
   {
    "k": "kontak_judul",
    "label": "Judul halaman",
    "tipe": "text"
   },
   {
    "k": "kontak_sub",
    "label": "Judul kartu kontak",
    "tipe": "text"
   }
  ]
 },
 {
  "id": "halaman_lain",
  "judul": "Judul Halaman Lainnya",
  "ikon": "bi-card-heading",
  "ket": "Judul di bagian atas halaman Guru, Berita, Pengumuman, Galeri, dan PPDB.",
  "fields": [
   {
    "k": "guru_label",
    "label": "Tulisan kecil",
    "tipe": "text"
   },
   {
    "k": "guru_judul",
    "label": "Judul",
    "tipe": "text"
   },
   {
    "k": "guru_deskripsi",
    "label": "Guru: keterangan",
    "tipe": "text"
   },
   {
    "k": "berita_hal_label",
    "label": "Tulisan kecil",
    "tipe": "text"
   },
   {
    "k": "berita_hal_judul",
    "label": "Judul",
    "tipe": "text"
   },
   {
    "k": "berita_hal_deskripsi",
    "label": "Berita: keterangan",
    "tipe": "text"
   },
   {
    "k": "pengumuman_hal_label",
    "label": "Tulisan kecil",
    "tipe": "text"
   },
   {
    "k": "pengumuman_hal_judul",
    "label": "Judul",
    "tipe": "text"
   },
   {
    "k": "pengumuman_hal_deskripsi",
    "label": "Pengumuman: keterangan",
    "tipe": "text"
   },
   {
    "k": "galeri_hal_label",
    "label": "Tulisan kecil",
    "tipe": "text"
   },
   {
    "k": "galeri_hal_judul",
    "label": "Judul",
    "tipe": "text"
   },
   {
    "k": "ppdb_judul",
    "label": "PPDB: judul formulir",
    "tipe": "text"
   },
   {
    "k": "ppdb_deskripsi",
    "label": "PPDB: keterangan formulir",
    "tipe": "area"
   }
  ]
 },
 {
  "id": "ppdb",
  "judul": "PPDB: Rekening & Konfirmasi",
  "ikon": "bi-bank",
  "ket": "Tahun ajaran, kuota, biaya, dan persyaratan tetap diatur di menu Pengaturan Pendaftaran.",
  "fields": [
   {
    "k": "ppdb_rekening",
    "label": "Rekening pembayaran",
    "tipe": "cards",
    "sub": [
     {
      "k": "bank",
      "label": "Nama bank / e-wallet",
      "tipe": "text"
     },
     {
      "k": "nomor",
      "label": "Nomor rekening",
      "tipe": "text"
     },
     {
      "k": "nama",
      "label": "Atas nama",
      "tipe": "text"
     }
    ],
    "maks": 6
   },
   {
    "k": "ppdb_wa_nomor",
    "label": "Nomor WhatsApp admin PPDB",
    "tipe": "text",
    "hint": "Tujuan tombol konfirmasi setelah pendaftar mengirim formulir. Angka saja diawali 62, contoh 6283138735745."
   }
  ]
 }
];
const KONTEN_DEFAULT = {
 "logo_url": "assets/img/logo.png",
 "kepsek_foto": "assets/img/kepala-sekolah.png",
 "hero_badge": "Selamat Datang di",
 "hero_judul": "MI ULUL FIKRI",
 "hero_subjudul": "Tajurhalang - Bogor",
 "hero_deskripsi": "Membentuk generasi Islami yang berakhlakul karimah, berprestasi, mandiri, dan siap menghadapi tantangan masa depan.",
 "hero_btn1_label": "PPDB ONLINE",
 "hero_btn1_url": "ppdb.html",
 "hero_btn2_label": "Lihat Profil",
 "hero_btn2_url": "profil.html",
 "hero_gambar": "assets/img/HERO.png",
 "beranda_fitur": "[{\"ikon\": \"bi-mortarboard-fill\", \"judul\": \"Akademik\", \"isi\": \"Kurikulum berkualitas untuk mencetak peserta didik yang unggul dan berprestasi.\"}, {\"ikon\": \"bi-people-fill\", \"judul\": \"Kesiswaan\", \"isi\": \"Pembinaan karakter, disiplin, kepemimpinan dan pengembangan potensi siswa.\"}, {\"ikon\": \"bi-flag-fill\", \"judul\": \"Ekstrakurikuler\", \"isi\": \"Mengembangkan bakat, minat, dan karakter peserta didik melalui kegiatan yang kreatif, disiplin, dan bertanggung jawab.\"}, {\"ikon\": \"bi-newspaper\", \"judul\": \"Berita\", \"isi\": \"Menyajikan informasi terbaru mengenai kegiatan, prestasi, serta berbagai program MI Ulul Fikri.\"}]",
 "sambutan_label": "Sambutan Kepala Madrasah",
 "sambutan_judul": "Selamat Datang di MI Ulul Fikri",
 "sambutan_isi": "Assalamu'alaikum warahmatullahi wabarakatuh. Selamat datang di website resmi MI Ulul Fikri Tajurhalang Bogor. Website ini kami hadirkan sebagai media informasi, komunikasi, dan pelayanan kepada masyarakat. Kami berkomitmen menciptakan lingkungan belajar yang Islami, nyaman, inovatif, dan berprestasi sehingga mampu melahirkan generasi yang beriman, bertakwa, berakhlakul karimah serta siap menghadapi perkembangan zaman.",
 "sambutan_tombol": "Selengkapnya",
 "sambutan_tombol_url": "profil.html",
 "ppdb_kartu_tampil": "Ya",
 "ppdb_kartu_judul": "PPDB 2026/2027",
 "ppdb_kartu_isi": "Pendaftaran Peserta Didik Baru telah dibuka.",
 "ppdb_kartu_tombol": "Daftar Sekarang",
 "ppdb_kartu_tombol_url": "ppdb.html",
 "pengumuman_judul": "Pengumuman",
 "berita_judul": "Berita Terbaru",
 "galeri_judul": "Galeri Kegiatan",
 "galeri_deskripsi": "Dokumentasi kegiatan MI Ulul Fikri",
 "prestasi_label": "Prestasi Kami",
 "prestasi_judul": "Prestasi MI Ulul Fikri",
 "prestasi_deskripsi": "Berbagai prestasi akademik maupun non-akademik yang telah diraih oleh peserta didik.",
 "testimoni_label": "Testimoni",
 "testimoni_judul": "Apa Kata Orang Tua & Alumni?",
 "testimoni_deskripsi": "Kepercayaan dan kepuasan mereka adalah motivasi kami untuk terus memberikan pendidikan terbaik.",
 "lokasi_label": "Lokasi Sekolah",
 "lokasi_judul": "Kunjungi MI Ulul Fikri",
 "lokasi_deskripsi": "Kami siap menyambut Anda di lingkungan sekolah yang nyaman, aman, dan Islami.",
 "beranda_testimoni": "[{\"isi\": \"Alhamdulillah, anak saya menjadi lebih disiplin, rajin shalat, dan semakin percaya diri sejak bersekolah di MI Ulul Fikri.\", \"nama\": \"Ibu Siti Aminah\", \"peran\": \"Orang Tua Siswa\", \"foto\": \"assets/img/logotestimoni.jpg\"}, {\"isi\": \"Gurunya sangat ramah,Fasilitas nya pun bagus\", \"nama\": \"Zahrina Azzahra\", \"peran\": \"Alumni 2024\", \"foto\": \"assets/img/logotestimoni.jpg\"}, {\"isi\": \"Program pembiasaan karakter dan kegiatan ekstrakurikulernya sangat baik. Anak saya berkembang pesat.\", \"nama\": \"Bapak Ridwan\", \"peran\": \"Orang Tua Siswa\", \"foto\": \"assets/img/logotestimoni.jpg\"}, {\"isi\": \"Guru guru disini sangat ramah, tersedia fasilitas yang bagus, dan banyak ekstrakurikuler yang menarik dan diminati\", \"nama\": \"Zahra Alika Nabila\", \"peran\": \"Alumni 2024\", \"foto\": \"assets/img/logotestimoni.jpg\"}]",
 "tampil_fitur": "Ya",
 "tampil_sambutan": "Ya",
 "tampil_statistik": "Ya",
 "tampil_berita": "Ya",
 "tampil_pengumuman": "Ya",
 "tampil_galeri": "Ya",
 "tampil_prestasi": "Ya",
 "tampil_testimoni": "Ya",
 "tampil_lokasi": "Ya",
 "identitas_judul": "Identitas Madrasah",
 "identitas_list": "[{\"label\": \"Nama Madrasah\", \"isi\": \"MIS Ulul Fikri\"}, {\"label\": \"NPSN\", \"isi\": \"60707110\"}, {\"label\": \"Bentuk Pendidikan\", \"isi\": \"Madrasah Ibtidaiyah (MI)\"}, {\"label\": \"Status Sekolah\", \"isi\": \"Aktif\"}, {\"label\": \"Akreditasi\", \"isi\": \"B\"}, {\"label\": \"Kementerian Pembina\", \"isi\": \"Kementerian Agama\"}, {\"label\": \"Yayasan\", \"isi\": \"Yayasan Ulul Fikri Indonesia (YUFI)\"}, {\"label\": \"SK Depag\", \"isi\": \"D/MI-10/PP.00.4/29/2004\"}, {\"label\": \"Alamat\", \"isi\": \"Kp. Karet RT 01/12\"}, {\"label\": \"Desa\", \"isi\": \"Tajurhalang\"}, {\"label\": \"Kecamatan\", \"isi\": \"Tajurhalang\"}, {\"label\": \"Kabupaten\", \"isi\": \"Bogor\"}, {\"label\": \"Provinsi\", \"isi\": \"Jawa Barat\"}, {\"label\": \"Kode Pos\", \"isi\": \"16320\"}, {\"label\": \"Telepon\", \"isi\": \"+62 831 3873 5745\"}, {\"label\": \"Email\", \"isi\": \"miululfikri82@gmail.com\"}]",
 "identitas_ban_url": "https://ban-pdm.id/satuanpendidikan/60707110",
 "profil_label": "Profil Madrasah",
 "profil_judul": "Mengenal MI Ulul Fikri",
 "sekapur_judul": "Sekapur Sirih",
 "sekapur_p1": "Madrasah Ibtidaiyah Ulul Fikri merupakan sarana pendidikan dasar formal yang berperan penting dalam membentuk manusia Indonesia yang beriman, bertakwa kepada Allah SWT, berilmu, berakhlakul karimah, dan memiliki kepedulian sosial. Sekolah Dasar dengan program *Full Day School* ini mengacu kepada Al-Qur'an dan Hadits serta dikembangkan dalam sistem pembelajaran yang aman, aktif, kreatif, inovatif, menyenangkan, dan islami.",
 "sekapur_p2": "Dengan didukung oleh lingkungan belajar yang kondusif, tenaga pendidik yang profesional, serta berbagai kegiatan pengembangan karakter, MI Ulul Fikri berkomitmen mencetak generasi yang cerdas, mandiri, disiplin, dan berprestasi.",
 "sekapur_catatan": "Di bawah naungan Yayasan Ulul Fikri Indonesia (YUFI) — SK Depag No. D/MI-10/PP.00.4/29/2004",
 "profil_visi": "Mencerdaskan sumber daya manusia yang berilmu amaliyah, berakhlakul karimah, kreatif dan berprestasi sehingga dapat melanjutkan ke jenjang pendidikan yang lebih tinggi serta menjadi insan yang berguna bagi masyarakat.",
 "profil_misi": "Membentuk siswa yang aktif, kreatif, beriman dan bertakwa kepada Allah SWT.\nMenyiapkan siswa yang berprestasi gemilang dalam pendidikan.\nMenyiapkan siswa berdisiplin pribadi tinggi serta meningkatkan kreativitas dan kinerja tenaga pengajar.\nMembentuk tamatan MI Ulul Fikri yang berprestasi.",
 "profil_tujuan": "Mengembangkan budaya sekolah yang religius melalui kegiatan pembiasaan ibadah.\nMembentuk peserta didik yang terbiasa menerapkan budi pekerti sesuai ajaran Islam, di sekolah maupun di luar sekolah.\nMengembangkan bakat dan minat peserta didik.\nMenumbuhkan jiwa mandiri dalam diri peserta didik.\nKreatif, inovatif dan berakhlakul karimah.",
 "profil_program_rutin": "Shalat Dhuha & Shalat Dzuhur Berjamaah\nTahfidz Al-Qur'an, hafalan doa/hadits/ayat pilihan\nWisuda Tahfidz 1 Juz\nRenang 2 kali/tahun\nSains Club & Fieldtrip 1x/tahun (khusus kelas Intensif)",
 "profil_kartu": "[{\"ikon\": \"bi-mortarboard-fill\", \"judul\": \"Kelas Reguler & Intensif\", \"isi\": \"Tersedia Kelas Reguler (gratis/free SPP) dan Kelas Intensif (ber-AC, program lebih lengkap, berbayar).\"}, {\"ikon\": \"bi-building\", \"judul\": \"Fasilitas\", \"isi\": \"Ruang kelas, ruang kelas intensif, lapangan olahraga, masjid, perpustakaan, play ground, kantin, dan WC/toilet.\"}, {\"ikon\": \"bi-calendar-week\", \"judul\": \"Hari Sekolah\", \"isi\": \"KBM hari Senin - Jumat. Hari Sabtu diisi kegiatan ekstrakurikuler.\"}]",
 "akademik_label": "Akademik",
 "akademik_judul": "Program Akademik",
 "akademik_deskripsi": "Kurikulum berkualitas untuk mencetak peserta didik yang unggul dan berprestasi.",
 "akademik_kartu": "[{\"ikon\": \"bi-mortarboard-fill\", \"judul\": \"Kurikulum\", \"isi\": \"Mengacu pada Al-Qur'an dan Hadits, dipadukan dengan kurikulum nasional, dan dikembangkan dengan sistem pembelajaran *Full Day School* yang aktif, kreatif, inovatif, menyenangkan, dan islami.\"}, {\"ikon\": \"bi-book-fill\", \"judul\": \"Mata Pelajaran Unggulan\", \"isi\": \"Tahfidz Al-Qur'an, hafalan doa & hadits pilihan, Iqro, serta program pembiasaan ibadah harian (Shalat Dhuha & Dzuhur berjamaah).\"}, {\"ikon\": \"bi-clipboard-data-fill\", \"judul\": \"Sistem Penilaian\", \"isi\": \"Penilaian Tengah Semester (PTS) dan Penilaian Akhir Semester (PAS), dilengkapi momen Wisuda Tahfidz 1 Juz sebagai capaian program keagamaan.\"}]",
 "kelas_reguler_judul": "Kelas Reguler",
 "kelas_reguler_isi": "Fasilitas standar, program pembelajaran reguler, **gratis (Free SPP)**.",
 "kelas_reguler_jam": "Kelas 1: 07.00 - 11.00 | Kelas 2, 5 & 6: 07.00 - ba'da Dzuhur | Kelas 3 & 4 (siang): 13.00 - 17.00",
 "kelas_intensif_judul": "Kelas Intensif",
 "kelas_intensif_isi": "Ruang ber-AC, materi & sumber belajar lebih lengkap, program dan jam belajar lebih intensif. **Berbayar (SPP)**.",
 "kelas_intensif_jam": "Kelas 1-3: 07.00 - ba'da Dzuhur | Kelas 4-6: 07.00 - 13.30",
 "kesiswaan_label": "Kesiswaan",
 "kesiswaan_judul": "Program Kesiswaan",
 "kesiswaan_deskripsi": "Program Kesiswaan MI Ulul Fikri bertujuan membentuk peserta didik yang beriman, berakhlak mulia, disiplin, berprestasi, serta memiliki jiwa kepemimpinan melalui berbagai program pembinaan yang terintegrasi dengan nilai-nilai Islam dan Profil Pelajar Pancasila.",
 "kesiswaan_kartu": "[{\"ikon\": \"bi-people-fill\", \"judul\": \"Pembinaan Karakter Islami\", \"isi\": \"Program pembinaan akhlakul karimah melalui pembiasaan ibadah, budaya 5S (Senyum, Salam, Sapa, Sopan, Santun), pembinaan adab, kedisiplinan, kejujuran, tanggung jawab, serta pembentukan karakter peserta didik sesuai nilai-nilai Islam.\"}, {\"ikon\": \"bi-calendar-check\", \"judul\": \"Pembinaan Disiplin dan Kepemimpinan\", \"isi\": \"Menanamkan sikap disiplin, tanggung jawab, kepemimpinan, serta jiwa nasionalisme melalui kegiatan upacara bendera, organisasi siswa, latihan kepemimpinan, Paskibra, dan berbagai kegiatan pembentukan karakter lainnya.\"}, {\"ikon\": \"bi-trophy-fill\", \"judul\": \"Prestasi dan Pengembangan Potensi Siswa\", \"isi\": \"Mengembangkan bakat dan minat peserta didik melalui berbagai kegiatan akademik maupun nonakademik seperti ekstrakurikuler, lomba, pembinaan olimpiade, seni, olahraga, keagamaan, dan kegiatan kreatif lainnya untuk meraih prestasi terbaik.\"}]",
 "kesiswaan_stat": "[{\"ikon\": \"bi-people-fill\", \"angka\": \"350\", \"label\": \"Jumlah Siswa\"}, {\"ikon\": \"bi-person-badge-fill\", \"angka\": \"13\", \"label\": \"Guru BK / Wali Kelas\"}, {\"ikon\": \"bi-trophy-fill\", \"angka\": \"35\", \"label\": \"Prestasi Diraih\"}, {\"ikon\": \"bi-stars\", \"angka\": \"7\", \"label\": \"Ekstrakurikuler\"}]",
 "bidang_label": "Ruang Lingkup",
 "bidang_judul": "Bidang Pembinaan Kesiswaan",
 "bidang_kartu": "[{\"ikon\": \"bi-moon-stars-fill\", \"judul\": \"Pembinaan Akhlak dan Keagamaan\", \"daftar\": \"Shalat Dhuha\\nTahfidz Al-Qur'an\\nShalat Dzuhur dan Asar Berjamaah\\nPHBI\\nPembiasaan Doa Harian\"}, {\"ikon\": \"bi-clipboard-check-fill\", \"judul\": \"Pembinaan Kedisiplinan\", \"daftar\": \"Tata tertib peserta didik\\nBuku pembinaan pelanggaran\\nPiket Kelas\\nUpacara bendera\\nPembiasaan datang tepat waktu\"}, {\"ikon\": \"bi-flag-fill\", \"judul\": \"Pembinaan Kepemimpinan\", \"daftar\": \"Pramuka Pasundan\\nPaskibra Kujang Siliwangi\\nPetugas upacara\\nLatihan Dasar Kepemimpinan\\nOrganisasi siswa\"}, {\"ikon\": \"bi-award-fill\", \"judul\": \"Pembinaan Prestasi\", \"daftar\": \"Perlombaan Pramuka\\nPerlombaan Paskibra\\nPerlombaan Futsal\\nPentas Seni\\nPelatihan dan Pembinaan Tahfidz\\nLatihan Tekwondo\\nPelatihan Melukis\"}, {\"ikon\": \"bi-chat-heart-fill\", \"judul\": \"Bimbingan dan Konseling\", \"daftar\": \"Pendampingan peserta didik\\nKonseling\\nPembinaan karakter\\nKerjasama dengan orang tua\"}]",
 "ks_galeri_label": "Dokumentasi",
 "ks_galeri_judul": "Galeri Kegiatan Kesiswaan",
 "ks_galeri_deskripsi": "Momen pembinaan dan kegiatan peserta didik MI Ulul Fikri.",
 "ks_galeri_foto": "[{\"foto\": \"assets/img/kesiswaan/upacara.jpg\", \"label\": \"Kedisiplinan\", \"judul\": \"Upacara Bendera\"}, {\"foto\": \"assets/img/kesiswaan/pramuka.jpg\", \"label\": \"Kemandirian dan Kreatifitas\", \"judul\": \"Latihan Pramuka\"}, {\"foto\": \"assets/img/kesiswaan/solat.jpeg\", \"label\": \"Keagamaan\", \"judul\": \"Shalat Berjamaah\"}, {\"foto\": \"assets/img/kesiswaan/paskib.JPG\", \"label\": \"Kepemimpinan dan Kedisiplinan\", \"judul\": \"Latihan Paskibra\"}, {\"foto\": \"assets/img/kesiswaan/santunan.jpg\", \"label\": \"Keagamaan\", \"judul\": \"Santunan\"}, {\"foto\": \"assets/img/kesiswaan/catik.jpg\", \"label\": \"Kesenian\", \"judul\": \"Latihan Dasar Kesenian\"}]",
 "tatib_label": "Kedisiplinan",
 "tatib_judul": "Tata Tertib Peserta Didik",
 "tatib_deskripsi": "Tata tertib peserta didik disusun sebagai pedoman perilaku sehari-hari di madrasah, meliputi aturan kehadiran, seragam, ibadah, sopan santun, dan sanksi pelanggaran, guna mendukung terciptanya lingkungan belajar yang aman, disiplin, dan islami.",
 "tatib_pdf_label": "Unduh Tata Tertib (PDF)",
 "tatib_pdf_url": "assets/pdf/Tata tertib siswa madrasah ibtidaiyah ulul fikri.pdf",
 "tatib_poin": "Hadir di madrasah tepat waktu, maksimal 15 menit sebelum bel masuk.\nMengenakan seragam sesuai jadwal dengan rapi dan sopan.\nMengikuti kegiatan ibadah dan pembiasaan harian dengan tertib.\nMenjaga adab dan sopan santun kepada guru, staf, dan sesama siswa.\nMenjaga kebersihan dan fasilitas madrasah.",
 "layanan_label": "Bimbingan Konseling",
 "layanan_judul": "Layanan Pengaduan & Konseling",
 "layanan_deskripsi": "Bidang Kesiswaan menyediakan layanan pendampingan bagi peserta didik dan orang tua/wali terkait perkembangan belajar, perilaku, maupun permasalahan lain yang dihadapi siswa selama di madrasah.",
 "layanan_kartu": "[{\"ikon\": \"bi-chat-heart-fill\", \"judul\": \"Konseling Peserta Didik\", \"isi\": \"Pendampingan psikologis dan akademik untuk membantu siswa mengatasi kesulitan belajar maupun masalah pribadi.\"}, {\"ikon\": \"bi-envelope-exclamation-fill\", \"judul\": \"Pengaduan Orang Tua\", \"isi\": \"Kanal pengaduan bagi orang tua/wali untuk menyampaikan masukan, keluhan, atau saran terkait kesiswaan.\"}, {\"ikon\": \"bi-people-fill\", \"judul\": \"Kerja Sama Orang Tua\", \"isi\": \"Sinergi antara madrasah dan orang tua dalam memantau perkembangan karakter dan prestasi peserta didik.\"}]",
 "ks_kontak_label": "Kontak",
 "ks_kontak_judul": "Kontak Bidang Kesiswaan",
 "ks_kontak_sub": "Hubungi Wakil Kepala Bidang Kesiswaan",
 "ks_telepon": "+62895375689961",
 "ks_email": "miululfikri82@gmail.com",
 "ks_jam": "Senin - Sabtu, 07.00 - 14.00 WIB",
 "ks_lokasi": "MI Ulul Fikri, Tajurhalang, Bogor",
 "program_label": "Program Sekolah",
 "program_judul": "Program Rutin MI Ulul Fikri",
 "program_deskripsi": "Kegiatan pembiasaan harian dan tahunan untuk membentuk karakter religius dan berprestasi.",
 "program_kartu": "[{\"ikon\": \"bi-sunrise-fill\", \"judul\": \"Shalat Dhuha\", \"isi\": \"Pembiasaan ibadah sunnah setiap pagi sebelum memulai pelajaran.\"}, {\"ikon\": \"bi-people-fill\", \"judul\": \"Shalat Dzuhur Berjamaah\", \"isi\": \"Membiasakan shalat wajib berjamaah di lingkungan madrasah.\"}, {\"ikon\": \"bi-book-half\", \"judul\": \"Tahfidz Al-Qur'an\", \"isi\": \"Program hafalan Al-Qur'an, hafalan doa, hadits, dan ayat pilihan.\"}, {\"ikon\": \"bi-water\", \"judul\": \"Renang\", \"isi\": \"Kegiatan renang rutin 2 kali dalam setahun.\"}, {\"ikon\": \"bi-stars\", \"judul\": \"Sains Club & Fieldtrip\", \"isi\": \"Kegiatan Sains Club dan Fieldtrip 1 kali setahun (khusus Kelas Intensif).\"}, {\"ikon\": \"bi-mortarboard-fill\", \"judul\": \"Wisuda Tahfidz 1 Juz\", \"isi\": \"Apresiasi capaian siswa yang berhasil menghafal 1 Juz Al-Qur'an.\"}]",
 "ekskul_label": "Ekstrakurikuler",
 "ekskul_judul": "Program Ekstrakurikuler",
 "ekskul_deskripsi": "Kegiatan ekstrakurikuler dilaksanakan setiap hari Sabtu untuk mengembangkan bakat dan minat peserta didik.",
 "ekskul_prestasi_label": "Kebanggaan Kami",
 "ekskul_prestasi_judul": "Prestasi & Pencapaian",
 "ekskul_prestasi_deskripsi": "Prestasi dikelompokkan per ekstrakurikuler dan non-ekstrakurikuler, buah dari latihan dan pembinaan yang membawa nama madrasah harum di berbagai ajang.",
 "kontak_label": "Hubungi Kami",
 "kontak_judul": "Lokasi & Kontak Madrasah",
 "kontak_sub": "Informasi Kontak",
 "guru_label": "Tenaga Pendidik",
 "guru_judul": "Guru & Tenaga Kependidikan",
 "guru_deskripsi": "Para pendidik dan tenaga kependidikan yang mendampingi putra-putri Anda setiap hari.",
 "berita_hal_label": "Informasi",
 "berita_hal_judul": "Berita & Kegiatan",
 "berita_hal_deskripsi": "Kabar terbaru dan kegiatan di MI Ulul Fikri.",
 "pengumuman_hal_label": "Pengumuman",
 "pengumuman_hal_judul": "Pengumuman Madrasah",
 "pengumuman_hal_deskripsi": "Informasi resmi untuk orang tua, wali murid, dan masyarakat.",
 "galeri_hal_label": "Dokumentasi",
 "galeri_hal_judul": "Galeri Kegiatan",
 "ppdb_judul": "Formulir Pendaftaran Peserta Didik Baru",
 "ppdb_deskripsi": "Isi data dengan benar dan lengkap. Setelah submit, kamu akan diarahkan ke WhatsApp admin untuk konfirmasi lebih lanjut.",
 "ppdb_rekening": "[{\"bank\": \"BANK BNI\", \"nomor\": \"0227-1162-03\", \"nama\": \"YUPI DESFINA\"}, {\"bank\": \"BANK BSI\", \"nomor\": \"7124-9931-85\", \"nama\": \"YUPI DESFINA\"}, {\"bank\": \"DANA (E-WALET)\", \"nomor\": \"082125897551\", \"nama\": \"Yupi De****a, Ss\"}]",
 "ppdb_wa_nomor": "6283138735745",
 "tampil_testimoni_form": "Ya"
};
