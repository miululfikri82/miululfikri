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
    const gambarAsli = d.gambar_url && d.gambar_url.trim() ? d.gambar_url : "assets/img/gallery1.jpg";
    const gambar = ubahLinkGambar(gambarAsli);
    return `
        <div class="col-lg-4">
            <div class="card border-0 shadow h-100">
                <img src="${gambar}" class="card-img-top" style="height:220px;object-fit:cover;"
                    onerror="this.onerror=null;this.src='assets/img/gallery1.jpg';">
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

function renderGaleriItem(d, denganTombolZoom) {
    const thumb = ubahLinkGambar(d.foto_url, 800);
    const penuh = ubahLinkGambar(d.foto_url, 1800);
    const judul = escapeHtml(d.judul || "Kegiatan Madrasah");
    const sub = [d.kategori, d.tanggal ? formatTanggal(d.tanggal) : ""].filter(Boolean).map(escapeHtml).join(" \u2022 ");
    return `
        <div class="col-lg-4 col-md-6 galeri-dinamis">
            <div class="gallery-item" data-full="${escapeHtml(penuh)}" data-caption="${judul}">
                <img src="${escapeHtml(thumb)}" alt="${judul}" loading="lazy"
                    onerror="this.onerror=null;this.closest('.galeri-dinamis').remove();">
                <div class="gallery-overlay">
                    <span>${sub}</span>
                    <h4>${judul}</h4>
                    ${denganTombolZoom ? `<a href="${escapeHtml(penuh)}" target="_blank" rel="noopener" class="gallery-btn" aria-label="Lihat foto"><i class="bi bi-search"></i></a>` : ""}
                </div>
            </div>
        </div>
    `;
}

// Menambahkan foto dari admin di awal baris galeri.
// Foto bawaan yang sudah tertanam di HTML TIDAK dihapus; foto dari admin ditaruh di depannya.
// opsi.maks  : batasi jumlah foto dari admin yang ditambahkan (dipakai di beranda)
// opsi.tombolZoom : tampilkan tombol kaca pembesar (gaya beranda)
function muatGaleriPublik(rowId, opsi) {
    opsi = opsi || {};
    const row = document.getElementById(rowId);
    if (!row) return Promise.resolve();
    if (CONTENT_SCRIPT_URL.includes("PASTE_URL")) return Promise.resolve();

    return fetch(`${CONTENT_SCRIPT_URL}?action=list_galeri`)
        .then((res) => res.json())
        .then((data) => {
            if (!Array.isArray(data) || !data.length) return;
            const valid = data.filter((d) => d.foto_url);
            const items = opsi.maks ? valid.slice(0, opsi.maks) : valid;
            row.querySelectorAll(".galeri-dinamis").forEach((el) => el.remove());
            row.insertAdjacentHTML("afterbegin", items.map((d) => renderGaleriItem(d, opsi.tombolZoom)).join(""));
        })
        .catch(() => { /* gagal memuat: tampilkan foto bawaan saja */ });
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
        };
    }
    function tampil(i) {
        idx = (i + daftar.length) % daftar.length;
        const d = item(daftar[idx]);
        img.src = d.src;
        img.alt = d.caption;
        cap.textContent = d.caption;
        const satu = daftar.length < 2;
        box.querySelector(".lightbox-prev").style.display = satu ? "none" : "";
        box.querySelector(".lightbox-next").style.display = satu ? "none" : "";
    }
    function buka(el) {
        daftar = Array.from(root.querySelectorAll(".gallery-item"));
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
        const el = e.target.closest(".gallery-item");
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
                <p><strong>${escapeHtml(d.peringkat)}</strong> ${escapeHtml(d.judul)}${d.tahun ? ` (${escapeHtml(d.tahun)})` : ""}.${d.deskripsi ? " " + escapeHtml(d.deskripsi) : ""}</p>
            </div>
        </div>`;
}

// opsi.maks : batasi jumlah prestasi dari admin ; opsi.gaya : "kartu" (default) atau "ringkas"
function muatPrestasiPublik(containerId, opsi) {
    opsi = opsi || {};
    const el = document.getElementById(containerId);
    if (!el || CONTENT_SCRIPT_URL.includes("PASTE_URL")) return;
    fetch(`${CONTENT_SCRIPT_URL}?action=list_prestasi`)
        .then((res) => res.json())
        .then((data) => {
            if (!Array.isArray(data) || !data.length) return;
            const items = opsi.maks ? data.slice(0, opsi.maks) : data;
            el.querySelectorAll(".prestasi-dinamis").forEach((x) => x.remove());
            el.insertAdjacentHTML("afterbegin", items.map(opsi.gaya === "ringkas" ? renderPrestasiItem : renderPrestasiCard).join(""));
        })
        .catch(() => { /* gagal memuat: pakai isi bawaan */ });
}