/*=========================================
KONTEN DINAMIS (Berita & Pengumuman)
Dipakai di: berita.html, pengumuman.html, index.html
=========================================*/

// GANTI dengan URL Web App Apps Script yang sama seperti di js/ppdb.js dan js/admin.js
const CONTENT_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbxjedZtAtzXnoxqAQ7y4KY8gKa5BjH3cfPMa_otQajEE02gKADm0poUIvA3R1Wol86sXw/exec";

function formatTanggal(str) {
    if (!str) return "";
    try {
        const d = new Date(str);
        return d.toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" });
    } catch (e) {
        return str;
    }
}

// Ubah link share Google Drive (format apa pun: /file/d/ID/view, ?id=ID, dst)
// jadi link gambar langsung yang bisa dipakai di <img src="...">.
// Kalau bukan link Drive, dikembalikan apa adanya (misal link gambar dari host lain).
function ubahLinkGambar(url, lebar) {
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

    return `https://lh3.googleusercontent.com/d/${fileId}=w${lebar || 1000}`;
}

function renderBeritaCard(d) {
    const gambarAsli = d.gambar_url && d.gambar_url.trim() ? d.gambar_url : "assets/img/logo.png";
    const gambar = ubahLinkGambar(gambarAsli);
    return `
        <div class="col-lg-4">
            <div class="card border-0 shadow h-100">
                <img src="${gambar}" class="card-img-top" style="height:220px;object-fit:cover;"
                    onerror="this.onerror=null;this.src='assets/img/logo.png';">
                <div class="card-body">
                    <small class="text-success">${formatTanggal(d.tanggal)}</small>
                    <h5 class="mt-2">${d.judul}</h5>
                    <p>${d.isi}</p>
                </div>
            </div>
        </div>
    `;
}

function renderPengumumanCard(d) {
    return `
        <div class="col-lg-6">
            <div class="card border-0 shadow h-100">
                <div class="card-body">
                    <small class="text-success">${formatTanggal(d.tanggal)}</small>
                    <h5 class="mt-2">${d.judul}</h5>
                    <p>${d.isi}</p>
                </div>
            </div>
        </div>
    `;
}

// Versi ringkas untuk section "Pengumuman" di beranda (gaya list-group, bukan card)
function renderPengumumanListItem(d) {
    return `
        <a href="pengumuman.html" class="list-group-item list-group-item-action">
            <i class="bi bi-calendar-event text-success me-2"></i>
            ${d.judul}
            <span class="float-end">${formatTanggal(d.tanggal)}</span>
        </a>
    `;
}

function muatPengumumanHome(containerId, jumlah) {
    const container = document.getElementById(containerId);
    if (!container) return;

    if (CONTENT_SCRIPT_URL.includes("PASTE_URL")) {
        container.innerHTML = '<div class="list-group-item text-muted">Belum terhubung ke Google Sheet.</div>';
        return;
    }

    fetch(`${CONTENT_SCRIPT_URL}?action=list_pengumuman`)
        .then((res) => res.json())
        .then((data) => {
            if (!data.length) {
                container.innerHTML = '<div class="list-group-item text-muted">Belum ada pengumuman.</div>';
                return;
            }
            const items = jumlah ? data.slice(0, jumlah) : data;
            container.innerHTML = items.map(renderPengumumanListItem).join("");
        })
        .catch(() => {
            container.innerHTML = '<div class="list-group-item text-danger">Gagal memuat pengumuman.</div>';
        });
}

function muatBeritaPublik(containerId, jumlah) {
    const container = document.getElementById(containerId);
    if (!container) return;

    if (CONTENT_SCRIPT_URL.includes("PASTE_URL")) {
        container.innerHTML = '<div class="col-12 text-center text-muted">Belum terhubung ke Google Sheet. Lengkapi URL di js/content.js.</div>';
        return;
    }

    fetch(`${CONTENT_SCRIPT_URL}?action=list_berita`)
        .then((res) => res.json())
        .then((data) => {
            if (!data.length) {
                container.innerHTML = '<div class="col-12 text-center text-muted">Belum ada berita.</div>';
                return;
            }
            const items = jumlah ? data.slice(0, jumlah) : data;
            container.innerHTML = items.map(renderBeritaCard).join("");
        })
        .catch(() => {
            container.innerHTML = '<div class="col-12 text-center text-danger">Gagal memuat berita.</div>';
        });
}

function muatPengumumanPublik(containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;

    if (CONTENT_SCRIPT_URL.includes("PASTE_URL")) {
        container.innerHTML = '<div class="col-12 text-center text-muted">Belum terhubung ke Google Sheet. Lengkapi URL di js/content.js.</div>';
        return;
    }

    fetch(`${CONTENT_SCRIPT_URL}?action=list_pengumuman`)
        .then((res) => res.json())
        .then((data) => {
            if (!data.length) {
                container.innerHTML = '<div class="col-12 text-center text-muted">Belum ada pengumuman.</div>';
                return;
            }
            container.innerHTML = data.map(renderPengumumanCard).join("");
        })
        .catch(() => {
            container.innerHTML = '<div class="col-12 text-center text-danger">Gagal memuat pengumuman.</div>';
        });
}

/*=========================================
GALERI FOTO (dikelola dari Admin > Kelola Galeri)
Dipakai di: galeri.html, index.html
=========================================*/

function escapeHtml(teks) {
    return String(teks === null || teks === undefined ? "" : teks)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}

// Daftar foto sebuah kegiatan: [{url, caption}]. Baris lama (1 foto) otomatis jadi daftar berisi 1 foto.
function daftarFotoKegiatan(d) {
    let arr = [];
    try {
        const x = typeof d.foto_list === "string" ? JSON.parse(d.foto_list || "[]") : d.foto_list;
        if (Array.isArray(x)) arr = x;
    } catch (e) { /* JSON rusak: pakai foto_url */ }
    arr = arr.filter((f) => f && f.url).map((f) => ({ url: String(f.url), caption: String(f.caption || "") }));
    if (!arr.length && d.foto_url) arr = [{ url: String(d.foto_url), caption: "" }];
    return arr;
}

let galeriAlbumNo = 0;

// Satu kegiatan = satu kartu berisi slider foto yang bisa digeser; tiap foto punya caption.
function renderGaleriItem(d) {
    const fotos = daftarFotoKegiatan(d);
    if (!fotos.length) return "";
    const judul = escapeHtml(d.judul || "Kegiatan Madrasah");
    const sub = [d.kategori, d.tanggal ? formatTanggal(d.tanggal) : ""].filter(Boolean).map(escapeHtml).join(" \u2022 ");
    const id = "galAlbum" + (++galeriAlbumNo);
    const banyak = fotos.length > 1;
    const slides = fotos.map((f, i) => {
        const thumb = escapeHtml(ubahLinkGambar(f.url, 900));
        const penuh = escapeHtml(ubahLinkGambar(f.url, 1800));
        const cap = escapeHtml(f.caption);
        return `
                <div class="carousel-item galeri-slide${i === 0 ? " active" : ""}" data-full="${penuh}" data-caption="${cap}" data-judul="${judul}">
                    <img src="${thumb}" alt="${cap || judul}" loading="${i === 0 ? "eager" : "lazy"}" draggable="false"
                        onerror="this.onerror=null;this.closest('.galeri-slide').classList.add('galeri-rusak');">
                    ${cap ? `<div class="galeri-caption">${cap}</div>` : ""}
                </div>`;
    }).join("");
    return `
        <div class="col-lg-4 col-md-6 galeri-dinamis">
            <div class="galeri-album">
                <div id="${id}" class="carousel slide galeri-carousel" data-bs-interval="false" data-bs-ride="false" data-bs-touch="true" data-total="${fotos.length}">
                    <div class="carousel-inner">${slides}
                    </div>
                    ${banyak ? `
                    <button class="carousel-control-prev" type="button" data-bs-target="#${id}" data-bs-slide="prev" aria-label="Foto sebelumnya"><span class="galeri-nav"><i class="bi bi-chevron-left"></i></span></button>
                    <button class="carousel-control-next" type="button" data-bs-target="#${id}" data-bs-slide="next" aria-label="Foto berikutnya"><span class="galeri-nav"><i class="bi bi-chevron-right"></i></span></button>
                    <span class="galeri-count"><i class="bi bi-images"></i> <b class="galeri-no">1</b>/${fotos.length}</span>` : ""}
                </div>
                <div class="galeri-info">
                    ${sub ? `<small>${sub}</small>` : ""}
                    <h5>${judul}</h5>
                    ${banyak ? `<div class="galeri-dots" aria-hidden="true">${fotos.map((_, i) => `<i${i === 0 ? ' class="on"' : ""}></i>`).join("")}</div>` : ""}
                </div>
            </div>
        </div>
    `;
}

// Aktifkan slider (geser jari / seret / panah), penghitung "1/5", titik penanda,
// dan muat-awal foto lain begitu pengunjung menyentuh slider supaya gesernya mulus.
function aktifkanSliderGaleri(row) {
    row.querySelectorAll(".galeri-carousel:not([data-aktif])").forEach((el) => {
        el.dataset.aktif = "1";
        const total = Number(el.dataset.total) || 1;
        if (total < 2) return;
        if (window.bootstrap && bootstrap.Carousel) {
            bootstrap.Carousel.getOrCreateInstance(el, { interval: false, ride: false, touch: true, wrap: true });
        }
        const no = el.querySelector(".galeri-no");
        const dots = el.closest(".galeri-album").querySelectorAll(".galeri-dots i");
        el.addEventListener("slid.bs.carousel", (e) => {
            if (no) no.textContent = e.to + 1;
            dots.forEach((t, i) => t.classList.toggle("on", i === e.to));
        });
        const muatAwal = () => el.querySelectorAll("img[loading=lazy]").forEach((im) => { im.loading = "eager"; });
        ["pointerenter", "touchstart", "focusin"].forEach((ev) => el.addEventListener(ev, muatAwal, { once: true, passive: true }));
    });
}

// Ambil daftar dari Apps Script. Hasil: { diimpor, data }.
// diimpor = true berarti konten bawaan HTML sudah dipindahkan ke Google Sheet lewat Admin Panel
// (tombol "Impor Konten Bawaan"), jadi halaman hanya menampilkan data dari Sheet.
// Backend lama (belum di-deploy ulang) mengembalikan array biasa => diimpor = false.
function ambilDaftarKonten(action) {
    return fetch(`${CONTENT_SCRIPT_URL}?action=${action}&meta=1`)
        .then((res) => res.json())
        .then((res) => {
            if (Array.isArray(res)) return { diimpor: false, data: res };
            if (res && Array.isArray(res.data)) return { diimpor: !!res.diimpor, data: res.data };
            throw new Error("Format data tidak dikenali");
        });
}

// Jika wadah masih berisi penanda "Memuat..." (isi bawaan HTML sudah dipindah ke Sheet), tampilkan pesan gagal.
// Jika wadah masih berisi isi bawaan HTML, biarkan apa adanya sebagai cadangan.
function gagalMuatKonten(wadah, teks) {
    const p = wadah.querySelector("[data-memuat]");
    if (p) p.textContent = teks;
}

function pesanKontenKosong(teks) {
    return `<div class="col-12 text-center text-muted">${escapeHtml(teks)}</div>`;
}

// Sebelum diimpor : foto dari admin ditaruh di depan, foto bawaan HTML tetap tampil.
// Sesudah diimpor : seluruh isi diganti data dari Sheet (bisa diubah/dihapus dari admin).
// Jika Sheet gagal dimuat, foto bawaan HTML tetap tampil sebagai cadangan.
// opsi.maks : batasi jumlah kegiatan (album) yang tampil
function muatGaleriPublik(rowId, opsi) {
    opsi = opsi || {};
    const row = document.getElementById(rowId);
    if (!row) return Promise.resolve();
    if (CONTENT_SCRIPT_URL.includes("PASTE_URL")) return Promise.resolve();

    return ambilDaftarKonten("list_galeri")
        .then(({ diimpor, data }) => {
            const valid = data.filter((d) => d.foto_url || d.foto_list);
            const items = opsi.maks ? valid.slice(0, opsi.maks) : valid;
            const html = items.map((d) => renderGaleriItem(d)).join("");
            if (diimpor || row.querySelector("[data-memuat]")) {
                row.innerHTML = html || pesanKontenKosong("Belum ada foto galeri.");
                aktifkanSliderGaleri(row);
                return;
            }
            if (!items.length) return;
            row.querySelectorAll(".galeri-dinamis").forEach((el) => el.remove());
            row.insertAdjacentHTML("afterbegin", html);
            aktifkanSliderGaleri(row);
        })
        .catch(() => { gagalMuatKonten(row, "Gagal memuat foto galeri. Muat ulang halaman ini."); });
}

// Lightbox sederhana: klik foto untuk memperbesar, panah/ESC di keyboard
function aktifkanLightbox(rootSelector) {
    const root = document.querySelector(rootSelector);
    if (!root || document.getElementById("lightboxGaleri")) return;

    const box = document.createElement("div");
    box.id = "lightboxGaleri";
    box.className = "lightbox";
    box.setAttribute("role", "dialog");
    box.setAttribute("aria-modal", "true");
    box.setAttribute("aria-label", "Pratinjau foto");
    box.hidden = true;
    box.innerHTML = `
        <button type="button" class="lightbox-btn lightbox-close" aria-label="Tutup"><i class="bi bi-x-lg"></i></button>
        <button type="button" class="lightbox-btn lightbox-prev" aria-label="Sebelumnya"><i class="bi bi-chevron-left"></i></button>
        <figure class="lightbox-fig"><img alt=""><figcaption></figcaption></figure>
        <button type="button" class="lightbox-btn lightbox-next" aria-label="Berikutnya"><i class="bi bi-chevron-right"></i></button>`;
    document.body.appendChild(box);

    const img = box.querySelector("img");
    const cap = box.querySelector("figcaption");
    let daftar = [];
    let idx = 0;

    function item(el) {
        const im = el.querySelector("img");
        return {
            src: el.dataset.full || (im && im.currentSrc) || (im && im.src) || "",
            caption: el.dataset.caption || (el.querySelector("h4") ? el.querySelector("h4").textContent : ""),
            judul: el.dataset.judul || "",
        };
    }
    function tampil(i) {
        idx = (i + daftar.length) % daftar.length;
        const d = item(daftar[idx]);
        img.src = d.src;
        img.alt = d.caption || d.judul;
        cap.textContent = "";
        if (d.judul) { const j = document.createElement("small"); j.textContent = d.judul; cap.appendChild(j); }
        if (d.caption) { const c = document.createElement("div"); c.textContent = d.caption; cap.appendChild(c); }
        if (daftar.length > 1) { const n = document.createElement("small"); n.className = "lightbox-no"; n.textContent = (idx + 1) + " / " + daftar.length; cap.appendChild(n); }
        const satu = daftar.length < 2;
        box.querySelector(".lightbox-prev").style.display = satu ? "none" : "";
        box.querySelector(".lightbox-next").style.display = satu ? "none" : "";
    }
    function buka(el) {
        // foto dalam satu kegiatan (album) saja; foto lepas/bawaan: semua di halaman
        const album = el.closest(".galeri-album");
        daftar = Array.from((album || root).querySelectorAll(".gallery-item, .galeri-slide"));
        tampil(daftar.indexOf(el));
        box.hidden = false;
        document.documentElement.style.overflow = "hidden";
        box.querySelector(".lightbox-close").focus();
    }
    function tutup() {
        box.hidden = true;
        img.removeAttribute("src");
        document.documentElement.style.overflow = "";
    }

    root.addEventListener("click", (e) => {
        if (e.target.closest("a")) return; // tombol tautan tetap berfungsi
        if (e.target.closest(".carousel-control-prev, .carousel-control-next")) return;
        const el = e.target.closest(".gallery-item, .galeri-slide");
        if (el) buka(el);
    });
    box.addEventListener("click", (e) => {
        if (e.target === box || e.target.closest(".lightbox-close")) tutup();
        else if (e.target.closest(".lightbox-prev")) tampil(idx - 1);
        else if (e.target.closest(".lightbox-next")) tampil(idx + 1);
    });
    document.addEventListener("keydown", (e) => {
        if (box.hidden) return;
        if (e.key === "Escape") tutup();
        if (e.key === "ArrowLeft") tampil(idx - 1);
        if (e.key === "ArrowRight") tampil(idx + 1);
    });
}

/*=========================================
PRESTASI (dikelola dari Admin > Kelola Prestasi)
Dipakai di: index.html (kartu), ekstrakulikuler.html (daftar ringkas)
Prestasi bawaan yang sudah tertanam di HTML tetap tampil; prestasi dari admin ditaruh di depannya.
=========================================*/

function ikonPrestasi(v) {
    return /^[a-z0-9-]+$/.test(v || "") ? v : "trophy-fill";
}

function renderPrestasiCard(d) {
    return `
        <div class="col-lg-4 col-md-6 prestasi-dinamis">
            <div class="prestasi-card">
                <div class="prestasi-badge">${escapeHtml(d.peringkat)}</div>
                ${d.foto_url
            ? `<img src="${escapeHtml(ubahLinkGambar(d.foto_url, 600))}" alt="${escapeHtml(d.judul)}" loading="lazy" style="width:100%;height:170px;object-fit:cover;border-radius:14px;margin-bottom:18px;" onerror="this.remove()">`
            : `<div class="prestasi-icon"><i class="bi bi-${ikonPrestasi(d.ikon)}"></i></div>`}
                <h4>${escapeHtml(d.judul)}</h4>
                <p>${escapeHtml(d.deskripsi)}</p>
                ${d.tahun ? `<span class="tahun">Tahun ${escapeHtml(d.tahun)}</span>` : ""}
            </div>
        </div>`;
}

function renderPrestasiItem(d) {
    return `
        <div class="col-md-4 prestasi-dinamis">
            <div class="prestasi-item">
                <div class="prestasi-top">
                    <div class="trophy"><i class="bi bi-${ikonPrestasi(d.ikon)}"></i></div>
                    <h5>${escapeHtml(d.kategori || d.judul)}</h5>
                </div>
                ${d.foto_url ? `<img src="${escapeHtml(ubahLinkGambar(d.foto_url, 600))}" alt="" loading="lazy" style="width:100%;height:130px;object-fit:cover;border-radius:10px;margin-bottom:10px;" onerror="this.remove()">` : ""}
                <p>${d.peringkat ? `<strong>${escapeHtml(d.peringkat)}</strong> ` : ""}${escapeHtml(d.judul)}${d.tahun ? ` (${escapeHtml(d.tahun)})` : ""}.${d.deskripsi ? " " + escapeHtml(d.deskripsi) : ""}</p>
            </div>
        </div>`;
}

// opsi.maks : batasi jumlah prestasi ; opsi.gaya : "kartu" (default) atau "ringkas"
// opsi.untuk : "beranda" atau "ekskul" (prestasi bertanda "semua" tampil di keduanya)
function muatPrestasiPublik(containerId, opsi) {
    opsi = opsi || {};
    const el = document.getElementById(containerId);
    if (!el || CONTENT_SCRIPT_URL.includes("PASTE_URL")) return;
    ambilDaftarKonten("list_prestasi")
        .then(({ diimpor, data }) => {
            const cocok = data.filter((d) => {
                const t = d.tampil || "semua";
                return t === "semua" || !opsi.untuk || t === opsi.untuk;
            });
            const items = opsi.maks ? cocok.slice(0, opsi.maks) : cocok;
            const html = items.map(opsi.gaya === "ringkas" ? renderPrestasiItem : renderPrestasiCard).join("");
            if (diimpor || el.querySelector("[data-memuat]")) {
                el.innerHTML = html || pesanKontenKosong("Belum ada prestasi.");
                return;
            }
            if (!items.length) return;
            el.querySelectorAll(".prestasi-dinamis").forEach((x) => x.remove());
            el.insertAdjacentHTML("afterbegin", html);
        })
        .catch(() => { gagalMuatKonten(el, "Gagal memuat prestasi. Muat ulang halaman ini."); });
}

/*=========================================
GURU & TENAGA KEPENDIDIKAN (dikelola dari Admin > Kelola Guru)
Dipakai di: guru.html
=========================================*/

function gayaFotoGuru(d) {
    const p = [];
    if (d.foto_fit === "contain" || d.foto_fit === "cover") p.push("object-fit:" + d.foto_fit);
    if (["top", "center", "bottom", "center 80%"].includes(d.foto_posisi)) p.push("object-position:" + d.foto_posisi);
    if (/^#[0-9a-fA-F]{6}$/.test(d.foto_latar || "")) p.push("background-color:" + d.foto_latar);
    return p.join(";");
}

function renderGuruCard(d) {
    const foto = ubahLinkGambar(d.foto_url, 800) || "assets/img/logo.png";
    const gaya = gayaFotoGuru(d);
    const bio = escapeHtml(d.bio).replace(/\r?\n/g, "<br>");
    return `
        <div class="col-lg-4 col-md-6 guru-dinamis">
            <div class="guru-card">
                <img src="${escapeHtml(foto)}" alt="Foto ${escapeHtml(d.nama)}" loading="lazy"${gaya ? ` style="${gaya}"` : ""}
                    onerror="this.onerror=null;this.src='assets/img/logo.png';">
                <div class="guru-body">
                    <span class="jabatan">${escapeHtml(d.jabatan)}</span>
                    <h5>${escapeHtml(d.nama)}</h5>
                    ${bio ? `<p class="small text-muted mb-0">${bio}</p>` : ""}
                </div>
            </div>
        </div>`;
}

// Sebelum diimpor : guru dari admin ditambahkan di akhir daftar bawaan HTML.
// Sesudah diimpor : seluruh isi diganti data dari Sheet.
function muatGuruPublik(containerId) {
    const el = document.getElementById(containerId);
    if (!el || CONTENT_SCRIPT_URL.includes("PASTE_URL")) return;
    ambilDaftarKonten("list_guru")
        .then(({ diimpor, data }) => {
            const html = data.filter((d) => d.nama).map(renderGuruCard).join("");
            if (diimpor || el.querySelector("[data-memuat]")) {
                el.innerHTML = html || pesanKontenKosong("Belum ada data guru.");
                return;
            }
            if (!html) return;
            el.querySelectorAll(".guru-dinamis").forEach((x) => x.remove());
            el.insertAdjacentHTML("beforeend", html);
        })
        .catch(() => { gagalMuatKonten(el, "Gagal memuat data guru. Muat ulang halaman ini."); });
}
