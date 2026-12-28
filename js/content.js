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

// Tanggal foto disimpan sebagai "yyyy-MM-dd". Dibaca sebagai tanggal lokal (bukan UTC) supaya tidak mundur sehari.
function formatTanggalFoto(v) {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(v || "").trim());
    if (!m) return formatTanggal(v);
    return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3])).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" });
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

/* ---------- BERITA: tampilan gaya artikel ---------- */
const BERITA_LOGO = "assets/img/logo.png";
const BERITA_PER_HALAMAN = 9;

function beritaTeks(isi) {
    return String(isi === null || isi === undefined ? "" : isi).replace(/\r/g, "").trim();
}

// Ringkasan 1 paragraf untuk kartu (dipotong di batas kata)
function beritaRingkas(isi, maks) {
    const t = beritaTeks(isi).replace(/\s+/g, " ");
    if (t.length <= maks) return t;
    const potong = t.slice(0, maks);
    const spasi = potong.lastIndexOf(" ");
    return potong.slice(0, spasi > maks * 0.6 ? spasi : maks).replace(/[\s.,;:!?-]+$/, "") + "\u2026";
}

function beritaMenitBaca(isi) {
    const kata = beritaTeks(isi).split(/\s+/).filter(Boolean).length;
    return Math.max(1, Math.round(kata / 200));
}

// Pecah isi jadi paragraf: baris kosong = paragraf baru. Teks panjang tanpa jeda otomatis
// dipecah per beberapa kalimat supaya tidak jadi satu blok besar.
function beritaParagraf(isi) {
    const t = beritaTeks(isi);
    if (!t) return [];
    let paras = t.split(/\n\s*\n/).map((x) => x.trim()).filter(Boolean);
    if (paras.length === 1 && paras[0].indexOf("\n") === -1 && paras[0].length > 500) {
        const kalimat = paras[0].match(/[^.!?]+[.!?]+["')\]]*\s*|[^.!?]+$/g) || [paras[0]];
        paras = [];
        let cur = "";
        kalimat.forEach((k) => {
            k = k.trim();
            if (cur && (cur + " " + k).length > 380) { paras.push(cur); cur = k; }
            else cur = cur ? cur + " " + k : k;
        });
        if (cur) paras.push(cur);
    }
    return paras;
}

// Teks aman (di-escape), URL jadi link, baris tunggal jadi <br>
function beritaParagrafHtml(teks) {
    return escapeHtml(teks)
        .replace(/(https?:\/\/[^\s<]+?)([.,;:!?)]*)(?=\s|$)/g, '<a href="$1" target="_blank" rel="noopener noreferrer">$1</a>$2')
        .replace(/\n/g, "<br>");
}

function beritaKunci(d, i) {
    return d.id ? String(d.id) : "n" + i;
}

function beritaUrl(kunci) {
    return "berita.html?id=" + encodeURIComponent(kunci);
}

function beritaGambarHtml(d, lebar, kelas) {
    const ada = d.gambar_url && String(d.gambar_url).trim();
    const src = escapeHtml(ada ? ubahLinkGambar(String(d.gambar_url), lebar) : BERITA_LOGO);
    return `<img src="${src}" alt="${escapeHtml(d.judul)}" loading="lazy" class="${kelas || ""}${ada ? "" : " berita-fallback"}"
        onerror="this.onerror=null;this.src='${BERITA_LOGO}';this.classList.add('berita-fallback');">`;
}

function renderBeritaCard(d, kunci) {
    const url = beritaUrl(kunci);
    return `
        <div class="col-lg-4 col-md-6">
            <article class="berita-card">
                <a class="berita-thumb" href="${url}" tabindex="-1" aria-hidden="true">${beritaGambarHtml(d, 800)}</a>
                <div class="berita-body">
                    <div class="berita-meta"><i class="bi bi-calendar3"></i> ${escapeHtml(formatTanggal(d.tanggal))}</div>
                    <h3 class="berita-judul"><a href="${url}">${escapeHtml(d.judul)}</a></h3>
                    <p class="berita-ringkas">${escapeHtml(beritaRingkas(d.isi, 140))}</p>
                    <a class="berita-lanjut" href="${url}">Baca selengkapnya <i class="bi bi-arrow-right"></i></a>
                </div>
            </article>
        </div>
    `;
}

function renderBeritaUtama(d, kunci) {
    const url = beritaUrl(kunci);
    return `
        <article class="berita-utama">
            <a class="berita-utama-thumb" href="${url}" tabindex="-1" aria-hidden="true">${beritaGambarHtml(d, 1200)}</a>
            <div class="berita-utama-body">
                <span class="badge bg-success mb-2">Berita Terbaru</span>
                <div class="berita-meta"><i class="bi bi-calendar3"></i> ${escapeHtml(formatTanggal(d.tanggal))}
                    <span class="mx-1">&bull;</span> ${beritaMenitBaca(d.isi)} menit baca</div>
                <h2 class="berita-judul"><a href="${url}">${escapeHtml(d.judul)}</a></h2>
                <p class="berita-ringkas">${escapeHtml(beritaRingkas(d.isi, 260))}</p>
                <a class="btn btn-success rounded-pill px-4" href="${url}">Baca selengkapnya <i class="bi bi-arrow-right"></i></a>
            </div>
        </article>
    `;
}

function renderBeritaArtikel(d, kunci, lainnya) {
    const paras = beritaParagraf(d.isi).map((t) => `<p>${beritaParagrafHtml(t)}</p>`).join("");
    const judul = escapeHtml(d.judul);
    const href = location.origin + location.pathname.replace(/[^/]*$/, "") + beritaUrl(kunci);
    const teksShare = encodeURIComponent((d.judul || "") + " - MI Ulul Fikri\n" + href);
    const lain = lainnya.length ? `
        <section class="berita-lain">
            <h3 class="fw-bold mb-3">Berita Lainnya</h3>
            <div class="row g-4">${lainnya.map((x) => renderBeritaCard(x.d, x.kunci)).join("")}</div>
        </section>` : "";
    return `
        <nav aria-label="breadcrumb" class="berita-crumb">
            <ol class="breadcrumb">
                <li class="breadcrumb-item"><a href="index.html">Beranda</a></li>
                <li class="breadcrumb-item"><a href="berita.html">Berita</a></li>
                <li class="breadcrumb-item active" aria-current="page">Artikel</li>
            </ol>
        </nav>
        <article class="berita-artikel">
            <header>
                <h1>${judul}</h1>
                <div class="berita-meta"><i class="bi bi-calendar3"></i> ${escapeHtml(formatTanggal(d.tanggal))}
                    <span class="mx-1">&bull;</span> <i class="bi bi-clock"></i> ${beritaMenitBaca(d.isi)} menit baca</div>
            </header>
            <figure class="berita-hero">${beritaGambarHtml(d, 1400)}</figure>
            <div class="berita-isi">${paras}</div>
            <footer class="berita-bagikan">
                <span class="fw-semibold">Bagikan:</span>
                <a class="btn btn-sm btn-outline-success" target="_blank" rel="noopener" href="https://wa.me/?text=${teksShare}"><i class="bi bi-whatsapp"></i> WhatsApp</a>
                <a class="btn btn-sm btn-outline-primary" target="_blank" rel="noopener" href="https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(href)}"><i class="bi bi-facebook"></i> Facebook</a>
                <button type="button" class="btn btn-sm btn-outline-secondary" data-salin="${escapeHtml(href)}"><i class="bi bi-link-45deg"></i> Salin link</button>
            </footer>
            <a href="berita.html" class="btn btn-link text-success px-0 mt-3"><i class="bi bi-arrow-left"></i> Kembali ke semua berita</a>
        </article>
        ${lain}
    `;
}

/* ---------- PENGUMUMAN: tampilan papan pengumuman ---------- */
const PENGUMUMAN_BULAN = ["JAN", "FEB", "MAR", "APR", "MEI", "JUN", "JUL", "AGU", "SEP", "OKT", "NOV", "DES"];
const PENGUMUMAN_BATAS_RINGKAS = 280; // teks lebih panjang dari ini dipotong + tombol "Baca selengkapnya"
const PENGUMUMAN_HARI_BARU = 7;       // label "Baru" untuk pengumuman <= 7 hari terakhir

function pengumumanPenting(d) {
    const v = String(d.penting === undefined || d.penting === null ? "" : d.penting).trim().toLowerCase();
    return v === "ya" || v === "true" || v === "1" || v === "y";
}

// Penting di paling atas, sisanya terbaru dulu
function urutkanPengumuman(data) {
    const waktu = (d) => { const t = new Date(d.tanggal).getTime(); return isNaN(t) ? 0 : t; };
    return data.slice().sort((a, b) => {
        const pa = pengumumanPenting(a) ? 1 : 0, pb = pengumumanPenting(b) ? 1 : 0;
        if (pa !== pb) return pb - pa;
        return waktu(b) - waktu(a);
    });
}

function pengumumanBaru(d) {
    const t = new Date(d.tanggal);
    if (isNaN(t)) return false;
    const selisih = (Date.now() - t.getTime()) / 86400000;
    return selisih >= -1 && selisih <= PENGUMUMAN_HARI_BARU;
}

function renderPengumumanCard(d, i) {
    const t = new Date(d.tanggal);
    const valid = !isNaN(t);
    const hari = valid ? t.getDate() : "";
    const bulan = valid ? PENGUMUMAN_BULAN[t.getMonth()] : "";
    const tahun = valid ? t.getFullYear() : "";
    const penting = pengumumanPenting(d);
    const kategori = (d.kategori || "Umum").trim();
    const teks = beritaTeks(d.isi);
    const panjang = teks.length > PENGUMUMAN_BATAS_RINGKAS || teks.split("\n").length > 5;
    const paras = beritaParagraf(d.isi).map((p) => `<p>${beritaParagrafHtml(p)}</p>`).join("");
    const pesanWa = encodeURIComponent(
        `*PENGUMUMAN - ${d.judul}*\n${formatTanggal(d.tanggal)}\n\n${beritaRingkas(d.isi, 300)}\n\n` +
        `Selengkapnya: ${location.origin}${location.pathname}`
    );

    return `
        <article class="pgm-item${penting ? " pgm-penting" : ""}" data-kategori="${escapeHtml(kategori)}"
            data-cari="${escapeHtml((d.judul + " " + d.isi + " " + kategori).toLowerCase())}">
            <div class="pgm-tanggal" aria-label="${escapeHtml(formatTanggal(d.tanggal))}">
                <span class="pgm-hari">${hari}</span>
                <span class="pgm-bulan">${bulan}</span>
                <span class="pgm-tahun">${tahun}</span>
            </div>
            <div class="pgm-konten">
                <div class="pgm-label">
                    ${penting ? '<span class="pgm-tag pgm-tag-penting"><i class="bi bi-pin-angle-fill"></i> Penting</span>' : ""}
                    <span class="pgm-tag pgm-tag-kategori">${escapeHtml(kategori)}</span>
                    ${pengumumanBaru(d) ? '<span class="pgm-tag pgm-tag-baru">Baru</span>' : ""}
                </div>
                <h3 class="pgm-judul">${escapeHtml(d.judul)}</h3>
                <div class="pgm-teks${panjang ? " pgm-ringkas" : ""}" id="pgmTeks${i}">${paras}</div>
                <div class="pgm-aksi">
                    ${panjang ? `<button type="button" class="pgm-buka" data-target="pgmTeks${i}" aria-expanded="false">Baca selengkapnya <i class="bi bi-chevron-down"></i></button>` : "<span></span>"}
                    <a class="pgm-bagikan" href="https://wa.me/?text=${pesanWa}" target="_blank" rel="noopener"><i class="bi bi-whatsapp"></i> Bagikan</a>
                </div>
            </div>
        </article>
    `;
}

// Versi ringkas untuk section "Pengumuman" di beranda (gaya list-group, bukan card)
function renderPengumumanListItem(d) {
    return `
        <a href="pengumuman.html" class="list-group-item list-group-item-action">
            <i class="bi ${pengumumanPenting(d) ? "bi-pin-angle-fill text-danger" : "bi-calendar-event text-success"} me-2"></i>
            ${escapeHtml(d.judul)}
            <span class="float-end">${escapeHtml(formatTanggal(d.tanggal))}</span>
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
            const urut = urutkanPengumuman(data);
            const items = jumlah ? urut.slice(0, jumlah) : urut;
            container.innerHTML = items.map(renderPengumumanListItem).join("");
        })
        .catch(() => {
            container.innerHTML = '<div class="list-group-item text-danger">Gagal memuat pengumuman.</div>';
        });
}

// jumlah diisi (mis. 3) = mode beranda: kartu saja.
// jumlah kosong = halaman berita.html: daftar (utama + kartu + cari) atau, bila ada ?id=..., artikel lengkap.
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
            if (!Array.isArray(data) || !data.length) {
                container.innerHTML = '<div class="col-12 text-center text-muted py-5">Belum ada berita.</div>';
                return;
            }
            const semua = data.map((d, i) => ({ d, kunci: beritaKunci(d, i) }));
            if (jumlah) {
                container.innerHTML = semua.slice(0, jumlah).map((x) => renderBeritaCard(x.d, x.kunci)).join("");
                return;
            }
            const idDibuka = new URLSearchParams(location.search).get("id");
            // Alamat resmi (canonical): tiap berita punya alamat sendiri
            const kanonik = document.createElement("link");
            kanonik.rel = "canonical";
            kanonik.href = location.origin + location.pathname + (idDibuka && semua.some((x) => x.kunci === idDibuka) ? "?id=" + encodeURIComponent(idDibuka) : "");
            if (!document.querySelector('link[rel="canonical"]')) document.head.appendChild(kanonik);
            const dibuka = idDibuka && semua.find((x) => x.kunci === idDibuka);
            if (idDibuka && dibuka) {
                tampilkanArtikelBerita(container, dibuka, semua);
            } else {
                tampilkanDaftarBerita(container, semua);
            }
        })
        .catch(() => {
            container.innerHTML = '<div class="col-12 text-center text-danger py-5">Gagal memuat berita.</div>';
        });
}

function tampilkanArtikelBerita(container, dibuka, semua) {
    const header = document.getElementById("beritaHeader");
    if (header) header.classList.add("d-none");
    document.title = (dibuka.d.judul || "Berita") + " | MI Ulul Fikri";
    const lainnya = semua.filter((x) => x.kunci !== dibuka.kunci).slice(0, 3);
    container.innerHTML = renderBeritaArtikel(dibuka.d, dibuka.kunci, lainnya);
    container.addEventListener("click", (e) => {
        const tb = e.target.closest("[data-salin]");
        if (!tb) return;
        const teks = tb.dataset.salin;
        const selesai = () => { tb.innerHTML = '<i class="bi bi-check2"></i> Tersalin'; };
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(teks).then(selesai, () => window.prompt("Salin link ini:", teks));
        else window.prompt("Salin link ini:", teks);
    });
    window.scrollTo(0, 0);
}

function tampilkanDaftarBerita(container, semua) {
    let tampil = BERITA_PER_HALAMAN;
    let kata = "";
    container.innerHTML = `
        <div class="berita-cari mb-4">
            <i class="bi bi-search"></i>
            <input type="search" id="beritaCari" class="form-control" placeholder="Cari berita..." aria-label="Cari berita">
        </div>
        <div id="beritaUtamaBox"></div>
        <div class="row g-4" id="beritaGrid"></div>
        <div class="text-center mt-4" id="beritaMore"></div>
    `;
    const utamaBox = container.querySelector("#beritaUtamaBox");
    const grid = container.querySelector("#beritaGrid");
    const more = container.querySelector("#beritaMore");

    function gambar() {
        const cari = kata.trim().toLowerCase();
        const hasil = cari
            ? semua.filter((x) => (String(x.d.judul) + " " + String(x.d.isi)).toLowerCase().includes(cari))
            : semua;
        // berita terbaru tampil besar hanya saat tidak sedang mencari
        const pakaiUtama = !cari && hasil.length > 0;
        utamaBox.innerHTML = pakaiUtama ? renderBeritaUtama(hasil[0].d, hasil[0].kunci) : "";
        const sisa = pakaiUtama ? hasil.slice(1) : hasil;
        grid.innerHTML = sisa.slice(0, tampil).map((x) => renderBeritaCard(x.d, x.kunci)).join("")
            || (hasil.length ? "" : '<div class="col-12 text-center text-muted py-5">Tidak ada berita yang cocok.</div>');
        more.innerHTML = sisa.length > tampil
            ? '<button type="button" class="btn btn-outline-success rounded-pill px-4" id="beritaMoreBtn">Muat berita lainnya</button>'
            : "";
    }
    gambar();
    container.querySelector("#beritaCari").addEventListener("input", (e) => { kata = e.target.value; tampil = BERITA_PER_HALAMAN; gambar(); });
    more.addEventListener("click", (e) => { if (e.target.closest("#beritaMoreBtn")) { tampil += BERITA_PER_HALAMAN; gambar(); } });
}

function muatPengumumanPublik(containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;

    if (CONTENT_SCRIPT_URL.includes("PASTE_URL")) {
        container.innerHTML = '<div class="text-center text-muted">Belum terhubung ke Google Sheet. Lengkapi URL di js/content.js.</div>';
        return;
    }

    fetch(`${CONTENT_SCRIPT_URL}?action=list_pengumuman`)
        .then((res) => res.json())
        .then((data) => {
            if (!data.length) {
                container.innerHTML = '<div class="text-center text-muted py-4">Belum ada pengumuman.</div>';
                return;
            }
            const semua = urutkanPengumuman(data);
            const kategoriAda = [];
            semua.forEach((d) => {
                const k = (d.kategori || "Umum").trim();
                if (kategoriAda.indexOf(k) === -1) kategoriAda.push(k);
            });

            container.innerHTML = `
                <div class="pgm-toolbar">
                    <div class="pgm-cari"><i class="bi bi-search"></i>
                        <input type="search" id="pgmCari" placeholder="Cari pengumuman..." aria-label="Cari pengumuman">
                    </div>
                    ${kategoriAda.length > 1 ? `
                    <div class="pgm-filter" id="pgmFilter" role="group" aria-label="Filter kategori">
                        <button type="button" class="aktif" data-kat="">Semua</button>
                        ${kategoriAda.map((k) => `<button type="button" data-kat="${escapeHtml(k)}">${escapeHtml(k)}</button>`).join("")}
                    </div>` : ""}
                </div>
                <div class="pgm-daftar" id="pgmDaftar">${semua.map(renderPengumumanCard).join("")}</div>
                <div class="text-center text-muted py-4 d-none" id="pgmKosong">
                    <i class="bi bi-inbox fs-1 d-block mb-2"></i>Tidak ada pengumuman yang cocok.
                </div>
            `;

            let kata = "", kat = "";
            const terapkan = () => {
                let ada = 0;
                container.querySelectorAll(".pgm-item").forEach((el) => {
                    const cocok = (!kat || el.dataset.kategori === kat) && (!kata || el.dataset.cari.indexOf(kata) !== -1);
                    el.style.display = cocok ? "" : "none";
                    if (cocok) ada++;
                });
                document.getElementById("pgmKosong").classList.toggle("d-none", ada > 0);
            };
            document.getElementById("pgmCari").addEventListener("input", (e) => { kata = e.target.value.trim().toLowerCase(); terapkan(); });
            const filter = document.getElementById("pgmFilter");
            if (filter) filter.addEventListener("click", (e) => {
                const btn = e.target.closest("button[data-kat]");
                if (!btn) return;
                filter.querySelectorAll("button").forEach((b) => b.classList.remove("aktif"));
                btn.classList.add("aktif");
                kat = btn.dataset.kat;
                terapkan();
            });
            container.addEventListener("click", (e) => {
                const btn = e.target.closest(".pgm-buka");
                if (!btn) return;
                const teks = document.getElementById(btn.dataset.target);
                const terbuka = teks.classList.toggle("pgm-ringkas") === false;
                btn.setAttribute("aria-expanded", terbuka ? "true" : "false");
                btn.innerHTML = terbuka
                    ? 'Tutup <i class="bi bi-chevron-up"></i>'
                    : 'Baca selengkapnya <i class="bi bi-chevron-down"></i>';
            });
        })
        .catch(() => {
            container.innerHTML = '<div class="text-center text-danger">Gagal memuat pengumuman.</div>';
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

// Daftar foto sebuah kegiatan: [{url, caption, tanggal}]. Tanggal melekat di tiap foto; foto lama yang belum
// punya tanggal memakai tanggal kegiatannya. Baris lama (1 foto) otomatis jadi daftar berisi 1 foto.
function daftarFotoKegiatan(d) {
    let arr = [];
    try {
        const x = typeof d.foto_list === "string" ? JSON.parse(d.foto_list || "[]") : d.foto_list;
        if (Array.isArray(x)) arr = x;
    } catch (e) { /* JSON rusak: pakai foto_url */ }
    arr = arr.filter((f) => f && f.url).map((f) => ({ url: String(f.url), caption: String(f.caption || ""), tanggal: f.tanggal || d.tanggal || "" }));
    if (!arr.length && d.foto_url) arr = [{ url: String(d.foto_url), caption: "", tanggal: d.tanggal || "" }];
    return arr;
}

let galeriAlbumNo = 0;

// Satu kegiatan = satu kartu berisi slider foto yang bisa digeser; tiap foto punya caption dan tanggal sendiri.
function renderGaleriItem(d) {
    const fotos = daftarFotoKegiatan(d);
    const links = daftarLinkKegiatan(d);
    const total = fotos.length + links.length;
    if (!total) return "";
    const judul = escapeHtml(d.judul || "Kegiatan Madrasah");
    const sub = escapeHtml(d.kategori || "");
    const id = "galAlbum" + (++galeriAlbumNo);
    const banyak = total > 1;
    const slides = fotos.map((f, i) => {
        const thumb = escapeHtml(ubahLinkGambar(f.url, 900));
        const penuh = escapeHtml(ubahLinkGambar(f.url, 1800));
        const cap = escapeHtml(f.caption);
        const tgl = f.tanggal ? escapeHtml(formatTanggalFoto(f.tanggal)) : "";
        return `
                <div class="carousel-item galeri-slide${i === 0 ? " active" : ""}" data-full="${penuh}" data-caption="${cap}" data-tanggal="${tgl}" data-judul="${judul}">
                    <img src="${thumb}" alt="${cap || judul}" loading="${i === 0 ? "eager" : "lazy"}" draggable="false"
                        onerror="this.onerror=null;this.closest('.galeri-slide').classList.add('galeri-rusak');">
                    ${cap || tgl ? `<div class="galeri-caption">${tgl ? `<span class="galeri-tgl"><i class="bi bi-calendar3"></i> ${tgl}</span>` : ""}${cap ? `<div>${cap}</div>` : ""}</div>` : ""}
                </div>`;
    }).join("") + links.map((l, i) => slideLink(l, !fotos.length && i === 0, judul)).join("");
    return `
        <div class="col-lg-4 col-md-6 galeri-dinamis">
            <div class="galeri-album">
                <div id="${id}" class="carousel slide galeri-carousel" data-bs-interval="false" data-bs-ride="false" data-bs-touch="true" data-total="${total}">
                    <div class="carousel-inner">${slides}
                    </div>
                    ${banyak ? `
                    <button class="carousel-control-prev" type="button" data-bs-target="#${id}" data-bs-slide="prev" aria-label="Foto sebelumnya"><span class="galeri-nav"><i class="bi bi-chevron-left"></i></span></button>
                    <button class="carousel-control-next" type="button" data-bs-target="#${id}" data-bs-slide="next" aria-label="Foto berikutnya"><span class="galeri-nav"><i class="bi bi-chevron-right"></i></span></button>
                    <span class="galeri-count"><i class="bi bi-images"></i> <b class="galeri-no">1</b>/${total}</span>` : ""}
                </div>
                <div class="galeri-info">
                    ${sub ? `<small>${sub}</small>` : ""}
                    <h5>${judul}</h5>
                    ${banyak ? `<div class="galeri-dots" aria-hidden="true">${[...fotos, ...links].map((_, i) => `<i${i === 0 ? ' class="on"' : ""}></i>`).join("")}</div>` : ""}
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
            // hentikan video pada slide yang ditinggalkan
            el.querySelectorAll(".carousel-item:not(.active) .galeri-link.diputar").forEach(tutupLink);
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
            const valid = data.filter((d) => daftarFotoKegiatan(d).length || daftarLinkKegiatan(d).length);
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
        <figure class="lightbox-fig"><img alt="Pratinjau foto galeri"><figcaption></figcaption></figure>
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
            tanggal: el.dataset.tanggal || "",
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
        if (d.tanggal) { const t = document.createElement("small"); t.textContent = d.tanggal; cap.appendChild(t); }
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
                ${d.foto_url ? `<img src="${escapeHtml(ubahLinkGambar(d.foto_url, 600))}" alt="${escapeHtml(d.judul)}" loading="lazy" style="width:100%;height:130px;object-fit:cover;border-radius:10px;margin-bottom:10px;" onerror="this.remove()">` : ""}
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

const GURU_LOGO = "assets/img/logo.png";
const GURU_KELOMPOK = [
    { kunci: "pimpinan", judul: "Pimpinan Madrasah", ikon: "bi-award-fill" },
    { kunci: "guru", judul: "Dewan Guru", ikon: "bi-mortarboard-fill" },
    { kunci: "tendik", judul: "Tenaga Kependidikan", ikon: "bi-person-workspace" },
];

// Kelompok ditentukan otomatis dari jabatan (tanpa perlu kolom baru di Sheet)
function kelompokGuru(jabatan) {
    const j = String(jabatan || "").trim();
    if (/^(kepala|wakil)/i.test(j)) return "pimpinan";
    if (/guru|wali kelas|pengajar|ustadz|ustadzah|tahfidz/i.test(j)) return "guru";
    return "tendik";
}

// "Wali Kelas 4 B | Wakil Kepala Bidang Kesiswaan" -> { utama, tambahan: [...] }
function pecahJabatan(jabatan) {
    const bagian = String(jabatan || "").split("|").map((x) => x.trim()).filter(Boolean);
    return { utama: bagian[0] || "", tambahan: bagian.slice(1) };
}

function guruFotoHtml(d, kelas) {
    const ada = !!(d.foto_url && String(d.foto_url).trim());
    const src = ada ? ubahLinkGambar(String(d.foto_url), 800) : GURU_LOGO;
    const gaya = ada ? gayaFotoGuru(d) : "";
    return `<img src="${escapeHtml(src)}" alt="Foto ${escapeHtml(d.nama)}" loading="lazy" class="guru-foto${ada ? "" : " guru-foto-fallback"} ${kelas || ""}"${gaya ? ` style="${escapeHtml(gaya)}"` : ""}
        onerror="this.onerror=null;this.src='${GURU_LOGO}';this.removeAttribute('style');this.classList.add('guru-foto-fallback');">`;
}

function renderGuruCard(d, idx, kelompok) {
    const jab = pecahJabatan(d.jabatan);
    const extra = jab.tambahan.map((t) => `<span class="guru-chip">${escapeHtml(t)}</span>`).join("");
    const label = `Lihat profil ${d.nama}`;
    const cari = escapeHtml((d.nama + " " + d.jabatan).toLowerCase());

    if (kelompok === "pimpinan") {
        const ringkas = beritaRingkas(d.bio, 210);
        return `
            <div class="guru-item guru-pimpinan" data-idx="${idx}" data-cari="${cari}" role="button" tabindex="0" aria-label="${escapeHtml(label)}">
                <div class="guru-pimpinan-foto">${guruFotoHtml(d)}</div>
                <div class="guru-pimpinan-info">
                    <span class="guru-jabatan">${escapeHtml(jab.utama)}</span>
                    <h4 class="guru-nama">${escapeHtml(d.nama)}</h4>
                    ${extra ? `<div class="guru-chips">${extra}</div>` : ""}
                    ${ringkas ? `<p class="guru-ringkas">${escapeHtml(ringkas)}</p>` : ""}
                    <span class="guru-lihat">Lihat profil lengkap <i class="bi bi-arrow-right"></i></span>
                </div>
            </div>`;
    }
    return `
        <div class="guru-item guru-card" data-idx="${idx}" data-cari="${cari}" role="button" tabindex="0" aria-label="${escapeHtml(label)}">
            <div class="guru-card-foto">${guruFotoHtml(d)}</div>
            <div class="guru-card-info">
                <h5 class="guru-nama">${escapeHtml(d.nama)}</h5>
                <span class="guru-jabatan">${escapeHtml(jab.utama)}</span>
                ${extra ? `<div class="guru-chips">${extra}</div>` : ""}
            </div>
        </div>`;
}

// Jendela profil (satu elemen dipakai bersama semua kartu)
function bukaProfilGuru(d) {
    let box = document.getElementById("guruModal");
    if (!box) {
        box = document.createElement("div");
        box.id = "guruModal";
        box.className = "guru-modal";
        box.hidden = true;
        box.innerHTML = `<div class="guru-modal-dialog" role="dialog" aria-modal="true" aria-labelledby="guruModalNama">
            <button type="button" class="guru-modal-tutup" aria-label="Tutup"><i class="bi bi-x-lg"></i></button>
            <div class="guru-modal-foto"></div>
            <div class="guru-modal-isi"></div>
        </div>`;
        document.body.appendChild(box);
        const tutup = () => { box.hidden = true; document.documentElement.style.overflow = ""; };
        box.addEventListener("click", (e) => { if (e.target === box || e.target.closest(".guru-modal-tutup")) tutup(); });
        document.addEventListener("keydown", (e) => { if (!box.hidden && e.key === "Escape") tutup(); });
    }
    const jab = pecahJabatan(d.jabatan);
    const paras = beritaParagraf(d.bio).map((t) => `<p>${beritaParagrafHtml(t)}</p>`).join("");
    box.querySelector(".guru-modal-foto").innerHTML = guruFotoHtml(d);
    box.querySelector(".guru-modal-isi").innerHTML = `
        <span class="guru-jabatan">${escapeHtml(jab.utama)}</span>
        <h3 class="guru-nama" id="guruModalNama">${escapeHtml(d.nama)}</h3>
        ${jab.tambahan.length ? `<div class="guru-chips">${jab.tambahan.map((t) => `<span class="guru-chip">${escapeHtml(t)}</span>`).join("")}</div>` : ""}
        <div class="guru-modal-bio">${paras || '<p class="text-muted">Profil belum tersedia.</p>'}</div>`;
    box.hidden = false;
    document.documentElement.style.overflow = "hidden";
    box.querySelector(".guru-modal-tutup").focus();
}

// Seluruh isi #guruRow diganti data dari Sheet: dikelompokkan, bisa dicari & difilter.
function muatGuruPublik(containerId) {
    const el = document.getElementById(containerId);
    if (!el || CONTENT_SCRIPT_URL.includes("PASTE_URL")) return;
    ambilDaftarKonten("list_guru")
        .then(({ data }) => {
            const semua = data.filter((d) => d.nama);
            if (!semua.length) {
                el.innerHTML = '<div class="text-center text-muted py-4">Belum ada data guru.</div>';
                return;
            }
            const grup = {};
            GURU_KELOMPOK.forEach((g) => { grup[g.kunci] = []; });
            semua.forEach((d, i) => { grup[kelompokGuru(d.jabatan)].push({ d, i }); });

            const ada = GURU_KELOMPOK.filter((g) => grup[g.kunci].length);
            const seksi = ada.map((g) => `
                <section class="guru-seksi" data-kelompok="${g.kunci}">
                    <h3 class="guru-seksi-judul"><i class="bi ${g.ikon}"></i> ${g.judul}
                        <span class="guru-jumlah">${grup[g.kunci].length}</span></h3>
                    <div class="guru-grid guru-grid-${g.kunci}">
                        ${grup[g.kunci].map((x) => renderGuruCard(x.d, x.i, g.kunci)).join("")}
                    </div>
                </section>`).join("");

            el.innerHTML = `
                <div class="guru-toolbar">
                    <div class="guru-cari"><i class="bi bi-search"></i>
                        <input type="search" id="guruCariPublik" placeholder="Cari nama atau jabatan..." aria-label="Cari guru">
                    </div>
                    ${ada.length > 1 ? `
                    <div class="guru-filter" id="guruFilter" role="group" aria-label="Filter kelompok">
                        <button type="button" class="aktif" data-kel="">Semua <span>${semua.length}</span></button>
                        ${ada.map((g) => `<button type="button" data-kel="${g.kunci}">${g.judul} <span>${grup[g.kunci].length}</span></button>`).join("")}
                    </div>` : ""}
                </div>
                ${seksi}
                <div class="text-center text-muted py-5 d-none" id="guruKosong">
                    <i class="bi bi-person-x fs-1 d-block mb-2"></i>Tidak ada guru atau tenaga kependidikan yang cocok.
                </div>`;

            let kata = "", kel = "";
            const terapkan = () => {
                let total = 0;
                el.querySelectorAll(".guru-seksi").forEach((sec) => {
                    const kelompokCocok = !kel || sec.dataset.kelompok === kel;
                    let tampil = 0;
                    sec.querySelectorAll(".guru-item").forEach((it) => {
                        const cocok = kelompokCocok && (!kata || it.dataset.cari.indexOf(kata) !== -1);
                        it.style.display = cocok ? "" : "none";
                        if (cocok) tampil++;
                    });
                    sec.style.display = tampil ? "" : "none";
                    total += tampil;
                });
                document.getElementById("guruKosong").classList.toggle("d-none", total > 0);
            };
            document.getElementById("guruCariPublik").addEventListener("input", (e) => { kata = e.target.value.trim().toLowerCase(); terapkan(); });
            const filter = document.getElementById("guruFilter");
            if (filter) filter.addEventListener("click", (e) => {
                const btn = e.target.closest("button[data-kel]");
                if (!btn) return;
                filter.querySelectorAll("button").forEach((b) => b.classList.remove("aktif"));
                btn.classList.add("aktif");
                kel = btn.dataset.kel;
                terapkan();
            });

            const buka = (item) => { if (item) bukaProfilGuru(semua[Number(item.dataset.idx)]); };
            el.addEventListener("click", (e) => buka(e.target.closest(".guru-item")));
            el.addEventListener("keydown", (e) => {
                if ((e.key === "Enter" || e.key === " ") && e.target.classList.contains("guru-item")) { e.preventDefault(); buka(e.target); }
            });
        })
        .catch(() => { el.innerHTML = '<div class="text-center text-danger py-4">Gagal memuat data guru. Muat ulang halaman ini.</div>'; });
}

/*=========================================
PRESTASI PER KELOMPOK (halaman Ekstrakurikuler)
Dikelompokkan: Ekstrakurikuler (per ekskul) dan Non-Ekstrakurikuler (per bidang).
=========================================*/
// Dipakai hanya bila prestasi bawaan belum diimpor ke Google Sheet
const PK_CADANGAN = [
    {
        jenis: "ekskul", kategori: "Paskibra", tahun: "2025", peringkat: "Juara Harapan 2", ikon: "trophy-fill",
        judul: "LKBB (Lomba Ketangkasan Baris Berbaris)", deskripsi: "Tingkat SD/sederajat se-Pulau Jawa (open)."
    },
    {
        jenis: "ekskul", kategori: "Pramuka", tahun: "", peringkat: "Juara", ikon: "trophy-fill",
        judul: "Berbagai lomba Pramuka", deskripsi: "Menjuarai berbagai lomba Pramuka tingkat se-Kecamatan Tajurhalang dan se-Jabodetabek."
    },
    {
        jenis: "ekskul", kategori: "Futsal", tahun: "2025", peringkat: "Juara 2", ikon: "trophy-fill",
        judul: "Turnamen Futsal (Posmadib)", deskripsi: ""
    },
];

// Data lama belum punya kolom "jenis": ada kategori = ekskul
function jenisPrestasi(d) {
    if (d.jenis === "ekskul" || d.jenis === "non") return d.jenis;
    return String(d.kategori || "").trim() ? "ekskul" : "non";
}

// Baca daftar program dari kartu "Pilihan Program" di halaman (nama, ikon, warna)
function pkProgramHalaman() {
    return Array.from(document.querySelectorAll(".ekskul-card")).map((card) => {
        const h4 = card.querySelector("h4");
        const nama = h4 ? Array.from(h4.childNodes).filter((n) => n.nodeType === 3).map((n) => n.textContent).join(" ").trim() : "";
        const i = card.querySelector(".ekskul-icon i");
        const kelasIkon = i ? Array.from(i.classList).find((k) => /^bi-/.test(k)) || "" : "";
        return { card, nama, ikon: kelasIkon.replace(/^bi-/, ""), warna: card.style.getPropertyValue("--ekskul-accent").trim() || "#198754" };
    }).filter((p) => p.nama);
}

function pkCocokProgram(nama, program) {
    const a = String(nama || "").toLowerCase().trim();
    if (!a) return null;
    return program.find((p) => {
        const b = p.nama.toLowerCase();
        return a === b || (a.length >= 4 && b.includes(a)) || (b.length >= 4 && a.includes(b));
    }) || null;
}

function pkKartu(d, idx, ikon) {
    const foto = d.foto_url && String(d.foto_url).trim() ? ubahLinkGambar(String(d.foto_url), 700) : "";
    const jumlahTeks = (d.deskripsi || "").trim();
    return `
        <article class="pk-card${foto ? " pk-klik" : ""}" data-idx="${idx}"${foto ? ` role="button" tabindex="0" aria-label="Lihat foto ${escapeHtml(d.judul)}"` : ""}>
            <div class="pk-thumb">
                <i class="bi bi-${escapeHtml(ikon)} pk-thumb-ikon"></i>
                ${foto ? `<img src="${escapeHtml(foto)}" alt="${escapeHtml(d.judul)}" loading="lazy" class="pk-thumb-img" onerror="this.remove()">` : ""}
                ${d.peringkat ? `<span class="pk-peringkat"><i class="bi bi-trophy-fill"></i> ${escapeHtml(d.peringkat)}</span>` : ""}
                ${foto ? '<span class="pk-zoom"><i class="bi bi-arrows-fullscreen"></i></span>' : ""}
            </div>
            <div class="pk-body">
                ${d.tahun ? `<div class="pk-meta"><i class="bi bi-calendar3"></i> ${escapeHtml(d.tahun)}</div>` : ""}
                <h5 class="pk-judul">${escapeHtml(d.judul)}</h5>
                ${jumlahTeks ? `<p class="pk-desk">${escapeHtml(jumlahTeks)}</p>` : ""}
            </div>
        </article>`;
}

function pkBukaFoto(d) {
    let box = document.getElementById("pkModal");
    if (!box) {
        box = document.createElement("div");
        box.id = "pkModal";
        box.className = "guru-modal pk-modal";
        box.hidden = true;
        box.innerHTML = `<div class="guru-modal-dialog" role="dialog" aria-modal="true" aria-labelledby="pkModalJudul">
            <button type="button" class="guru-modal-tutup" aria-label="Tutup"><i class="bi bi-x-lg"></i></button>
            <div class="guru-modal-foto"></div>
            <div class="guru-modal-isi"></div>
        </div>`;
        document.body.appendChild(box);
        const tutup = () => { box.hidden = true; document.documentElement.style.overflow = ""; };
        box.addEventListener("click", (e) => { if (e.target === box || e.target.closest(".guru-modal-tutup")) tutup(); });
        document.addEventListener("keydown", (e) => { if (!box.hidden && e.key === "Escape") tutup(); });
    }
    box.querySelector(".guru-modal-foto").innerHTML =
        `<img src="${escapeHtml(ubahLinkGambar(String(d.foto_url), 1200))}" alt="${escapeHtml(d.judul)}" class="guru-foto">`;
    box.querySelector(".guru-modal-isi").innerHTML = `
        ${d.kategori ? `<span class="guru-jabatan">${escapeHtml(d.kategori)}</span>` : ""}
        <h3 class="guru-nama" id="pkModalJudul">${escapeHtml(d.judul)}</h3>
        <div class="guru-chips">
            ${d.peringkat ? `<span class="guru-chip"><i class="bi bi-trophy-fill"></i> ${escapeHtml(d.peringkat)}</span>` : ""}
            ${d.tahun ? `<span class="guru-chip"><i class="bi bi-calendar3"></i> ${escapeHtml(d.tahun)}</span>` : ""}
        </div>
        ${d.deskripsi ? `<div class="guru-modal-bio"><p>${beritaParagrafHtml(d.deskripsi)}</p></div>` : ""}`;
    box.hidden = false;
    document.documentElement.style.overflow = "hidden";
    box.querySelector(".guru-modal-tutup").focus();
}

function muatPrestasiEkskul(containerId) {
    const el = document.getElementById(containerId);
    if (!el || CONTENT_SCRIPT_URL.includes("PASTE_URL")) return;

    ambilDaftarKonten("list_prestasi")
        .then(({ diimpor, data }) => {
            let items = data.filter((d) => String(d.judul || "").trim())
                .filter((d) => { const t = d.tampil || "semua"; return t === "semua" || t === "ekskul"; });
            if (!diimpor) items = PK_CADANGAN.concat(items);
            if (!items.length) {
                el.innerHTML = '<div class="text-center text-muted py-4">Belum ada prestasi yang ditampilkan.</div>';
                return;
            }

            const program = pkProgramHalaman();
            const kelompok = { ekskul: new Map(), non: new Map() };
            items.forEach((d, idx) => {
                const jenis = jenisPrestasi(d);
                let nama = String(d.kategori || "").trim();
                let prog = null;
                if (jenis === "ekskul") {
                    prog = pkCocokProgram(nama, program);
                    if (prog) nama = prog.nama;
                    if (!nama) nama = "Lainnya";
                } else if (!nama) {
                    nama = "Umum";
                }
                if (!kelompok[jenis].has(nama)) kelompok[jenis].set(nama, { nama, prog, items: [] });
                kelompok[jenis].get(nama).items.push({ d, idx });
            });

            const urut = (jenis) => Array.from(kelompok[jenis].values()).sort((a, b) => {
                if (jenis === "ekskul") {
                    const ia = a.prog ? program.indexOf(a.prog) : 999, ib = b.prog ? program.indexOf(b.prog) : 999;
                    if (ia !== ib) return ia - ib;
                } else {
                    if (a.nama === "Umum") return 1;
                    if (b.nama === "Umum") return -1;
                }
                return a.nama.localeCompare(b.nama, "id");
            });

            const info = []; // untuk filter & tautan dari kartu program
            let no = 0;
            const bangunBlok = (jenis, judul, ikon, aksenDefault) => {
                const grup = urut(jenis);
                if (!grup.length) return "";
                const total = grup.reduce((n, g) => n + g.items.length, 0);
                const isi = grup.map((g) => {
                    const id = `pk-grup-${++no}`;
                    const aksen = g.prog ? g.prog.warna : aksenDefault;
                    const ikonGrup = (g.prog && g.prog.ikon) || ikonPrestasi(g.items[0].d.ikon);
                    info.push({ id, jenis, nama: g.nama, jumlah: g.items.length, prog: g.prog });
                    return `
                        <section class="pk-grup" id="${id}" data-jenis="${jenis}" style="--pk-aksen:${escapeHtml(aksen)}">
                            <div class="pk-grup-head">
                                <div class="pk-grup-ikon"><i class="bi bi-${escapeHtml(ikonGrup)}"></i></div>
                                <div><h4>${escapeHtml(g.nama)}</h4><small>${g.items.length} prestasi</small></div>
                            </div>
                            <div class="pk-grid">${g.items.map((x) => pkKartu(x.d, x.idx, ikonPrestasi(x.d.ikon))).join("")}</div>
                        </section>`;
                }).join("");
                return `
                    <div class="pk-blok" data-jenis="${jenis}">
                        <h3 class="pk-blok-judul"><i class="bi ${ikon}"></i> ${judul} <span>${total}</span></h3>
                        ${isi}
                    </div>`;
            };

            const blokEkskul = bangunBlok("ekskul", "Ekstrakurikuler", "bi-stars", "#198754");
            const blokNon = bangunBlok("non", "Non-Ekstrakurikuler", "bi-mortarboard-fill", "#0d6efd");
            const nEkskul = info.filter((x) => x.jenis === "ekskul").reduce((n, x) => n + x.jumlah, 0);
            const nNon = info.filter((x) => x.jenis === "non").reduce((n, x) => n + x.jumlah, 0);

            el.innerHTML = `
                <div class="pk-toolbar">
                    ${nEkskul && nNon ? `
                    <div class="pk-tabs" id="pkTabs" role="group" aria-label="Kelompok prestasi">
                        <button type="button" class="aktif" data-j="">Semua <span>${nEkskul + nNon}</span></button>
                        <button type="button" data-j="ekskul">Ekstrakurikuler <span>${nEkskul}</span></button>
                        <button type="button" data-j="non">Non-Ekstrakurikuler <span>${nNon}</span></button>
                    </div>` : ""}
                    <div class="pk-chips" id="pkChips" role="group" aria-label="Filter"></div>
                </div>
                ${blokEkskul}${blokNon}`;

            let j = "", g = "";
            const chips = document.getElementById("pkChips");
            const gambarChips = () => {
                const daftar = info.filter((x) => !j || x.jenis === j);
                chips.style.display = daftar.length > 1 ? "" : "none";
                chips.innerHTML = `<button type="button" class="${g ? "" : "aktif"}" data-g="">Semua</button>` +
                    daftar.map((x) => `<button type="button" class="${g === x.id ? "aktif" : ""}" data-g="${x.id}">${escapeHtml(x.nama)} <span>${x.jumlah}</span></button>`).join("");
            };
            const terapkan = () => {
                el.querySelectorAll(".pk-blok").forEach((b) => {
                    let tampil = 0;
                    b.querySelectorAll(".pk-grup").forEach((s) => {
                        const ok = (!j || s.dataset.jenis === j) && (!g || s.id === g);
                        s.style.display = ok ? "" : "none";
                        if (ok) tampil++;
                    });
                    b.style.display = tampil ? "" : "none";
                });
                gambarChips();
            };
            const pilih = (jBaru, gBaru) => {
                j = jBaru; g = gBaru;
                const tabs = document.getElementById("pkTabs");
                if (tabs) tabs.querySelectorAll("button").forEach((b) => b.classList.toggle("aktif", b.dataset.j === j));
                terapkan();
            };
            const tabs = document.getElementById("pkTabs");
            if (tabs) tabs.addEventListener("click", (e) => {
                const b = e.target.closest("button[data-j]");
                if (b) pilih(b.dataset.j, "");
            });
            chips.addEventListener("click", (e) => {
                const b = e.target.closest("button[data-g]");
                if (b) pilih(j, b.dataset.g);
            });
            terapkan();

            // Kartu "Pilihan Program": tambahkan tautan ke prestasi ekskul tersebut
            info.filter((x) => x.prog && !x.prog.card.querySelector(".ekskul-prestasi-link")).forEach((x) => {
                const a = document.createElement("a");
                a.href = "#" + x.id;
                a.className = "ekskul-prestasi-link";
                a.innerHTML = `<i class="bi bi-trophy-fill"></i> ${x.jumlah} prestasi`;
                a.addEventListener("click", (e) => {
                    e.preventDefault();
                    pilih("", "");
                    document.getElementById(x.id).scrollIntoView({ behavior: "smooth", block: "start" });
                });
                x.prog.card.appendChild(a);
            });

            // Klik kartu berfoto -> lihat foto besar + detail
            const buka = (kartu) => { if (kartu) pkBukaFoto(items[Number(kartu.dataset.idx)]); };
            el.addEventListener("click", (e) => buka(e.target.closest(".pk-klik")));
            el.addEventListener("keydown", (e) => {
                if ((e.key === "Enter" || e.key === " ") && e.target.classList.contains("pk-klik")) { e.preventDefault(); buka(e.target); }
            });
        })
        .catch(() => { el.innerHTML = '<div class="text-center text-danger py-4">Gagal memuat prestasi. Muat ulang halaman ini.</div>'; });
}

/*=========================================
EKSTRAKURIKULER: kartu "Pilihan Program" dari Google Sheet
=========================================*/
function renderEkskulKartu(d) {
    const ikon = /^[a-z0-9-]{2,40}$/.test(d.ikon || "") ? d.ikon : "star-fill";
    const warna = /^#[0-9a-fA-F]{6}$/.test(d.warna || "") ? d.warna : "#198754";
    const wajib = String(d.wajib || "").toLowerCase() === "ya";
    return `
        <div class="col-lg-4 col-md-6">
            <div class="ekskul-card" style="--ekskul-accent:${warna}">
                <div class="ekskul-icon"><i class="bi bi-${ikon}"${ikon === "circle-fill" ? ' style="font-size:1.3rem"' : ""}></i></div>
                <h4>${escapeHtml(d.nama)}${wajib ? ' <span class="badge-wajib">WAJIB</span>' : ""}</h4>
                <p>${escapeHtml(d.deskripsi || "")}</p>
            </div>
        </div>`;
}

// Sebelum diimpor : kartu bawaan HTML tetap tampil, program baru dari admin ditambahkan di belakangnya.
// Sesudah diimpor : seluruh isi diganti data dari Sheet. Mengembalikan Promise (selesai walau gagal).
function muatEkskulPublik(containerId) {
    const el = document.getElementById(containerId);
    if (!el || CONTENT_SCRIPT_URL.includes("PASTE_URL")) return Promise.resolve();
    return ambilDaftarKonten("list_ekskul")
        .then(({ diimpor, data }) => {
            const items = data.filter((d) => String(d.nama || "").trim());
            if (diimpor) {
                el.innerHTML = items.length ? items.map(renderEkskulKartu).join("") : pesanKontenKosong("Belum ada program ekstrakurikuler.");
                return;
            }
            const ada = Array.from(el.querySelectorAll(".ekskul-card h4")).map((h) => (h.childNodes[0] ? h.childNodes[0].textContent : "").trim().toLowerCase());
            items.filter((d) => ada.indexOf(String(d.nama).trim().toLowerCase()) === -1)
                .forEach((d) => el.insertAdjacentHTML("beforeend", renderEkskulKartu(d)));
        })
        .catch(() => { /* gagal memuat: kartu bawaan HTML tetap tampil */ });
}

/* ================= Link media sosial di Galeri ================= */
function daftarLinkKegiatan(d) {
    try {
        return JSON.parse(d.link_list || "[]").map(infoLink).filter(Boolean);
    } catch (e) { return []; }
}

function infoLink(l) {
    let u;
    try { u = new URL(l.url); } catch (e) { return null; }
    if (u.protocol !== "https:") return null;
    const host = u.hostname.replace(/^(www|m|web)\./, "");
    const dasar = { url: u.href, caption: l.caption || "", sampul: l.sampul ? ubahLinkGambar(l.sampul, 900) : "" };
    if (host === "youtube.com" || host === "youtu.be") {
        const m = host === "youtu.be" ? u.pathname.match(/^\/([\w-]{11})/) : (u.searchParams.get("v") ? [0, u.searchParams.get("v")] : u.pathname.match(/\/(?:shorts|embed|live)\/([\w-]{11})/));
        if (!m || !/^[\w-]{11}$/.test(m[1])) return null;
        return { ...dasar, nama: "YouTube", ikon: "youtube", sampul: dasar.sampul || `https://i.ytimg.com/vi/${m[1]}/hqdefault.jpg`, embed: `https://www.youtube-nocookie.com/embed/${m[1]}?autoplay=1&rel=0` };
    }
    if (host === "instagram.com") {
        const m = u.pathname.match(/\/(p|reel|tv)\/([\w-]+)/);
        return { ...dasar, nama: "Instagram", ikon: "instagram", embed: m ? `https://www.instagram.com/${m[1]}/${m[2]}/embed` : "" };
    }
    if (host === "facebook.com" || host === "fb.watch") {
        const jenis = /fb\.watch|\/(videos|watch|reel)\b|\/share\/[vr]\//.test(u.href) ? "video" : "post";
        return { ...dasar, nama: "Facebook", ikon: "facebook", embed: `https://www.facebook.com/plugins/${jenis}.php?href=${encodeURIComponent(u.href)}&show_text=false&width=500` };
    }
    return null;
}

function slideLink(l, aktif, judul) {
    return `<div class="carousel-item${aktif ? " active" : ""}">
        <div class="galeri-link galeri-link-${l.ikon}" data-embed="${escapeHtml(l.embed)}" data-url="${escapeHtml(l.url)}">
            ${l.sampul ? `<img src="${escapeHtml(l.sampul)}" alt="${escapeHtml(l.caption) || judul}" loading="lazy" onerror="this.remove()">` : ""}
            <i class="bi bi-${l.ikon} galeri-link-logo" aria-hidden="true"></i>
            <button type="button" class="galeri-putar" aria-label="Buka ${l.nama}"><i class="bi bi-play-fill"></i></button>
            <a class="galeri-link-buka" href="${escapeHtml(l.url)}" target="_blank" rel="noopener">Buka di ${l.nama}</a>
            ${l.caption ? `<div class="galeri-link-cap">${escapeHtml(l.caption)}</div>` : ""}
        </div>
    </div>`;
}

function tutupLink(el) {
    const f = el.querySelector("iframe");
    if (f) f.remove();
    el.classList.remove("diputar");
}

document.addEventListener("click", (e) => {
    const tombol = e.target.closest(".galeri-putar");
    if (!tombol) return;
    const el = tombol.closest(".galeri-link");
    if (!el.dataset.embed) { window.open(el.dataset.url, "_blank", "noopener"); return; }
    const f = document.createElement("iframe");
    f.src = el.dataset.embed;
    f.title = "Konten media sosial";
    f.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
    f.allowFullscreen = true;
    el.appendChild(f);
    el.classList.add("diputar");
});