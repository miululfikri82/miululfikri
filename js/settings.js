/*=========================================
PENGATURAN WEBSITE (sisi pengunjung)
Mengambil pengaturan dari Google Sheet (sheet "PengaturanWeb") lewat Apps Script
dan menerapkannya ke semua halaman publik: identitas, kontak, sosial media,
warna tema, menu, banner, mode pemeliharaan, dan statistik beranda.

Cara kerja: pengaturan terakhir disimpan di localStorage supaya halaman langsung
tampil benar saat dibuka, lalu diperbarui diam-diam dari server.
Jika server tidak bisa dihubungi, tampilan bawaan di HTML tetap dipakai.
=========================================*/

(function () {
    "use strict";

    // Harus sama dengan URL Web App di js/content.js
    var SETTINGS_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbxjedZtAtzXnoxqAQ7y4KY8gKa5BjH3cfPMa_otQajEE02gKADm0poUIvA3R1Wol86sXw/exec";
    var CACHE_KEY = "web_settings_v1";

    function ambilCache() {
        try {
            return JSON.parse(localStorage.getItem(CACHE_KEY) || "null");
        } catch (e) {
            return null;
        }
    }

    function simpanCache(data) {
        try {
            localStorage.setItem(CACHE_KEY, JSON.stringify(data));
        } catch (e) { /* abaikan */ }
    }

    function ada(v) {
        return v !== undefined && v !== null && String(v).trim() !== "";
    }

    function aktif(v) {
        return String(v).toLowerCase() === "ya";
    }

    // ---------- Warna ----------
    function hexKeRgb(hex) {
        var m = /^#?([0-9a-f]{6})$/i.exec(String(hex).trim());
        if (!m) return null;
        var n = parseInt(m[1], 16);
        return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }

    function gelapkan(rgb, f) {
        return "#" + rgb.map(function (c) {
            var v = Math.max(0, Math.round(c * f)).toString(16);
            return v.length < 2 ? "0" + v : v;
        }).join("");
    }

    function terapkanWarna(hex) {
        var rgb = hexKeRgb(hex);
        if (!rgb) return;
        var gelap = gelapkan(rgb, 0.72);
        var lebihGelap = gelapkan(rgb, 0.6);
        var css = [
            ":root{--primary:" + hex + ";--primary-dark:" + lebihGelap + ";--bs-success:" + hex + ";--bs-success-rgb:" + rgb.join(",") + ";}",
            ".btn-success{--bs-btn-bg:" + hex + ";--bs-btn-border-color:" + hex + ";--bs-btn-hover-bg:" + gelap + ";--bs-btn-hover-border-color:" + gelap + ";--bs-btn-active-bg:" + gelap + ";--bs-btn-active-border-color:" + gelap + ";--bs-btn-disabled-bg:" + hex + ";--bs-btn-disabled-border-color:" + hex + ";}",
            ".btn-outline-success{--bs-btn-color:" + hex + ";--bs-btn-border-color:" + hex + ";--bs-btn-hover-bg:" + hex + ";--bs-btn-hover-border-color:" + hex + ";--bs-btn-active-bg:" + hex + ";--bs-btn-active-border-color:" + hex + ";}",
            ".text-success{color:" + hex + " !important;}",
            ".bg-success{background-color:" + hex + " !important;}",
            ".border-success{border-color:" + hex + " !important;}",
            ".topbar{background:linear-gradient(90deg," + lebihGelap + "," + hex + ") !important;}",
            ".footer{background:" + lebihGelap + " !important;}",
            ".hero h1{color:" + lebihGelap + ";}",
            "body.dark-mode .hero h1{color:" + hex + ";}"
        ].join("\n");
        var el = document.getElementById("warnaTemaKustom");
        if (!el) {
            el = document.createElement("style");
            el.id = "warnaTemaKustom";
            document.head.appendChild(el);
        }
        el.textContent = css;
        var meta = document.querySelector('meta[name="theme-color"]');
        if (meta) meta.setAttribute("content", hex);
    }

    // ---------- Teks & tautan ----------
    function setTeks(el, nilai) {
        // baris baru (\n) di pengaturan menjadi <br>
        el.textContent = "";
        String(nilai).split(/\r?\n/).forEach(function (baris, i) {
            if (i > 0) el.appendChild(document.createElement("br"));
            el.appendChild(document.createTextNode(baris));
        });
    }

    function terapkanTeks(s) {
        var map = {
            tagline: s.tagline,
            telepon: s.telepon,
            email: s.email,
            alamat: s.alamat,
            jam_operasional: s.jam_operasional,
            nama_madrasah: s.nama_madrasah,
            nama_navbar: ada(s.nama_madrasah) ? String(s.nama_madrasah).toUpperCase() : "",
            lokasi_singkat: s.lokasi_singkat,
            deskripsi_footer: s.deskripsi_footer,
            copyright: s.copyright,
            developer: s.developer
        };
        document.querySelectorAll("[data-set]").forEach(function (el) {
            var k = el.getAttribute("data-set");
            if (ada(map[k])) setTeks(el, map[k]);
        });
        // sembunyikan baris kontak yang sengaja dikosongkan di admin
        document.querySelectorAll("[data-show]").forEach(function (el) {
            var k = el.getAttribute("data-show");
            if (k in s) el.style.display = ada(s[k]) ? "" : "none";
        });
        // kartu kontak di beranda & halaman kontak (alamat, email, jam)
        var peta = { "Alamat": s.alamat, "Telepon": s.telepon, "Email": s.email, "Jam Operasional": s.jam_operasional };
        document.querySelectorAll(".contact-item").forEach(function (item) {
            var h = item.querySelector("h6");
            var p = item.querySelector("p");
            if (!h || !p) return;
            var nilai = peta[h.textContent.trim()];
            if (ada(nilai)) setTeks(p, nilai);
        });
    }

    function terapkanSosial(s) {
        document.querySelectorAll("[data-social]").forEach(function (a) {
            var url = s[a.getAttribute("data-social")];
            if (ada(url)) {
                a.href = url;
                a.style.display = "";
            } else {
                a.style.display = "none";
            }
        });
    }

    function terapkanTautan(s) {
        // WhatsApp melayang
        var nomor = String(s.wa_nomor || "").replace(/\D/g, "");
        document.querySelectorAll("[data-wa]").forEach(function (a) {
            if (!aktif(s.wa_tampil)) {
                a.style.display = "none";
                return;
            }
            a.style.display = "";
            if (nomor) {
                var pesan = ada(s.wa_pesan) ? s.wa_pesan : "Assalamu'alaikum, saya ingin bertanya tentang MI Ulul Fikri.";
                a.href = "https://wa.me/" + nomor + "?text=" + encodeURIComponent(pesan);
            }
            var teks = a.querySelector(".wa-text");
            if (teks && ada(s.wa_label)) teks.textContent = s.wa_label;
        });
        // tombol RDM
        document.querySelectorAll("[data-rdm]").forEach(function (a) {
            if (!aktif(s.rdm_tampil) || !ada(s.rdm_url)) {
                a.style.display = "none";
                return;
            }
            a.style.display = "";
            a.href = s.rdm_url;
            var label = ada(s.rdm_label) ? s.rdm_label : "RDM";
            var ikon = a.querySelector("i");
            a.textContent = " " + label;
            if (ikon) a.insertBefore(ikon, a.firstChild);
        });
        // topbar
        var topbar = document.querySelector(".topbar");
        if (topbar) topbar.style.display = aktif(s.topbar_tampil) ? "" : "none";
        // peta
        if (ada(s.maps_embed)) {
            document.querySelectorAll('iframe[src*="google.com/maps"]').forEach(function (f) {
                if (f.getAttribute("src") !== s.maps_embed) f.setAttribute("src", s.maps_embed);
            });
        }
        if (ada(s.maps_link)) {
            document.querySelectorAll('a[href*="maps.app.goo.gl"], a[href*="google.com/maps/place"]').forEach(function (a) {
                a.href = s.maps_link;
            });
        }
    }

    // ---------- Menu & halaman ----------
    function terapkanMenu(s) {
        var sembunyi = [];
        try {
            sembunyi = JSON.parse(s.menu_sembunyi || "[]");
        } catch (e) { /* abaikan */ }
        if (!Array.isArray(sembunyi) || !sembunyi.length) return;

        var halamanIni = (location.pathname.split("/").pop() || "index.html").toLowerCase();
        if (halamanIni.indexOf(".") === -1) halamanIni += ".html";
        sembunyi.forEach(function (file) {
            document.querySelectorAll('.navbar a[href="' + file + '"], .footer a[href="' + file + '"]').forEach(function (a) {
                var li = a.closest("li");
                if (li) li.style.display = "none";
            });
        });
        // dropdown yang semua isinya disembunyikan ikut disembunyikan
        document.querySelectorAll(".navbar .dropdown").forEach(function (dd) {
            var terlihat = Array.prototype.some.call(dd.querySelectorAll(".dropdown-menu li"), function (li) {
                return li.style.display !== "none";
            });
            if (!terlihat) dd.style.display = "none";
        });
        // halaman yang disembunyikan tidak bisa dibuka lewat alamat langsung
        if (sembunyi.indexOf(halamanIni) !== -1 && halamanIni !== "index.html") {
            tampilkanLayar("Halaman tidak tersedia", "Halaman ini sedang tidak ditampilkan. Silakan kembali ke beranda.", true);
        }
    }

    // ---------- Banner informasi ----------
    function terapkanBanner(s) {
        var lama = document.getElementById("bannerSitus");
        if (lama) lama.remove();
        if (!aktif(s.banner_aktif) || !ada(s.banner_teks)) return;

        var kunci = "banner_ditutup_" + (s.banner_versi || "");
        try {
            if (sessionStorage.getItem(kunci) === "1") return;
        } catch (e) { /* abaikan */ }

        var warna = { kuning: ["#fff3cd", "#664d03"], hijau: ["#d1e7dd", "#0a3622"], merah: ["#f8d7da", "#58151c"], biru: ["#cff4fc", "#055160"] };
        var w = warna[s.banner_warna] || warna.kuning;

        var bar = document.createElement("div");
        bar.id = "bannerSitus";
        bar.setAttribute("role", "status");
        bar.style.cssText = "background:" + w[0] + ";color:" + w[1] + ";font-size:14px;padding:8px 16px;text-align:center;position:relative;";
        bar.appendChild(document.createTextNode(s.banner_teks + " "));
        if (ada(s.banner_link)) {
            var a = document.createElement("a");
            a.href = s.banner_link;
            a.textContent = ada(s.banner_link_label) ? s.banner_link_label : "Selengkapnya";
            a.style.cssText = "color:inherit;font-weight:600;text-decoration:underline;";
            bar.appendChild(a);
        }
        var x = document.createElement("button");
        x.type = "button";
        x.setAttribute("aria-label", "Tutup");
        x.textContent = "\u00d7";
        x.style.cssText = "position:absolute;right:12px;top:2px;border:0;background:none;color:inherit;font-size:22px;line-height:1.6;cursor:pointer;";
        x.addEventListener("click", function () {
            bar.remove();
            try { sessionStorage.setItem(kunci, "1"); } catch (e) { /* abaikan */ }
        });
        bar.appendChild(x);
        document.body.insertBefore(bar, document.body.firstChild);
    }

    // ---------- Layar penuh (pemeliharaan / halaman disembunyikan) ----------
    function tampilkanLayar(judul, pesan, adaTombolBeranda) {
        if (document.getElementById("layarSitus")) return;
        var o = document.createElement("div");
        o.id = "layarSitus";
        o.style.cssText = "position:fixed;inset:0;z-index:99999;background:#f8f9fa;color:#222;display:flex;align-items:center;justify-content:center;padding:24px;text-align:center;font-family:Poppins,sans-serif;";
        var kotak = document.createElement("div");
        kotak.style.maxWidth = "520px";
        var ikon = document.createElement("div");
        ikon.style.cssText = "font-size:56px;line-height:1;margin-bottom:12px;";
        ikon.textContent = adaTombolBeranda ? "\uD83D\uDEAB" : "\uD83D\uDEE0\uFE0F";
        var h = document.createElement("h2");
        h.style.cssText = "font-weight:700;color:#0B5D3B;";
        h.textContent = judul;
        var p = document.createElement("p");
        p.style.cssText = "color:#444;line-height:1.7;";
        setTeks(p, pesan);
        kotak.appendChild(ikon);
        kotak.appendChild(h);
        kotak.appendChild(p);
        if (adaTombolBeranda) {
            var b = document.createElement("a");
            b.href = "index.html";
            b.textContent = "Kembali ke Beranda";
            b.style.cssText = "display:inline-block;margin-top:8px;padding:10px 24px;border-radius:50px;background:#198754;color:#fff;text-decoration:none;font-weight:600;";
            kotak.appendChild(b);
        }
        o.appendChild(kotak);
        document.body.appendChild(o);
        document.documentElement.style.overflow = "hidden";
    }

    function terapkanPemeliharaan(s) {
        if (!aktif(s.maintenance_aktif)) return;
        tampilkanLayar(
            ada(s.maintenance_judul) ? s.maintenance_judul : "Website sedang dalam pemeliharaan",
            ada(s.maintenance_pesan) ? s.maintenance_pesan : "Kami sedang melakukan pembaruan. Silakan kunjungi kembali beberapa saat lagi.",
            false
        );
    }

    // ---------- Beranda: statistik ----------
    function terapkanStatistik(s) {
        // Hanya elemen yang diberi data-stat="siswa|guru|kelas|prestasi" (beranda).
        // Counter di halaman lain (mis. Kesiswaan) punya arti sendiri dan tidak disentuh.
        document.querySelectorAll(".counter-number[data-stat]").forEach(function (el) {
            var v = s["stat_" + el.getAttribute("data-stat")];
            if (!ada(v) || isNaN(parseInt(v, 10))) return;
            var angka = parseInt(v, 10);
            el.setAttribute("data-target", angka);
            // bila animasi sudah selesai sebelum data server tiba, perbarui angkanya langsung
            if (el.getAttribute("data-selesai") === "1") el.textContent = angka;
        });
    }

    // ---------- Mode tampilan bawaan ----------
    function terapkanModeTampilan(s) {
        var tersimpan = null;
        try { tersimpan = localStorage.getItem("theme"); } catch (e) { /* abaikan */ }
        if (tersimpan) return; // pilihan pengunjung selalu menang

        var gelap = false;
        if (s.mode_default === "gelap") gelap = true;
        if (s.mode_default === "ikuti") gelap = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
        if (!gelap) return;

        document.body.classList.add("dark-mode");
        var tombol = document.getElementById("themeToggle");
        if (tombol) tombol.innerHTML = '<i class="bi bi-sun-fill"></i>';
    }

    // ---------- Judul halaman ----------
    function terapkanJudul(s) {
        if (!ada(s.nama_madrasah)) return;
        var t = document.title;
        var i = t.indexOf("|");
        if (i === -1) return;
        var depan = t.slice(0, i).trim();
        var sisa = ada(s.lokasi_singkat) ? s.lokasi_singkat : "";
        var halaman = (location.pathname.split("/").pop() || "index.html").toLowerCase();
        if (halaman === "index.html" || halaman === "") {
            document.title = s.nama_madrasah + (sisa ? " | " + sisa : "");
        } else {
            document.title = depan + " | " + s.nama_madrasah + (sisa ? " " + sisa : "");
        }
    }

    function terapkanSemua(s) {
        if (!s || typeof s !== "object") return;
        try {
            if (ada(s.warna_utama)) terapkanWarna(s.warna_utama);
            terapkanTeks(s);
            terapkanSosial(s);
            terapkanTautan(s);
            terapkanMenu(s);
            terapkanBanner(s);
            terapkanStatistik(s);
            terapkanModeTampilan(s);
            terapkanJudul(s);
            terapkanPemeliharaan(s);
        } catch (e) {
            if (window.console) console.warn("Pengaturan website gagal diterapkan:", e);
        }
    }

    function mulai() {
        var cache = ambilCache();
        if (cache) terapkanSemua(cache);

        if (!SETTINGS_SCRIPT_URL || SETTINGS_SCRIPT_URL.indexOf("PASTE_URL") !== -1) return;

        fetch(SETTINGS_SCRIPT_URL + "?action=get_web_settings")
            .then(function (r) { return r.json(); })
            .then(function (data) {
                if (!data || typeof data !== "object" || data.result === "error") return;
                var berubah = JSON.stringify(data) !== JSON.stringify(cache);
                simpanCache(data);
                if (berubah) terapkanSemua(data);
            })
            .catch(function () { /* tetap pakai cache / tampilan bawaan */ });
    }

    // Skrip ini dimuat di akhir <body>, jadi seluruh elemen sudah ada.
    // Penerapan mode gelap menunggu DOM siap supaya main.js ikut berjalan lebih dulu.
    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", mulai);
    } else {
        mulai();
    }
})();