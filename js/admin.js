/*=========================================
ADMIN PANEL - MI ULUL FIKRI
=========================================*/

// GANTI URL & PASSWORD INI
const GOOGLE_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbxjedZtAtzXnoxqAQ7y4KY8gKa5BjH3cfPMa_otQajEE02gKADm0poUIvA3R1Wol86sXw/exec";
const ADMIN_PASSWORD = "web-miyufi_82";

function cekPassword() {
    const input = document.getElementById("adminPassword").value;
    if (input === ADMIN_PASSWORD) {
        // pakai setProperty(...,"important") karena loginGate punya class
        // Bootstrap "d-flex" yang menerapkan display:flex !important, sehingga
        // style.display biasa tidak cukup kuat untuk menyembunyikannya.
        document.getElementById("loginGate").style.setProperty("display", "none", "important");
        document.getElementById("adminContent").style.display = "block";
        sessionStorage.setItem("admin_ok", "1");
        muatPpdb();
        muatBerita();
        muatPengumuman();
        muatBiaya();
        muatPersyaratan();
        muatPengaturanUmum();
    } else {
        document.getElementById("loginError").textContent = "Password salah.";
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
        body: JSON.stringify(payload),
    }).then((res) => res.json());
}

/* ============ PPDB ============ */
function muatPpdb() {
    const tbody = document.getElementById("ppdbTableBody");
    fetch(`${GOOGLE_SCRIPT_URL}?action=list_ppdb`)
        .then((res) => {
            if (!res.ok) throw new Error("HTTP " + res.status);
            return res.json();
        })
        .then((data) => {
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

    fetch(`${GOOGLE_SCRIPT_URL}?action=download_ppdb_pdf&id=${encodeURIComponent(id)}`)
        .then((res) => {
            if (!res.ok) throw new Error("HTTP " + res.status);
            return res.text();
        })
        .then((text) => {
            let data;
            try {
                data = JSON.parse(text);
            } catch (e) {
                throw new Error("Respons server bukan JSON (kemungkinan izin DocumentApp/Drive belum di-otorisasi, atau ada error di skrip). Detail: " + text.slice(0, 200));
            }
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

function muatBerita() {
    fetch(`${GOOGLE_SCRIPT_URL}?action=list_berita`)
        .then((res) => res.json())
        .then((data) => {
            const list = document.getElementById("beritaList");
            if (!data.length) {
                list.innerHTML = '<p class="text-muted mb-0">Belum ada berita.</p>';
                return;
            }
            list.innerHTML = data
                .map((d) => `
                    <div class="d-flex justify-content-between align-items-start border-bottom py-2">
                        ${d.gambar_url
                        ? `<img src="${ubahLinkGambarAdmin(d.gambar_url)}" style="width:70px;height:50px;object-fit:cover;border-radius:6px;" class="me-3" onerror="this.style.display='none';">`
                        : ""
                    }
                        <div class="flex-grow-1">
                            <small class="text-success">${d.tanggal || ""}</small>
                            <h6 class="mb-1">${d.judul}</h6>
                            <p class="small mb-0">${d.isi}</p>
                        </div>
                        <button class="btn btn-sm btn-outline-danger" onclick="hapusBerita('${d.id}')"><i class="bi bi-trash"></i></button>
                    </div>
                `)
                .join("");
        });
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
    const submitBtn = form.querySelector('button[type="submit"]');
    const originalHtml = submitBtn.innerHTML;
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<span class="spinner-border spinner-border-sm"></span> Menyimpan...';

    bacaFileBase64Admin(file)
        .then((base64) => {
            return postAction({
                action: "add_berita",
                tanggal: data.get("tanggal"),
                judul: data.get("judul"),
                isi: data.get("isi"),
                gambar_base64: base64,
                gambar_nama: file ? file.name : "",
                gambar_mime: file ? file.type : "",
            });
        })
        .then(() => {
            form.reset();
            document.getElementById("beritaGambarPreview").textContent = "";
            muatBerita();
        })
        .catch(() => {
            alert("Gagal menyimpan berita. Coba lagi.");
        })
        .finally(() => {
            submitBtn.disabled = false;
            submitBtn.innerHTML = originalHtml;
        });
});

function hapusBerita(id) {
    if (!confirm("Hapus berita ini?")) return;
    postAction({ action: "delete_berita", id: id }).then(() => muatBerita());
}

/* ============ PENGUMUMAN ============ */
function muatPengumuman() {
    fetch(`${GOOGLE_SCRIPT_URL}?action=list_pengumuman`)
        .then((res) => res.json())
        .then((data) => {
            const list = document.getElementById("pengumumanList");
            if (!data.length) {
                list.innerHTML = '<p class="text-muted mb-0">Belum ada pengumuman.</p>';
                return;
            }
            list.innerHTML = data
                .map((d) => `
                    <div class="d-flex justify-content-between align-items-start border-bottom py-2">
                        <div>
                            <small class="text-success">${d.tanggal || ""}</small>
                            <h6 class="mb-1">${d.judul}</h6>
                            <p class="small mb-0">${d.isi}</p>
                        </div>
                        <button class="btn btn-sm btn-outline-danger" onclick="hapusPengumuman('${d.id}')"><i class="bi bi-trash"></i></button>
                    </div>
                `)
                .join("");
        });
}

document.getElementById("formPengumuman")?.addEventListener("submit", function (e) {
    e.preventDefault();
    const data = new FormData(this);
    postAction({
        action: "add_pengumuman",
        tanggal: data.get("tanggal"),
        judul: data.get("judul"),
        isi: data.get("isi"),
    }).then(() => {
        this.reset();
        muatPengumuman();
    });
});

function hapusPengumuman(id) {
    if (!confirm("Hapus pengumuman ini?")) return;
    postAction({ action: "delete_pengumuman", id: id }).then(() => muatPengumuman());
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
                    <div class="border-bottom py-3">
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
                    <div class="border-bottom py-3">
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

function muatPengaturanUmum() {
    fetch(`${GOOGLE_SCRIPT_URL}?action=get_pengaturan`)
        .then((res) => {
            if (!res.ok) throw new Error("HTTP " + res.status);
            return res.json();
        })
        .then((data) => {
            document.getElementById("pengaturanTahunAjaran").value = data.tahun_ajaran_aktif || "";
            document.getElementById("pengaturanStatusPpdb").value = data.status_ppdb || "Buka";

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


/* ============ GALERI FOTO ============ */
const GALERI_MAKS_FILE = 30;
const GALERI_MAKS_SISI = 1600; // piksel sisi terpanjang setelah dikecilkan
let galeriAntrian = []; // { id, file, url (pratinjau), status }
let galeriData = [];
let galeriSudahDimuat = false;
let galeriSedangUnggah = false;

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
    const d = new Date(v);
    if (isNaN(d)) return "";
    const z = (n) => String(n).padStart(2, "0");
    return `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}`;
}

function galeriTanggalTampil(v) {
    const d = new Date(v);
    if (isNaN(d)) return "";
    return d.toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" });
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
            <img src="${it.url}" alt="">
            ${galeriSedangUnggah ? "" : `<button type="button" class="gp-x" data-gp-hapus="${it.id}" aria-label="Hapus dari daftar">&times;</button>`}
            ${it.status !== "wait" ? `<div class="gp-state">${label[it.status]}</div>` : ""}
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
        galeriAntrian.push({ id: "g" + Date.now() + Math.random().toString(36).slice(2, 7), file: f, url: URL.createObjectURL(f), status: "wait" });
    });
    status.innerHTML = ditolak
        ? `<span class="text-warning-emphasis">${ditolak} file dilewati (bukan gambar, lebih dari 25 MB, atau melebihi ${GALERI_MAKS_FILE} foto).</span>`
        : "";
    galeriRenderAntrian();
}

function galeriBersihkanAntrian() {
    galeriAntrian.forEach((it) => URL.revokeObjectURL(it.url));
    galeriAntrian = [];
    galeriRenderAntrian();
}

async function galeriUnggah(form) {
    const status = document.getElementById("galeriStatus");
    const btn = document.getElementById("galeriUploadBtn");
    const wrap = document.getElementById("galeriProgressWrap");
    const bar = document.getElementById("galeriProgress");
    if (!galeriAntrian.length) {
        status.innerHTML = '<span class="text-danger">Pilih minimal satu foto.</span>';
        return;
    }
    const data = new FormData(form);
    const total = galeriAntrian.length;
    let berhasil = 0;
    galeriSedangUnggah = true;
    btn.disabled = true;
    wrap.style.display = "";
    bar.style.width = "0%";

    for (let i = 0; i < galeriAntrian.length; i++) {
        const it = galeriAntrian[i];
        if (it.status === "ok") { berhasil++; continue; }
        it.status = "proses";
        galeriRenderAntrian();
        status.innerHTML = `<span class="text-muted"><span class="spinner-border spinner-border-sm"></span> Mengunggah ${i + 1} dari ${total}...</span>`;
        try {
            const k = await galeriKecilkan(it.file);
            const res = await postAction({
                action: "add_galeri",
                kunci: ADMIN_PASSWORD,
                tanggal: data.get("tanggal"),
                judul: data.get("judul"),
                kategori: data.get("kategori"),
                foto_base64: k.base64,
                foto_mime: k.mime,
                foto_nama: k.nama,
            });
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
        status.innerHTML = `<span class="text-success"><i class="bi bi-check-circle-fill"></i> ${berhasil} foto berhasil diunggah.</span>`;
        galeriBersihkanAntrian();
        document.getElementById("galeriFiles").value = "";
    } else {
        // buang yang sukses dari daftar, sisakan yang gagal supaya bisa dicoba lagi
        galeriAntrian.filter((it) => it.status === "ok").forEach((it) => URL.revokeObjectURL(it.url));
        galeriAntrian = gagal.map((it) => Object.assign(it, { status: "wait" }));
        galeriRenderAntrian();
        status.innerHTML = `<span class="text-danger"><i class="bi bi-x-circle-fill"></i> ${berhasil} berhasil, ${gagal.length} gagal (${galeriEsc(gagal[0].pesan || "")}). Foto yang gagal masih ada di daftar; klik Unggah Foto untuk mencoba lagi.</span>`;
    }
    setTimeout(() => { wrap.style.display = "none"; }, 800);
    if (berhasil) muatGaleri();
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
        list.innerHTML = galeriData.length ? "Tidak ada foto yang cocok." : "Belum ada foto yang diunggah.";
        return;
    }
    list.innerHTML = tampil.map((d) => `
        <div class="ga-card">
            <img src="${galeriEsc(galeriUrlGambar(d.foto_url, 400))}" alt="${galeriEsc(d.judul)}" loading="lazy" onerror="this.style.opacity=.3">
            <div class="ga-body">
                <div class="ga-title" title="${galeriEsc(d.judul)}">${galeriEsc(d.judul) || "<em>(tanpa judul)</em>"}</div>
                <div class="text-muted">${galeriEsc(d.kategori)}${d.kategori && d.tanggal ? " &bull; " : ""}${galeriEsc(galeriTanggalTampil(d.tanggal))}</div>
                <div class="d-flex gap-1 mt-2">
                    <button class="btn btn-sm btn-outline-success flex-grow-1" data-ga-edit="${galeriEsc(d.id)}"><i class="bi bi-pencil"></i> Ubah</button>
                    <button class="btn btn-sm btn-outline-danger" data-ga-hapus="${galeriEsc(d.id)}" aria-label="Hapus foto"><i class="bi bi-trash"></i></button>
                </div>
            </div>
        </div>`).join("");
}

function muatGaleri() {
    const list = document.getElementById("galeriList");
    list.className = "text-muted";
    list.textContent = "Memuat data...";
    fetch(`${GOOGLE_SCRIPT_URL}?action=list_galeri`)
        .then((res) => {
            if (!res.ok) throw new Error("HTTP " + res.status);
            return res.json();
        })
        .then((data) => {
            if (!Array.isArray(data)) throw new Error((data && data.message) || "Respons tidak dikenali. Pastikan Code.gs terbaru sudah di-deploy ulang.");
            galeriData = data;
            galeriSudahDimuat = true;
            galeriRenderList();
        })
        .catch((err) => {
            list.className = "text-danger";
            list.textContent = "Gagal memuat galeri: " + err.message;
        });
}

document.addEventListener("DOMContentLoaded", () => {
    const tab = document.getElementById("tabGaleri");
    if (!tab) return;

    const tgl = tab.querySelector('input[name="tanggal"]');
    if (tgl && !tgl.value) tgl.value = galeriTanggalInput(new Date());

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
    document.getElementById("formGaleri")?.addEventListener("submit", function (e) {
        e.preventDefault();
        if (!galeriSedangUnggah) galeriUnggah(this);
    });

    // ubah & hapus
    const modalEl = document.getElementById("galeriEditModal");
    const modal = modalEl ? new bootstrap.Modal(modalEl) : null;
    document.getElementById("galeriList")?.addEventListener("click", (e) => {
        const ed = e.target.closest("[data-ga-edit]");
        const hp = e.target.closest("[data-ga-hapus]");
        if (ed) {
            const d = galeriData.find((x) => String(x.id) === ed.dataset.gaEdit);
            if (!d) return;
            document.getElementById("galeriEditId").value = d.id;
            document.getElementById("galeriEditJudul").value = d.judul || "";
            document.getElementById("galeriEditKategori").value = d.kategori || "";
            document.getElementById("galeriEditTanggal").value = galeriTanggalInput(d.tanggal);
            document.getElementById("galeriEditThumb").src = galeriUrlGambar(d.foto_url, 400);
            document.getElementById("galeriEditStatus").textContent = "";
            modal.show();
        } else if (hp) {
            if (!confirm("Hapus foto ini dari galeri? File di Google Drive juga akan dibuang ke tempat sampah.")) return;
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
        if (!judul) { st.innerHTML = '<span class="text-danger">Judul tidak boleh kosong.</span>'; return; }
        this.disabled = true;
        postAction({
            action: "update_galeri",
            kunci: ADMIN_PASSWORD,
            id: document.getElementById("galeriEditId").value,
            judul,
            kategori: document.getElementById("galeriEditKategori").value.trim(),
            tanggal: document.getElementById("galeriEditTanggal").value,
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

function prestasiReset() {
    document.getElementById("formPrestasi").reset();
    document.getElementById("prestasiId").value = "";
    document.getElementById("prestasiJudulForm").textContent = "Tambah Prestasi";
    document.getElementById("prestasiBatal").style.display = "none";
    document.getElementById("prestasiFotoInfo").textContent = "Foto piala / dokumentasi lomba. Otomatis dikecilkan dan disimpan di Google Drive. Saat mengubah, kosongkan jika foto tidak diganti.";
    document.getElementById("prestasiTahun").value = new Date().getFullYear();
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
    body.innerHTML = prestasiData.map((d) => `
        <tr>
            <td>${d.foto_url ? `<img src="${galeriEsc(galeriUrlGambar(d.foto_url, 120))}" alt="" style="width:48px;height:48px;object-fit:cover;border-radius:8px;">` : "-"}</td>
            <td>${galeriEsc(d.tahun)}</td>
            <td><span class="badge bg-warning text-dark">${galeriEsc(d.peringkat)}</span></td>
            <td>${galeriEsc(d.judul)}</td>
            <td>${galeriEsc(d.kategori) || "-"}</td>
            <td class="text-end text-nowrap">
                <button class="btn btn-sm btn-outline-success" data-pr-edit="${galeriEsc(d.id)}"><i class="bi bi-pencil"></i></button>
                <button class="btn btn-sm btn-outline-danger" data-pr-hapus="${galeriEsc(d.id)}"><i class="bi bi-trash"></i></button>
            </td>
        </tr>`).join("");
}

function muatPrestasi() {
    const body = document.getElementById("prestasiBody");
    fetch(`${GOOGLE_SCRIPT_URL}?action=list_prestasi`)
        .then((r) => r.json())
        .then((data) => {
            if (!Array.isArray(data)) throw new Error(data.message || "Respons tidak valid");
            prestasiData = data;
            prestasiSudahDimuat = true;
            prestasiRender();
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

    form.addEventListener("submit", async function (e) {
        e.preventDefault();
        const st = document.getElementById("prestasiStatus");
        const btn = document.getElementById("prestasiSimpan");
        const id = document.getElementById("prestasiId").value;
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
            kategori: document.getElementById("prestasiKategori").value,
            ikon: document.getElementById("prestasiIkon").value,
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
            document.getElementById("prestasiKategori").value = d.kategori || "";
            document.getElementById("prestasiIkon").value = d.ikon || "trophy-fill";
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