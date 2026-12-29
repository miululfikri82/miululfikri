/*=========================================
ADMIN PANEL - MI ULUL FIKRI
=========================================*/

// GANTI URL INI. Password TIDAK ditulis di sini (disimpan di Script Properties: ADMIN_KEY)
const GOOGLE_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbxjedZtAtzXnoxqAQ7y4KY8gKa5BjH3cfPMa_otQajEE02gKADm0poUIvA3R1Wol86sXw/exec";
// Diisi saat login, hilang ketika tab ditutup
let ADMIN_PASSWORD = sessionStorage.getItem("admin_kunci") || "";
if (!ADMIN_PASSWORD) sessionStorage.removeItem("admin_ok");

async function cekPassword() {
    const input = document.getElementById("adminPassword").value;
    const pesan = document.getElementById("loginError");
    if (!input) return;
    pesan.textContent = "Memeriksa...";
    let hasil;
    try {
        ADMIN_PASSWORD = input;
        hasil = await postAction({ action: "cek_login" });
    } catch (err) {
        pesan.textContent = "Tidak bisa menghubungi server. Coba lagi.";
        return;
    }
    if (hasil && hasil.result === "success") {
        pesan.textContent = "";
        sessionStorage.setItem("admin_kunci", input);
        // pakai setProperty(...,"important") karena loginGate punya class
        // Bootstrap "d-flex" yang menerapkan display:flex !important, sehingga
        // style.display biasa tidak cukup kuat untuk menyembunyikannya.
        document.getElementById("loginGate").style.setProperty("display", "none", "important");
        document.getElementById("adminContent").style.display = "block";
        sessionStorage.setItem("admin_ok", "1");
        if (window.muatTestimoni) window.muatTestimoni();
        muatPpdb();
        muatBerita();
        muatPengumuman();
        muatBiaya();
        muatPersyaratan();
        muatPengaturanUmum();
    } else {
        ADMIN_PASSWORD = "";
        pesan.textContent = "Password salah.";
    }
}

// biar tidak perlu login ulang tiap reload dalam sesi yang sama
if (sessionStorage.getItem("admin_ok") === "1") {
    document.addEventListener("DOMContentLoaded", () => {
        document.getElementById("loginGate").style.setProperty("display", "none", "important");
        document.getElementById("adminContent").style.display = "block";
        muatPpdb();
        muatBerita();
        muatPengumuman();
        muatBiaya();
        muatPersyaratan();
        muatPengaturanUmum();
    });
}

// biar bisa login dengan menekan Enter, tidak harus klik tombol "Masuk"
document.addEventListener("DOMContentLoaded", () => {
    const passInput = document.getElementById("adminPassword");
    if (passInput) {
        passInput.addEventListener("keydown", (e) => {
            if (e.key === "Enter") {
                e.preventDefault();
                cekPassword();
            }
        });
    }
});

// ---- Tab switching ----
document.addEventListener("DOMContentLoaded", function () {
    document.querySelectorAll("#adminTabs .nav-link").forEach((btn) => {
        btn.addEventListener("click", function () {
            document.querySelectorAll("#adminTabs .nav-link").forEach((b) => b.classList.remove("active"));
            document.querySelectorAll(".admin-tab").forEach((t) => (t.style.display = "none"));
            this.classList.add("active");
            document.getElementById(this.dataset.tab).style.display = "block";
        });
    });
});

// ---- Helper: kirim POST JSON ke Apps Script (menghindari CORS preflight) ----
function postAction(payload) {
    return fetch(GOOGLE_SCRIPT_URL, {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify(Object.assign({}, payload, { kunci: ADMIN_PASSWORD })),
    }).then((res) => res.json()).then((data) => {
        // password sudah diganti / tidak cocok: kembali ke layar login
        if (data && data.code === "AUTH" && payload.action !== "cek_login" && sessionStorage.getItem("admin_ok") === "1") {
            sessionStorage.removeItem("admin_ok");
            sessionStorage.removeItem("admin_kunci");
            alert(data.message);
            location.reload();
        }
        return data;
    });
}

/* ============ PPDB ============ */
function muatPpdb() {
    const tbody = document.getElementById("ppdbTableBody");
    postAction({ action: "list_ppdb" })
        .then((data) => {
            if (!Array.isArray(data)) throw new Error((data && data.message) || "Respons tidak dikenali");
            // isian pendaftar berasal dari publik: tampilkan sebagai teks biasa, bukan kode
            data = data.map((d) => {
                const aman = {};
                Object.keys(d).forEach((k) => (aman[k] = String(d[k] == null ? "" : d[k]).replace(/[&<>"'`\\]/g, (h) => "&#" + h.charCodeAt(0) + ";")));
                if (!/^https:\/\//.test(aman.bukti_bayar_url || "")) aman.bukti_bayar_url = "";
                return aman;
            });
            if (!data.length) {
                tbody.innerHTML = '<tr><td colspan="7" class="text-center text-muted">Belum ada pendaftar.</td></tr>';
                return;
            }
            tbody.innerHTML = data
                .map((d) => `
                    <tr>
                        <td>${d.nama || "-"}</td>
                        <td>${d.kelas_pilihan || "-"} / ${d.gelombang || "-"}</td>
                        <td>${d.ayah_nama || d.ibu_nama || "-"}</td>
                        <td>${d.ibu_notelp || d.ayah_notelp || "-"}</td>
                        <td>${d.bukti_bayar_url
                        ? `<a class="btn btn-sm btn-outline-success" target="_blank" href="${d.bukti_bayar_url}"><i class="bi bi-receipt"></i> Lihat</a>`
                        : '<span class="text-muted small">Belum ada</span>'
                    }</td>
                        <td><span class="badge ${d.status === "Terverifikasi" ? "bg-success" : "bg-warning text-dark"}">${d.status || "-"}</span></td>
                        <td>${d.status !== "Terverifikasi"
                        ? `<button class="btn btn-sm btn-success" onclick="verifikasiPpdb('${d.id}')"><i class="bi bi-check-lg"></i> Verifikasi</button>`
                        : `<div class="d-flex flex-column gap-1">
                                        <a class="btn btn-sm btn-outline-success" target="_blank" href="https://wa.me/${String(d.ibu_notelp || d.ayah_notelp || "").replace(/^0/, "62")}?text=${encodeURIComponent("Assalamu'alaikum, pendaftaran ananda " + d.nama + " sudah diverifikasi. Terima kasih.")}"><i class="bi bi-whatsapp"></i> Chat WA</a>
                                        <button class="btn btn-sm btn-outline-primary" onclick="unduhPdfPpdb('${d.id}', this)"><i class="bi bi-file-earmark-pdf"></i> Unduh PDF</button>
                                   </div>`
                    }
                        </td>
                    </tr>
                `)
                .join("");
        })
        .catch((err) => {
            tbody.innerHTML = `<tr><td colspan="7" class="text-center text-danger">Gagal memuat data: ${err.message}. Buka console (F12) untuk detail, atau pastikan URL Web App masih benar & sudah di-deploy ulang.</td></tr>`;
        });
}

function verifikasiPpdb(id) {
    if (!confirm("Verifikasi pendaftar ini?")) return;
    postAction({ action: "verify_ppdb", id: id }).then(() => muatPpdb());
}

function unduhPdfPpdb(id, btn) {
    const originalHtml = btn.innerHTML;
    btn.disabled = true;
    btn.innerHTML = '<span class="spinner-border spinner-border-sm"></span> Membuat PDF...';

    postAction({ action: "download_ppdb_pdf", id: id })
        .then((data) => {
            if (!data || data.result !== "success") {
                alert("Gagal membuat PDF: " + ((data && data.message) || "Terjadi kesalahan, coba lagi."));
                return;
            }
            const byteChars = atob(data.pdf_base64);
            const byteNumbers = new Array(byteChars.length);
            for (let i = 0; i < byteChars.length; i++) byteNumbers[i] = byteChars.charCodeAt(i);
            const byteArray = new Uint8Array(byteNumbers);
            const blob = new Blob([byteArray], { type: "application/pdf" });
            const url = URL.createObjectURL(blob);
            const a = document.createElement("a");
            a.href = url;
            a.download = data.filename || "formulir_ppdb.pdf";
            document.body.appendChild(a);
            a.click();
            a.remove();
            URL.revokeObjectURL(url);
        })
        .catch((err) => {
            alert("Gagal mengunduh PDF.\n\n" + err.message);
        })
        .finally(() => {
            btn.disabled = false;
            btn.innerHTML = originalHtml;
        });
}

/* ============ BERITA ============ */
// Ubah link share Google Drive jadi link gambar langsung (sama seperti di js/content.js)
function ubahLinkGambarAdmin(url) {
    if (!url) return url;
    url = url.trim();
    if (!url.includes("drive.google.com")) return url;
    let fileId = null;
    let m = url.match(/\/d\/([a-zA-Z0-9_-]+)/);
    if (m) fileId = m[1];
    if (!fileId) {
        m = url.match(/[?&]id=([a-zA-Z0-9_-]+)/);
        if (m) fileId = m[1];
    }
    if (!fileId) return url;
    return `https://lh3.googleusercontent.com/d/${fileId}=w200`;
}

// ---- Helper umum untuk daftar & form edit ----
function escHtml(t) {
    return String(t === null || t === undefined ? "" : t)
        .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

// Ubah nilai tanggal dari server (bisa berupa ISO "2026-12-17T17:00:00.000Z") jadi "yyyy-MM-dd"
// untuk <input type="date">, memakai zona waktu browser agar sama dengan tampilan di website.
function keInputTanggal(str) {
    if (!str) return "";
    if (/^\d{4}-\d{2}-\d{2}$/.test(str)) return str;
    const d = new Date(str);
    if (isNaN(d)) return "";
    const p = (n) => String(n).padStart(2, "0");
    return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

function tanggalIndo(str) {
    const d = new Date(str);
    if (!str || isNaN(d)) return str || "";
    return d.toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" });
}

function ringkasTeks(t, maks) {
    const x = String(t || "").replace(/\s+/g, " ").trim();
    return x.length > maks ? x.slice(0, maks).trim() + "…" : x;
}

let beritaCache = [];
let beritaEditId = null;

function muatBerita() {
    fetch(`${GOOGLE_SCRIPT_URL}?action=list_berita`)
        .then((res) => res.json())
        .then((data) => {
            beritaCache = data || [];
            const list = document.getElementById("beritaList");
            if (!beritaCache.length) {
                list.innerHTML = '<p class="text-muted mb-0">Belum ada berita.</p>';
                return;
            }
            list.innerHTML = beritaCache
                .map((d) => `
                    <div data-id="${escHtml(d.id)}" class="d-flex justify-content-between align-items-start border-bottom py-2 gap-2 ${String(d.id) === String(beritaEditId) ? "bg-warning-subtle" : ""}">
                        ${d.gambar_url
                        ? `<img src="${escHtml(ubahLinkGambarAdmin(d.gambar_url))}" style="width:70px;height:50px;object-fit:cover;border-radius:6px;" class="me-1" onerror="this.style.display='none';">`
                        : ""
                    }
                        <div class="flex-grow-1">
                            <small class="text-success">${escHtml(tanggalIndo(d.tanggal))}</small>
                            <h6 class="mb-1">${escHtml(d.judul)}</h6>
                            <p class="small mb-0 text-muted">${escHtml(ringkasTeks(d.isi, 160))}</p>
                        </div>
                        <div class="d-flex gap-1 flex-shrink-0">
                            ${tombolUrutan("berita", d.id)}
                            <button class="btn btn-sm btn-outline-primary" title="Edit" onclick="editBerita('${escHtml(d.id)}')"><i class="bi bi-pencil-square"></i> Edit</button>
                            <button class="btn btn-sm btn-outline-danger" title="Hapus" onclick="hapusBerita('${escHtml(d.id)}')"><i class="bi bi-trash"></i></button>
                        </div>
                    </div>
                `)
                .join("");
        });
}

// Masuk ke mode edit: isi form dengan data berita yang dipilih
function editBerita(id) {
    const d = beritaCache.find((x) => String(x.id) === String(id));
    if (!d) return;
    const form = document.getElementById("formBerita");
    beritaEditId = d.id;
    form.tanggal.value = keInputTanggal(d.tanggal);
    form.judul.value = d.judul || "";
    form.isi.value = d.isi || "";
    document.getElementById("beritaGambarFile").value = "";
    document.getElementById("beritaGambarPreview").textContent = "";
    document.getElementById("beritaHapusGambar").checked = false;

    const blok = document.getElementById("beritaGambarSaatIni");
    if (d.gambar_url) {
        document.getElementById("beritaGambarSaatIniImg").src = ubahLinkGambarAdmin(d.gambar_url);
        blok.classList.remove("d-none");
    } else {
        blok.classList.add("d-none");
    }

    document.getElementById("formBeritaTitle").textContent = "Edit Berita";
    document.getElementById("beritaEditBanner").classList.remove("d-none");
    document.getElementById("btnSimpanBerita").innerHTML = '<i class="bi bi-save"></i> Simpan Perubahan';
    document.getElementById("btnBatalBerita").classList.remove("d-none");
    muatBerita(); // sorot baris yang sedang diedit
    form.scrollIntoView({ behavior: "smooth", block: "start" });
}

function keluarModeEditBerita() {
    beritaEditId = null;
    document.getElementById("formBerita").reset();
    document.getElementById("beritaGambarPreview").textContent = "";
    document.getElementById("beritaGambarSaatIni").classList.add("d-none");
    document.getElementById("formBeritaTitle").textContent = "Tambah Berita Baru";
    document.getElementById("beritaEditBanner").classList.add("d-none");
    document.getElementById("btnSimpanBerita").innerHTML = '<i class="bi bi-plus-circle"></i> Tambah Berita';
    document.getElementById("btnBatalBerita").classList.add("d-none");
}

function batalEditBerita() {
    keluarModeEditBerita();
    muatBerita();
}

// Baca file gambar sebagai base64 (tanpa prefix "data:...;base64,")
function bacaFileBase64Admin(file) {
    return new Promise((resolve, reject) => {
        if (!file) { resolve(""); return; }
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result.split(",")[1] || "");
        reader.onerror = reject;
        reader.readAsDataURL(file);
    });
}

document.getElementById("beritaGambarFile")?.addEventListener("change", function () {
    const preview = document.getElementById("beritaGambarPreview");
    if (!preview) return;
    if (this.files && this.files[0]) {
        const f = this.files[0];
        if (f.size > 5 * 1024 * 1024) {
            preview.className = "small text-danger mt-1";
            preview.textContent = "Ukuran gambar terlalu besar, maksimal 5MB.";
            this.value = "";
            return;
        }
        preview.className = "small text-success mt-1";
        preview.textContent = `Gambar dipilih: ${f.name} (${(f.size / 1024).toFixed(0)} KB)`;
    } else {
        preview.textContent = "";
    }
});

document.getElementById("formBerita")?.addEventListener("submit", function (e) {
    e.preventDefault();
    const form = this;
    const data = new FormData(form);
    const fileInput = document.getElementById("beritaGambarFile");
    const file = fileInput && fileInput.files && fileInput.files[0];
    const sedangEdit = !!beritaEditId;
    const submitBtn = document.getElementById("btnSimpanBerita");
    const originalHtml = submitBtn.innerHTML;
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<span class="spinner-border spinner-border-sm"></span> Menyimpan...';

    bacaFileBase64Admin(file)
        .then((base64) => {
            const payload = {
                action: sedangEdit ? "update_berita" : "add_berita",
                tanggal: data.get("tanggal"),
                judul: data.get("judul"),
                isi: data.get("isi"),
                gambar_base64: base64,
                gambar_nama: file ? file.name : "",
                gambar_mime: file ? file.type : "",
            };
            if (sedangEdit) {
                payload.id = beritaEditId;
                payload.hapus_gambar = document.getElementById("beritaHapusGambar").checked;
            }
            return postAction(payload);
        })
        .then((res) => {
            if (!res || res.result !== "success") throw new Error((res && res.message) || "Gagal");
            keluarModeEditBerita();
            muatBerita();
            alert(sedangEdit ? "Berita berhasil diperbarui." : "Berita berhasil ditambahkan.");
        })
        .catch((err) => {
            alert("Gagal menyimpan berita. " + (err && err.message ? err.message : "Coba lagi.") +
                "\n\nJika baru memperbarui website, pastikan Code.gs sudah di-deploy ulang (Versi baru).");
        })
        .finally(() => {
            submitBtn.disabled = false;
            if (!sedangEdit || beritaEditId) submitBtn.innerHTML = originalHtml;
        });
});

function hapusBerita(id) {
    if (!confirm("Hapus berita ini?")) return;
    postAction({ action: "delete_berita", id: id }).then(() => {
        if (String(beritaEditId) === String(id)) keluarModeEditBerita();
        muatBerita();
    });
}

/* ============ PENGUMUMAN ============ */
let pengumumanCache = [];
let pengumumanEditId = null;

function muatPengumuman() {
    fetch(`${GOOGLE_SCRIPT_URL}?action=list_pengumuman`)
        .then((res) => res.json())
        .then((data) => {
            pengumumanCache = data || [];
            const list = document.getElementById("pengumumanList");
            if (!pengumumanCache.length) {
                list.innerHTML = '<p class="text-muted mb-0">Belum ada pengumuman.</p>';
                return;
            }
            list.innerHTML = pengumumanCache
                .map((d) => `
                    <div class="d-flex justify-content-between align-items-start border-bottom py-2 gap-2 ${String(d.id) === String(pengumumanEditId) ? "bg-warning-subtle" : ""}">
                        <div class="flex-grow-1">
                            <small class="text-success">${escHtml(tanggalIndo(d.tanggal))}</small>
                            <span class="badge bg-secondary-subtle text-secondary-emphasis ms-1">${escHtml(d.kategori || "Umum")}</span>
                            ${d.penting ? '<span class="badge bg-danger ms-1"><i class="bi bi-pin-angle-fill"></i> Penting</span>' : ""}
                            <h6 class="mb-1 mt-1">${escHtml(d.judul)}</h6>
                            <p class="small mb-0 text-muted">${escHtml(ringkasTeks(d.isi, 160))}</p>
                        </div>
                        <div class="d-flex gap-1 flex-shrink-0">
                            <button class="btn btn-sm btn-outline-primary" title="Edit" onclick="editPengumuman('${escHtml(d.id)}')"><i class="bi bi-pencil-square"></i> Edit</button>
                            <button class="btn btn-sm btn-outline-danger" title="Hapus" onclick="hapusPengumuman('${escHtml(d.id)}')"><i class="bi bi-trash"></i></button>
                        </div>
                    </div>
                `)
                .join("");
        });
}

function editPengumuman(id) {
    const d = pengumumanCache.find((x) => String(x.id) === String(id));
    if (!d) return;
    const form = document.getElementById("formPengumuman");
    pengumumanEditId = d.id;
    form.tanggal.value = keInputTanggal(d.tanggal);
    form.judul.value = d.judul || "";
    form.isi.value = d.isi || "";
    form.kategori.value = d.kategori || "Umum";
    if (form.kategori.value !== (d.kategori || "Umum")) form.kategori.value = "Umum";
    document.getElementById("pengumumanPenting").checked = !!d.penting;

    document.getElementById("formPengumumanTitle").textContent = "Edit Pengumuman";
    document.getElementById("pengumumanEditBanner").classList.remove("d-none");
    document.getElementById("btnSimpanPengumuman").innerHTML = '<i class="bi bi-save"></i> Simpan Perubahan';
    document.getElementById("btnBatalPengumuman").classList.remove("d-none");
    muatPengumuman();
    form.scrollIntoView({ behavior: "smooth", block: "start" });
}

function keluarModeEditPengumuman() {
    pengumumanEditId = null;
    document.getElementById("formPengumuman").reset();
    document.getElementById("formPengumumanTitle").textContent = "Tambah Pengumuman Baru";
    document.getElementById("pengumumanEditBanner").classList.add("d-none");
    document.getElementById("btnSimpanPengumuman").innerHTML = '<i class="bi bi-plus-circle"></i> Tambah Pengumuman';
    document.getElementById("btnBatalPengumuman").classList.add("d-none");
}

function batalEditPengumuman() {
    keluarModeEditPengumuman();
    muatPengumuman();
}

document.getElementById("formPengumuman")?.addEventListener("submit", function (e) {
    e.preventDefault();
    const data = new FormData(this);
    const sedangEdit = !!pengumumanEditId;
    const submitBtn = document.getElementById("btnSimpanPengumuman");
    const originalHtml = submitBtn.innerHTML;
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<span class="spinner-border spinner-border-sm"></span> Menyimpan...';

    const payload = {
        action: sedangEdit ? "update_pengumuman" : "add_pengumuman",
        tanggal: data.get("tanggal"),
        judul: data.get("judul"),
        isi: data.get("isi"),
        kategori: data.get("kategori"),
        penting: document.getElementById("pengumumanPenting").checked,
    };
    if (sedangEdit) payload.id = pengumumanEditId;

    postAction(payload)
        .then((res) => {
            if (!res || res.result !== "success") throw new Error((res && res.message) || "Gagal");
            keluarModeEditPengumuman();
            muatPengumuman();
            alert(sedangEdit ? "Pengumuman berhasil diperbarui." : "Pengumuman berhasil ditambahkan.");
        })
        .catch((err) => {
            alert("Gagal menyimpan pengumuman. " + (err && err.message ? err.message : "Coba lagi.") +
                "\n\nJika baru memperbarui website, pastikan Code.gs sudah di-deploy ulang (Versi baru).");
        })
        .finally(() => {
            submitBtn.disabled = false;
            if (!sedangEdit || pengumumanEditId) submitBtn.innerHTML = originalHtml;
        });
});

function hapusPengumuman(id) {
    if (!confirm("Hapus pengumuman ini?")) return;
    postAction({ action: "delete_pengumuman", id: id }).then(() => {
        if (String(pengumumanEditId) === String(id)) keluarModeEditPengumuman();
        muatPengumuman();
    });
}

/* ============ RINCIAN BIAYA MASUK ============ */

function formatRupiah(angka) {
    const n = Number(angka) || 0;
    return "Rp " + n.toLocaleString("id-ID");
}

function baris_ItemBiaya(nama = "", nominal = "") {
    const div = document.createElement("div");
    div.className = "row g-2 mb-2 item-biaya-row";
    div.innerHTML = `
        <div class="col-7">
            <input type="text" class="form-control form-control-sm item-nama" placeholder="Nama item, contoh: Biaya Formulir" value="${nama}">
        </div>
        <div class="col-4">
            <input type="number" class="form-control form-control-sm item-nominal" placeholder="Nominal (Rp)" value="${nominal}">
        </div>
        <div class="col-1 d-grid">
            <button type="button" class="btn btn-sm btn-outline-danger btn-hapus-item"><i class="bi bi-x"></i></button>
        </div>
    `;
    div.querySelector(".btn-hapus-item").addEventListener("click", () => {
        div.remove();
        hitungTotalBiaya();
    });
    div.querySelectorAll(".item-nominal").forEach((el) => el.addEventListener("input", hitungTotalBiaya));
    return div;
}

function hitungTotalBiaya() {
    let total = 0;
    document.querySelectorAll("#biayaItemRows .item-nominal").forEach((el) => {
        total += Number(el.value) || 0;
    });
    document.getElementById("totalBiayaPreview").textContent = formatRupiah(total);
    return total;
}

document.getElementById("btnTambahItemBiaya")?.addEventListener("click", () => {
    document.getElementById("biayaItemRows").appendChild(baris_ItemBiaya());
});

// mulai dengan 1 baris kosong biar tidak bingung
document.addEventListener("DOMContentLoaded", () => {
    const rows = document.getElementById("biayaItemRows");
    if (rows && rows.children.length === 0) {
        rows.appendChild(baris_ItemBiaya());
    }
});

function resetFormBiaya() {
    document.getElementById("formBiaya").reset();
    document.getElementById("biayaEditId").value = "";
    document.getElementById("biayaItemRows").innerHTML = "";
    document.getElementById("biayaItemRows").appendChild(baris_ItemBiaya());
    hitungTotalBiaya();
    document.getElementById("formBiayaTitle").textContent = "Tambah Rincian Biaya Masuk";
    document.getElementById("btnBiayaLabel").textContent = "Simpan Paket Biaya";
    document.getElementById("btnBatalEditBiaya").style.display = "none";
}

document.getElementById("btnBatalEditBiaya")?.addEventListener("click", resetFormBiaya);

function muatBiaya() {
    fetch(`${GOOGLE_SCRIPT_URL}?action=list_biaya`)
        .then((res) => res.json())
        .then((data) => {
            const list = document.getElementById("biayaList");
            if (!data.length) {
                list.innerHTML = '<p class="text-muted mb-0">Belum ada paket biaya.</p>';
                return;
            }
            list.innerHTML = data
                .map((d) => {
                    let items = [];
                    try { items = JSON.parse(d.item_json || "[]"); } catch (e) { items = []; }
                    const itemsHtml = items
                        .map((it) => `<li class="d-flex justify-content-between"><span>${it.nama}</span><span>${formatRupiah(it.nominal)}</span></li>`)
                        .join("");
                    return `
                    <div class="border-bottom py-3" data-id="${d.id}">
                        <div class="d-flex justify-content-between align-items-start">
                            <div class="flex-grow-1">
                                <h6 class="mb-1">${d.kelas} - ${d.gelombang} ${d.periode ? `<small class="text-muted">(${d.periode})</small>` : ""}</h6>
                                <ul class="list-unstyled small mb-2">${itemsHtml}</ul>
                                <div class="fw-bold text-success">Total: ${formatRupiah(d.total)}</div>
                                ${d.biaya_bulanan ? `<div class="small text-muted">${d.biaya_bulanan}</div>` : ""}
                            </div>
                            <div class="d-flex flex-column gap-1 ms-2">
                                <button class="btn btn-sm btn-outline-success" onclick='editBiaya(${JSON.stringify(d)})'><i class="bi bi-pencil"></i></button>
                                <button class="btn btn-sm btn-outline-danger" onclick="hapusBiaya('${d.id}')"><i class="bi bi-trash"></i></button>
                            </div>
                        </div>
                    </div>
                `;
                })
                .join("");
        });
}

function editBiaya(d) {
    resetFormBiaya();
    document.getElementById("biayaEditId").value = d.id;
    const form = document.getElementById("formBiaya");
    form.kelas.value = d.kelas;
    form.gelombang.value = d.gelombang;
    form.periode.value = d.periode || "";
    form.biaya_bulanan.value = d.biaya_bulanan || "";
    let items = [];
    try { items = JSON.parse(d.item_json || "[]"); } catch (e) { items = []; }
    const rows = document.getElementById("biayaItemRows");
    rows.innerHTML = "";
    items.forEach((it) => rows.appendChild(baris_ItemBiaya(it.nama, it.nominal)));
    if (items.length === 0) rows.appendChild(baris_ItemBiaya());
    hitungTotalBiaya();
    document.getElementById("formBiayaTitle").textContent = "Edit Paket Biaya";
    document.getElementById("btnBiayaLabel").textContent = "Update Paket Biaya";
    document.getElementById("btnBatalEditBiaya").style.display = "inline-block";
    document.getElementById("formBiaya").scrollIntoView({ behavior: "smooth", block: "start" });
}

document.getElementById("formBiaya")?.addEventListener("submit", function (e) {
    e.preventDefault();
    const data = new FormData(this);
    const items = [];
    document.querySelectorAll("#biayaItemRows .item-biaya-row").forEach((row) => {
        const nama = row.querySelector(".item-nama").value.trim();
        const nominal = Number(row.querySelector(".item-nominal").value) || 0;
        if (nama) items.push({ nama, nominal });
    });
    const total = hitungTotalBiaya();
    const editId = document.getElementById("biayaEditId").value;
    const payload = {
        action: editId ? "update_biaya" : "add_biaya",
        id: editId || undefined,
        kelas: data.get("kelas"),
        gelombang: data.get("gelombang"),
        periode: data.get("periode"),
        biaya_bulanan: data.get("biaya_bulanan"),
        item_json: JSON.stringify(items),
        total: total,
    };
    postAction(payload).then(() => {
        resetFormBiaya();
        muatBiaya();
    });
});

function hapusBiaya(id) {
    if (!confirm("Hapus paket biaya ini?")) return;
    postAction({ action: "delete_biaya", id: id }).then(() => muatBiaya());
}

/* ============ PERSYARATAN PENDAFTARAN ============ */

function resetFormPersyaratan() {
    document.getElementById("formPersyaratan").reset();
    document.getElementById("persyaratanEditId").value = "";
    document.getElementById("btnPersyaratanLabel").textContent = "Simpan";
    document.getElementById("btnBatalEditPersyaratan").style.display = "none";
}

document.getElementById("btnBatalEditPersyaratan")?.addEventListener("click", resetFormPersyaratan);

function muatPersyaratan() {
    fetch(`${GOOGLE_SCRIPT_URL}?action=list_persyaratan`)
        .then((res) => res.json())
        .then((data) => {
            const list = document.getElementById("persyaratanList");
            if (!data.length) {
                list.innerHTML = '<p class="text-muted mb-0">Belum ada data persyaratan.</p>';
                return;
            }
            list.innerHTML = data
                .map((d) => {
                    const items = (d.daftar_item || "").split("\n").filter(Boolean);
                    const itemsHtml = items.map((it) => `<li>${it}</li>`).join("");
                    return `
                    <div class="border-bottom py-3" data-id="${d.id}">
                        <div class="d-flex justify-content-between align-items-start">
                            <div class="flex-grow-1">
                                <span class="badge bg-success-subtle text-success mb-1">${d.jenis || "Persyaratan"}</span>
                                <h6 class="mb-1">${d.kategori}</h6>
                                <ul class="small mb-0">${itemsHtml}</ul>
                            </div>
                            <div class="d-flex flex-column gap-1 ms-2">
                                <button class="btn btn-sm btn-outline-success" onclick='editPersyaratan(${JSON.stringify(d)})'><i class="bi bi-pencil"></i></button>
                                <button class="btn btn-sm btn-outline-danger" onclick="hapusPersyaratan('${d.id}')"><i class="bi bi-trash"></i></button>
                            </div>
                        </div>
                    </div>
                `;
                })
                .join("");
        });
}

function editPersyaratan(d) {
    document.getElementById("persyaratanEditId").value = d.id;
    const form = document.getElementById("formPersyaratan");
    form.kategori.value = d.kategori;
    form.jenis.value = d.jenis || "Persyaratan";
    form.daftar_item.value = d.daftar_item;
    document.getElementById("btnPersyaratanLabel").textContent = "Update";
    document.getElementById("btnBatalEditPersyaratan").style.display = "inline-block";
    form.scrollIntoView({ behavior: "smooth", block: "start" });
}

document.getElementById("formPersyaratan")?.addEventListener("submit", function (e) {
    e.preventDefault();
    const data = new FormData(this);
    const editId = document.getElementById("persyaratanEditId").value;
    postAction({
        action: editId ? "update_persyaratan" : "add_persyaratan",
        id: editId || undefined,
        kategori: data.get("kategori"),
        jenis: data.get("jenis"),
        daftar_item: data.get("daftar_item"),
    }).then(() => {
        resetFormPersyaratan();
        muatPersyaratan();
    });
});

function hapusPersyaratan(id) {
    if (!confirm("Hapus data persyaratan ini?")) return;
    postAction({ action: "delete_persyaratan", id: id }).then(() => muatPersyaratan());
}

/* ============ PENGATURAN UMUM PPDB (tahun ajaran, status, kuota, gelombang) ============ */

// Cache gelombang aktif terakhir (dipakai untuk mengisi select "Gelombang" di form Biaya)
let gelombangListCache = [];

function baris_Gelombang(nama = "", periode = "", aktif = true) {
    const div = document.createElement("div");
    div.className = "row g-2 mb-2 align-items-center gelombang-row";
    div.innerHTML = `
        <div class="col-md-4">
            <input type="text" class="form-control form-control-sm gel-nama" placeholder="Nama, contoh: Gelombang I" value="${nama}">
        </div>
        <div class="col-md-5">
            <input type="text" class="form-control form-control-sm gel-periode" placeholder="Periode (opsional), contoh: Januari - Maret" value="${periode}">
        </div>
        <div class="col-md-2 form-check ms-1">
            <input type="checkbox" class="form-check-input gel-aktif" ${aktif ? "checked" : ""}>
            <label class="form-check-label small">Aktif</label>
        </div>
        <div class="col-md-1 d-grid">
            <button type="button" class="btn btn-sm btn-outline-danger btn-hapus-gelombang"><i class="bi bi-x"></i></button>
        </div>
    `;
    div.querySelector(".btn-hapus-gelombang").addEventListener("click", () => div.remove());
    return div;
}

document.getElementById("btnTambahGelombang")?.addEventListener("click", () => {
    document.getElementById("gelombangRows").appendChild(baris_Gelombang());
});

function renderGelombangRows(list) {
    const rows = document.getElementById("gelombangRows");
    if (!rows) return;
    rows.innerHTML = "";
    (list && list.length ? list : [{ nama: "", periode: "", aktif: true }]).forEach((g) => {
        rows.appendChild(baris_Gelombang(g.nama, g.periode, g.aktif));
    });
}

function ambilGelombangDariForm() {
    const list = [];
    document.querySelectorAll("#gelombangRows .gelombang-row").forEach((row) => {
        const nama = row.querySelector(".gel-nama").value.trim();
        const periode = row.querySelector(".gel-periode").value.trim();
        const aktif = row.querySelector(".gel-aktif").checked;
        if (nama) list.push({ nama, periode, aktif });
    });
    return list;
}

// Isi ulang select "Gelombang" di form Rincian Biaya Masuk dari daftar gelombang
// yang tersimpan di Pengaturan (semua gelombang ditampilkan, aktif maupun tidak,
// supaya paket biaya lama untuk gelombang nonaktif tetap bisa diedit).
function renderBiayaGelombangSelect(list) {
    const select = document.getElementById("biayaGelombangSelect");
    if (!select) return;
    const nilaiTerpilih = select.value;
    select.innerHTML = '<option value="">-- Pilih Gelombang --</option>' +
        (list || []).map((g) => `<option value="${g.nama}">${g.nama}${g.aktif ? "" : " (nonaktif)"}</option>`).join("");
    if (nilaiTerpilih) select.value = nilaiTerpilih;
}

// Teks bawaan per alasan (sama dengan yang dipakai halaman PPDB publik)
const TEKS_BAWAAN_TUTUP = {
    "Kuota Penuh": "Kuota pendaftaran sudah terpenuhi. Terima kasih atas antusiasmenya.",
    "Belum Dibuka": "Pendaftaran PPDB belum dibuka. Silakan kunjungi kembali halaman ini sesuai jadwal pembukaan.",
    "Lainnya": "Pendaftaran PPDB sedang ditutup sementara.",
};

// Tampilkan/sembunyikan blok keterangan sesuai status & alasan yang dipilih
function aturBlokKeteranganTutup() {
    const status = document.getElementById("pengaturanStatusPpdb").value;
    const alasan = document.getElementById("pengaturanAlasanTutup").value;
    document.getElementById("blokKeteranganTutup").style.display = status === "Tutup" ? "block" : "none";
    document.getElementById("blokTanggalBuka").style.display = alasan === "Belum Dibuka" ? "block" : "none";
    document.getElementById("hintPesanTutup").textContent = "Teks bawaan: " + (TEKS_BAWAAN_TUTUP[alasan] || "");
}
document.getElementById("pengaturanStatusPpdb")?.addEventListener("change", aturBlokKeteranganTutup);
document.getElementById("pengaturanAlasanTutup")?.addEventListener("change", aturBlokKeteranganTutup);

function muatPengaturanUmum() {
    fetch(`${GOOGLE_SCRIPT_URL}?action=get_pengaturan`)
        .then((res) => {
            if (!res.ok) throw new Error("HTTP " + res.status);
            return res.json();
        })
        .then((data) => {
            document.getElementById("pengaturanTahunAjaran").value = data.tahun_ajaran_aktif || "";
            document.getElementById("pengaturanStatusPpdb").value = data.status_ppdb || "Buka";
            document.getElementById("pengaturanAlasanTutup").value = data.alasan_tutup || "Kuota Penuh";
            document.getElementById("pengaturanTanggalBuka").value = data.tanggal_buka || "";
            document.getElementById("pengaturanPesanTutup").value = data.pesan_tutup || "";
            aturBlokKeteranganTutup();

            document.getElementById("kuotaReguler").value = data.kelas.Reguler.kuota;
            document.getElementById("kuotaOfflineReguler").value = data.kelas.Reguler.offline;
            document.getElementById("infoOnlineReguler").textContent = data.kelas.Reguler.online;

            document.getElementById("kuotaIntensif").value = data.kelas.Intensif.kuota;
            document.getElementById("kuotaOfflineIntensif").value = data.kelas.Intensif.offline;
            document.getElementById("infoOnlineIntensif").textContent = data.kelas.Intensif.online;

            gelombangListCache = data.gelombang_list || [];
            renderGelombangRows(gelombangListCache);
            renderBiayaGelombangSelect(gelombangListCache);
        })
        .catch((err) => {
            const statusEl = document.getElementById("pengaturanUmumStatus");
            if (statusEl) statusEl.innerHTML = `<span class="text-danger">Gagal memuat pengaturan: ${err.message}</span>`;
        });
}

function simpanPengaturanUmum(btn) {
    const statusEl = document.getElementById("pengaturanUmumStatus");
    const originalHtml = btn.innerHTML;
    btn.disabled = true;
    btn.innerHTML = '<span class="spinner-border spinner-border-sm"></span> Menyimpan...';
    statusEl.innerHTML = "";

    postAction({
        action: "update_pengaturan",
        tahun_ajaran_aktif: document.getElementById("pengaturanTahunAjaran").value,
        status_ppdb: document.getElementById("pengaturanStatusPpdb").value,
        alasan_tutup: document.getElementById("pengaturanAlasanTutup").value,
        tanggal_buka: document.getElementById("pengaturanAlasanTutup").value === "Belum Dibuka"
            ? document.getElementById("pengaturanTanggalBuka").value : "",
        pesan_tutup: document.getElementById("pengaturanPesanTutup").value.trim(),
        kuota_reguler: Number(document.getElementById("kuotaReguler").value) || 0,
        kuota_offline_reguler: Number(document.getElementById("kuotaOfflineReguler").value) || 0,
        kuota_intensif: Number(document.getElementById("kuotaIntensif").value) || 0,
        kuota_offline_intensif: Number(document.getElementById("kuotaOfflineIntensif").value) || 0,
        gelombang_list: JSON.stringify(ambilGelombangDariForm()),
    })
        .then((res) => {
            if (res && res.result === "success") {
                statusEl.innerHTML = '<span class="text-success"><i class="bi bi-check-circle-fill"></i> Tersimpan.</span>';
                muatPengaturanUmum();
            } else {
                statusEl.innerHTML = `<span class="text-danger">Gagal: ${(res && res.message) || "Terjadi kesalahan."}</span>`;
            }
        })
        .catch((err) => {
            statusEl.innerHTML = `<span class="text-danger">Gagal menyimpan: ${err.message}</span>`;
        })
        .finally(() => {
            btn.disabled = false;
            btn.innerHTML = originalHtml;
        });
}

/* ============ PENGATURAN WEBSITE ============ */
// Nilai bawaan (harus sama dengan WEB_SETTINGS_DEFAULT di appscript/Code.gs)
const WS_DEFAULT = {
    nama_madrasah: "MI Ulul Fikri",
    lokasi_singkat: "Tajurhalang - Bogor",
    tagline: "Madrasah Hebat Bermartabat",
    deskripsi_footer: "Madrasah Ibtidaiyah yang berkomitmen mencetak generasi Islami, cerdas, berprestasi, berakhlakul karimah, serta siap menghadapi tantangan masa depan.",
    telepon: "+62 831 3873 5745",
    email: "miululfikri82@gmail.com",
    alamat: "Jl. Setapak No. 33, Kp. Karet RT 01 RW 012, Desa Tajurhalang, Kecamatan Tajurhalang, Kabupaten Bogor, Jawa Barat",
    jam_operasional: "Senin - Sabtu\n07.00 - 16.30 WIB",
    maps_embed: "",
    maps_link: "",
    wa_tampil: "Ya",
    wa_nomor: "6283138735745",
    wa_pesan: "Assalamu'alaikum, saya ingin bertanya tentang MI Ulul Fikri.",
    wa_label: "Hubungi Kami",
    facebook: "https://www.facebook.com/miululfikri.yufi",
    instagram: "https://www.instagram.com/miululfikri_tajurhalang",
    youtube: "https://youtube.com/@uf_tajurhalang2551",
    tiktok: "https://www.tiktok.com/@uf_tajurhalang72",
    rdm_tampil: "Ya",
    rdm_url: "https://misululfikri.rdm-host.my.id/",
    rdm_label: "RDM",
    warna_utama: "#198754",
    mode_default: "terang",
    topbar_tampil: "Ya",
    menu_sembunyi: "[]",
    copyright: "\u00a9 2026 MI Ulul Fikri. All Rights Reserved.",
    developer: "IT MI Ulul Fikri",
    banner_aktif: "Tidak",
    banner_teks: "",
    banner_link: "",
    banner_link_label: "Selengkapnya",
    banner_warna: "kuning",
    banner_versi: "1",
    maintenance_aktif: "Tidak",
    maintenance_judul: "Website sedang dalam pemeliharaan",
    maintenance_pesan: "Kami sedang melakukan pembaruan. Silakan kunjungi kembali beberapa saat lagi.",
    stat_siswa: "332",
    stat_guru: "20",
    stat_kelas: "10",
    stat_prestasi: "225",
};

let wsTersimpan = {}; // salinan nilai terakhir dari server (untuk deteksi perubahan banner)
let wsDirty = false;
let wsSudahDimuat = false;

function wsFields() {
    return document.querySelectorAll("#tabWebSettings [data-ws]");
}

function wsSetDirty(nilai) {
    wsDirty = nilai;
    const el = document.getElementById("wsDirty");
    if (el) el.style.display = nilai ? "inline" : "none";
}

function wsIsiForm(data) {
    wsFields().forEach((el) => {
        const k = el.dataset.ws;
        if (k in data) el.value = data[k] === null || data[k] === undefined ? "" : data[k];
    });
    // menu: centang = tampil
    let sembunyi = [];
    try {
        sembunyi = JSON.parse(data.menu_sembunyi || "[]");
    } catch (e) { /* abaikan */ }
    document.querySelectorAll("#tabWebSettings [data-ws-menu]").forEach((cb) => {
        cb.checked = sembunyi.indexOf(cb.dataset.wsMenu) === -1;
    });
    wsSinkronWarna();
}

function wsAmbilForm() {
    const out = {};
    wsFields().forEach((el) => {
        out[el.dataset.ws] = el.value.trim();
    });
    const sembunyi = [];
    document.querySelectorAll("#tabWebSettings [data-ws-menu]").forEach((cb) => {
        if (!cb.checked) sembunyi.push(cb.dataset.wsMenu);
    });
    out.menu_sembunyi = JSON.stringify(sembunyi);
    out.wa_nomor = (out.wa_nomor || "").replace(/\D/g, "");
    return out;
}

function wsSinkronWarna() {
    const teks = document.querySelector('#tabWebSettings [data-ws="warna_utama"]');
    const picker = document.querySelector('#tabWebSettings [data-ws-color="warna_utama"]');
    if (!teks || !picker) return;
    const valid = /^#[0-9a-fA-F]{6}$/.test(teks.value.trim());
    if (valid) picker.value = teks.value.trim();
    const btn = document.getElementById("wsPreviewBtn");
    const badge = document.getElementById("wsPreviewBadge");
    const w = valid ? teks.value.trim() : "#198754";
    if (btn) {
        btn.style.backgroundColor = w;
        btn.style.borderColor = w;
    }
    if (badge) badge.style.background = w;
}

function wsValidasi(d) {
    const salah = [];
    const urlOk = (v) => !v || /^https?:\/\/\S+$/i.test(v);
    if (!d.nama_madrasah) salah.push("Nama madrasah tidak boleh kosong.");
    if (!/^#[0-9a-fA-F]{6}$/.test(d.warna_utama)) salah.push("Warna utama harus berformat #RRGGBB, misalnya #198754.");
    if (d.email && !/^\S+@\S+\.\S+$/.test(d.email)) salah.push("Format email tidak valid.");
    if (d.wa_tampil === "Ya" && !/^\d{9,15}$/.test(d.wa_nomor)) salah.push("Nomor WhatsApp harus 9-15 angka, diawali kode negara (contoh 6283138735745).");
    ["facebook", "instagram", "youtube", "tiktok", "rdm_url", "maps_link"].forEach((k) => {
        if (!urlOk(d[k])) salah.push("Tautan \"" + k.replace("_", " ") + "\" harus diawali http:// atau https://.");
    });
    if (d.rdm_tampil === "Ya" && !d.rdm_url) salah.push("Tautan RDM wajib diisi bila tombol RDM ditampilkan.");
    if (d.maps_embed && !/^https:\/\/www\.google\.com\/maps\/embed/i.test(d.maps_embed)) {
        salah.push("Alamat embed peta harus diawali https://www.google.com/maps/embed (salin isi src dari kode sematkan peta).");
    }
    if (d.banner_link && !(urlOk(d.banner_link) || /^[\w\-./#?=&]+$/.test(d.banner_link))) salah.push("Tautan banner tidak valid.");
    if (d.banner_aktif === "Ya" && !d.banner_teks) salah.push("Isi banner wajib diisi bila banner diaktifkan.");
    ["stat_siswa", "stat_guru", "stat_kelas", "stat_prestasi"].forEach((k) => {
        if (d[k] !== "" && !/^\d{1,6}$/.test(d[k])) salah.push("Statistik beranda harus berupa angka bulat.");
    });
    return Array.from(new Set(salah));
}

function muatWebSettings() {
    const st = document.getElementById("wsStatusMuat");
    st.innerHTML = '<span class="text-muted"><span class="spinner-border spinner-border-sm"></span> Memuat pengaturan...</span>';
    fetch(`${GOOGLE_SCRIPT_URL}?action=get_web_settings`)
        .then((res) => {
            if (!res.ok) throw new Error("HTTP " + res.status);
            return res.json();
        })
        .then((data) => {
            if (!data || typeof data !== "object" || data.result === "error") {
                throw new Error((data && data.message) || "Respons tidak dikenali. Pastikan Code.gs terbaru sudah di-deploy ulang.");
            }
            wsTersimpan = data;
            wsIsiForm(Object.assign({}, WS_DEFAULT, data));
            wsSudahDimuat = true;
            wsSetDirty(false);
            st.innerHTML = "";
        })
        .catch((err) => {
            // tampilkan nilai bawaan supaya form tetap bisa dipakai
            wsIsiForm(WS_DEFAULT);
            st.innerHTML = `<span class="text-danger"><i class="bi bi-exclamation-triangle-fill"></i> Gagal memuat dari server: ${err.message}. Form berisi nilai bawaan; jangan simpan sebelum masalah ini teratasi agar tidak menimpa pengaturan yang ada.</span>`;
        });
}

function simpanWebSettings(btn) {
    const st = document.getElementById("wsStatusSimpan");
    if (!wsSudahDimuat) {
        st.innerHTML = '<span class="text-danger">Pengaturan belum berhasil dimuat dari server. Klik Muat Ulang dulu.</span>';
        return;
    }
    const data = wsAmbilForm();
    const salah = wsValidasi(data);
    if (salah.length) {
        st.innerHTML = '<span class="text-danger"><i class="bi bi-x-circle-fill"></i> ' + salah.join("<br>") + "</span>";
        return;
    }
    // banner muncul lagi bagi pengunjung yang pernah menutupnya bila isinya diubah
    const bannerBerubah = ["banner_aktif", "banner_teks", "banner_link", "banner_warna"].some((k) => (wsTersimpan[k] || "") !== data[k]);
    data.banner_versi = bannerBerubah ? String(Date.now()) : wsTersimpan.banner_versi || "1";

    const asli = btn.innerHTML;
    btn.disabled = true;
    btn.innerHTML = '<span class="spinner-border spinner-border-sm"></span> Menyimpan...';
    st.innerHTML = "";

    postAction(Object.assign({ action: "update_web_settings", kunci: ADMIN_PASSWORD }, data))
        .then((res) => {
            if (res && res.result === "success") {
                wsTersimpan = res.data || data;
                wsSetDirty(false);
                try { localStorage.removeItem("web_settings_v1"); } catch (e) { /* abaikan */ }
                st.innerHTML = '<span class="text-success"><i class="bi bi-check-circle-fill"></i> Tersimpan. Pengunjung akan melihat perubahan saat membuka atau memuat ulang halaman.</span>';
            } else {
                st.innerHTML = `<span class="text-danger">Gagal: ${(res && res.message) || "Terjadi kesalahan."}</span>`;
            }
        })
        .catch((err) => {
            st.innerHTML = `<span class="text-danger">Gagal menyimpan: ${err.message}</span>`;
        })
        .finally(() => {
            btn.disabled = false;
            btn.innerHTML = asli;
        });
}

document.addEventListener("DOMContentLoaded", () => {
    const tab = document.getElementById("tabWebSettings");
    if (!tab) return;

    // muat saat tab pertama kali dibuka
    document.querySelector('#adminTabs [data-tab="tabWebSettings"]')?.addEventListener("click", () => {
        if (!wsSudahDimuat) muatWebSettings();
    });
    document.getElementById("wsMuatUlang")?.addEventListener("click", () => {
        if (wsDirty && !confirm("Ada perubahan yang belum disimpan. Muat ulang dan buang perubahan?")) return;
        muatWebSettings();
    });
    document.getElementById("wsSimpan")?.addEventListener("click", function () {
        simpanWebSettings(this);
    });

    // tandai ada perubahan
    tab.addEventListener("input", (e) => {
        if (e.target.matches("[data-ws], [data-ws-color]")) wsSetDirty(true);
    });
    tab.addEventListener("change", (e) => {
        if (e.target.matches("[data-ws], [data-ws-menu], [data-ws-color]")) wsSetDirty(true);
    });
    window.addEventListener("beforeunload", (e) => {
        if (wsDirty) {
            e.preventDefault();
            e.returnValue = "";
        }
    });

    // pemilih warna <-> kolom hex
    tab.querySelector('[data-ws-color="warna_utama"]')?.addEventListener("input", function () {
        tab.querySelector('[data-ws="warna_utama"]').value = this.value;
        wsSinkronWarna();
    });
    tab.querySelector('[data-ws="warna_utama"]')?.addEventListener("input", wsSinkronWarna);

    // cadangan: unduh
    document.getElementById("wsEkspor")?.addEventListener("click", () => {
        const blob = new Blob([JSON.stringify(wsAmbilForm(), null, 2)], { type: "application/json" });
        const a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = "pengaturan-website-" + new Date().toISOString().slice(0, 10) + ".json";
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    });

    // cadangan: pulihkan dari file (hanya mengisi form, belum menyimpan)
    document.getElementById("wsImpor")?.addEventListener("change", function () {
        const file = this.files[0];
        const st = document.getElementById("wsStatusSimpan");
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
            try {
                const d = JSON.parse(reader.result);
                if (!d || typeof d !== "object" || Array.isArray(d)) throw new Error("Isi file bukan objek pengaturan.");
                const bersih = {};
                Object.keys(WS_DEFAULT).forEach((k) => {
                    if (k in d && k !== "banner_versi") bersih[k] = String(d[k]);
                });
                if (!Object.keys(bersih).length) throw new Error("Tidak ada pengaturan yang dikenali di file ini.");
                wsIsiForm(Object.assign({}, wsAmbilForm(), bersih));
                wsSetDirty(true);
                st.innerHTML = '<span class="text-success">File cadangan dimuat ke form. Periksa, lalu klik Simpan Pengaturan.</span>';
            } catch (err) {
                st.innerHTML = `<span class="text-danger">File tidak valid: ${err.message}</span>`;
            }
            this.value = "";
        };
        reader.readAsText(file);
    });

    // kembalikan ke bawaan (mengisi form saja, belum menyimpan)
    document.getElementById("wsReset")?.addEventListener("click", () => {
        if (!confirm("Kembalikan semua isian ke nilai bawaan? Perubahan baru berlaku setelah Anda menekan Simpan Pengaturan.")) return;
        wsIsiForm(WS_DEFAULT);
        wsSetDirty(true);
        document.getElementById("wsStatusSimpan").innerHTML = '<span class="text-muted">Nilai bawaan dimuat ke form. Klik Simpan Pengaturan untuk menerapkannya.</span>';
    });
});


/* ============ IMPOR KONTEN BAWAAN (galeri, prestasi, guru) ============
Data diambil dari js/bawaan.js (dibuat dari isi HTML website). */
const BAWAAN_DATA = { galeri: () => BAWAAN_GALERI, prestasi: () => BAWAAN_PRESTASI, guru: () => BAWAAN_GURU, ekskul: () => BAWAAN_EKSKUL };

// Backend baru mengembalikan { diimpor, data }; backend lama (belum deploy ulang) mengembalikan array.
function normalisasiDaftar(res) {
    if (Array.isArray(res)) return { diimpor: false, data: res };
    if (res && Array.isArray(res.data)) return { diimpor: !!res.diimpor, data: res.data };
    throw new Error((res && res.message) || "Respons tidak dikenali. Pastikan Code.gs terbaru sudah di-deploy ulang.");
}

function perbaruiKotakBawaan(jenis, diimpor) {
    const box = document.getElementById(jenis + "BawaanBox");
    if (!box) return;
    const n = BAWAAN_DATA[jenis]().length;
    box.querySelector(".bawaan-jumlah").textContent = n;
    box.querySelector(".bawaan-jumlah-teks").textContent = n;
    box.style.display = diimpor ? "none" : "";
}

document.addEventListener("DOMContentLoaded", () => {
    document.querySelectorAll(".bawaan-box").forEach((box) => {
        const jenis = box.dataset.jenis;
        const btn = box.querySelector(".bawaan-btn");
        const st = box.querySelector(".bawaan-status");
        btn.addEventListener("click", () => {
            if (!confirm("Impor " + BAWAAN_DATA[jenis]().length + " data bawaan ke daftar ini?\n\nSetelah diimpor, halaman publik hanya menampilkan isi daftar di Admin Panel.")) return;
            btn.disabled = true;
            st.innerHTML = '<span class="text-muted">Mengimpor...</span>';
            postAction({ action: "import_bawaan", kunci: ADMIN_PASSWORD, jenis, items: BAWAAN_DATA[jenis]() })
                .then((res) => {
                    if (!res || res.result !== "success") throw new Error((res && res.message) || "Gagal mengimpor");
                    st.innerHTML = `<span class="text-success"><i class="bi bi-check-circle-fill"></i> ${res.ditambah} data diimpor${res.dilewati ? `, ${res.dilewati} sudah ada` : ""}.</span>`;
                    ({ galeri: muatGaleri, prestasi: muatPrestasi, guru: muatGuru, ekskul: muatEkskul })[jenis]();
                })
                .catch((err) => {
                    const hint = /tidak dikenali/i.test(err.message) ? " Deploy ulang Code.gs terbaru (Deploy > Kelola deployment > Edit > Versi baru)." : "";
                    st.innerHTML = `<span class="text-danger">${galeriEsc(err.message)}${hint}</span>`;
                })
                .finally(() => { btn.disabled = false; });
        });
    });
});

/* ============ PINDAHKAN FOTO DARI HOSTING KE GOOGLE DRIVE ============
Foto yang foto_url-nya masih berupa jalur file (assets/img/...) diambil dari hosting, dikecilkan,
lalu diunggah ke Drive satu per satu. Setelah selesai, file di folder assets boleh dihapus. */
const FOTO_LOKAL = (u) => !!u && !/^(https?:)?\/\//i.test(String(u)) && !/^data:/i.test(String(u));

function perbaruiKotakPindah(jenis, data) {
    const box = document.getElementById(jenis + "PindahBox");
    if (!box) return;
    const n = data.filter((d) => FOTO_LOKAL(d.foto_url)).length;
    box.querySelector(".pindah-jumlah").textContent = n;
    const adaHasil = box.querySelector(".pindah-hasil").innerHTML.trim() !== "";
    box.style.display = n || adaHasil ? "" : "none";
    box.querySelector(".pindah-btn").style.display = n ? "" : "none";
}

async function ambilFileHosting(jalur) {
    const res = await fetch(new URL(jalur, location.href).href, { cache: "no-store" });
    if (!res.ok) throw new Error("file tidak ada di hosting (HTTP " + res.status + ")");
    const blob = await res.blob();
    if (!/^image\//i.test(blob.type)) throw new Error("file bukan gambar");
    return new File([blob], jalur.split("/").pop() || "foto.jpg", { type: blob.type });
}

document.addEventListener("DOMContentLoaded", () => {
    document.querySelectorAll(".pindah-box").forEach((box) => {
        const jenis = box.dataset.jenis;
        const btn = box.querySelector(".pindah-btn");
        const st = box.querySelector(".pindah-status");
        const hasil = box.querySelector(".pindah-hasil");
        btn.addEventListener("click", async () => {
            const daftar = ({ galeri: () => galeriData, guru: () => guruData })[jenis]();
            const target = daftar.filter((d) => FOTO_LOKAL(d.foto_url));
            if (!target.length) return;
            if (!confirm(`Pindahkan ${target.length} foto ke Google Drive?\nProses bisa beberapa menit. Jangan tutup halaman ini.`)) return;
            btn.disabled = true;
            hasil.innerHTML = "";
            const dipindah = [], gagal = [];
            for (let i = 0; i < target.length; i++) {
                const d = target[i];
                st.innerHTML = `<span class="text-muted">Memindahkan ${i + 1} dari ${target.length}: ${galeriEsc(d.foto_url)}</span>`;
                try {
                    const k = await galeriKecilkan(await ambilFileHosting(d.foto_url));
                    const res = await postAction({ action: "pindah_foto", kunci: ADMIN_PASSWORD, jenis, id: d.id, foto_base64: k.base64, foto_mime: k.mime, foto_nama: k.nama });
                    if (!res || res.result !== "success") throw new Error((res && res.message) || "Gagal mengunggah");
                    dipindah.push(d.foto_url);
                } catch (err) {
                    gagal.push(`${d.foto_url} (${err.message})`);
                }
            }
            let html = `<div class="${gagal.length ? "text-warning-emphasis" : "text-success"}"><i class="bi bi-check-circle-fill"></i> ${dipindah.length} foto dipindahkan ke Google Drive${gagal.length ? `, ${gagal.length} gagal` : ""}.</div>`;
            if (dipindah.length) {
                html += `<details class="mt-2"><summary class="small">Daftar file yang sekarang aman dihapus dari hosting (${dipindah.length})</summary><textarea class="form-control form-control-sm mt-1" rows="6" readonly>${galeriEsc(dipindah.join("\n"))}</textarea></details>`;
            }
            if (gagal.length) {
                html += `<details class="mt-2" open><summary class="small text-danger">Yang gagal (${gagal.length}). Foto ini bisa diganti manual lewat tombol Ubah</summary><textarea class="form-control form-control-sm mt-1" rows="4" readonly>${galeriEsc(gagal.join("\n"))}</textarea></details>`;
            }
            hasil.innerHTML = html;
            st.textContent = "";
            btn.disabled = false;
            ({ galeri: muatGaleri, guru: muatGuru })[jenis]();
        });
    });
});

/* ============ GALERI FOTO ============ */
const GALERI_MAKS_FILE = 30;
const GALERI_MAKS_SISI = 1600; // piksel sisi terpanjang setelah dikecilkan
let galeriAntrian = []; // { id, file, url (pratinjau), status }
let galeriData = [];
let galeriSudahDimuat = false;
let galeriSedangUnggah = false;
let galeriDipilih = new Set(); // id kegiatan yang dicentang untuk digabung
let galeriAlbumBaruId = null; // id kegiatan yang sedang diisi (supaya coba-ulang tidak membuat kegiatan ganda)

// Daftar foto sebuah kegiatan: [{url, caption, tanggal}]. Tanggal melekat di tiap foto ("yyyy-MM-dd");
// foto lama yang belum punya tanggal memakai tanggal kegiatannya. Baris lama (1 foto) => daftar berisi 1 foto.
function galeriFotoDari(d) {
    let arr = [];
    try {
        const x = typeof d.foto_list === "string" ? JSON.parse(d.foto_list || "[]") : d.foto_list;
        if (Array.isArray(x)) arr = x;
    } catch (e) { /* abaikan */ }
    arr = arr.filter((f) => f && f.url).map((f) => ({ url: String(f.url), caption: String(f.caption || ""), tanggal: galeriTanggalInput(f.tanggal || d.tanggal) }));
    if (!arr.length && d.foto_url) arr = [{ url: String(d.foto_url), caption: "", tanggal: galeriTanggalInput(d.tanggal) }];
    return arr;
}

function galeriEsc(t) {
    return String(t === null || t === undefined ? "" : t)
        .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

function galeriUrlGambar(url, lebar) {
    if (!url) return "";
    const m = String(url).match(/\/d\/([a-zA-Z0-9_-]+)/) || String(url).match(/[?&]id=([a-zA-Z0-9_-]+)/);
    return m && String(url).includes("drive.google.com") ? `https://lh3.googleusercontent.com/d/${m[1]}=w${lebar}` : url;
}

function galeriTanggalInput(v) {
    if (!v) return "";
    if (/^\d{4}-\d{2}-\d{2}$/.test(String(v))) return String(v);
    const d = new Date(v);
    if (isNaN(d)) return "";
    const z = (n) => String(n).padStart(2, "0");
    return `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}`;
}

function galeriTanggalTampil(v) {
    if (!v) return "";
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(v));
    const d = m ? new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3])) : new Date(v);
    if (isNaN(d)) return "";
    return d.toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" });
}

// Tanggal foto paling awal dalam satu kegiatan ("yyyy-MM-dd", atau "" bila tidak ada)
function galeriTglMulai(d) {
    return galeriFotoDari(d).map((f) => f.tanggal).filter(Boolean).sort()[0] || "";
}

// Rentang tanggal foto sebuah kegiatan, mis. "3 Des 2026" atau "28 Nov 2026 - 3 Des 2026"
function galeriRentang(d) {
    const t = galeriFotoDari(d).map((f) => f.tanggal).filter(Boolean).sort();
    if (!t.length) return "";
    const a = galeriTanggalTampil(t[0]);
    const b = galeriTanggalTampil(t[t.length - 1]);
    return a === b ? a : a + " - " + b;
}

// Kecilkan foto di browser lalu kembalikan { base64, mime, nama }
function galeriKecilkan(file) {
    return new Promise((resolve, reject) => {
        const url = URL.createObjectURL(file);
        const img = new Image();
        img.onload = () => {
            let { naturalWidth: w, naturalHeight: h } = img;
            if (!w || !h) { URL.revokeObjectURL(url); reject(new Error("Gambar tidak terbaca")); return; }
            const skala = Math.min(1, GALERI_MAKS_SISI / Math.max(w, h));
            w = Math.round(w * skala);
            h = Math.round(h * skala);
            const canvas = document.createElement("canvas");
            canvas.width = w;
            canvas.height = h;
            const ctx = canvas.getContext("2d");
            ctx.fillStyle = "#fff"; // PNG transparan -> latar putih
            ctx.fillRect(0, 0, w, h);
            ctx.drawImage(img, 0, 0, w, h);
            URL.revokeObjectURL(url);
            canvas.toBlob((blob) => {
                if (!blob) { reject(new Error("Gagal memproses gambar")); return; }
                const r = new FileReader();
                r.onload = () => resolve({
                    base64: String(r.result).split(",")[1] || "",
                    mime: "image/jpeg",
                    nama: file.name.replace(/\.[^.]+$/, "") + ".jpg",
                });
                r.onerror = () => reject(new Error("Gagal membaca gambar"));
                r.readAsDataURL(blob);
            }, "image/jpeg", 0.82);
        };
        img.onerror = () => { URL.revokeObjectURL(url); reject(new Error("Format tidak didukung browser (mis. HEIC)")); };
        img.src = url;
    });
}

function galeriRenderAntrian() {
    const box = document.getElementById("galeriPreview");
    if (!box) return;
    const label = { wait: "", proses: "Mengunggah...", ok: "Berhasil", err: "Gagal" };
    box.innerHTML = galeriAntrian.map((it) => `
        <div class="gp-item" title="${galeriEsc(it.file.name)}">
            <div class="gp-img">
                <img src="${it.url}" alt="">
                ${galeriSedangUnggah ? "" : `<button type="button" class="gp-x" data-gp-hapus="${it.id}" aria-label="Hapus dari daftar">&times;</button>`}
                ${it.status !== "wait" ? `<div class="gp-state">${label[it.status]}</div>` : ""}
            </div>
            <input type="date" class="form-control form-control-sm gp-cap gp-tgl" data-gp-tgl="${it.id}" title="Tanggal foto" aria-label="Tanggal foto"
                value="${galeriEsc(it.tanggal || "")}" required${galeriSedangUnggah ? " disabled" : ""}>
            <input type="text" class="form-control form-control-sm gp-cap" data-gp-cap="${it.id}" maxlength="200"
                placeholder="Caption foto (opsional)" value="${galeriEsc(it.caption || "")}"${galeriSedangUnggah ? " disabled" : ""}>
        </div>`).join("");
}

function galeriTambahFile(fileList) {
    const status = document.getElementById("galeriStatus");
    let ditolak = 0;
    Array.from(fileList).forEach((f) => {
        if (!/^image\//i.test(f.type) || f.size > 25 * 1024 * 1024 || galeriAntrian.length >= GALERI_MAKS_FILE) {
            ditolak++;
            return;
        }
        galeriAntrian.push({ id: "g" + Date.now() + Math.random().toString(36).slice(2, 7), file: f, url: URL.createObjectURL(f), status: "wait", caption: "", tanggal: galeriTanggalInput(new Date(f.lastModified || Date.now())) });
    });
    status.innerHTML = ditolak
        ? `<span class="text-warning-emphasis">${ditolak} file dilewati (bukan gambar, lebih dari 25 MB, atau melebihi ${GALERI_MAKS_FILE} foto).</span>`
        : "";
    galeriRenderAntrian();
}

function galeriBersihkanAntrian() {
    galeriAntrian.forEach((it) => URL.revokeObjectURL(it.url));
    galeriAntrian = [];
    galeriAlbumBaruId = null;
    galeriRenderAntrian();
}

async function galeriUnggah(form) {
    const status = document.getElementById("galeriStatus");
    const btn = document.getElementById("galeriUploadBtn");
    const wrap = document.getElementById("galeriProgressWrap");
    const bar = document.getElementById("galeriProgress");
    const kotakLink = document.getElementById("galeriLinkBaru");
    const links = (kotakLink ? kotakLink.value : "").split(/\s+/).filter(Boolean).map((url) => ({ url }));
    if (links.some((l) => !linkSah(l.url))) {
        status.innerHTML = '<span class="text-danger">Ada link yang bukan dari YouTube, Instagram, atau Facebook.</span>';
        return;
    }
    if (!galeriAntrian.length) {
        if (!links.length) {
            status.innerHTML = '<span class="text-danger">Pilih foto atau isi link.</span>';
            return;
        }
        const isi = new FormData(form);
        btn.disabled = true;
        try {
            await linkKirim({ id: document.getElementById("galeriTarget").value, judul: isi.get("judul"), kategori: isi.get("kategori"), links });
            kotakLink.value = "";
            form.querySelector('[name="judul"]').value = "";
            status.innerHTML = '<span class="text-success">Link berhasil disimpan.</span>';
            muatGaleri();
        } catch (err) {
            status.innerHTML = `<span class="text-danger">${galeriEsc(err.message)}</span>`;
        }
        btn.disabled = false;
        return;
    }
    if (galeriAntrian.some((it) => !it.tanggal)) {
        status.innerHTML = '<span class="text-danger">Tanggal setiap foto harus diisi.</span>';
        return;
    }
    const data = new FormData(form);
    const targetId = document.getElementById("galeriTarget").value; // "" = kegiatan baru
    let albumId = targetId || galeriAlbumBaruId;
    const total = galeriAntrian.length;
    let berhasil = 0;
    galeriSedangUnggah = true;
    btn.disabled = true;
    wrap.style.display = "";
    bar.style.width = "0%";
    galeriRenderAntrian();

    for (let i = 0; i < galeriAntrian.length; i++) {
        const it = galeriAntrian[i];
        if (it.status === "ok") { berhasil++; continue; }
        it.status = "proses";
        galeriRenderAntrian();
        status.innerHTML = `<span class="text-muted"><span class="spinner-border spinner-border-sm"></span> Mengunggah ${i + 1} dari ${total}...</span>`;
        try {
            const k = await galeriKecilkan(it.file);
            const foto = { foto_base64: k.base64, foto_mime: k.mime, foto_nama: k.nama, caption: it.caption || "", tanggal: it.tanggal };
            let res;
            if (albumId) {
                res = await postAction({ action: "add_foto_galeri", kunci: ADMIN_PASSWORD, id: albumId, ...foto });
            } else {
                res = await postAction({
                    action: "add_galeri",
                    kunci: ADMIN_PASSWORD,
                    judul: data.get("judul"),
                    kategori: data.get("kategori"),
                    ...foto,
                });
                if (res && res.result === "success" && res.id) { albumId = res.id; galeriAlbumBaruId = res.id; }
            }
            if (!res || res.result !== "success") throw new Error((res && res.message) || "Ditolak server");
            it.status = "ok";
            berhasil++;
        } catch (err) {
            it.status = "err";
            it.pesan = err.message;
        }
        bar.style.width = Math.round(((i + 1) / total) * 100) + "%";
        galeriRenderAntrian();
    }

    galeriSedangUnggah = false;
    btn.disabled = false;
    const gagal = galeriAntrian.filter((it) => it.status === "err");
    if (!gagal.length) {
        status.innerHTML = `<span class="text-success"><i class="bi bi-check-circle-fill"></i> ${berhasil} foto berhasil disimpan.</span>`;
        galeriBersihkanAntrian();
        if (links.length) {
            try {
                await linkKirim({ id: albumId, links });
                kotakLink.value = "";
            } catch (err) {
                status.innerHTML = `<span class="text-danger">Foto tersimpan, link gagal: ${galeriEsc(err.message)}</span>`;
            }
        }
        document.getElementById("galeriFiles").value = "";
        form.querySelector('[name="judul"]').value = "";
    } else {
        // buang yang sukses dari daftar, sisakan yang gagal supaya bisa dicoba lagi
        galeriAntrian.filter((it) => it.status === "ok").forEach((it) => URL.revokeObjectURL(it.url));
        galeriAntrian = gagal.map((it) => Object.assign(it, { status: "wait" }));
        galeriRenderAntrian();
        status.innerHTML = `<span class="text-danger"><i class="bi bi-x-circle-fill"></i> ${berhasil} berhasil, ${gagal.length} gagal (${galeriEsc(gagal[0].pesan || "")}). Foto yang gagal masih ada di daftar; klik Simpan Kegiatan untuk mencoba lagi (foto akan masuk ke kegiatan yang sama).</span>`;
    }
    setTimeout(() => { wrap.style.display = "none"; }, 800);
    if (berhasil) muatGaleri();
}

// Isian nama/kategori tidak dipakai saat foto ditambahkan ke kegiatan yang sudah ada (tanggal ada di tiap foto)
function galeriAturTarget() {
    const sel = document.getElementById("galeriTarget");
    const form = document.getElementById("formGaleri");
    if (!sel || !form) return;
    const lama = !!sel.value;
    ["kategori", "judul"].forEach((n) => { form.querySelector(`[name="${n}"]`).disabled = lama; });
    form.querySelector('[name="judul"]').required = !lama;
    galeriAlbumBaruId = null;
}

function galeriIsiTarget() {
    const sel = document.getElementById("galeriTarget");
    if (!sel) return;
    const dipilih = sel.value;
    sel.innerHTML = '<option value="">+ Kegiatan baru</option>' + galeriData.map((d) => {
        const n = galeriFotoDari(d).length;
        return `<option value="${galeriEsc(d.id)}">${galeriEsc(d.judul || "(tanpa nama)")}${galeriRentang(d) ? " \u2022 " + galeriEsc(galeriRentang(d)) : ""} (${n} foto)</option>`;
    }).join("");
    sel.value = galeriData.some((d) => String(d.id) === dipilih) ? dipilih : "";
    galeriAturTarget();
}

function galeriRenderList() {
    const list = document.getElementById("galeriList");
    const jumlah = document.getElementById("galeriJumlah");
    const q = (document.getElementById("galeriCari").value || "").trim().toLowerCase();
    const tampil = galeriData.filter((d) => !q || String(d.judul || "").toLowerCase().includes(q) || String(d.kategori || "").toLowerCase().includes(q));
    jumlah.style.display = galeriData.length ? "" : "none";
    jumlah.textContent = galeriData.length;
    list.className = tampil.length ? "galeri-admin-grid" : "text-muted";
    if (!tampil.length) {
        list.innerHTML = galeriData.length ? "Tidak ada kegiatan yang cocok." : "Belum ada kegiatan yang diunggah.";
        return;
    }
    list.innerHTML = tampil.map((d) => `
        <div class="ga-card${galeriDipilih.has(String(d.id)) ? " dipilih" : ""}">
            <img src="${galeriEsc(galeriUrlGambar(d.foto_url || (linkDari(d).find((l) => l.sampul) || {}).sampul || "assets/img/logo.png", 400))}" alt="${galeriEsc(d.judul)}" loading="lazy" onerror="this.style.opacity=.3">
            <input type="checkbox" class="ga-pilih" data-ga-pilih="${galeriEsc(d.id)}" aria-label="Pilih untuk digabung"${galeriDipilih.has(String(d.id)) ? " checked" : ""}>
            <span class="ga-badge"><i class="bi bi-images"></i> ${galeriFotoDari(d).length}</span>
            <div class="ga-body">
                <div class="ga-title" title="${galeriEsc(d.judul)}">${galeriEsc(d.judul) || "<em>(tanpa judul)</em>"}</div>
                <div class="text-muted">${galeriEsc(d.kategori)}${d.kategori && galeriRentang(d) ? " &bull; " : ""}${galeriEsc(galeriRentang(d))}</div>
                <div class="d-flex gap-1 mt-2">${tombolUrutan("galeri", d.id)}</div>
                <div class="d-flex gap-1 mt-2">
                    <button class="btn btn-sm btn-outline-success flex-grow-1" data-ga-edit="${galeriEsc(d.id)}"><i class="bi bi-pencil"></i> Ubah</button>
                    <button type="button" class="btn btn-sm btn-outline-primary" onclick="linkBuka('${galeriEsc(d.id)}')" aria-label="Link media sosial"><i class="bi bi-link-45deg"></i> ${linkDari(d).length}</button>
                    <button class="btn btn-sm btn-outline-danger" data-ga-hapus="${galeriEsc(d.id)}" aria-label="Hapus kegiatan"><i class="bi bi-trash"></i></button>
                </div>
            </div>
        </div>`).join("");
}

function galeriPerbaruiBarGabung() {
    const ada = new Set(galeriData.map((d) => String(d.id)));
    galeriDipilih = new Set([...galeriDipilih].filter((id) => ada.has(id)));
    const n = galeriDipilih.size;
    const bar = document.getElementById("galeriGabungBar");
    if (!bar) return;
    bar.style.display = n ? "flex" : "none";
    document.getElementById("galeriGabungJumlah").textContent = n;
    document.getElementById("galeriGabungBtn").disabled = n < 2;
}

function muatGaleri() {
    const list = document.getElementById("galeriList");
    list.className = "text-muted";
    list.textContent = "Memuat data...";
    fetch(`${GOOGLE_SCRIPT_URL}?action=list_galeri&meta=1`)
        .then((res) => {
            if (!res.ok) throw new Error("HTTP " + res.status);
            return res.json();
        })
        .then((res) => {
            const { diimpor, data } = normalisasiDaftar(res);
            perbaruiKotakBawaan("galeri", diimpor);
            galeriData = data;
            perbaruiKotakPindah("galeri", data);
            galeriSudahDimuat = true;
            galeriRenderList();
            galeriIsiTarget();
            galeriPerbaruiBarGabung();
        })
        .catch((err) => {
            list.className = "text-danger";
            list.textContent = "Gagal memuat galeri: " + err.message;
        });
}

document.addEventListener("DOMContentLoaded", () => {
    const tab = document.getElementById("tabGaleri");
    if (!tab) return;

    document.querySelector('#adminTabs [data-tab="tabGaleri"]')?.addEventListener("click", () => {
        if (!galeriSudahDimuat) muatGaleri();
    });
    document.getElementById("galeriMuatUlang")?.addEventListener("click", muatGaleri);
    document.getElementById("galeriCari")?.addEventListener("input", galeriRenderList);
    document.getElementById("galeriFiles")?.addEventListener("change", function () {
        galeriTambahFile(this.files);
        this.value = ""; // supaya foto yang sama bisa dipilih lagi setelah dihapus dari daftar
    });
    document.getElementById("galeriPreview")?.addEventListener("click", (e) => {
        const b = e.target.closest("[data-gp-hapus]");
        if (!b || galeriSedangUnggah) return;
        const it = galeriAntrian.find((x) => x.id === b.dataset.gpHapus);
        if (it) URL.revokeObjectURL(it.url);
        galeriAntrian = galeriAntrian.filter((x) => x.id !== b.dataset.gpHapus);
        galeriRenderAntrian();
    });
    document.getElementById("galeriPreview")?.addEventListener("input", (e) => {
        const c = e.target.closest("[data-gp-cap]");
        const it = c && galeriAntrian.find((x) => x.id === c.dataset.gpCap);
        if (it) it.caption = c.value;
        const t = e.target.closest("[data-gp-tgl]");
        const it2 = t && galeriAntrian.find((x) => x.id === t.dataset.gpTgl);
        if (it2) it2.tanggal = t.value;
    });
    document.getElementById("galeriTarget")?.addEventListener("change", galeriAturTarget);
    document.getElementById("formGaleri")?.addEventListener("submit", function (e) {
        e.preventDefault();
        if (!galeriSedangUnggah) galeriUnggah(this);
    });

    // gabungkan kegiatan
    const gabungEl = document.getElementById("galeriGabungModal");
    const gabungModal = gabungEl ? new bootstrap.Modal(gabungEl) : null;
    document.getElementById("galeriList")?.addEventListener("change", (e) => {
        const c = e.target.closest("[data-ga-pilih]");
        if (!c) return;
        if (c.checked) galeriDipilih.add(c.dataset.gaPilih); else galeriDipilih.delete(c.dataset.gaPilih);
        c.closest(".ga-card").classList.toggle("dipilih", c.checked);
        galeriPerbaruiBarGabung();
    });
    document.getElementById("galeriGabungBatal")?.addEventListener("click", () => {
        galeriDipilih.clear();
        galeriRenderList();
        galeriPerbaruiBarGabung();
    });
    document.getElementById("galeriGabungBtn")?.addEventListener("click", () => {
        const terpilih = galeriData.filter((d) => galeriDipilih.has(String(d.id)));
        if (terpilih.length < 2) return;
        // saran kegiatan utama: yang fotonya paling banyak
        const saran = terpilih.reduce((a, b) => (galeriFotoDari(b).length > galeriFotoDari(a).length ? b : a));
        document.getElementById("galeriGabungPilihan").innerHTML = terpilih.map((d) => `
            <label class="d-flex align-items-center gap-2 p-2 border rounded mb-2" style="cursor:pointer;">
                <input type="radio" name="galeriGabungUtama" value="${galeriEsc(d.id)}"${d.id === saran.id ? " checked" : ""}>
                <img src="${galeriEsc(galeriUrlGambar(d.foto_url, 120))}" alt="" style="width:48px;height:48px;object-fit:cover;border-radius:6px;">
                <span class="small"><b>${galeriEsc(d.judul || "(tanpa nama)")}</b><br><span class="text-muted">${galeriEsc(galeriRentang(d))}${galeriRentang(d) ? " &bull; " : ""}${galeriFotoDari(d).length} foto</span></span>
            </label>`).join("");
        const total = new Set(terpilih.flatMap((d) => galeriFotoDari(d).map((f) => f.url))).size;
        document.getElementById("galeriGabungStatus").innerHTML = total > 60
            ? `<span class="text-danger">Total ${total} foto, melebihi batas 60 foto per kegiatan.</span>`
            : `<span class="text-muted">Hasil gabungan: ${total} foto.</span>`;
        gabungModal.show();
    });
    document.getElementById("galeriGabungYa")?.addEventListener("click", function () {
        const utama = document.querySelector('input[name="galeriGabungUtama"]:checked');
        const st = document.getElementById("galeriGabungStatus");
        if (!utama) return;
        const sumber = galeriData
            .filter((d) => galeriDipilih.has(String(d.id)) && String(d.id) !== utama.value)
            .sort((a, b) => galeriTglMulai(a).localeCompare(galeriTglMulai(b))) // foto sumber diurutkan dari yang paling lama
            .map((d) => d.id);
        this.disabled = true;
        st.innerHTML = '<span class="text-muted"><span class="spinner-border spinner-border-sm"></span> Menggabungkan...</span>';
        postAction({ action: "gabung_galeri", kunci: ADMIN_PASSWORD, id: utama.value, sumber_ids: sumber })
            .then((res) => {
                if (!res || res.result !== "success") throw new Error((res && res.message) || "Gagal menggabungkan");
                galeriDipilih.clear();
                gabungModal.hide();
                muatGaleri();
            })
            .catch((err) => {
                const hint = /tidak dikenali|Aksi tidak/i.test(err.message) ? " Deploy ulang Code.gs terbaru." : "";
                st.innerHTML = `<span class="text-danger">${galeriEsc(err.message)}${hint}</span>`;
            })
            .finally(() => { this.disabled = false; });
    });

    // ubah & hapus
    const modalEl = document.getElementById("galeriEditModal");
    const modal = modalEl ? new bootstrap.Modal(modalEl) : null;
    let editFoto = []; // [{url, caption}] urutan & caption yang sedang diedit

    function renderEditFoto() {
        const box = document.getElementById("galeriEditFotos");
        document.getElementById("galeriEditJumlah").textContent = editFoto.length;
        box.innerHTML = editFoto.map((f, i) => `
            <div class="ge-row" data-i="${i}">
                <img src="${galeriEsc(galeriUrlGambar(f.url, 200))}" alt="" onerror="this.style.opacity=.3">
                <div class="ge-cap">
                    <div class="ge-no">${i === 0 ? "Foto sampul" : "Foto " + (i + 1)}</div>
                    <div class="row g-2">
                        <div class="col-sm-4">
                            <input type="date" class="form-control form-control-sm" data-ge-tgl="${i}" value="${galeriEsc(f.tanggal || "")}" required title="Tanggal foto" aria-label="Tanggal foto">
                        </div>
                        <div class="col-sm-8">
                            <input type="text" class="form-control form-control-sm" data-ge-cap="${i}" maxlength="200" placeholder="Caption foto (opsional)" value="${galeriEsc(f.caption)}">
                        </div>
                    </div>
                </div>
                <div class="btn-group btn-group-sm">
                    <button type="button" class="btn btn-outline-secondary" data-ge-naik="${i}" ${i === 0 ? "disabled" : ""} aria-label="Geser ke atas"><i class="bi bi-arrow-up"></i></button>
                    <button type="button" class="btn btn-outline-secondary" data-ge-turun="${i}" ${i === editFoto.length - 1 ? "disabled" : ""} aria-label="Geser ke bawah"><i class="bi bi-arrow-down"></i></button>
                    <button type="button" class="btn btn-outline-danger" data-ge-hapus="${i}" ${editFoto.length < 2 ? "disabled" : ""} aria-label="Hapus foto"><i class="bi bi-trash"></i></button>
                </div>
            </div>`).join("");
    }

    document.getElementById("galeriEditFotos")?.addEventListener("input", (e) => {
        const c = e.target.closest("[data-ge-cap]");
        if (c) editFoto[Number(c.dataset.geCap)].caption = c.value;
        const t = e.target.closest("[data-ge-tgl]");
        if (t) editFoto[Number(t.dataset.geTgl)].tanggal = t.value;
    });
    document.getElementById("galeriEditFotos")?.addEventListener("click", (e) => {
        const naik = e.target.closest("[data-ge-naik]");
        const turun = e.target.closest("[data-ge-turun]");
        const hapus = e.target.closest("[data-ge-hapus]");
        if (naik) {
            const i = Number(naik.dataset.geNaik);
            [editFoto[i - 1], editFoto[i]] = [editFoto[i], editFoto[i - 1]];
        } else if (turun) {
            const i = Number(turun.dataset.geTurun);
            [editFoto[i + 1], editFoto[i]] = [editFoto[i], editFoto[i + 1]];
        } else if (hapus) {
            if (!confirm("Buang foto ini dari kegiatan? File di Google Drive dibuang saat Anda klik Simpan.")) return;
            editFoto.splice(Number(hapus.dataset.geHapus), 1);
        } else return;
        renderEditFoto();
    });

    document.getElementById("galeriEditTambah")?.addEventListener("click", () => {
        const id = document.getElementById("galeriEditId").value;
        modal.hide();
        const sel = document.getElementById("galeriTarget");
        if (sel) { sel.value = id; galeriAturTarget(); sel.scrollIntoView({ behavior: "smooth", block: "center" }); }
    });

    document.getElementById("galeriList")?.addEventListener("click", (e) => {
        const ed = e.target.closest("[data-ga-edit]");
        const hp = e.target.closest("[data-ga-hapus]");
        if (ed) {
            const d = galeriData.find((x) => String(x.id) === ed.dataset.gaEdit);
            if (!d) return;
            document.getElementById("galeriEditId").value = d.id;
            document.getElementById("galeriEditJudul").value = d.judul || "";
            document.getElementById("galeriEditKategori").value = d.kategori || "";
            document.getElementById("galeriEditStatus").textContent = "";
            editFoto = galeriFotoDari(d);
            renderEditFoto();
            modal.show();
        } else if (hp) {
            if (!confirm("Hapus seluruh kegiatan ini beserta semua fotonya? File di Google Drive juga akan dibuang ke tempat sampah.")) return;
            hp.disabled = true;
            postAction({ action: "delete_galeri", kunci: ADMIN_PASSWORD, id: hp.dataset.gaHapus })
                .then((res) => {
                    if (!res || res.result !== "success") throw new Error((res && res.message) || "Gagal menghapus");
                    muatGaleri();
                })
                .catch((err) => { alert(err.message); hp.disabled = false; });
        }
    });
    document.getElementById("galeriEditSimpan")?.addEventListener("click", function () {
        const st = document.getElementById("galeriEditStatus");
        const judul = document.getElementById("galeriEditJudul").value.trim();
        if (!judul) { st.innerHTML = '<span class="text-danger">Nama kegiatan tidak boleh kosong.</span>'; return; }
        const kosong = editFoto.findIndex((f) => !f.tanggal);
        if (kosong !== -1) { st.innerHTML = `<span class="text-danger">Tanggal foto ${kosong + 1} belum diisi.</span>`; return; }
        this.disabled = true;
        st.innerHTML = '<span class="text-muted">Menyimpan...</span>';
        postAction({
            action: "update_galeri",
            kunci: ADMIN_PASSWORD,
            id: document.getElementById("galeriEditId").value,
            judul,
            kategori: document.getElementById("galeriEditKategori").value.trim(),
            foto_list: editFoto.map((f) => ({ url: f.url, caption: f.caption.trim(), tanggal: f.tanggal })),
        })
            .then((res) => {
                if (!res || res.result !== "success") throw new Error((res && res.message) || "Gagal menyimpan");
                modal.hide();
                muatGaleri();
            })
            .catch((err) => { st.innerHTML = `<span class="text-danger">${galeriEsc(err.message)}</span>`; })
            .finally(() => { this.disabled = false; });
    });
});

/* ============ PRESTASI ============ */
let prestasiData = [];
let prestasiSudahDimuat = false;

// Daftar ekstrakurikuler bawaan (sama dengan kartu program di halaman Ekstrakurikuler)
const PRESTASI_EKSKUL_BAWAAN = ["Pramuka", "Paskibra", "Tahfidz Al-Qur'an", "Calistung", "Melukis / Mewarnai", "Futsal", "Taekwondo"];
const PRESTASI_NON_BAWAAN = ["Akademik", "Keagamaan", "Seni & Budaya", "Olahraga", "Umum"];

// Data lama belum punya kolom "jenis": tebak dari kategori (ada kategori = ekskul)
function prestasiJenis(d) {
    if (d.jenis === "ekskul" || d.jenis === "non") return d.jenis;
    return String(d.kategori || "").trim() ? "ekskul" : "non";
}

// Sesuaikan label & saran isian "kategori" menurut kelompok yang dipilih
function prestasiAturKategori() {
    const jenis = document.getElementById("prestasiJenis").value;
    const input = document.getElementById("prestasiKategori");
    const ekskul = jenis === "ekskul";
    document.getElementById("prestasiKategoriLabel").textContent = ekskul ? "Nama ekstrakurikuler" : "Bidang prestasi";
    document.getElementById("prestasiKategoriHint").textContent = ekskul
        ? "Prestasi dikelompokkan per ekstrakurikuler. Wajib diisi."
        : "Contoh: Akademik, Keagamaan. Kosong = masuk \"Umum\".";
    input.required = ekskul;
    const daftarEkskul = ekskulData.length ? ekskulData.map((x) => x.nama) : PRESTASI_EKSKUL_BAWAAN;
    const saran = (ekskul ? daftarEkskul : PRESTASI_NON_BAWAAN).slice();
    prestasiData.filter((d) => prestasiJenis(d) === jenis).forEach((d) => {
        const k = String(d.kategori || "").trim();
        if (k && !saran.some((x) => x.toLowerCase() === k.toLowerCase())) saran.push(k);
    });
    document.getElementById("prestasiKatList").innerHTML = saran
        .map((x) => `<option value="${galeriEsc(x)}"></option>`).join("");
}

function prestasiReset() {
    document.getElementById("formPrestasi").reset();
    document.getElementById("prestasiJenis").value = "ekskul";
    prestasiAturKategori();
    document.getElementById("prestasiId").value = "";
    document.getElementById("prestasiJudulForm").textContent = "Tambah Prestasi";
    document.getElementById("prestasiBatal").style.display = "none";
    document.getElementById("prestasiFotoInfo").textContent = "Foto piala / dokumentasi lomba. Otomatis dikecilkan dan disimpan di Google Drive. Saat mengubah, kosongkan jika foto tidak diganti.";
    document.getElementById("prestasiTahun").value = new Date().getFullYear();
    document.getElementById("prestasiTampil").value = "semua";
}

function prestasiRender() {
    const body = document.getElementById("prestasiBody");
    const jumlah = document.getElementById("prestasiJumlah");
    jumlah.style.display = prestasiData.length ? "" : "none";
    jumlah.textContent = prestasiData.length;
    if (!prestasiData.length) {
        body.innerHTML = '<tr><td colspan="6" class="text-muted">Belum ada prestasi. Tambahkan lewat formulir di atas.</td></tr>';
        return;
    }
    const filter = document.getElementById("prestasiFilterJenis").value;
    const tampil = prestasiData.filter((d) => !filter || prestasiJenis(d) === filter);
    if (!tampil.length) {
        body.innerHTML = '<tr><td colspan="6" class="text-muted">Tidak ada prestasi pada kelompok ini.</td></tr>';
        return;
    }
    body.innerHTML = tampil.map((d) => `
        <tr data-id="${galeriEsc(d.id)}">
            <td>${d.foto_url ? `<img src="${galeriEsc(galeriUrlGambar(d.foto_url, 120))}" alt="" style="width:48px;height:48px;object-fit:cover;border-radius:8px;">` : "-"}</td>
            <td>${galeriEsc(d.tahun)}</td>
            <td>${d.peringkat ? `<span class="badge bg-warning text-dark">${galeriEsc(d.peringkat)}</span>` : "-"}</td>
            <td>${galeriEsc(d.judul)}${d.tampil && d.tampil !== "semua" ? ` <span class="badge bg-secondary-subtle text-secondary-emphasis">${d.tampil === "ekskul" ? "Ekskul saja" : "Beranda saja"}</span>` : ""}</td>
            <td>${prestasiJenis(d) === "ekskul"
            ? '<span class="badge bg-success-subtle text-success-emphasis">Ekskul</span>'
            : '<span class="badge bg-primary-subtle text-primary-emphasis">Non-ekskul</span>'} ${galeriEsc(d.kategori) || (prestasiJenis(d) === "non" ? "Umum" : "-")}</td>
            <td class="text-end text-nowrap">
                <button class="btn btn-sm btn-outline-success" data-pr-edit="${galeriEsc(d.id)}"><i class="bi bi-pencil"></i></button>
                <button class="btn btn-sm btn-outline-danger" data-pr-hapus="${galeriEsc(d.id)}"><i class="bi bi-trash"></i></button>
            </td>
        </tr>`).join("");
}

function muatPrestasi() {
    const body = document.getElementById("prestasiBody");
    fetch(`${GOOGLE_SCRIPT_URL}?action=list_prestasi&meta=1`)
        .then((r) => r.json())
        .then((res) => {
            const { diimpor, data } = normalisasiDaftar(res);
            perbaruiKotakBawaan("prestasi", diimpor);
            prestasiData = data;
            prestasiSudahDimuat = true;
            prestasiAturKategori();
            prestasiRender();
            if (!ekskulSudahDimuat) muatEkskul(); // agar saran nama ekskul memakai daftar terbaru
        })
        .catch((err) => {
            body.innerHTML = `<tr><td colspan="6" class="text-danger">Gagal memuat: ${galeriEsc(err.message)}. Pastikan Code.gs sudah di-deploy ulang.</td></tr>`;
        });
}

document.addEventListener("DOMContentLoaded", () => {
    const form = document.getElementById("formPrestasi");
    if (!form) return;
    prestasiReset();

    document.querySelector('#adminTabs [data-tab="tabPrestasi"]')?.addEventListener("click", () => {
        if (!prestasiSudahDimuat) muatPrestasi();
    });
    document.getElementById("prestasiMuatUlang").addEventListener("click", muatPrestasi);
    document.getElementById("prestasiBatal").addEventListener("click", prestasiReset);
    document.getElementById("prestasiJenis").addEventListener("change", prestasiAturKategori);
    document.getElementById("prestasiFilterJenis").addEventListener("change", prestasiRender);

    form.addEventListener("submit", async function (e) {
        e.preventDefault();
        const st = document.getElementById("prestasiStatus");
        const btn = document.getElementById("prestasiSimpan");
        const id = document.getElementById("prestasiId").value;
        const tampil = document.getElementById("prestasiTampil").value;
        if (!document.getElementById("prestasiPeringkat").value.trim() && tampil !== "ekskul") {
            st.innerHTML = '<span class="text-danger">Peringkat wajib diisi (boleh kosong hanya jika tampil di Ekstrakurikuler saja).</span>';
            return;
        }
        const jenis = document.getElementById("prestasiJenis").value;
        if (jenis === "ekskul" && !document.getElementById("prestasiKategori").value.trim()) {
            st.innerHTML = '<span class="text-danger">Isi nama ekstrakurikuler untuk prestasi ini.</span>';
            return;
        }
        btn.disabled = true;
        st.innerHTML = '<span class="text-muted">Menyimpan...</span>';
        let foto = {};
        const berkas = document.getElementById("prestasiFoto").files[0];
        try {
            if (berkas) {
                const k = await galeriKecilkan(berkas);
                foto = { foto_base64: k.base64, foto_mime: k.mime, foto_nama: k.nama };
            }
        } catch (err) {
            st.innerHTML = `<span class="text-danger">${galeriEsc(err.message)}</span>`;
            btn.disabled = false;
            return;
        }
        postAction(Object.assign({
            action: id ? "update_prestasi" : "add_prestasi",
            kunci: ADMIN_PASSWORD,
            id: id,
            judul: document.getElementById("prestasiJudul").value,
            peringkat: document.getElementById("prestasiPeringkat").value,
            tahun: document.getElementById("prestasiTahun").value,
            jenis: jenis,
            kategori: document.getElementById("prestasiKategori").value,
            ikon: document.getElementById("prestasiIkon").value,
            tampil: tampil,
            deskripsi: document.getElementById("prestasiDeskripsi").value,
        }, foto))
            .then((res) => {
                if (res.result !== "success") throw new Error(res.message || "Gagal menyimpan");
                st.innerHTML = '<span class="text-success"><i class="bi bi-check-circle-fill"></i> Tersimpan.</span>';
                prestasiReset();
                muatPrestasi();
            })
            .catch((err) => { st.innerHTML = `<span class="text-danger">${galeriEsc(err.message)}</span>`; })
            .finally(() => { btn.disabled = false; });
    });

    document.getElementById("prestasiBody").addEventListener("click", (e) => {
        const ed = e.target.closest("[data-pr-edit]");
        const hp = e.target.closest("[data-pr-hapus]");
        if (ed) {
            const d = prestasiData.find((x) => String(x.id) === ed.dataset.prEdit);
            if (!d) return;
            document.getElementById("prestasiId").value = d.id;
            document.getElementById("prestasiJudul").value = d.judul || "";
            document.getElementById("prestasiPeringkat").value = d.peringkat || "";
            document.getElementById("prestasiTahun").value = d.tahun || "";
            document.getElementById("prestasiJenis").value = prestasiJenis(d);
            prestasiAturKategori();
            document.getElementById("prestasiKategori").value = d.kategori || "";
            document.getElementById("prestasiIkon").value = d.ikon || "trophy-fill";
            document.getElementById("prestasiTampil").value = d.tampil || "semua";
            document.getElementById("prestasiDeskripsi").value = d.deskripsi || "";
            document.getElementById("prestasiJudulForm").textContent = "Ubah Prestasi";
            document.getElementById("prestasiFotoInfo").textContent = d.foto_url ? "Sudah ada foto. Pilih file baru hanya jika ingin menggantinya." : "Belum ada foto.";
            document.getElementById("prestasiBatal").style.display = "";
            form.scrollIntoView({ behavior: "smooth", block: "start" });
        } else if (hp) {
            if (!confirm("Hapus prestasi ini?")) return;
            postAction({ action: "delete_prestasi", kunci: ADMIN_PASSWORD, id: hp.dataset.prHapus })
                .then((res) => {
                    if (res.result !== "success") throw new Error(res.message || "Gagal menghapus");
                    muatPrestasi();
                })
                .catch((err) => alert(err.message));
        }
    });
});

/* ============ GURU & TENAGA KEPENDIDIKAN ============ */
let guruData = [];
let guruSudahDimuat = false;
let guruTimerUrutan = null;

function guruReset() {
    document.getElementById("formGuru").reset();
    document.getElementById("guruId").value = "";
    document.getElementById("guruJudulForm").textContent = "Tambah Guru / Tenaga Kependidikan";
    document.getElementById("guruBatal").style.display = "none";
    document.getElementById("guruFotoInfo").textContent = "Otomatis dikecilkan dan disimpan di Google Drive. Saat mengubah, kosongkan jika foto tidak diganti.";
    guruTampilkanLatar();
}

function guruTampilkanLatar() {
    document.getElementById("guruLatarWrap").style.display = document.getElementById("guruFit").value === "contain" ? "" : "none";
}

function guruRender() {
    const body = document.getElementById("guruBody");
    const jumlah = document.getElementById("guruJumlah");
    const q = (document.getElementById("guruCari").value || "").trim().toLowerCase();
    jumlah.style.display = guruData.length ? "" : "none";
    jumlah.textContent = guruData.length;
    if (!guruData.length) {
        body.innerHTML = '<tr><td colspan="5" class="text-muted">Belum ada data guru. Tambahkan lewat formulir di atas.</td></tr>';
        return;
    }
    const baris = guruData
        .map((d, i) => ({ d, i }))
        .filter(({ d }) => !q || String(d.nama || "").toLowerCase().includes(q) || String(d.jabatan || "").toLowerCase().includes(q));
    if (!baris.length) {
        body.innerHTML = '<tr><td colspan="5" class="text-muted">Tidak ada yang cocok.</td></tr>';
        return;
    }
    body.innerHTML = baris.map(({ d, i }) => `
        <tr>
            <td class="text-nowrap">
                <span class="text-muted me-1">${i + 1}</span>
                ${q ? "" : `<button class="btn btn-sm btn-outline-secondary py-0 px-1" data-gu-naik="${galeriEsc(d.id)}" ${i === 0 ? "disabled" : ""} aria-label="Naikkan"><i class="bi bi-arrow-up"></i></button>
                <button class="btn btn-sm btn-outline-secondary py-0 px-1" data-gu-turun="${galeriEsc(d.id)}" ${i === guruData.length - 1 ? "disabled" : ""} aria-label="Turunkan"><i class="bi bi-arrow-down"></i></button>`}
            </td>
            <td>${d.foto_url ? `<img src="${galeriEsc(galeriUrlGambar(d.foto_url, 120))}" alt="" style="width:44px;height:44px;object-fit:cover;object-position:top;border-radius:50%;">` : "-"}</td>
            <td>${galeriEsc(d.jabatan)}</td>
            <td>${galeriEsc(d.nama)}</td>
            <td class="text-end text-nowrap">
                <button class="btn btn-sm btn-outline-success" data-gu-edit="${galeriEsc(d.id)}"><i class="bi bi-pencil"></i></button>
                <button class="btn btn-sm btn-outline-danger" data-gu-hapus="${galeriEsc(d.id)}"><i class="bi bi-trash"></i></button>
            </td>
        </tr>`).join("");
}

function muatGuru() {
    const body = document.getElementById("guruBody");
    fetch(`${GOOGLE_SCRIPT_URL}?action=list_guru&meta=1`)
        .then((r) => r.json())
        .then((res) => {
            const { diimpor, data } = normalisasiDaftar(res);
            perbaruiKotakBawaan("guru", diimpor);
            guruData = data;
            perbaruiKotakPindah("guru", data);
            guruSudahDimuat = true;
            guruRender();
        })
        .catch((err) => {
            body.innerHTML = `<tr><td colspan="5" class="text-danger">Gagal memuat: ${galeriEsc(err.message)}</td></tr>`;
        });
}

// pindah urutan: perubahan tampil langsung, disimpan ke server setelah jeda singkat
function guruPindah(id, arah) {
    const i = guruData.findIndex((x) => String(x.id) === id);
    const j = i + arah;
    if (i < 0 || j < 0 || j >= guruData.length) return;
    [guruData[i], guruData[j]] = [guruData[j], guruData[i]];
    guruRender();
    clearTimeout(guruTimerUrutan);
    guruTimerUrutan = setTimeout(() => {
        postAction({ action: "reorder_guru", kunci: ADMIN_PASSWORD, ids: guruData.map((x) => x.id) })
            .then((res) => { if (!res || res.result !== "success") throw new Error((res && res.message) || "Gagal menyimpan urutan"); })
            .catch((err) => { alert(err.message); muatGuru(); });
    }, 700);
}

document.addEventListener("DOMContentLoaded", () => {
    const form = document.getElementById("formGuru");
    if (!form) return;
    guruReset();

    document.querySelector('#adminTabs [data-tab="tabGuru"]')?.addEventListener("click", () => {
        if (!guruSudahDimuat) muatGuru();
    });
    document.getElementById("guruMuatUlang").addEventListener("click", muatGuru);
    document.getElementById("guruCari").addEventListener("input", guruRender);
    document.getElementById("guruBatal").addEventListener("click", guruReset);
    document.getElementById("guruFit").addEventListener("change", guruTampilkanLatar);

    form.addEventListener("submit", async function (e) {
        e.preventDefault();
        const st = document.getElementById("guruStatus");
        const btn = document.getElementById("guruSimpan");
        const id = document.getElementById("guruId").value;
        btn.disabled = true;
        st.innerHTML = '<span class="text-muted">Menyimpan...</span>';
        let foto = {};
        const berkas = document.getElementById("guruFoto").files[0];
        try {
            if (berkas) {
                const k = await galeriKecilkan(berkas);
                foto = { foto_base64: k.base64, foto_mime: k.mime, foto_nama: k.nama };
            }
        } catch (err) {
            st.innerHTML = `<span class="text-danger">${galeriEsc(err.message)}</span>`;
            btn.disabled = false;
            return;
        }
        const fit = document.getElementById("guruFit").value;
        postAction(Object.assign({
            action: id ? "update_guru" : "add_guru",
            kunci: ADMIN_PASSWORD,
            id: id,
            jabatan: document.getElementById("guruJabatan").value,
            nama: document.getElementById("guruNama").value,
            bio: document.getElementById("guruBio").value,
            foto_fit: fit,
            foto_posisi: document.getElementById("guruPosisi").value,
            foto_latar: fit === "contain" ? document.getElementById("guruLatar").value : "",
        }, foto))
            .then((res) => {
                if (!res || res.result !== "success") throw new Error((res && res.message) || "Gagal menyimpan");
                st.innerHTML = '<span class="text-success"><i class="bi bi-check-circle-fill"></i> Tersimpan.</span>';
                guruReset();
                muatGuru();
            })
            .catch((err) => { st.innerHTML = `<span class="text-danger">${galeriEsc(err.message)}</span>`; })
            .finally(() => { btn.disabled = false; });
    });

    document.getElementById("guruBody").addEventListener("click", (e) => {
        const ed = e.target.closest("[data-gu-edit]");
        const hp = e.target.closest("[data-gu-hapus]");
        const naik = e.target.closest("[data-gu-naik]");
        const turun = e.target.closest("[data-gu-turun]");
        if (naik) return guruPindah(naik.dataset.guNaik, -1);
        if (turun) return guruPindah(turun.dataset.guTurun, 1);
        if (ed) {
            const d = guruData.find((x) => String(x.id) === ed.dataset.guEdit);
            if (!d) return;
            document.getElementById("guruId").value = d.id;
            document.getElementById("guruJabatan").value = d.jabatan || "";
            document.getElementById("guruNama").value = d.nama || "";
            document.getElementById("guruBio").value = d.bio || "";
            document.getElementById("guruFit").value = d.foto_fit === "contain" ? "contain" : "cover";
            document.getElementById("guruPosisi").value = ["top", "bottom", "center 80%"].includes(d.foto_posisi) ? d.foto_posisi : "";
            document.getElementById("guruLatar").value = /^#[0-9a-fA-F]{6}$/.test(d.foto_latar || "") ? d.foto_latar : "#9B8FC7";
            document.getElementById("guruFoto").value = "";
            document.getElementById("guruJudulForm").textContent = "Ubah Data Guru";
            document.getElementById("guruFotoInfo").textContent = d.foto_url ? "Sudah ada foto. Pilih file baru hanya jika ingin menggantinya." : "Belum ada foto.";
            document.getElementById("guruBatal").style.display = "";
            guruTampilkanLatar();
            form.scrollIntoView({ behavior: "smooth", block: "start" });
        } else if (hp) {
            const d = guruData.find((x) => String(x.id) === hp.dataset.guHapus);
            if (!confirm(`Hapus ${d ? d.nama : "data ini"} dari daftar guru?`)) return;
            hp.disabled = true;
            postAction({ action: "delete_guru", kunci: ADMIN_PASSWORD, id: hp.dataset.guHapus })
                .then((res) => {
                    if (!res || res.result !== "success") throw new Error((res && res.message) || "Gagal menghapus");
                    muatGuru();
                })
                .catch((err) => { alert(err.message); hp.disabled = false; });
        }
    });
});

/* ============ EKSTRAKURIKULER (DAFTAR PROGRAM) ============ */
let ekskulData = [];
let ekskulSudahDimuat = false;
let ekskulTimerUrutan = null;

const EKSKUL_IKON = [
    ["flag-fill", "Bendera (Pramuka/Paskibra)"], ["book-half", "Buku (Tahfidz/Literasi)"], ["calculator-fill", "Kalkulator (Berhitung)"],
    ["palette-fill", "Palet (Melukis)"], ["circle-fill", "Bola (Futsal/Sepak bola)"], ["lightning-fill", "Petir (Bela diri)"],
    ["music-note-beamed", "Musik"], ["mic-fill", "Mikrofon (Vokal/Pidato)"], ["people-fill", "Tim / Kelompok"],
    ["star-fill", "Bintang"], ["trophy-fill", "Piala"], ["heart-fill", "Hati (Kesehatan/PMR)"],
    ["camera-fill", "Kamera (Fotografi)"], ["laptop", "Laptop (Komputer)"], ["globe", "Globe (Bahasa)"],
    ["translate", "Bahasa Arab/Inggris"], ["tree-fill", "Pohon (Alam/Lingkungan)"], ["bicycle", "Sepeda"],
    ["bullseye", "Sasaran (Panahan)"], ["puzzle-fill", "Puzzle (Catur/Logika)"],
];
const EKSKUL_WARNA = [
    ["#198754", "Hijau"], ["#FFC107", "Kuning"], ["#0D6EFD", "Biru"], ["#0DCAF0", "Cyan"],
    ["#DC3545", "Merah"], ["#6C757D", "Abu-abu"], ["#6F42C1", "Ungu"], ["#FD7E14", "Oranye"],
];

function ekskulPilihWarna(hex) {
    const nilai = /^#[0-9a-fA-F]{6}$/.test(hex || "") ? hex.toUpperCase() : "#198754";
    document.getElementById("ekskulWarna").value = nilai;
    document.querySelectorAll("#ekskulWarnaPilihan button").forEach((b) => {
        const aktif = b.dataset.warna === nilai;
        b.style.outline = aktif ? "3px solid #212529" : "none";
        b.style.outlineOffset = "2px";
    });
    ekskulPratinjau();
}

function ekskulPratinjau() {
    const warna = document.getElementById("ekskulWarna").value || "#198754";
    const ikon = document.getElementById("ekskulIkon").value || "star-fill";
    document.getElementById("ekskulPratinjauBar").style.background = warna;
    const kotak = document.getElementById("ekskulPratinjauIkon");
    kotak.style.background = `color-mix(in srgb, ${warna} 14%, white)`;
    kotak.style.color = warna;
    kotak.innerHTML = `<i class="bi bi-${galeriEsc(ikon)}"></i>`;
    document.getElementById("ekskulPratinjauNama").textContent = document.getElementById("ekskulNama").value.trim() || "Nama ekstrakurikuler";
    document.getElementById("ekskulPratinjauWajib").style.display = document.getElementById("ekskulWajib").checked ? "" : "none";
    document.getElementById("ekskulPratinjauDeskripsi").textContent = document.getElementById("ekskulDeskripsi").value.trim() || "Deskripsi singkat akan tampil di sini.";
}

function ekskulReset() {
    document.getElementById("formEkskul").reset();
    document.getElementById("ekskulId").value = "";
    document.getElementById("ekskulJudulForm").textContent = "Tambah Ekstrakurikuler";
    document.getElementById("ekskulBatal").style.display = "none";
    document.getElementById("ekskulIkon").value = "star-fill";
    ekskulPilihWarna("#198754");
}

function ekskulRender() {
    const body = document.getElementById("ekskulBody");
    const jumlah = document.getElementById("ekskulJumlah");
    jumlah.style.display = ekskulData.length ? "" : "none";
    jumlah.textContent = ekskulData.length;
    if (!ekskulData.length) {
        body.innerHTML = '<tr><td colspan="5" class="text-muted">Belum ada ekstrakurikuler. Tambahkan lewat formulir di atas.</td></tr>';
        return;
    }
    body.innerHTML = ekskulData.map((d, i) => {
        const warna = /^#[0-9a-fA-F]{6}$/.test(d.warna || "") ? d.warna : "#198754";
        const ikon = /^[a-z0-9-]{2,40}$/.test(d.ikon || "") ? d.ikon : "star-fill";
        return `
        <tr>
            <td class="text-nowrap">
                <span class="text-muted me-1">${i + 1}</span>
                <button class="btn btn-sm btn-outline-secondary py-0 px-1" data-ek-naik="${galeriEsc(d.id)}" ${i === 0 ? "disabled" : ""} aria-label="Naikkan"><i class="bi bi-arrow-up"></i></button>
                <button class="btn btn-sm btn-outline-secondary py-0 px-1" data-ek-turun="${galeriEsc(d.id)}" ${i === ekskulData.length - 1 ? "disabled" : ""} aria-label="Turunkan"><i class="bi bi-arrow-down"></i></button>
            </td>
            <td><span style="display:inline-flex;width:38px;height:38px;border-radius:10px;align-items:center;justify-content:center;background:color-mix(in srgb, ${warna} 14%, white);color:${warna};"><i class="bi bi-${galeriEsc(ikon)}"></i></span></td>
            <td class="fw-semibold">${galeriEsc(d.nama)}${d.wajib ? ' <span class="badge bg-success rounded-pill">WAJIB</span>' : ""}</td>
            <td class="small text-muted">${galeriEsc(d.deskripsi || "")}</td>
            <td class="text-end text-nowrap">
                <button class="btn btn-sm btn-outline-success" data-ek-edit="${galeriEsc(d.id)}"><i class="bi bi-pencil"></i></button>
                <button class="btn btn-sm btn-outline-danger" data-ek-hapus="${galeriEsc(d.id)}"><i class="bi bi-trash"></i></button>
            </td>
        </tr>`;
    }).join("");
}

function muatEkskul() {
    const body = document.getElementById("ekskulBody");
    return fetch(`${GOOGLE_SCRIPT_URL}?action=list_ekskul&meta=1`)
        .then((r) => r.json())
        .then((res) => {
            const { diimpor, data } = normalisasiDaftar(res);
            perbaruiKotakBawaan("ekskul", diimpor);
            ekskulData = data;
            ekskulSudahDimuat = true;
            ekskulRender();
            if (typeof prestasiAturKategori === "function") prestasiAturKategori();
        })
        .catch((err) => {
            ekskulSudahDimuat = true; // jangan diulang terus dari tab Prestasi
            if (body) body.innerHTML = `<tr><td colspan="5" class="text-danger">Gagal memuat: ${galeriEsc(err.message)}. Pastikan Code.gs terbaru sudah di-deploy ulang.</td></tr>`;
        });
}

// pindah urutan: perubahan tampil langsung, disimpan ke server setelah jeda singkat
function ekskulPindah(id, arah) {
    const i = ekskulData.findIndex((x) => String(x.id) === id);
    const j = i + arah;
    if (i < 0 || j < 0 || j >= ekskulData.length) return;
    [ekskulData[i], ekskulData[j]] = [ekskulData[j], ekskulData[i]];
    ekskulRender();
    clearTimeout(ekskulTimerUrutan);
    ekskulTimerUrutan = setTimeout(() => {
        postAction({ action: "reorder_ekskul", kunci: ADMIN_PASSWORD, ids: ekskulData.map((x) => x.id) })
            .then((res) => { if (!res || res.result !== "success") throw new Error((res && res.message) || "Gagal menyimpan urutan"); })
            .catch((err) => { alert(err.message); muatEkskul(); });
    }, 700);
}

document.addEventListener("DOMContentLoaded", () => {
    const form = document.getElementById("formEkskul");
    if (!form) return;

    document.getElementById("ekskulIkon").innerHTML = EKSKUL_IKON.map(([v, n]) => `<option value="${v}">${galeriEsc(n)}</option>`).join("");
    document.getElementById("ekskulWarnaPilihan").innerHTML = EKSKUL_WARNA.map(([v, n]) =>
        `<button type="button" data-warna="${v}" title="${n}" aria-label="${n}" style="width:30px;height:30px;border-radius:50%;border:2px solid #fff;box-shadow:0 0 0 1px rgba(0,0,0,.2);background:${v};"></button>`).join("");
    document.getElementById("ekskulWarnaPilihan").addEventListener("click", (e) => {
        const b = e.target.closest("button[data-warna]");
        if (b) ekskulPilihWarna(b.dataset.warna);
    });
    ["ekskulNama", "ekskulDeskripsi", "ekskulWajib", "ekskulIkon"].forEach((id) => {
        document.getElementById(id).addEventListener("input", ekskulPratinjau);
        document.getElementById(id).addEventListener("change", ekskulPratinjau);
    });
    ekskulReset();

    document.querySelector('#adminTabs [data-tab="tabEkskul"]')?.addEventListener("click", () => {
        if (!ekskulSudahDimuat) muatEkskul();
    });
    document.getElementById("ekskulMuatUlang").addEventListener("click", muatEkskul);
    document.getElementById("ekskulBatal").addEventListener("click", ekskulReset);

    form.addEventListener("submit", function (e) {
        e.preventDefault();
        const st = document.getElementById("ekskulStatus");
        const btn = document.getElementById("ekskulSimpan");
        const id = document.getElementById("ekskulId").value;
        btn.disabled = true;
        st.innerHTML = '<span class="text-muted">Menyimpan...</span>';
        postAction({
            action: id ? "update_ekskul" : "add_ekskul",
            kunci: ADMIN_PASSWORD,
            id: id,
            nama: document.getElementById("ekskulNama").value,
            deskripsi: document.getElementById("ekskulDeskripsi").value,
            ikon: document.getElementById("ekskulIkon").value,
            warna: document.getElementById("ekskulWarna").value,
            wajib: document.getElementById("ekskulWajib").checked,
        })
            .then((res) => {
                if (!res || res.result !== "success") throw new Error((res && res.message) || "Gagal menyimpan");
                st.innerHTML = '<span class="text-success"><i class="bi bi-check-circle-fill"></i> Tersimpan.</span>';
                ekskulReset();
                muatEkskul();
            })
            .catch((err) => { st.innerHTML = `<span class="text-danger">${galeriEsc(err.message)}</span>`; })
            .finally(() => { btn.disabled = false; });
    });

    document.getElementById("ekskulBody").addEventListener("click", (e) => {
        const ed = e.target.closest("[data-ek-edit]");
        const hp = e.target.closest("[data-ek-hapus]");
        const naik = e.target.closest("[data-ek-naik]");
        const turun = e.target.closest("[data-ek-turun]");
        if (naik) return ekskulPindah(naik.dataset.ekNaik, -1);
        if (turun) return ekskulPindah(turun.dataset.ekTurun, 1);
        if (ed) {
            const d = ekskulData.find((x) => String(x.id) === ed.dataset.ekEdit);
            if (!d) return;
            document.getElementById("ekskulId").value = d.id;
            document.getElementById("ekskulNama").value = d.nama || "";
            document.getElementById("ekskulDeskripsi").value = d.deskripsi || "";
            document.getElementById("ekskulWajib").checked = !!d.wajib;
            document.getElementById("ekskulIkon").value = EKSKUL_IKON.some(([v]) => v === d.ikon) ? d.ikon : "star-fill";
            ekskulPilihWarna(d.warna);
            document.getElementById("ekskulJudulForm").textContent = "Ubah Ekstrakurikuler";
            document.getElementById("ekskulBatal").style.display = "";
            form.scrollIntoView({ behavior: "smooth", block: "start" });
        } else if (hp) {
            const d = ekskulData.find((x) => String(x.id) === hp.dataset.ekHapus);
            if (!confirm(`Hapus ekstrakurikuler "${d ? d.nama : ""}"?\n\nPrestasi yang terkait tidak ikut terhapus.`)) return;
            postAction({ action: "delete_ekskul", kunci: ADMIN_PASSWORD, id: hp.dataset.ekHapus })
                .then((res) => {
                    if (!res || res.result !== "success") throw new Error((res && res.message) || "Gagal menghapus");
                    muatEkskul();
                })
                .catch((err) => alert(err.message));
        }
    });
});

/* ================= Susunan Berita & Galeri ================= */
const susunanMode = { berita: "input", galeri: "input" };
const susunanTimer = {};
const susunanData = (jenis) => (jenis === "berita" ? beritaCache : galeriData);
const susunanMuat = (jenis) => (jenis === "berita" ? muatBerita() : muatGaleri());

function tombolUrutan(jenis, id) {
    if (susunanMode[jenis] !== "manual") return "";
    const data = susunanData(jenis);
    const i = data.findIndex((x) => String(x.id) === String(id));
    const aman = escHtml(id);
    return `<div class="input-group input-group-sm" style="width:auto">
        <button type="button" class="btn btn-outline-secondary" title="Naikkan" onclick="susunanPindah('${jenis}','${aman}',${i - 1})">&uarr;</button>
        <input type="number" class="form-control text-center" style="width:64px" min="1" max="${data.length}" value="${i + 1}" aria-label="Nomor urut" onchange="susunanPindah('${jenis}','${aman}',this.value-1)">
        <button type="button" class="btn btn-outline-secondary" title="Turunkan" onclick="susunanPindah('${jenis}','${aman}',${i + 1})">&darr;</button>
    </div>`;
}

function susunanKirim(jenis, mode) {
    return postAction({ action: "atur_urutan", kunci: ADMIN_PASSWORD, jenis, mode, ids: susunanData(jenis).map((x) => x.id) })
        .then((res) => { if (!res || res.result !== "success") throw new Error((res && res.message) || "Gagal menyimpan susunan. Pastikan Apps Script sudah di-deploy ulang."); });
}

function susunanPindah(jenis, id, tujuan) {
    const data = susunanData(jenis);
    const i = data.findIndex((x) => String(x.id) === String(id));
    const j = Math.max(0, Math.min(data.length - 1, Math.round(tujuan)));
    if (i < 0) return;
    data.splice(j, 0, data.splice(i, 1)[0]);
    const gambarUlang = () => (jenis === "galeri" ? galeriRenderList() : susunanMuatBeritaLokal());
    gambarUlang();
    clearTimeout(susunanTimer[jenis]);
    susunanTimer[jenis] = setTimeout(() => {
        susunanKirim(jenis, "manual").catch((err) => { alert(err.message); susunanMuat(jenis); });
    }, 700);
}

// susun ulang baris berita di layar tanpa mengambil data lagi
function susunanMuatBeritaLokal() {
    const list = document.getElementById("beritaList");
    const baris = new Map([...list.children].map((el) => [el.dataset.id, el]));
    beritaCache.forEach((d, i) => {
        const el = baris.get(String(d.id));
        if (!el) return;
        list.appendChild(el);
        el.querySelector(".input-group").outerHTML = tombolUrutan("berita", d.id);
    });
}

document.addEventListener("DOMContentLoaded", () => {
    const daftar = [["berita", "beritaList"], ["galeri", "galeriList"]];
    daftar.forEach(([jenis, idList]) => {
        const list = document.getElementById(idList);
        if (!list) return;
        list.insertAdjacentHTML("beforebegin", `<div class="d-flex flex-wrap align-items-center gap-2 mb-3">
            <label class="small fw-bold mb-0" for="susunan-${jenis}">Susunan tampil:</label>
            <select id="susunan-${jenis}" class="form-select form-select-sm" style="width:auto">
                <option value="input">Terakhir diinput (bawaan)</option>
                <option value="terbaru">Tanggal terbaru dulu</option>
                <option value="terlama">Tanggal terlama dulu</option>
                <option value="manual">Atur sendiri (manual)</option>
            </select></div>`);
        const pilih = document.getElementById(`susunan-${jenis}`);
        pilih.addEventListener("change", () => {
            pilih.disabled = true;
            susunanKirim(jenis, pilih.value)
                .then(() => { susunanMode[jenis] = pilih.value; susunanMuat(jenis); })
                .catch((err) => { alert(err.message); pilih.value = susunanMode[jenis]; })
                .finally(() => { pilih.disabled = false; });
        });
    });
    fetch(`${GOOGLE_SCRIPT_URL}?action=get_urutan`)
        .then((res) => res.json())
        .then((res) => {
            daftar.forEach(([jenis]) => {
                const pilih = document.getElementById(`susunan-${jenis}`);
                if (!pilih || !res[jenis]) return;
                susunanMode[jenis] = pilih.value = res[jenis];
                if (res[jenis] === "manual") susunanMuat(jenis);
            });
        })
        .catch(() => { }); // Apps Script lama: susunan tetap bawaan
});

/* ================= Link media sosial di Galeri ================= */
const linkSah = (u) => /^https:\/\/((www|m|web)\.)?(youtube\.com|youtu\.be|instagram\.com|facebook\.com|fb\.watch)\//i.test(u);
function linkDari(d) {
    try { return JSON.parse(d.link_list || "[]"); } catch (e) { return []; }
}
async function linkKirim(isi) {
    const res = await postAction({ action: "simpan_link_galeri", kunci: ADMIN_PASSWORD, ...isi });
    if (!res || res.result !== "success") throw new Error((res && res.message) || "Gagal menyimpan link. Pastikan Apps Script sudah di-deploy ulang.");
}

function linkBaris(l = {}) {
    const baris = document.createElement("div");
    baris.className = "border rounded p-2 mb-2";
    baris.dataset.sampul = l.sampul || "";
    baris.innerHTML = `<input type="url" class="form-control form-control-sm mb-2" data-url placeholder="https://..." value="${galeriEsc(l.url || "")}">
        <input type="text" class="form-control form-control-sm mb-2" data-cap maxlength="200" placeholder="Keterangan (opsional)" value="${galeriEsc(l.caption || "")}">
        <div class="small mb-1">Gambar sampul (opsional)${l.sampul ? " &ndash; sudah ada, pilih file untuk mengganti" : ""}</div>
        <div class="d-flex gap-2"><input type="file" class="form-control form-control-sm" accept="image/*">
        <button type="button" class="btn btn-sm btn-outline-danger">Hapus</button></div>`;
    baris.querySelector("button").addEventListener("click", () => baris.remove());
    document.getElementById("linkDaftar").appendChild(baris);
}

function linkBuka(id) {
    const d = galeriData.find((x) => String(x.id) === id);
    if (!d) return;
    let el = document.getElementById("linkModal");
    if (!el) {
        document.body.insertAdjacentHTML("beforeend", `<div class="modal fade" id="linkModal" tabindex="-1"><div class="modal-dialog modal-dialog-scrollable"><div class="modal-content">
            <div class="modal-header"><h5 class="modal-title">Link media sosial</h5><button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Tutup"></button></div>
            <div class="modal-body"><div id="linkDaftar"></div><button type="button" class="btn btn-sm btn-outline-primary" id="linkTambah">+ Tambah link</button><div id="linkStatus" class="small text-danger mt-2"></div></div>
            <div class="modal-footer"><button type="button" class="btn btn-success" id="linkSimpan">Simpan</button></div></div></div></div>`);
        el = document.getElementById("linkModal");
        document.getElementById("linkTambah").addEventListener("click", () => linkBaris());
    }
    const modal = bootstrap.Modal.getOrCreateInstance(el);
    const status = document.getElementById("linkStatus");
    status.textContent = "";
    document.getElementById("linkDaftar").innerHTML = "";
    linkDari(d).forEach(linkBaris);
    document.getElementById("linkSimpan").onclick = async function () {
        this.disabled = true;
        try {
            const links = [];
            for (const b of document.getElementById("linkDaftar").children) {
                const url = b.querySelector("[data-url]").value.trim();
                if (!url) continue;
                const l = { url, caption: b.querySelector("[data-cap]").value.trim(), sampul: b.dataset.sampul };
                const file = b.querySelector('[type="file"]').files[0];
                if (file) {
                    const k = await galeriKecilkan(file);
                    Object.assign(l, { sampul_base64: k.base64, sampul_mime: k.mime, sampul_nama: k.nama });
                }
                links.push(l);
            }
            await linkKirim({ id: d.id, links, ganti: true });
            modal.hide();
            muatGaleri();
        } catch (err) {
            status.textContent = err.message;
        }
        this.disabled = false;
    };
    modal.show();
}