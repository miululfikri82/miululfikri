/*=========================================
BACKEND WEBSITE MI ULUL FIKRI
Menangani: Pendaftaran PPDB, Berita, Pengumuman, Galeri, Ekstrakurikuler, Prestasi, Guru, Testimoni
Semua data disimpan di 3 sheet: "Pendaftaran", "Berita", "Pengumuman"
=========================================*/

var SS = SpreadsheetApp.getActiveSpreadsheet();

function sheet(name) {
  var s = SS.getSheetByName(name);
  if (!s) {
    s = SS.insertSheet(name);
  }
  return s;
}

function jsonOutput(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

function sheetToObjects(sh) {
  var values = sh.getDataRange().getValues();
  if (values.length < 2) return [];
  var headers = values[0];
  var rows = values.slice(1);
  return rows
    .map(function (row) {
      var obj = {};
      headers.forEach(function (h, i) { obj[h] = row[i]; });
      return obj;
    })
    .filter(function (obj) { return obj.id; }); // buang baris kosong
}

function findRowById(sh, id) {
  var values = sh.getDataRange().getValues();
  for (var i = 1; i < values.length; i++) {
    if (String(values[i][0]) === String(id)) return i + 1; // nomor baris (1-indexed)
  }
  return -1;
}

// Pastikan sheet punya semua kolom yang dibutuhkan. Kolom yang belum ada akan
// ditambahkan di ujung kanan tanpa merusak kolom & data yang sudah ada.
// Return array header terbaru (urutan sesuai kolom asli di sheet).
function ensureColumns(sh, headers) {
  if (sh.getLastRow() === 0) {
    sh.appendRow(headers);
    return headers.slice();
  }
  var currentHeaders = sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0];
  var toAdd = headers.filter(function (h) { return currentHeaders.indexOf(h) === -1; });
  if (toAdd.length) {
    sh.getRange(1, currentHeaders.length + 1, 1, toAdd.length).setValues([toAdd]);
    currentHeaders = currentHeaders.concat(toAdd);
  }
  return currentHeaders;
}

// Simpan file (base64) ke folder tertentu di Google Drive dan kembalikan URL-nya.
// Dipakai untuk bukti pembayaran maupun gambar berita. Kalau tidak ada file
// (base64 kosong), kembalikan string kosong.
function simpanFileKeDrive(folderName, base64, filename, mime) {
  if (!base64) return "";
  try {
    var folders = DriveApp.getFoldersByName(folderName);
    var folder = folders.hasNext() ? folders.next() : DriveApp.createFolder(folderName);
    var bytes = Utilities.base64Decode(base64);
    var blob = Utilities.newBlob(bytes, mime || "application/octet-stream", filename || (folderName + "_" + new Date().getTime()));
    var file = folder.createFile(blob);
    file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
    return file.getUrl();
  } catch (err) {
    return "";
  }
}

function saveBuktiBayar(base64, filename, mime) {
  return simpanFileKeDrive("Bukti Pembayaran PPDB", base64, filename, mime);
}

function simpanGambarBerita(base64, filename, mime) {
  return simpanFileKeDrive("Gambar Berita Website", base64, filename, mime);
}

/* ============ PENGATURAN PENDAFTARAN (key-value di sheet "Pengaturan") ============ */

var PENGATURAN_DEFAULT = {
  tahun_ajaran_aktif: "2026-2027",
  status_ppdb: "Buka",
  // Keterangan saat PPDB ditutup: "Kuota Penuh" | "Belum Dibuka" | "Lainnya"
  alasan_tutup: "Kuota Penuh",
  tanggal_buka: "",   // format yyyy-MM-dd, dipakai bila alasan_tutup = "Belum Dibuka"
  pesan_tutup: "",    // pesan kustom (opsional), menggantikan teks bawaan
  kuota_reguler: 30,
  kuota_intensif: 30,
  kuota_offline_reguler: 0,
  kuota_offline_intensif: 0,
  gelombang_list: JSON.stringify([
    { nama: "Gelombang I", periode: "Januari - Maret", aktif: true },
    { nama: "Gelombang II", periode: "April - Juni", aktif: true }
  ])
};

// Parse string JSON gelombang_list dari Pengaturan menjadi array object yang aman
// dipakai (kalau kosong/rusak, kembalikan array kosong bukan error).
function parseGelombangList(raw) {
  try {
    var list = JSON.parse(raw || "[]");
    if (!Array.isArray(list)) return [];
    return list.map(function (g) {
      return {
        nama: String(g.nama || "").trim(),
        periode: String(g.periode || "").trim(),
        aktif: g.aktif !== false
      };
    }).filter(function (g) { return g.nama; });
  } catch (err) {
    return [];
  }
}

function getPengaturan() {
  var sh = sheet("Pengaturan");
  if (sh.getLastRow() === 0) {
    sh.appendRow(["key", "value"]);
  }
  var values = sh.getDataRange().getValues();
  var hasil = {};
  for (var i = 1; i < values.length; i++) {
    if (values[i][0]) hasil[values[i][0]] = values[i][1];
  }
  // Google Sheets otomatis mengubah "2027-01-04" menjadi tipe tanggal; kembalikan ke teks yyyy-MM-dd
  if (hasil.tanggal_buka instanceof Date) {
    hasil.tanggal_buka = Utilities.formatDate(hasil.tanggal_buka, sh.getParent().getSpreadsheetTimeZone(), "yyyy-MM-dd");
  }
  // isi nilai default untuk key yang belum pernah diset
  Object.keys(PENGATURAN_DEFAULT).forEach(function (k) {
    if (!(k in hasil) || hasil[k] === "") hasil[k] = PENGATURAN_DEFAULT[k];
  });
  return hasil;
}

function setPengaturan(data) {
  var sh = sheet("Pengaturan");
  if (sh.getLastRow() === 0) {
    sh.appendRow(["key", "value"]);
  }
  var values = sh.getDataRange().getValues();
  var keys = Object.keys(PENGATURAN_DEFAULT);
  keys.forEach(function (key) {
    if (!(key in data)) return;
    var rowIndex = -1;
    for (var i = 1; i < values.length; i++) {
      if (values[i][0] === key) { rowIndex = i + 1; break; }
    }
    if (rowIndex === -1) {
      sh.appendRow([key, data[key]]);
      values.push([key, data[key]]);
    } else {
      sh.getRange(rowIndex, 2).setValue(data[key]);
    }
  });
  return getPengaturan();
}

// Gabungkan pengaturan tersimpan + hitungan pendaftar online per kelas,
// dipakai baik oleh admin panel maupun halaman PPDB publik.
function getPengaturanLengkap() {
  var p = getPengaturan();
  var data = sheetToObjects(sheet("Pendaftaran"));
  var onlineReguler = data.filter(function (d) { return d.kelas_pilihan === "Reguler"; }).length;
  var onlineIntensif = data.filter(function (d) { return d.kelas_pilihan === "Intensif"; }).length;
  var offlineReguler = Number(p.kuota_offline_reguler) || 0;
  var offlineIntensif = Number(p.kuota_offline_intensif) || 0;

  return {
    tahun_ajaran_aktif: p.tahun_ajaran_aktif,
    status_ppdb: p.status_ppdb,
    alasan_tutup: String(p.alasan_tutup || "Kuota Penuh"),
    tanggal_buka: String(p.tanggal_buka || ""),
    pesan_tutup: String(p.pesan_tutup || ""),
    gelombang_list: parseGelombangList(p.gelombang_list),
    kelas: {
      Reguler: {
        kuota: Number(p.kuota_reguler) || 0,
        online: onlineReguler,
        offline: offlineReguler,
        terisi: onlineReguler + offlineReguler
      },
      Intensif: {
        kuota: Number(p.kuota_intensif) || 0,
        online: onlineIntensif,
        offline: offlineIntensif,
        terisi: onlineIntensif + offlineIntensif
      }
    },
    // dipertahankan untuk kompatibilitas dengan tampilan lama
    kuota_offline_reguler: offlineReguler,
    kuota_offline_intensif: offlineIntensif,
    kuota_reguler: Number(p.kuota_reguler) || 0,
    kuota_intensif: Number(p.kuota_intensif) || 0
  };
}

/*=========================================
PENGATURAN WEBSITE
Disimpan di sheet "PengaturanWeb" (kolom: key, value).
- get_web_settings  (GET)  : dibaca semua halaman publik
- update_web_settings (POST): hanya dari admin panel
- upload_foto_pengaturan (POST): unggah gambar untuk Konten Halaman (logo, hero, foto, dst)

KEAMANAN (WAJIB): di editor Apps Script buka Project Settings > Script
Properties, tambahkan ADMIN_KEY berisi password admin. Password TIDAK ditulis
di file website. Tanpa ADMIN_KEY, semua aksi admin ditolak.
=========================================*/

var WEB_SETTINGS_DEFAULT = {
  // identitas
  nama_madrasah: "MI Ulul Fikri",
  lokasi_singkat: "Tajurhalang - Bogor",
  tagline: "Madrasah Hebat Bermartabat",
  deskripsi_footer: "Madrasah Ibtidaiyah yang berkomitmen mencetak generasi Islami, cerdas, berprestasi, berakhlakul karimah, serta siap menghadapi tantangan masa depan.",
  // kontak
  telepon: "+62 831 3873 5745",
  email: "miululfikri82@gmail.com",
  alamat: "Jl. Setapak No. 33, Kp. Karet RT 01 RW 012, Desa Tajurhalang, Kecamatan Tajurhalang, Kabupaten Bogor, Jawa Barat",
  jam_operasional: "Senin - Sabtu\n07.00 - 16.30 WIB",
  maps_embed: "",
  maps_link: "",
  // whatsapp
  wa_tampil: "Ya",
  wa_nomor: "6283138735745",
  wa_pesan: "Assalamu'alaikum, saya ingin bertanya tentang MI Ulul Fikri.",
  wa_label: "Hubungi Kami",
  // sosial media
  facebook: "https://www.facebook.com/miululfikri.yufi",
  instagram: "https://www.instagram.com/miululfikri_tajurhalang",
  youtube: "https://youtube.com/@uf_tajurhalang2551",
  tiktok: "https://www.tiktok.com/@uf_tajurhalang72",
  // tombol RDM
  rdm_tampil: "Ya",
  rdm_url: "https://misululfikri.rdm-host.my.id/",
  rdm_label: "RDM",
  // tampilan
  warna_utama: "#198754",
  mode_default: "terang",
  topbar_tampil: "Ya",
  // menu (JSON array nama file yang disembunyikan)
  menu_sembunyi: "[]",
  // footer
  copyright: "\u00a9 2026 MI Ulul Fikri. All Rights Reserved.",
  developer: "IT MI Ulul Fikri",
  // banner
  banner_aktif: "Tidak",
  banner_teks: "",
  banner_link: "",
  banner_link_label: "Selengkapnya",
  banner_warna: "kuning",
  banner_versi: "1",
  // pemeliharaan
  maintenance_aktif: "Tidak",
  maintenance_judul: "Website sedang dalam pemeliharaan",
  maintenance_pesan: "Kami sedang melakukan pembaruan. Silakan kunjungi kembali beberapa saat lagi.",
  // statistik beranda
  stat_siswa: "332",
  stat_guru: "20",
  stat_kelas: "10",
  stat_prestasi: "225",
  // ---- Konten halaman (editor "Konten Halaman" di admin) ----
  // Nilai kosong = halaman memakai isi bawaan di file HTML. Isi bawaan ada di js/konten-skema.js.
  logo_url: "",
  kepsek_foto: "",
  hero_badge: "",
  hero_judul: "",
  hero_subjudul: "",
  hero_deskripsi: "",
  hero_btn1_label: "",
  hero_btn1_url: "",
  hero_btn2_label: "",
  hero_btn2_url: "",
  hero_gambar: "",
  beranda_fitur: "",
  sambutan_label: "",
  sambutan_judul: "",
  sambutan_isi: "",
  sambutan_tombol: "",
  sambutan_tombol_url: "",
  ppdb_kartu_tampil: "",
  ppdb_kartu_judul: "",
  ppdb_kartu_isi: "",
  ppdb_kartu_tombol: "",
  ppdb_kartu_tombol_url: "",
  pengumuman_judul: "",
  berita_judul: "",
  galeri_judul: "",
  galeri_deskripsi: "",
  prestasi_label: "",
  prestasi_judul: "",
  prestasi_deskripsi: "",
  testimoni_label: "",
  testimoni_judul: "",
  testimoni_deskripsi: "",
  lokasi_label: "",
  lokasi_judul: "",
  lokasi_deskripsi: "",
  beranda_testimoni: "",
  tampil_fitur: "",
  tampil_sambutan: "",
  tampil_statistik: "",
  tampil_berita: "",
  tampil_pengumuman: "",
  tampil_galeri: "",
  tampil_prestasi: "",
  tampil_testimoni: "",
  tampil_lokasi: "",
  tampil_testimoni_form: "",
  profil_label: "",
  profil_judul: "",
  sekapur_judul: "",
  sekapur_p1: "",
  sekapur_p2: "",
  sekapur_catatan: "",
  profil_visi: "",
  profil_misi: "",
  profil_tujuan: "",
  profil_program_rutin: "",
  profil_kartu: "",
  akademik_label: "",
  akademik_judul: "",
  akademik_deskripsi: "",
  akademik_kartu: "",
  kelas_reguler_judul: "",
  kelas_reguler_isi: "",
  kelas_reguler_jam: "",
  kelas_intensif_judul: "",
  kelas_intensif_isi: "",
  kelas_intensif_jam: "",
  kesiswaan_label: "",
  kesiswaan_judul: "",
  kesiswaan_deskripsi: "",
  kesiswaan_kartu: "",
  kesiswaan_stat: "",
  bidang_label: "",
  bidang_judul: "",
  bidang_kartu: "",
  ks_galeri_label: "",
  ks_galeri_judul: "",
  ks_galeri_deskripsi: "",
  ks_galeri_foto: "",
  tatib_label: "",
  tatib_judul: "",
  tatib_deskripsi: "",
  tatib_pdf_label: "",
  tatib_pdf_url: "",
  tatib_poin: "",
  layanan_label: "",
  layanan_judul: "",
  layanan_deskripsi: "",
  layanan_kartu: "",
  ks_kontak_label: "",
  ks_kontak_judul: "",
  ks_kontak_sub: "",
  ks_telepon: "",
  ks_email: "",
  ks_jam: "",
  ks_lokasi: "",
  program_label: "",
  program_judul: "",
  program_deskripsi: "",
  program_kartu: "",
  ekskul_label: "",
  ekskul_judul: "",
  ekskul_deskripsi: "",
  ekskul_prestasi_label: "",
  ekskul_prestasi_judul: "",
  ekskul_prestasi_deskripsi: "",
  kontak_label: "",
  kontak_judul: "",
  kontak_sub: "",
  guru_label: "",
  guru_judul: "",
  guru_deskripsi: "",
  berita_hal_label: "",
  berita_hal_judul: "",
  berita_hal_deskripsi: "",
  pengumuman_hal_label: "",
  pengumuman_hal_judul: "",
  pengumuman_hal_deskripsi: "",
  galeri_hal_label: "",
  galeri_hal_judul: "",
  ppdb_judul: "",
  ppdb_deskripsi: "",
  ppdb_rekening: "",
  ppdb_wa_nomor: ""
};

function getWebSettings() {
  var sh = sheet("PengaturanWeb");
  if (sh.getLastRow() === 0) {
    sh.appendRow(["key", "value"]);
  }
  var values = sh.getDataRange().getValues();
  var hasil = {};
  for (var i = 1; i < values.length; i++) {
    if (values[i][0]) hasil[values[i][0]] = values[i][1];
  }
  Object.keys(WEB_SETTINGS_DEFAULT).forEach(function (k) {
    if (!(k in hasil)) hasil[k] = WEB_SETTINGS_DEFAULT[k];
  });
  // hanya kirim key yang dikenal (kunci rahasia / sampah tidak ikut keluar)
  var bersih = {};
  Object.keys(WEB_SETTINGS_DEFAULT).forEach(function (k) {
    bersih[k] = hasil[k] === null || hasil[k] === undefined ? "" : hasil[k];
  });
  return bersih;
}

function setWebSettings(data) {
  var sh = sheet("PengaturanWeb");
  // kolom value dipaksa teks biasa supaya nilai seperti "+62 ..." tidak dibaca sebagai rumus
  sh.getRange("B:B").setNumberFormat("@");
  if (sh.getLastRow() === 0) {
    sh.appendRow(["key", "value"]);
  }
  var values = sh.getDataRange().getValues();
  var posisi = {};
  for (var i = 1; i < values.length; i++) {
    if (values[i][0]) posisi[values[i][0]] = i + 1;
  }
  Object.keys(WEB_SETTINGS_DEFAULT).forEach(function (key) {
    if (!(key in data)) return;
    var nilai = data[key];
    if (nilai === null || nilai === undefined) nilai = "";
    nilai = String(nilai).substring(0, 20000); // kartu/daftar disimpan sebagai JSON, jadi lebih panjang dari teks biasa
    if (posisi[key]) {
      sh.getRange(posisi[key], 2).setValue(nilai);
    } else {
      sh.appendRow([key, nilai]);
    }
  });
  return getWebSettings();
}

// Unggah satu gambar untuk editor Konten Halaman. Mengembalikan URL Drive yang bisa dipakai di <img>.
function uploadFotoPengaturan(body) {
  var mime = String(body.foto_mime || "");
  if (!/^image\/(png|jpeg|webp|gif)$/.test(mime)) {
    return jsonOutput({ result: "error", message: "Format gambar harus PNG, JPG, WebP, atau GIF" });
  }
  var base64 = String(body.foto_base64 || "");
  if (!base64 || base64.length > 7000000) {
    return jsonOutput({ result: "error", message: "Gambar kosong atau terlalu besar" });
  }
  var nama = String(body.foto_nama || "gambar").replace(/[^\w.\-]+/g, "_").substring(0, 80);
  var url = simpanFileKeDrive("Foto Pengaturan Website", base64, nama, mime);
  if (!url) return jsonOutput({ result: "error", message: "Gagal menyimpan gambar ke Drive" });
  return jsonOutput({ result: "success", foto_url: url });
}

function adminKeyValid(body) {
  var kunci = PropertiesService.getScriptProperties().getProperty("ADMIN_KEY");
  if (!kunci) return false; // ADMIN_KEY wajib diisi di Script Properties
  return String(body.kunci || "") === kunci;
}

/* ============ GALERI FOTO ============
Sheet "Galeri": id, tanggal, judul, kategori, foto_url, foto_list
Satu baris = satu KEGIATAN (album). foto_url = foto sampul (foto pertama).
foto_list = teks JSON: [{"url":"...","caption":"...","tanggal":"yyyy-MM-dd"}, ...]
(banyak foto, tiap foto punya caption DAN tanggal sendiri).
Kolom "tanggal" pada baris = tanggal foto terbaru di kegiatan itu (otomatis); dipakai sebagai
tanggal cadangan untuk foto lama yang belum punya tanggal sendiri.
Baris lama tanpa foto_list tetap dianggap album berisi 1 foto (foto_url).
Foto diunggah ke folder Drive "Foto Galeri Website".
Aksi tulis (add/update/delete) memakai pemeriksaan ADMIN_KEY yang sama
dengan Pengaturan Website.
*/
var GALERI_HEADERS = ["id", "tanggal", "judul", "kategori", "foto_url", "foto_list"];
var GALERI_MAKS_FOTO = 60; // batas foto per kegiatan
var GALERI_MAKS_CAPTION = 200;
var GALERI_FOLDER = "Foto Galeri Website";

// Ubah nilai tanggal (sel Sheet bertipe Date, "yyyy-MM-dd", atau teks tanggal lain) menjadi "yyyy-MM-dd". Tidak valid => "".
function tanggalKeTeks(v) {
  if (!v) return "";
  var zona = Session.getScriptTimeZone();
  if (Object.prototype.toString.call(v) === "[object Date]") {
    return isNaN(v.getTime()) ? "" : Utilities.formatDate(v, zona, "yyyy-MM-dd");
  }
  var s = String(v).trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
  var d = new Date(s);
  return isNaN(d.getTime()) ? "" : Utilities.formatDate(d, zona, "yyyy-MM-dd");
}

// Tanggal foto paling baru dalam satu kegiatan ("" bila tidak ada satupun).
function tanggalTerbaru(daftar) {
  var t = "";
  daftar.forEach(function (it) { if (it.tanggal && it.tanggal > t) t = it.tanggal; });
  return t;
}

// Baca foto_list dari sel Sheet. Baris lama (tanpa foto_list) => 1 foto dari foto_url.
// tanggalAlbum (opsional) = tanggal cadangan untuk foto yang belum punya tanggal sendiri.
function bacaFotoList(fotoListTeks, fotoUrl, tanggalAlbum) {
  var hasil = [];
  var cadangan = tanggalKeTeks(tanggalAlbum);
  try {
    var arr = JSON.parse(String(fotoListTeks || "[]"));
    if (Array.isArray(arr)) {
      arr.forEach(function (it) {
        var u = it && String(it.url || "").trim();
        if (u) hasil.push({
          url: u,
          caption: String((it && it.caption) || "").substring(0, GALERI_MAKS_CAPTION),
          tanggal: tanggalKeTeks(it && it.tanggal) || cadangan
        });
      });
    }
  } catch (err) { /* JSON rusak: pakai cadangan di bawah */ }
  if (!hasil.length && fotoUrl) hasil.push({ url: String(fotoUrl).trim(), caption: "", tanggal: cadangan });
  return hasil;
}

function validasiFotoGambar(body) {
  if (!/^image\//i.test(String(body.foto_mime || ""))) return "File harus berupa gambar.";
  if (String(body.foto_base64).length > 9 * 1024 * 1024) return "Ukuran foto terlalu besar.";
  return "";
}

// Buat kegiatan baru dengan 1 foto pertama. Foto berikutnya ditambah lewat add_foto_galeri.
function addGaleri(body) {
  if (!adminKeyValid(body)) {
    return jsonOutput({ result: "error", message: "Kunci admin tidak cocok." });
  }
  var sh = sheet("Galeri");
  ensureColumns(sh, GALERI_HEADERS);
  var fotoUrl = String(body.foto_url || "").trim();
  if (body.foto_base64) {
    var salah = validasiFotoGambar(body);
    if (salah) return jsonOutput({ result: "error", message: salah });
    fotoUrl = simpanFileKeDrive(GALERI_FOLDER, body.foto_base64, body.foto_nama, body.foto_mime);
    if (!fotoUrl) {
      return jsonOutput({ result: "error", message: "Foto gagal disimpan ke Google Drive." });
    }
  }
  if (!fotoUrl) {
    return jsonOutput({ result: "error", message: "Foto belum dipilih." });
  }
  var id = Utilities.getUuid();
  var daftar = [{
    url: fotoUrl,
    caption: String(body.caption || "").substring(0, GALERI_MAKS_CAPTION),
    tanggal: tanggalKeTeks(body.tanggal) || tanggalKeTeks(new Date())
  }];
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var headers = ensureColumns(sh, GALERI_HEADERS);
    var o = {
      id: id,
      tanggal: daftar[0].tanggal,
      judul: String(body.judul || "").substring(0, 150),
      kategori: String(body.kategori || "").substring(0, 60),
      foto_url: fotoUrl,
      foto_list: JSON.stringify(daftar)
    };
    sh.appendRow(headers.map(function (h) { return o[h] === undefined ? "" : o[h]; }));
  } finally {
    lock.releaseLock();
  }
  return jsonOutput({ result: "success", id: id, foto_url: fotoUrl });
}

// Tambah 1 foto (beserta caption) ke kegiatan yang sudah ada.
function addFotoGaleri(body) {
  if (!adminKeyValid(body)) {
    return jsonOutput({ result: "error", message: "Kunci admin tidak cocok." });
  }
  if (!body.foto_base64) return jsonOutput({ result: "error", message: "Foto belum dipilih." });
  var salah = validasiFotoGambar(body);
  if (salah) return jsonOutput({ result: "error", message: salah });
  var sh = sheet("Galeri");
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var headers = ensureColumns(sh, GALERI_HEADERS);
    var row = findRowById(sh, body.id);
    if (row === -1) return jsonOutput({ result: "error", message: "Kegiatan tidak ditemukan" });
    var kUrl = headers.indexOf("foto_url") + 1;
    var kList = headers.indexOf("foto_list") + 1;
    var kTgl = headers.indexOf("tanggal") + 1;
    var daftar = bacaFotoList(sh.getRange(row, kList).getValue(), sh.getRange(row, kUrl).getValue(), sh.getRange(row, kTgl).getValue());
    if (daftar.length >= GALERI_MAKS_FOTO) {
      return jsonOutput({ result: "error", message: "Satu kegiatan maksimal " + GALERI_MAKS_FOTO + " foto." });
    }
    var url = simpanFileKeDrive(GALERI_FOLDER, body.foto_base64, body.foto_nama, body.foto_mime);
    if (!url) return jsonOutput({ result: "error", message: "Foto gagal disimpan ke Google Drive." });
    daftar.push({
      url: url,
      caption: String(body.caption || "").substring(0, GALERI_MAKS_CAPTION),
      tanggal: tanggalKeTeks(body.tanggal) || tanggalKeTeks(new Date())
    });
    sh.getRange(row, kList).setValue(JSON.stringify(daftar));
    sh.getRange(row, kUrl).setValue(daftar[0].url);
    if (kTgl > 0) sh.getRange(row, kTgl).setValue(tanggalTerbaru(daftar));
    return jsonOutput({ result: "success", foto_url: url, jumlah: daftar.length });
  } finally {
    lock.releaseLock();
  }
}

// Ubah data kegiatan. body.foto_list (opsional) = urutan/caption/tanggal baru; foto yang dibuang dari
// daftar ikut dihapus dari Drive. Hanya URL yang sudah ada di kegiatan itu yang diterima.
function updateGaleri(body) {
  if (!adminKeyValid(body)) {
    return jsonOutput({ result: "error", message: "Kunci admin tidak cocok." });
  }
  var sh = sheet("Galeri");
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var headers = ensureColumns(sh, GALERI_HEADERS);
    var row = findRowById(sh, body.id);
    if (row === -1) return jsonOutput({ result: "error", message: "Kegiatan tidak ditemukan" });
    var kUrl = headers.indexOf("foto_url") + 1;
    var kList = headers.indexOf("foto_list") + 1;
    var kTgl = headers.indexOf("tanggal") + 1;
    var lama = bacaFotoList(sh.getRange(row, kList).getValue(), sh.getRange(row, kUrl).getValue(), sh.getRange(row, kTgl).getValue());

    if (body.foto_base64) { // cara lama: ganti foto sampul
      if (!/^image\//i.test(String(body.foto_mime || "")) || String(body.foto_base64).length > 9 * 1024 * 1024) {
        return jsonOutput({ result: "error", message: "Foto harus gambar dan maksimal sekitar 6 MB." });
      }
      var fotoBaru = simpanFileKeDrive(GALERI_FOLDER, body.foto_base64, body.foto_nama, body.foto_mime);
      if (!fotoBaru) return jsonOutput({ result: "error", message: "Foto gagal disimpan ke Google Drive." });
      var fotoLama = lama.length ? lama[0].url : "";
      if (lama.length) lama[0].url = fotoBaru; else lama.push({ url: fotoBaru, caption: "", tanggal: tanggalKeTeks(new Date()) });
      sh.getRange(row, kUrl).setValue(fotoBaru);
      sh.getRange(row, kList).setValue(JSON.stringify(lama));
      buangFileDrive(fotoLama, GALERI_FOLDER);
    }

    if (Array.isArray(body.foto_list)) {
      var ada = {}, tglLama = {};
      lama.forEach(function (it) { ada[it.url] = true; tglLama[it.url] = it.tanggal; });
      var baru = [], dipakai = {};
      body.foto_list.forEach(function (it) {
        var u = String((it && it.url) || "").trim();
        if (!u || !ada[u] || dipakai[u]) return;
        dipakai[u] = true;
        baru.push({
          url: u,
          caption: String((it && it.caption) || "").substring(0, GALERI_MAKS_CAPTION),
          tanggal: tanggalKeTeks(it && it.tanggal) || tglLama[u] || ""
        });
      });
      if (!baru.length) {
        return jsonOutput({ result: "error", message: "Kegiatan minimal punya 1 foto. Untuk membuang semuanya, hapus kegiatannya." });
      }
      lama.forEach(function (it) { if (!dipakai[it.url]) buangFileDrive(it.url, GALERI_FOLDER); });
      sh.getRange(row, kList).setValue(JSON.stringify(baru));
      sh.getRange(row, kUrl).setValue(baru[0].url);
      var terbaru = tanggalTerbaru(baru);
      if (terbaru && kTgl > 0) sh.getRange(row, kTgl).setValue(terbaru);
    }

    ["tanggal", "judul", "kategori"].forEach(function (k) {
      if (k in body) {
        var nilai = k === "tanggal" ? body[k] : String(body[k]).substring(0, k === "judul" ? 150 : 60);
        sh.getRange(row, headers.indexOf(k) + 1).setValue(nilai);
      }
    });
    return jsonOutput({ result: "success" });
  } finally {
    lock.releaseLock();
  }
}

// Gabungkan beberapa kegiatan ke satu kegiatan utama. Foto (beserta caption) dipindahkan,
// kegiatan sumber dihapus TANPA membuang file fotonya dari Drive.
function gabungGaleri(body) {
  if (!adminKeyValid(body)) {
    return jsonOutput({ result: "error", message: "Kunci admin tidak cocok." });
  }
  var sumberIds = Array.isArray(body.sumber_ids) ? body.sumber_ids : [];
  sumberIds = sumberIds.filter(function (x, i) { return x && String(x) !== String(body.id) && sumberIds.indexOf(x) === i; });
  if (!body.id || !sumberIds.length) {
    return jsonOutput({ result: "error", message: "Pilih kegiatan utama dan minimal satu kegiatan lain." });
  }
  var sh = sheet("Galeri");
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var headers = ensureColumns(sh, GALERI_HEADERS);
    var kUrl = headers.indexOf("foto_url") + 1;
    var kList = headers.indexOf("foto_list") + 1;
    var kTgl = headers.indexOf("tanggal") + 1;
    var rowUtama = findRowById(sh, body.id);
    if (rowUtama === -1) return jsonOutput({ result: "error", message: "Kegiatan utama tidak ditemukan" });
    var daftar = bacaFotoList(sh.getRange(rowUtama, kList).getValue(), sh.getRange(rowUtama, kUrl).getValue(), sh.getRange(rowUtama, kTgl).getValue());
    var ada = {};
    daftar.forEach(function (it) { ada[it.url] = true; });
    var baris = [];
    for (var i = 0; i < sumberIds.length; i++) {
      var r = findRowById(sh, sumberIds[i]);
      if (r === -1) return jsonOutput({ result: "error", message: "Ada kegiatan yang tidak ditemukan. Muat ulang daftar lalu coba lagi." });
      // tanggal kegiatan sumber ikut dibawa ke foto yang belum punya tanggal sendiri, supaya tidak hilang saat digabung
      bacaFotoList(sh.getRange(r, kList).getValue(), sh.getRange(r, kUrl).getValue(), sh.getRange(r, kTgl).getValue()).forEach(function (it) {
        if (!ada[it.url]) { ada[it.url] = true; daftar.push(it); }
      });
      baris.push(sumberIds[i]);
    }
    if (daftar.length > GALERI_MAKS_FOTO) {
      return jsonOutput({ result: "error", message: "Hasil gabungan " + daftar.length + " foto, melebihi batas " + GALERI_MAKS_FOTO + " foto per kegiatan." });
    }
    sh.getRange(rowUtama, kList).setValue(JSON.stringify(daftar));
    sh.getRange(rowUtama, kUrl).setValue(daftar[0].url);
    var terbaruGabung = tanggalTerbaru(daftar);
    if (terbaruGabung && kTgl > 0) sh.getRange(rowUtama, kTgl).setValue(terbaruGabung);
    baris.forEach(function (id) {
      var r2 = findRowById(sh, id); // dicari ulang: nomor baris bergeser setelah ada yang dihapus
      if (r2 !== -1) sh.deleteRow(r2);
    });
    return jsonOutput({ result: "success", jumlah: daftar.length, digabung: baris.length });
  } finally {
    lock.releaseLock();
  }
}

function deleteGaleri(body) {
  if (!adminKeyValid(body)) {
    return jsonOutput({ result: "error", message: "Kunci admin tidak cocok." });
  }
  var sh = sheet("Galeri");
  var headers = ensureColumns(sh, GALERI_HEADERS);
  var row = findRowById(sh, body.id);
  if (row === -1) return jsonOutput({ result: "error", message: "Kegiatan tidak ditemukan" });
  var daftar = bacaFotoList(sh.getRange(row, headers.indexOf("foto_list") + 1).getValue(), sh.getRange(row, headers.indexOf("foto_url") + 1).getValue());
  sh.deleteRow(row);
  daftar.forEach(function (it) { buangFileDrive(it.url, GALERI_FOLDER); });
  return jsonOutput({ result: "success" });
}

// Buang file dari Drive hanya jika memang file unggahan di folder tsb (bukan tautan luar / foto bawaan website).
function buangFileDrive(url, folderName) {
  try {
    var fileId = ekstrakDriveFileId(url);
    if (!fileId) return;
    var file = DriveApp.getFileById(fileId);
    var parents = file.getParents();
    while (parents.hasNext()) {
      if (parents.next().getName() === folderName) { file.setTrashed(true); break; }
    }
  } catch (err) { /* file sudah tidak ada: abaikan */ }
}

/* ============ PRESTASI ============
Sheet "Prestasi": id, tahun, peringkat, judul, deskripsi, kategori, ikon, foto_url, tampil, jenis
jenis    : "ekskul" (prestasi milik satu ekstrakurikuler) | "non" (non-ekstrakurikuler); kosong = ditebak dari kategori
kategori : nama ekstrakurikuler (jenis ekskul) atau bidang prestasi, mis. Akademik (jenis non)
*/
var PRESTASI_HEADERS = ["id", "tahun", "peringkat", "judul", "deskripsi", "kategori", "ikon", "foto_url", "tampil", "jenis"];
var PRESTASI_FOLDER = "Foto Prestasi Website";
var PRESTASI_BATAS = { tahun: 10, peringkat: 40, judul: 150, deskripsi: 400, kategori: 60, ikon: 40, tampil: 10, jenis: 10 };

// Bersihkan & batasi panjang isian prestasi. tampil: semua | beranda | ekskul (kosong = semua)
function nilaiPrestasi(body) {
  var nilai = {};
  Object.keys(PRESTASI_BATAS).forEach(function (k) {
    nilai[k] = String(body[k] || "").trim().substring(0, PRESTASI_BATAS[k]);
  });
  if (["semua", "beranda", "ekskul"].indexOf(nilai.tampil) === -1) nilai.tampil = "semua";
  if (["ekskul", "non"].indexOf(nilai.jenis) === -1) nilai.jenis = "";
  return nilai;
}

function simpanPrestasi(body, ubah) {
  if (!adminKeyValid(body)) return jsonOutput({ result: "error", message: "Kunci admin tidak cocok." });
  var nilai = nilaiPrestasi(body);
  if (!nilai.judul || (!nilai.peringkat && nilai.tampil !== "ekskul")) {
    return jsonOutput({ result: "error", message: "Judul lomba dan peringkat wajib diisi." });
  }
  if (nilai.jenis === "ekskul" && !nilai.kategori) {
    return jsonOutput({ result: "error", message: "Pilih atau isi nama ekstrakurikuler untuk prestasi ini." });
  }
  var sh = sheet("Prestasi");
  var headers = ensureColumns(sh, PRESTASI_HEADERS);
  if (body.foto_base64) {
    if (!/^image\//i.test(String(body.foto_mime || "")) || String(body.foto_base64).length > 9 * 1024 * 1024) {
      return jsonOutput({ result: "error", message: "Foto harus gambar dan maksimal sekitar 6 MB." });
    }
    var fotoUrl = simpanFileKeDrive(PRESTASI_FOLDER, body.foto_base64, body.foto_nama, body.foto_mime);
    if (!fotoUrl) return jsonOutput({ result: "error", message: "Foto gagal disimpan ke Google Drive." });
    nilai.foto_url = fotoUrl;
  }
  if (ubah) {
    var row = findRowById(sh, body.id);
    if (row === -1) return jsonOutput({ result: "error", message: "Prestasi tidak ditemukan" });
    Object.keys(nilai).forEach(function (k) {
      sh.getRange(row, headers.indexOf(k) + 1).setValue(nilai[k]);
    });
    return jsonOutput({ result: "success" });
  }
  var id = Utilities.getUuid();
  sh.appendRow(headers.map(function (h) { return h === "id" ? id : (nilai[h] || ""); }));
  return jsonOutput({ result: "success", id: id });
}

function listPrestasi(meta) {
  var sh = sheet("Prestasi");
  ensureColumns(sh, PRESTASI_HEADERS);
  var data = sheetToObjects(sh).reverse(); // terbaru diinput di atas
  data.sort(function (a, b) { return (Number(b.tahun) || 0) - (Number(a.tahun) || 0); }); // tahun terbaru dulu
  return meta ? listMeta("prestasi", data) : jsonOutput(data);
}

/* ============ EKSTRAKURIKULER (daftar program) ============
Sheet "Ekstrakurikuler": id, urutan, nama, deskripsi, ikon, warna, wajib
Tampil sebagai kartu "Pilihan Program" di halaman Ekstrakurikuler.
Nama program juga dipakai untuk mengelompokkan prestasi (kolom kategori pada sheet Prestasi). */
var EKSKUL_HEADERS = ["id", "urutan", "nama", "deskripsi", "ikon", "warna", "wajib"];

function nilaiEkskul(body) {
  var ikon = String(body.ikon || "").trim().replace(/^bi-/, "");
  var warna = String(body.warna || "").trim();
  var wajib = body.wajib === true || /^(ya|true|1)$/i.test(String(body.wajib || ""));
  return {
    nama: String(body.nama || "").trim().substring(0, 80),
    deskripsi: String(body.deskripsi || "").trim().substring(0, 400),
    ikon: /^[a-z0-9-]{2,40}$/.test(ikon) ? ikon : "star-fill",
    warna: /^#[0-9a-fA-F]{6}$/.test(warna) ? warna.toUpperCase() : "#198754",
    wajib: wajib ? "Ya" : ""
  };
}

function simpanEkskul(body, ubah) {
  if (!adminKeyValid(body)) return jsonOutput({ result: "error", message: "Kunci admin tidak cocok." });
  var nilai = nilaiEkskul(body);
  if (!nilai.nama) return jsonOutput({ result: "error", message: "Nama ekstrakurikuler wajib diisi." });
  var sh = sheet("Ekstrakurikuler");
  var headers = ensureColumns(sh, EKSKUL_HEADERS);
  var kembar = sheetToObjects(sh).some(function (o) {
    return String(o.id) !== String(body.id || "") && String(o.nama).toLowerCase() === nilai.nama.toLowerCase();
  });
  if (kembar) return jsonOutput({ result: "error", message: "Ekstrakurikuler dengan nama itu sudah ada." });
  if (ubah) {
    var row = findRowById(sh, body.id);
    if (row === -1) return jsonOutput({ result: "error", message: "Ekstrakurikuler tidak ditemukan" });
    Object.keys(nilai).forEach(function (k) {
      sh.getRange(row, headers.indexOf(k) + 1).setValue(nilai[k]);
    });
    return jsonOutput({ result: "success" });
  }
  var id = Utilities.getUuid();
  nilai.id = id;
  nilai.urutan = maxUrutanGuru(sh) + 1;
  sh.appendRow(headers.map(function (h) { return nilai[h] === undefined ? "" : nilai[h]; }));
  return jsonOutput({ result: "success", id: id });
}

function listEkskul(meta) {
  var sh = sheet("Ekstrakurikuler");
  ensureColumns(sh, EKSKUL_HEADERS);
  var data = sheetToObjects(sh).map(function (o, i) { o._i = i; return o; });
  data.sort(function (a, b) { return ((Number(a.urutan) || 9999) - (Number(b.urutan) || 9999)) || (a._i - b._i); });
  data.forEach(function (o) { delete o._i; });
  return meta ? listMeta("ekskul", data) : jsonOutput(data);
}

// body.ids = daftar id ekstrakurikuler sesuai urutan baru
function reorderEkskul(body) {
  if (!adminKeyValid(body)) return jsonOutput({ result: "error", message: "Kunci admin tidak cocok." });
  if (!Array.isArray(body.ids)) return jsonOutput({ result: "error", message: "Daftar urutan tidak valid." });
  var sh = sheet("Ekstrakurikuler");
  var headers = ensureColumns(sh, EKSKUL_HEADERS);
  var kolom = headers.indexOf("urutan") + 1;
  body.ids.forEach(function (id, i) {
    var row = findRowById(sh, id);
    if (row !== -1) sh.getRange(row, kolom).setValue(i + 1);
  });
  return jsonOutput({ result: "success" });
}

/* ============ GURU & TENAGA KEPENDIDIKAN ============
Sheet "Guru": id, urutan, jabatan, nama, bio, foto_url, foto_fit, foto_posisi, foto_latar
*/
var GURU_HEADERS = ["id", "urutan", "jabatan", "nama", "bio", "foto_url", "foto_fit", "foto_posisi", "foto_latar"];
var GURU_FOLDER = "Foto Guru Website";

function nilaiGuru(body) {
  var n = {
    jabatan: String(body.jabatan || "").trim().substring(0, 120),
    nama: String(body.nama || "").trim().substring(0, 120),
    bio: String(body.bio || "").trim().substring(0, 4000),
    foto_fit: body.foto_fit === "contain" || body.foto_fit === "cover" ? body.foto_fit : "",
    foto_posisi: ["top", "center", "bottom", "center 80%"].indexOf(body.foto_posisi) > -1 ? body.foto_posisi : "",
    foto_latar: /^#[0-9a-fA-F]{6}$/.test(String(body.foto_latar || "")) ? String(body.foto_latar).toUpperCase() : ""
  };
  return n;
}

function maxUrutanGuru(sh) {
  var m = 0;
  sheetToObjects(sh).forEach(function (o) { m = Math.max(m, Number(o.urutan) || 0); });
  return m;
}

function simpanGuru(body, ubah) {
  if (!adminKeyValid(body)) return jsonOutput({ result: "error", message: "Kunci admin tidak cocok." });
  var nilai = nilaiGuru(body);
  if (!nilai.nama || !nilai.jabatan) return jsonOutput({ result: "error", message: "Nama dan jabatan wajib diisi." });
  var sh = sheet("Guru");
  var headers = ensureColumns(sh, GURU_HEADERS);
  var fotoLama = "";
  if (body.foto_base64) {
    if (!/^image\//i.test(String(body.foto_mime || "")) || String(body.foto_base64).length > 9 * 1024 * 1024) {
      return jsonOutput({ result: "error", message: "Foto harus gambar dan maksimal sekitar 6 MB." });
    }
    var fotoUrl = simpanFileKeDrive(GURU_FOLDER, body.foto_base64, body.foto_nama, body.foto_mime);
    if (!fotoUrl) return jsonOutput({ result: "error", message: "Foto gagal disimpan ke Google Drive." });
    nilai.foto_url = fotoUrl;
  }
  if (ubah) {
    var row = findRowById(sh, body.id);
    if (row === -1) return jsonOutput({ result: "error", message: "Data guru tidak ditemukan" });
    if (nilai.foto_url) fotoLama = String(sh.getRange(row, headers.indexOf("foto_url") + 1).getValue() || "");
    if (body.urutan !== undefined && body.urutan !== "" && !isNaN(Number(body.urutan))) nilai.urutan = Number(body.urutan);
    Object.keys(nilai).forEach(function (k) {
      sh.getRange(row, headers.indexOf(k) + 1).setValue(nilai[k]);
    });
    if (fotoLama) buangFileDrive(fotoLama, GURU_FOLDER);
    return jsonOutput({ result: "success" });
  }
  var id = Utilities.getUuid();
  nilai.id = id;
  nilai.urutan = maxUrutanGuru(sh) + 1;
  sh.appendRow(headers.map(function (h) { return nilai[h] === undefined ? "" : nilai[h]; }));
  return jsonOutput({ result: "success", id: id });
}

function listGuru(meta) {
  var sh = sheet("Guru");
  ensureColumns(sh, GURU_HEADERS);
  var data = sheetToObjects(sh).map(function (o, i) { o._i = i; return o; });
  data.sort(function (a, b) { return ((Number(a.urutan) || 9999) - (Number(b.urutan) || 9999)) || (a._i - b._i); });
  data.forEach(function (o) { delete o._i; });
  return meta ? listMeta("guru", data) : jsonOutput(data);
}

function deleteGuru(body) {
  if (!adminKeyValid(body)) return jsonOutput({ result: "error", message: "Kunci admin tidak cocok." });
  var sh = sheet("Guru");
  var headers = ensureColumns(sh, GURU_HEADERS);
  var row = findRowById(sh, body.id);
  if (row === -1) return jsonOutput({ result: "error", message: "Data guru tidak ditemukan" });
  var url = String(sh.getRange(row, headers.indexOf("foto_url") + 1).getValue() || "");
  sh.deleteRow(row);
  buangFileDrive(url, GURU_FOLDER);
  return jsonOutput({ result: "success" });
}

// body.ids = daftar id guru sesuai urutan baru
function reorderGuru(body) {
  if (!adminKeyValid(body)) return jsonOutput({ result: "error", message: "Kunci admin tidak cocok." });
  if (!Array.isArray(body.ids)) return jsonOutput({ result: "error", message: "Daftar urutan tidak valid." });
  var sh = sheet("Guru");
  var headers = ensureColumns(sh, GURU_HEADERS);
  var kolom = headers.indexOf("urutan") + 1;
  body.ids.forEach(function (id, i) {
    var row = findRowById(sh, id);
    if (row !== -1) sh.getRange(row, kolom).setValue(i + 1);
  });
  return jsonOutput({ result: "success" });
}

/* ============ PINDAHKAN FOTO KE GOOGLE DRIVE ============
Foto yang masih berupa jalur file di hosting (mis. assets/img/gallery1.jpg) diunggah ke
Drive, lalu foto_url di Sheet diganti dengan tautan Drive. Dipanggil satu foto per request
dari Admin Panel. Setelah itu file di folder assets boleh dihapus dari hosting. */
function pindahFoto(body) {
  if (!adminKeyValid(body)) return jsonOutput({ result: "error", message: "Kunci admin tidak cocok." });
  var cfg = {
    galeri: { nama: "Galeri", headers: GALERI_HEADERS, folder: GALERI_FOLDER },
    guru: { nama: "Guru", headers: GURU_HEADERS, folder: GURU_FOLDER },
    prestasi: { nama: "Prestasi", headers: PRESTASI_HEADERS, folder: PRESTASI_FOLDER }
  }[String(body.jenis || "")];
  if (!cfg) return jsonOutput({ result: "error", message: "Jenis konten tidak dikenali." });
  if (!/^image\//i.test(String(body.foto_mime || "")) || !body.foto_base64 || String(body.foto_base64).length > 9 * 1024 * 1024) {
    return jsonOutput({ result: "error", message: "Foto harus gambar dan maksimal sekitar 6 MB." });
  }
  var sh = sheet(cfg.nama);
  var headers = ensureColumns(sh, cfg.headers);
  var row = findRowById(sh, body.id);
  if (row === -1) return jsonOutput({ result: "error", message: "Data tidak ditemukan" });
  var kolom = headers.indexOf("foto_url") + 1;
  var lama = String(sh.getRange(row, kolom).getValue() || "");
  var url = simpanFileKeDrive(cfg.folder, body.foto_base64, body.foto_nama, body.foto_mime);
  if (!url) return jsonOutput({ result: "error", message: "Foto gagal disimpan ke Google Drive." });
  sh.getRange(row, kolom).setValue(url);
  if (String(body.jenis) === "galeri") { // samakan juga daftar foto kegiatan
    var kList = headers.indexOf("foto_list") + 1;
    var daftar = bacaFotoList(sh.getRange(row, kList).getValue(), "");
    if (daftar.length) {
      daftar.forEach(function (it) { if (it.url === lama) it.url = url; });
      sh.getRange(row, kList).setValue(JSON.stringify(daftar));
    }
  }
  buangFileDrive(lama, cfg.folder); // hanya berlaku bila foto lama memang file Drive di folder tsb
  return jsonOutput({ result: "success", foto_url: url });
}

/* ============ IMPOR KONTEN BAWAAN ============
Memindahkan konten yang tertanam di HTML (galeri, prestasi, guru) menjadi baris
di Google Sheet supaya bisa diubah & dihapus dari Admin Panel. Setelah diimpor,
halaman publik hanya menampilkan data dari Sheet (penanda disimpan di Script Properties).
Aman dijalankan berulang: item yang sudah ada dilewati. */
function bawaanDiimpor(jenis) {
  return PropertiesService.getScriptProperties().getProperty("BAWAAN_" + jenis) === "1";
}

function listMeta(jenis, data) {
  return jsonOutput({ diimpor: bawaanDiimpor(jenis), data: data });
}

function importBawaan(body) {
  if (!adminKeyValid(body)) return jsonOutput({ result: "error", message: "Kunci admin tidak cocok." });
  var jenis = String(body.jenis || "");
  var items = body.items;
  if (!Array.isArray(items) || !items.length || items.length > 80) {
    return jsonOutput({ result: "error", message: "Data bawaan tidak valid." });
  }
  var cfg = {
    galeri: {
      nama: "Galeri", headers: GALERI_HEADERS, balik: true,
      bersih: function (it) {
        var foto = String(it.foto_url || "").trim().substring(0, 500);
        if (!foto) return null;
        return { tanggal: String(it.tanggal || "").substring(0, 20), judul: String(it.judul || "").trim().substring(0, 150), kategori: String(it.kategori || "").trim().substring(0, 60), foto_url: foto };
      },
      // kunci memakai judul+kategori (bukan foto_url) karena foto_url berubah jadi tautan Drive setelah dipindahkan
      kunci: function (o) { return [o.judul, o.kategori].join("|"); }
    },
    prestasi: {
      nama: "Prestasi", headers: PRESTASI_HEADERS, balik: true,
      bersih: function (it) { var n = nilaiPrestasi(it); return n.judul ? n : null; },
      kunci: function (o) { return [o.judul, o.peringkat, o.tahun, o.tampil || "semua"].join("|"); }
    },
    ekskul: {
      nama: "Ekstrakurikuler", headers: EKSKUL_HEADERS, balik: false,
      bersih: function (it) { var n = nilaiEkskul(it); return n.nama ? n : null; },
      kunci: function (o) { return String(o.nama).toLowerCase(); }
    },
    guru: {
      nama: "Guru", headers: GURU_HEADERS, balik: false,
      bersih: function (it) { var n = nilaiGuru(it); n.foto_url = String(it.foto_url || "").trim().substring(0, 500); return n.nama && n.jabatan ? n : null; },
      kunci: function (o) { return o.nama + "|" + o.jabatan; }
    }
  }[jenis];
  if (!cfg) return jsonOutput({ result: "error", message: "Jenis konten tidak dikenali." });

  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var sh = sheet(cfg.nama);
    var headers = ensureColumns(sh, cfg.headers);
    var ada = {};
    sheetToObjects(sh).forEach(function (o) {
      ada[cfg.kunci({ foto_url: o.foto_url, kategori: o.kategori, judul: o.judul, peringkat: o.peringkat, tahun: o.tahun, tampil: o.tampil, nama: o.nama, jabatan: o.jabatan })] = true;
    });
    var baru = [], dilewati = 0;
    items.forEach(function (it) {
      var o = cfg.bersih(it);
      if (!o) { dilewati++; return; }
      var k = cfg.kunci(o);
      if (ada[k]) { dilewati++; return; }
      ada[k] = true;
      baru.push(o);
    });
    // daftar galeri/prestasi ditampilkan dari baris terbawah: balik agar urutan tampil sama dengan HTML asli
    if (cfg.balik) baru.reverse();
    var urutBerurut = jenis === "guru" || jenis === "ekskul";
    var dasarUrutan = urutBerurut ? maxUrutanGuru(sh) : 0;
    var rows = baru.map(function (o, i) {
      o.id = Utilities.getUuid();
      if (urutBerurut) o.urutan = dasarUrutan + i + 1;
      return headers.map(function (h) { return o[h] === undefined ? "" : o[h]; });
    });
    if (rows.length) {
      sh.getRange(sh.getLastRow() + 1, 1, rows.length, headers.length).setValues(rows);
    }
    PropertiesService.getScriptProperties().setProperty("BAWAAN_" + jenis, "1");
    return jsonOutput({ result: "success", ditambah: rows.length, dilewati: dilewati });
  } finally {
    lock.releaseLock();
  }
}

/* ================= doGet: untuk membaca data (publik & admin) ================= */
function doGet(e) {
  var action = e.parameter.action || "";

  if (action === "list_berita") {
    return jsonOutput(sheetToObjects(sheet("Berita")).reverse());
  }
  if (action === "list_pengumuman") {
    return jsonOutput(sheetToObjects(sheet("Pengumuman")).reverse());
  }
  if (action === "rekap_kuota") {
    var data = sheetToObjects(sheet("Pendaftaran"));
    var terverifikasi = data.filter(function (d) { return d.status === "Terverifikasi"; }).length;
    return jsonOutput({ total_pendaftar: data.length, terverifikasi: terverifikasi });
  }
  if (action === "list_biaya") {
    return jsonOutput(sheetToObjects(sheet("BiayaMasuk")).reverse());
  }
  if (action === "list_persyaratan") {
    return jsonOutput(sheetToObjects(sheet("Persyaratan")).reverse());
  }
  if (action === "get_pengaturan") {
    return jsonOutput(getPengaturanLengkap());
  }
  if (action === "list_galeri") {
    var sg = sheet("Galeri");
    ensureColumns(sg, GALERI_HEADERS);
    var dataGaleri = sheetToObjects(sg).reverse();
    return e.parameter.meta ? listMeta("galeri", dataGaleri) : jsonOutput(dataGaleri);
  }
  if (action === "list_prestasi") {
    return listPrestasi(!!e.parameter.meta);
  }
  if (action === "list_guru") {
    return listGuru(!!e.parameter.meta);
  }
  if (action === "list_ekskul") {
    return listEkskul(!!e.parameter.meta);
  }
  if (action === "get_web_settings") {
    return jsonOutput(getWebSettings());
  }
  if (action === "list_testimoni") {
    return listTestimoniPublik();
  }

  return ContentService.createTextOutput("Script aktif. Gunakan parameter ?action=").setMimeType(ContentService.MimeType.TEXT);
}

/* ================= doPost: untuk menulis/mengubah data ================= */
// Hanya aksi ini yang boleh dipakai tanpa login admin
var AKSI_PUBLIK = ["submit_ppdb", "kirim_testimoni"];

function doPost(e) {
  // Dua cara masuk: form submit klasik (e.parameter) ATAU fetch JSON (e.postData.contents)
  var p = e.parameter;
  var isJson = e.postData && e.postData.type === "text/plain";
  var body = {};
  if (isJson) {
    try { body = JSON.parse(e.postData.contents); } catch (err) { body = {}; }
  }
  // Kalau data dikirim sebagai JSON (fetch dari ppdb.js/admin.js), pakai body.
  // Kalau dikirim sebagai form submit klasik, pakai e.parameter.
  var data = (isJson && Object.keys(body).length) ? body : p;
  var action = data.action || "";

  if (!action) {
    return jsonOutput({ result: "error", message: "Aksi tidak ditemukan pada request" });
  }

  // ---- PENGAMAN: selain formulir publik, semua aksi wajib kunci admin ----
  if (AKSI_PUBLIK.indexOf(action) === -1) {
    if (!adminKeyValid(body)) {
      Utilities.sleep(1500); // memperlambat percobaan menebak password
      return jsonOutput({ result: "error", code: "AUTH", message: "Kunci admin tidak cocok. Silakan login ulang." });
    }
    if (action === "cek_login") return jsonOutput({ result: "success" });
    if (action === "list_ppdb") return jsonOutput(sheetToObjects(sheet("Pendaftaran")).reverse());
    if (action === "download_ppdb_pdf") return downloadPpdbPdf(body.id);
  }

  if (action === "submit_ppdb") {
    return submitPpdb(data);
  }
  if (action === "verify_ppdb") {
    return verifyPpdb(body.id);
  }
  if (action === "add_berita") {
    return addBerita(body);
  }
  if (action === "update_berita") {
    return updateBerita(body);
  }
  if (action === "delete_berita") {
    return deleteRow("Berita", body.id);
  }
  if (action === "add_pengumuman") {
    return addPengumuman(body);
  }
  if (action === "update_pengumuman") {
    return updatePengumuman(body);
  }
  if (action === "delete_pengumuman") {
    return deleteRow("Pengumuman", body.id);
  }
  if (action === "add_biaya") {
    return addBiaya(body);
  }
  if (action === "update_biaya") {
    return updateBiaya(body);
  }
  if (action === "delete_biaya") {
    return deleteRow("BiayaMasuk", body.id);
  }
  if (action === "add_persyaratan") {
    return addPersyaratan(body);
  }
  if (action === "update_persyaratan") {
    return updatePersyaratan(body);
  }
  if (action === "delete_persyaratan") {
    return deleteRow("Persyaratan", body.id);
  }
  if (action === "update_pengaturan") {
    return jsonOutput({ result: "success", data: setPengaturan(body) });
  }
  if (action === "add_galeri") {
    return addGaleri(body);
  }
  if (action === "add_foto_galeri") {
    return addFotoGaleri(body);
  }
  if (action === "gabung_galeri") {
    return gabungGaleri(body);
  }
  if (action === "update_galeri") {
    return updateGaleri(body);
  }
  if (action === "delete_galeri") {
    return deleteGaleri(body);
  }
  if (action === "add_prestasi") {
    return simpanPrestasi(body, false);
  }
  if (action === "update_prestasi") {
    return simpanPrestasi(body, true);
  }
  if (action === "delete_prestasi") {
    if (!adminKeyValid(body)) return jsonOutput({ result: "error", message: "Kunci admin tidak cocok." });
    return deleteRow("Prestasi", body.id);
  }
  if (action === "add_ekskul") {
    return simpanEkskul(body, false);
  }
  if (action === "update_ekskul") {
    return simpanEkskul(body, true);
  }
  if (action === "delete_ekskul") {
    if (!adminKeyValid(body)) return jsonOutput({ result: "error", message: "Kunci admin tidak cocok." });
    return deleteRow("Ekstrakurikuler", body.id);
  }
  if (action === "reorder_ekskul") {
    return reorderEkskul(body);
  }
  if (action === "add_guru") {
    return simpanGuru(body, false);
  }
  if (action === "update_guru") {
    return simpanGuru(body, true);
  }
  if (action === "delete_guru") {
    return deleteGuru(body);
  }
  if (action === "reorder_guru") {
    return reorderGuru(body);
  }
  if (action === "pindah_foto") {
    return pindahFoto(body);
  }
  if (action === "import_bawaan") {
    return importBawaan(body);
  }
  if (action === "update_web_settings") {
    if (!adminKeyValid(body)) {
      return jsonOutput({ result: "error", message: "Kunci admin tidak cocok. Periksa ADMIN_KEY di Script Properties." });
    }
    return jsonOutput({ result: "success", data: setWebSettings(body) });
  }
  if (action === "kirim_testimoni") {
    return kirimTestimoni(data);
  }
  if (action === "list_testimoni_admin") {
    return listTestimoniAdmin(body);
  }
  if (action === "set_status_testimoni") {
    return setStatusTestimoni(body);
  }
  if (action === "update_testimoni") {
    return updateTestimoni(body);
  }
  if (action === "delete_testimoni") {
    return deleteTestimoni(body);
  }
  if (action === "upload_foto_pengaturan") {
    if (!adminKeyValid(body)) {
      return jsonOutput({ result: "error", message: "Kunci admin tidak cocok. Periksa ADMIN_KEY di Script Properties." });
    }
    return uploadFotoPengaturan(body);
  }

  return jsonOutput({ result: "error", message: "Aksi tidak dikenali" });
}

/* ============ TESTIMONI DARI PUBLIK (perlu disetujui admin) ============
Sheet "Testimoni": id, tanggal, nama, peran, isi, kontak, status
status = Menunggu | Disetujui | Ditolak. Hanya yang Disetujui tampil di Beranda.
"kontak" (opsional) hanya bisa dibaca admin, tidak pernah dikirim ke halaman publik. */
var TESTIMONI_HEADERS = ["id", "tanggal", "nama", "peran", "isi", "kontak", "status"];
var TESTIMONI_STATUS = ["Menunggu", "Disetujui", "Ditolak"];
var TESTIMONI_MIN_ISI = 20;
var TESTIMONI_MAKS_ISI = 400;
var TESTIMONI_MAKS_ANTREAN = 100;   // batas testimoni berstatus Menunggu
var TESTIMONI_MAKS_PER_10MENIT = 10; // batas kiriman dari seluruh pengunjung dalam 10 menit
var TESTIMONI_MAKS_TAMPIL = 30;

function bersihTeksPendek(v, maks) {
  return String(v === undefined || v === null ? "" : v).replace(/[\u0000-\u001f\u007f]+/g, " ").replace(/\s+/g, " ").trim().substring(0, maks);
}

function bersihTeksIsi(v, maks) {
  return String(v === undefined || v === null ? "" : v)
    .replace(/\r/g, "")
    .replace(/[\u0000-\u0009\u000b-\u001f\u007f]+/g, " ")
    .replace(/[ \t]+/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim()
    .substring(0, maks);
}

function adaTautan(s) {
  return /(https?:\/\/|www\.|[a-z0-9-]+\.(com|net|org|id|co|xyz|top|info|site|online)\b)/i.test(s);
}

// Dipanggil dari form publik di Beranda. Tidak memakai kunci admin; dilindungi honeypot, batas kiriman, dan validasi.
function kirimTestimoni(p) {
  if (String(p.website || "") !== "") { // kolom jebakan terisi = bot; pura-pura berhasil
    return jsonOutput({ result: "success", message: "Terima kasih." });
  }
  var nama = bersihTeksPendek(p.nama, 60);
  var peran = bersihTeksPendek(p.peran, 60) || "Orang Tua Siswa";
  var kontak = bersihTeksPendek(p.kontak, 80);
  var isi = bersihTeksIsi(p.isi, TESTIMONI_MAKS_ISI);

  if (nama.length < 2) return jsonOutput({ result: "error", message: "Nama minimal 2 huruf." });
  if (isi.length < TESTIMONI_MIN_ISI) return jsonOutput({ result: "error", message: "Testimoni minimal " + TESTIMONI_MIN_ISI + " karakter." });
  if (adaTautan(nama + " " + peran + " " + isi)) return jsonOutput({ result: "error", message: "Testimoni tidak boleh berisi tautan atau alamat website." });
  var mulai = Number(p.t) || 0;
  if (mulai && Date.now() - mulai < 3000) return jsonOutput({ result: "error", message: "Mohon periksa kembali isian Anda, lalu kirim lagi." });

  var cache = CacheService.getScriptCache();
  var digest = Utilities.computeDigest(Utilities.DigestAlgorithm.MD5, isi.toLowerCase().replace(/\s+/g, ""));
  var kunciIsi = "testi_" + Utilities.base64EncodeWebSafe(digest);
  if (cache.get(kunciIsi)) return jsonOutput({ result: "error", message: "Testimoni yang sama sudah pernah dikirim." });

  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var jumlah = Number(cache.get("testi_rate") || 0);
    if (jumlah >= TESTIMONI_MAKS_PER_10MENIT) {
      return jsonOutput({ result: "error", message: "Terlalu banyak kiriman saat ini. Silakan coba lagi beberapa menit lagi." });
    }
    var sh = sheet("Testimoni");
    var headers = ensureColumns(sh, TESTIMONI_HEADERS);
    var menunggu = sheetToObjects(sh).filter(function (o) { return o.status === "Menunggu"; }).length;
    if (menunggu >= TESTIMONI_MAKS_ANTREAN) {
      return jsonOutput({ result: "error", message: "Antrean testimoni sedang penuh. Silakan coba lagi nanti." });
    }
    var nilai = { id: Utilities.getUuid(), tanggal: new Date(), nama: nama, peran: peran, isi: isi, kontak: kontak, status: "Menunggu" };
    sh.appendRow(headers.map(function (h) { return nilai[h] === undefined ? "" : nilai[h]; }));
    cache.put("testi_rate", String(jumlah + 1), 600);
    cache.put(kunciIsi, "1", 86400);
  } finally {
    lock.releaseLock();
  }
  return jsonOutput({ result: "success", message: "Terima kasih! Testimoni Anda akan tampil setelah disetujui admin." });
}

// Publik: hanya yang disetujui, dan hanya kolom yang aman ditampilkan.
function listTestimoniPublik() {
  var sh = sheet("Testimoni");
  ensureColumns(sh, TESTIMONI_HEADERS);
  var data = sheetToObjects(sh)
    .filter(function (o) { return o.status === "Disetujui"; })
    .reverse()
    .slice(0, TESTIMONI_MAKS_TAMPIL)
    .map(function (o) { return { id: o.id, nama: o.nama, peran: o.peran, isi: o.isi }; });
  return jsonOutput(data);
}

function listTestimoniAdmin(body) {
  if (!adminKeyValid(body)) return jsonOutput({ result: "error", message: "Kunci admin tidak cocok." });
  var sh = sheet("Testimoni");
  ensureColumns(sh, TESTIMONI_HEADERS);
  return jsonOutput({ result: "success", data: sheetToObjects(sh).reverse() });
}

function setStatusTestimoni(body) {
  if (!adminKeyValid(body)) return jsonOutput({ result: "error", message: "Kunci admin tidak cocok." });
  var status = String(body.status || "");
  if (TESTIMONI_STATUS.indexOf(status) === -1) return jsonOutput({ result: "error", message: "Status tidak valid." });
  var sh = sheet("Testimoni");
  var headers = ensureColumns(sh, TESTIMONI_HEADERS);
  var row = findRowById(sh, body.id);
  if (row === -1) return jsonOutput({ result: "error", message: "Testimoni tidak ditemukan." });
  setCellByHeader(sh, row, headers, "status", status);
  return jsonOutput({ result: "success" });
}

function updateTestimoni(body) {
  if (!adminKeyValid(body)) return jsonOutput({ result: "error", message: "Kunci admin tidak cocok." });
  var nama = bersihTeksPendek(body.nama, 60);
  var peran = bersihTeksPendek(body.peran, 60);
  var isi = bersihTeksIsi(body.isi, TESTIMONI_MAKS_ISI);
  if (!nama || !isi) return jsonOutput({ result: "error", message: "Nama dan isi testimoni wajib diisi." });
  var sh = sheet("Testimoni");
  var headers = ensureColumns(sh, TESTIMONI_HEADERS);
  var row = findRowById(sh, body.id);
  if (row === -1) return jsonOutput({ result: "error", message: "Testimoni tidak ditemukan." });
  setCellByHeader(sh, row, headers, "nama", nama);
  setCellByHeader(sh, row, headers, "peran", peran);
  setCellByHeader(sh, row, headers, "isi", isi);
  return jsonOutput({ result: "success" });
}

function deleteTestimoni(body) {
  if (!adminKeyValid(body)) return jsonOutput({ result: "error", message: "Kunci admin tidak cocok." });
  return deleteRow("Testimoni", body.id);
}

function submitPpdb(p) {
  // Validasi server-side: tolak kalau PPDB sedang ditutup atau kuota kelas
  // yang dipilih sudah penuh (supaya tidak bisa ditembus langsung lewat API).
  var pengaturan = getPengaturanLengkap();
  if (pengaturan.status_ppdb !== "Buka") {
    return jsonOutput({ result: "error", message: "Pendaftaran PPDB sedang ditutup." });
  }
  var infoKelas = pengaturan.kelas[p.kelas_pilihan];
  if (infoKelas && infoKelas.kuota > 0 && infoKelas.terisi >= infoKelas.kuota) {
    return jsonOutput({ result: "error", message: "Mohon maaf, kuota untuk kelas " + p.kelas_pilihan + " sudah penuh." });
  }
  var gelombangAktif = pengaturan.gelombang_list.filter(function (g) { return g.aktif; }).map(function (g) { return g.nama; });
  if (gelombangAktif.length && gelombangAktif.indexOf(p.gelombang) === -1) {
    return jsonOutput({ result: "error", message: "Gelombang pendaftaran yang dipilih tidak valid atau sudah tidak aktif." });
  }

  var sh = sheet("Pendaftaran");
  var headers = ["id", "timestamp", "tahun_ajaran", "kelas_pilihan", "gelombang", "nama", "panggilan", "jk",
    "tempat_lahir", "tanggal_lahir", "anak_ke", "saudara_kandung_jml", "saudara_tiri_jml", "tinggal_dengan",
    "alamat", "rt", "rw", "desa_kec", "ayah_nama", "ayah_ttl", "ayah_pendidikan", "ayah_pekerjaan",
    "ayah_penghasilan", "ayah_alamat", "ayah_notelp", "ibu_nama", "ibu_ttl", "ibu_pendidikan", "ibu_pekerjaan",
    "ibu_penghasilan", "ibu_alamat", "ibu_notelp", "wali_nama", "wali_ttl", "wali_pendidikan", "wali_pekerjaan",
    "wali_alamat", "wali_notelp", "saudara_kandung_data", "tinggal_bersama", "status_pernikahan",
    "darurat_nama", "darurat_hubungan", "darurat_alamat", "darurat_notelp", "status", "bukti_bayar_url"];

  // Tambahkan kolom yang belum ada (mis. bukti_bayar_url pada sheet lama) tanpa
  // mengubah urutan/data kolom yang sudah ada.
  var currentHeaders = ensureColumns(sh, headers);

  var id = Utilities.getUuid();
  var buktiUrl = saveBuktiBayar(p.bukti_base64, p.bukti_nama, p.bukti_mime);

  var rowData = {
    id: id, timestamp: new Date(), tahun_ajaran: p.tahun_ajaran, kelas_pilihan: p.kelas_pilihan,
    gelombang: p.gelombang, nama: p.nama, panggilan: p.panggilan, jk: p.jk,
    tempat_lahir: p.tempat_lahir, tanggal_lahir: p.tanggal_lahir, anak_ke: p.anak_ke,
    saudara_kandung_jml: p.saudara_kandung_jml, saudara_tiri_jml: p.saudara_tiri_jml,
    tinggal_dengan: p.tinggal_dengan, alamat: p.alamat, rt: p.rt, rw: p.rw, desa_kec: p.desa_kec,
    ayah_nama: p.ayah_nama, ayah_ttl: p.ayah_ttl, ayah_pendidikan: p.ayah_pendidikan,
    ayah_pekerjaan: p.ayah_pekerjaan, ayah_penghasilan: p.ayah_penghasilan, ayah_alamat: p.ayah_alamat,
    ayah_notelp: p.ayah_notelp, ibu_nama: p.ibu_nama, ibu_ttl: p.ibu_ttl, ibu_pendidikan: p.ibu_pendidikan,
    ibu_pekerjaan: p.ibu_pekerjaan, ibu_penghasilan: p.ibu_penghasilan, ibu_alamat: p.ibu_alamat,
    ibu_notelp: p.ibu_notelp, wali_nama: p.wali_nama, wali_ttl: p.wali_ttl, wali_pendidikan: p.wali_pendidikan,
    wali_pekerjaan: p.wali_pekerjaan, wali_alamat: p.wali_alamat, wali_notelp: p.wali_notelp,
    saudara_kandung_data: p.saudara_kandung_data, tinggal_bersama: p.tinggal_bersama,
    status_pernikahan: p.status_pernikahan, darurat_nama: p.darurat_nama, darurat_hubungan: p.darurat_hubungan,
    darurat_alamat: p.darurat_alamat, darurat_notelp: p.darurat_notelp,
    status: "Menunggu Verifikasi", bukti_bayar_url: buktiUrl
  };

  var row = currentHeaders.map(function (h) { return rowData.hasOwnProperty(h) ? rowData[h] : ""; });
  sh.appendRow(row);
  return jsonOutput({ result: "success", id: id, bukti_bayar_url: buktiUrl });
}

function verifyPpdb(id) {
  var sh = sheet("Pendaftaran");
  var row = findRowById(sh, id);
  if (row === -1) return jsonOutput({ result: "error", message: "Data tidak ditemukan" });
  var statusCol = sh.getDataRange().getValues()[0].indexOf("status") + 1;
  sh.getRange(row, statusCol).setValue("Terverifikasi");
  return jsonOutput({ result: "success" });
}

function addBerita(body) {
  var sh = sheet("Berita");
  if (sh.getLastRow() === 0) {
    sh.appendRow(["id", "tanggal", "judul", "isi", "gambar_url"]);
  }
  var id = Utilities.getUuid();
  var gambarUrl = body.gambar_url || "";
  if (body.gambar_base64) {
    var urlUpload = simpanGambarBerita(body.gambar_base64, body.gambar_nama, body.gambar_mime);
    if (urlUpload) gambarUrl = urlUpload;
  }
  sh.appendRow([id, body.tanggal || new Date(), body.judul, body.isi, gambarUrl]);
  return jsonOutput({ result: "success", id: id, gambar_url: gambarUrl });
}

// Isi satu sel berdasarkan nama kolom pada baris tertentu
function setCellByHeader(sh, row, headers, kolom, nilai) {
  var idx = headers.indexOf(kolom);
  if (idx === -1) return;
  sh.getRange(row, idx + 1).setValue(nilai);
}

// Ubah berita yang sudah ada. Gambar: kirim gambar_base64 untuk mengganti,
// hapus_gambar = true untuk menghapus, atau biarkan kosong agar gambar lama dipertahankan.
function updateBerita(body) {
  var sh = sheet("Berita");
  var row = findRowById(sh, body.id);
  if (row === -1) return jsonOutput({ result: "error", message: "Berita tidak ditemukan" });
  var headers = ensureColumns(sh, ["id", "tanggal", "judul", "isi", "gambar_url"]);
  if (body.tanggal) setCellByHeader(sh, row, headers, "tanggal", body.tanggal);
  setCellByHeader(sh, row, headers, "judul", body.judul || "");
  setCellByHeader(sh, row, headers, "isi", body.isi || "");
  var gambarUrl = null;
  if (body.gambar_base64) {
    var urlUpload = simpanGambarBerita(body.gambar_base64, body.gambar_nama, body.gambar_mime);
    if (urlUpload) gambarUrl = urlUpload;
  } else if (body.hapus_gambar) {
    gambarUrl = "";
  }
  if (gambarUrl !== null) setCellByHeader(sh, row, headers, "gambar_url", gambarUrl);
  return jsonOutput({ result: "success", id: body.id, gambar_url: gambarUrl });
}

var PENGUMUMAN_KOLOM = ["id", "tanggal", "judul", "isi", "kategori", "penting"];

function addPengumuman(body) {
  var sh = sheet("Pengumuman");
  var headers = ensureColumns(sh, PENGUMUMAN_KOLOM);
  var id = Utilities.getUuid();
  var data = {
    id: id, tanggal: body.tanggal || new Date(), judul: body.judul, isi: body.isi,
    kategori: body.kategori || "Umum", penting: body.penting ? "Ya" : ""
  };
  sh.appendRow(headers.map(function (h) { return data.hasOwnProperty(h) ? data[h] : ""; }));
  return jsonOutput({ result: "success", id: id });
}

function updatePengumuman(body) {
  var sh = sheet("Pengumuman");
  var row = findRowById(sh, body.id);
  if (row === -1) return jsonOutput({ result: "error", message: "Pengumuman tidak ditemukan" });
  var headers = ensureColumns(sh, PENGUMUMAN_KOLOM);
  if (body.tanggal) setCellByHeader(sh, row, headers, "tanggal", body.tanggal);
  setCellByHeader(sh, row, headers, "judul", body.judul || "");
  setCellByHeader(sh, row, headers, "isi", body.isi || "");
  setCellByHeader(sh, row, headers, "kategori", body.kategori || "Umum");
  setCellByHeader(sh, row, headers, "penting", body.penting ? "Ya" : "");
  return jsonOutput({ result: "success", id: body.id });
}

function deleteRow(sheetName, id) {
  var sh = sheet(sheetName);
  var row = findRowById(sh, id);
  if (row === -1) return jsonOutput({ result: "error", message: "Data tidak ditemukan" });
  sh.deleteRow(row);
  return jsonOutput({ result: "success" });
}

/* ============ RINCIAN BIAYA MASUK ============ */
function addBiaya(body) {
  var sh = sheet("BiayaMasuk");
  if (sh.getLastRow() === 0) {
    sh.appendRow(["id", "kelas", "gelombang", "periode", "item_json", "total", "biaya_bulanan"]);
  }
  var id = Utilities.getUuid();
  sh.appendRow([id, body.kelas, body.gelombang, body.periode || "", body.item_json || "[]", body.total || 0, body.biaya_bulanan || ""]);
  return jsonOutput({ result: "success", id: id });
}

function updateBiaya(body) {
  var sh = sheet("BiayaMasuk");
  var row = findRowById(sh, body.id);
  if (row === -1) return jsonOutput({ result: "error", message: "Data tidak ditemukan" });
  var headers = sh.getDataRange().getValues()[0];
  var values = [body.kelas, body.gelombang, body.periode || "", body.item_json || "[]", body.total || 0, body.biaya_bulanan || ""];
  var cols = ["kelas", "gelombang", "periode", "item_json", "total", "biaya_bulanan"];
  cols.forEach(function (col, i) {
    var colIndex = headers.indexOf(col) + 1;
    sh.getRange(row, colIndex).setValue(values[i]);
  });
  return jsonOutput({ result: "success" });
}

/* ============ PERSYARATAN PENDAFTARAN ============ */
function addPersyaratan(body) {
  var sh = sheet("Persyaratan");
  if (sh.getLastRow() === 0) {
    sh.appendRow(["id", "kategori", "jenis", "daftar_item"]);
  }
  var id = Utilities.getUuid();
  sh.appendRow([id, body.kategori, body.jenis || "Persyaratan", body.daftar_item || ""]);
  return jsonOutput({ result: "success", id: id });
}

function updatePersyaratan(body) {
  var sh = sheet("Persyaratan");
  var row = findRowById(sh, body.id);
  if (row === -1) return jsonOutput({ result: "error", message: "Data tidak ditemukan" });
  var headers = sh.getDataRange().getValues()[0];
  var values = [body.kategori, body.jenis || "Persyaratan", body.daftar_item || ""];
  var cols = ["kategori", "jenis", "daftar_item"];
  cols.forEach(function (col, i) {
    var colIndex = headers.indexOf(col) + 1;
    sh.getRange(row, colIndex).setValue(values[i]);
  });
  return jsonOutput({ result: "success" });
}

/* ============ UNDUH PDF FORMULIR PPDB + BUKTI PEMBAYARAN ============ */

function formatTanggalGs(val) {
  if (!val) return "-";
  if (Object.prototype.toString.call(val) === "[object Date]") {
    return Utilities.formatDate(val, Session.getScriptTimeZone(), "dd MMMM yyyy");
  }
  return String(val);
}

// Ambil file ID dari URL Google Drive, mis. https://drive.google.com/file/d/FILE_ID/view
function ekstrakDriveFileId(url) {
  var m = String(url || "").match(/\/d\/([a-zA-Z0-9_-]+)/);
  return m ? m[1] : null;
}

// Tambah judul bagian (mis. "A. Keterangan Umum") dengan gaya hijau & tebal.
// Semua atribut di-set eksplisit (termasuk yang di-nonaktifkan) supaya tidak
// "menempel" ke elemen berikutnya yang dibuat setelah ini.
function tambahJudulBagian(body, teks) {
  var p = body.appendParagraph(teks);
  p.setSpacingBefore(10).setSpacingAfter(4);
  p.setAlignment(DocumentApp.HorizontalAlignment.LEFT);
  p.editAsText()
    .setBold(true)
    .setItalic(false)
    .setUnderline(false)
    .setFontSize(11)
    .setForegroundColor("#198754");
  return p;
}

// Tambah tabel 2 kolom (label | value) tanpa border tebal, rapi seperti formulir.
// Style value SELALU direset ke hitam/normal supaya tidak ikut warna/gaya judul.
function tambahTabelLabelValue(body, rows) {
  var table = body.appendTable();
  table.setBorderWidth(0.5);
  rows.forEach(function (r) {
    var tr = table.appendTableRow();
    var c1 = tr.appendTableCell(r[0]);
    c1.setWidth(150);
    c1.editAsText().setBold(true).setItalic(false).setFontSize(9).setForegroundColor("#000000");
    var c2 = tr.appendTableCell(String(r[1] === undefined || r[1] === null || r[1] === "" ? "-" : r[1]));
    c2.editAsText().setBold(false).setItalic(false).setFontSize(9).setForegroundColor("#000000");
  });
  return table;
}

function downloadPpdbPdf(id) {
  var sh = sheet("Pendaftaran");
  var semua = sheetToObjects(sh);
  var d = null;
  for (var i = 0; i < semua.length; i++) {
    if (String(semua[i].id) === String(id)) { d = semua[i]; break; }
  }
  if (!d) return jsonOutput({ result: "error", message: "Data pendaftar tidak ditemukan" });

  var doc = DocumentApp.create("Formulir PPDB - " + (d.nama || id));
  var body = doc.getBody();
  body.setMarginTop(24).setMarginBottom(24).setMarginLeft(36).setMarginRight(36);

  // ---- Kop Surat ----
  // Bikin paragraf kosong rata-tengah dulu, baru gambar disisipkan LANGSUNG ke
  // paragraf itu (paragraph.appendInlineImage). Ini lebih pasti daripada
  // body.appendImage() + reparenting, yang di beberapa kasus bisa gagal.
  try {
    var headerBlob = Utilities.newBlob(Utilities.base64Decode(LETTERHEAD_BASE64), "image/png", "kop.png");
    var kopPar = body.appendParagraph("");
    kopPar.setAlignment(DocumentApp.HorizontalAlignment.CENTER);
    var img = kopPar.appendInlineImage(headerBlob);
    var ratio = img.getHeight() / img.getWidth();
    img.setWidth(480);
    img.setHeight(Math.round(480 * ratio));
  } catch (err) {
    var fallbackPar = body.appendParagraph("YAYASAN ULUL FIKRI INDONESIA (YUFI) - MADRASAH IBTIDAIYAH ULUL FIKRI: " + err.message);
    fallbackPar.setAlignment(DocumentApp.HorizontalAlignment.CENTER);
    fallbackPar.editAsText().setBold(true).setItalic(false).setForegroundColor("#000000");
  }

  var garis = body.appendParagraph("");
  garis.appendHorizontalRule();

  // ---- Judul ----
  var judul = body.appendParagraph("FORMULIR PENDAFTARAN PESERTA DIDIK BARU (PPDB)");
  judul.setAlignment(DocumentApp.HorizontalAlignment.CENTER);
  judul.editAsText().setBold(true).setItalic(false).setFontSize(13).setForegroundColor("#000000");

  var sub = body.appendParagraph(
    "Tahun Ajaran " + (d.tahun_ajaran || "-") + "  |  Kelas: " + (d.kelas_pilihan || "-") + "  |  " + (d.gelombang || "-")
  );
  sub.setAlignment(DocumentApp.HorizontalAlignment.CENTER);
  sub.editAsText().setBold(false).setItalic(true).setFontSize(10).setForegroundColor("#000000");

  var spasiAwal = body.appendParagraph("");
  spasiAwal.editAsText().setItalic(false).setBold(false).setForegroundColor("#000000");

  // ---- A. Keterangan Umum ----
  tambahJudulBagian(body, "A. Keterangan Umum Siswa");
  tambahTabelLabelValue(body, [
    ["Nama Lengkap", d.nama],
    ["Nama Panggilan", d.panggilan],
    ["Jenis Kelamin", d.jk],
    ["Tempat, Tanggal Lahir", (d.tempat_lahir || "-") + ", " + formatTanggalGs(d.tanggal_lahir)],
    ["Anak Ke", d.anak_ke],
    ["Jml Saudara Kandung", d.saudara_kandung_jml],
    ["Jml Saudara Tiri", d.saudara_tiri_jml],
    ["Tinggal Dengan", d.tinggal_dengan],
    ["Alamat", d.alamat],
    ["RT / RW", (d.rt || "-") + " / " + (d.rw || "-")],
    ["Desa / Kecamatan", d.desa_kec],
  ]);

  // ---- B. Orang Tua ----
  tambahJudulBagian(body, "B. Keterangan Orang Tua - Ayah");
  tambahTabelLabelValue(body, [
    ["Nama Ayah", d.ayah_nama],
    ["Tempat/Tgl Lahir", d.ayah_ttl],
    ["Pendidikan", d.ayah_pendidikan],
    ["Pekerjaan", d.ayah_pekerjaan],
    ["Penghasilan/Bulan", d.ayah_penghasilan],
    ["Alamat", d.ayah_alamat],
    ["No. Telp/HP", d.ayah_notelp],
  ]);

  tambahJudulBagian(body, "Keterangan Orang Tua - Ibu");
  tambahTabelLabelValue(body, [
    ["Nama Ibu", d.ibu_nama],
    ["Tempat/Tgl Lahir", d.ibu_ttl],
    ["Pendidikan", d.ibu_pendidikan],
    ["Pekerjaan", d.ibu_pekerjaan],
    ["Penghasilan/Bulan", d.ibu_penghasilan],
    ["Alamat", d.ibu_alamat],
    ["No. Telp/HP", d.ibu_notelp],
  ]);

  // ---- C. Wali (kalau ada) ----
  if (d.wali_nama) {
    tambahJudulBagian(body, "C. Keterangan Wali");
    tambahTabelLabelValue(body, [
      ["Nama Wali", d.wali_nama],
      ["Tempat/Tgl Lahir", d.wali_ttl],
      ["Pendidikan", d.wali_pendidikan],
      ["Pekerjaan", d.wali_pekerjaan],
      ["Alamat", d.wali_alamat],
      ["No. Telp/HP", d.wali_notelp],
    ]);
  }

  // ---- D. Saudara Kandung ----
  tambahJudulBagian(body, "D. Saudara Kandung");
  var saudara = [];
  try { saudara = JSON.parse(d.saudara_kandung_data || "[]"); } catch (e) { saudara = []; }
  if (saudara.length) {
    var tbl = body.appendTable();
    tbl.setBorderWidth(0.5);
    var headRow = tbl.appendTableRow();
    ["Nama Lengkap", "L/P", "Pendidikan", "Sekolah"].forEach(function (h) {
      var c = headRow.appendTableCell(h);
      c.editAsText().setBold(true).setItalic(false).setFontSize(9).setForegroundColor("#000000");
    });
    saudara.forEach(function (s) {
      var row = tbl.appendTableRow();
      [s.nama, s.jk, s.pendidikan, s.sekolah].forEach(function (val) {
        row.appendTableCell(val || "-").editAsText().setBold(false).setItalic(false).setFontSize(9).setForegroundColor("#000000");
      });
    });
  } else {
    var tanpaSaudara = body.appendParagraph("Tidak ada data saudara kandung.");
    tanpaSaudara.editAsText().setBold(false).setItalic(true).setFontSize(9).setForegroundColor("#000000");
  }

  // ---- E. Situasi Keluarga ----
  tambahJudulBagian(body, "E. Situasi Keluarga");
  tambahTabelLabelValue(body, [
    ["Siswa Tinggal Bersama", d.tinggal_bersama],
    ["Status Pernikahan Orang Tua", d.status_pernikahan],
  ]);

  // ---- F. Kontak Darurat ----
  tambahJudulBagian(body, "F. Kontak Darurat");
  tambahTabelLabelValue(body, [
    ["Nama yang Dihubungi", d.darurat_nama],
    ["Hubungan dengan Murid", d.darurat_hubungan],
    ["Alamat", d.darurat_alamat],
    ["No. Telp/HP", d.darurat_notelp],
  ]);

  // ---- Status ----
  tambahJudulBagian(body, "Status Pendaftaran");
  tambahTabelLabelValue(body, [
    ["Status", d.status],
    ["Tanggal Daftar", formatTanggalGs(d.timestamp)],
  ]);

  // ---- Lampiran Bukti Pembayaran (halaman baru) ----
  body.appendPageBreak();
  tambahJudulBagian(body, "Lampiran: Bukti Pembayaran");

  if (d.bukti_bayar_url) {
    var fileId = ekstrakDriveFileId(d.bukti_bayar_url);
    var berhasilSisip = false;
    if (fileId) {
      try {
        var file = DriveApp.getFileById(fileId);
        var mime = file.getMimeType();
        if (mime.indexOf("image/") === 0) {
          var buktiPar = body.appendParagraph("");
          buktiPar.setAlignment(DocumentApp.HorizontalAlignment.CENTER);
          var buktiImg = buktiPar.appendInlineImage(file.getBlob());
          var r2 = buktiImg.getHeight() / buktiImg.getWidth();
          var lebar = 350;
          buktiImg.setWidth(lebar);
          buktiImg.setHeight(Math.round(lebar * r2));
          berhasilSisip = true;
        }
      } catch (err) {
        berhasilSisip = false;
        var errMsg = err.message;
      }
    }
    if (!berhasilSisip) {
      var linkPar = body.appendParagraph("Bukti pembayaran (file bukan gambar / gagal dimuat" + (typeof errMsg !== "undefined" && errMsg ? (": " + errMsg) : "") + "). Lihat langsung di:");
      linkPar.editAsText().setBold(false).setItalic(false).setFontSize(9).setForegroundColor("#000000");
      var urlPar = body.appendParagraph(d.bukti_bayar_url);
      urlPar.editAsText().setLinkUrl(d.bukti_bayar_url).setBold(false).setItalic(false).setFontSize(9);
    }
  } else {
    var takAdaBukti = body.appendParagraph("Belum ada bukti pembayaran yang diupload.");
    takAdaBukti.editAsText().setBold(false).setItalic(true).setFontSize(9).setForegroundColor("#000000");
  }

  doc.saveAndClose();

  var pdfBlob = DriveApp.getFileById(doc.getId()).getAs("application/pdf");
  var base64Pdf = Utilities.base64Encode(pdfBlob.getBytes());

  // Bersihkan dokumen sementara dari Drive setelah PDF diambil
  try { DriveApp.getFileById(doc.getId()).setTrashed(true); } catch (err) { }

  var namaFile = "Formulir_PPDB_" + String(d.nama || "siswa").replace(/[^a-zA-Z0-9]+/g, "_") + ".pdf";
  return jsonOutput({ result: "success", filename: namaFile, pdf_base64: base64Pdf });
}