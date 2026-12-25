/*=========================================
TESTIMONI PUBLIK (Beranda)
- Menampilkan testimoni yang sudah disetujui admin (action list_testimoni), ditambahkan setelah
  testimoni bawaan di slider.
- Form "Tulis Testimoni Anda" mengirim ke action kirim_testimoni (status awal: Menunggu).
Bergantung pada: CONTENT_SCRIPT_URL (js/content.js), window.initTestimoniSwiper (js/main.js).
=========================================*/
(function () {
    "use strict";

    var URL_SCRIPT = typeof CONTENT_SCRIPT_URL !== "undefined" ? CONTENT_SCRIPT_URL : "";
    var SIMPAN_TERAKHIR = "testi_kirim_terakhir";
    var JEDA_MS = 2 * 60 * 1000; // jeda kirim ulang dari browser yang sama
    var mulaiForm = 0;

    function inisialSlider() {
        if (typeof window.initTestimoniSwiper === "function") window.initTestimoniSwiper();
    }

    function tampilkanDisetujui(daftar) {
        var wadah = document.querySelector(".testimonialSwiper .swiper-wrapper");
        if (!wadah || !Array.isArray(daftar) || !daftar.length) return;
        var sw = wadah.closest(".swiper");
        if (sw && sw.swiper) sw.swiper.destroy(true, true);
        Array.prototype.forEach.call(wadah.querySelectorAll(".swiper-slide-duplicate, .testi-publik"), function (e) { e.remove(); });
        var contoh = wadah.querySelector(".swiper-slide");
        if (!contoh) return;
        daftar.forEach(function (d) {
            if (!d || !d.isi || !d.nama) return;
            var s = contoh.cloneNode(true);
            s.removeAttribute("style");
            s.removeAttribute("data-swiper-slide-index");
            s.className = "swiper-slide testi-publik";
            var p = s.querySelector("p");
            var h = s.querySelector("h5");
            var sp = s.querySelector(".testimonial-profile span");
            var im = s.querySelector("img");
            if (p) p.textContent = d.isi;
            if (h) h.textContent = d.nama;
            if (sp) sp.textContent = d.peran || "";
            if (im) im.alt = d.peran || "Pengunjung";
            wadah.appendChild(s);
        });
        inisialSlider();
    }

    function muatDisetujui() {
        if (!URL_SCRIPT || URL_SCRIPT.indexOf("PASTE_URL") !== -1) return;
        fetch(URL_SCRIPT + "?action=list_testimoni")
            .then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); })
            .then(tampilkanDisetujui)
            .catch(function () { /* slider tetap menampilkan testimoni bawaan */ });
    }

    function pesan(el, kelas, html) {
        el.className = "small " + kelas;
        el.textContent = html;
    }

    function pasangForm() {
        var form = document.getElementById("formTestimoni");
        if (!form) return;
        var st = document.getElementById("testiStatus");
        var tombol = document.getElementById("testiKirim");
        var isi = document.getElementById("testiIsi");
        var hitung = document.getElementById("testiHitung");
        var modalEl = document.getElementById("modalTestimoni");

        isi.addEventListener("input", function () { hitung.textContent = isi.value.length; });
        modalEl.addEventListener("show.bs.modal", function () { mulaiForm = Date.now(); });

        form.addEventListener("submit", function (e) {
            e.preventDefault();
            var f = form.elements;
            var nama = f.nama.value.replace(/\s+/g, " ").trim();
            var teks = f.isi.value.trim();
            if (nama.length < 2) return pesan(st, "text-danger", "Nama minimal 2 huruf.");
            if (teks.length < 20) return pesan(st, "text-danger", "Testimoni minimal 20 karakter.");
            if (/(https?:\/\/|www\.)/i.test(nama + " " + teks)) return pesan(st, "text-danger", "Testimoni tidak boleh berisi tautan.");
            if (!document.getElementById("testiSetuju").checked) return pesan(st, "text-danger", "Centang persetujuan terlebih dahulu.");
            try {
                var terakhir = Number(localStorage.getItem(SIMPAN_TERAKHIR) || 0);
                if (terakhir && Date.now() - terakhir < JEDA_MS) return pesan(st, "text-danger", "Mohon tunggu beberapa menit sebelum mengirim lagi.");
            } catch (err) { /* abaikan */ }
            if (!URL_SCRIPT || URL_SCRIPT.indexOf("PASTE_URL") !== -1) return pesan(st, "text-danger", "Layanan belum dikonfigurasi.");

            tombol.disabled = true;
            pesan(st, "text-muted", "Mengirim...");
            fetch(URL_SCRIPT, {
                method: "POST",
                headers: { "Content-Type": "text/plain;charset=utf-8" },
                body: JSON.stringify({
                    action: "kirim_testimoni",
                    nama: nama, peran: f.peran.value, isi: teks, kontak: f.kontak.value,
                    website: f.website.value, t: mulaiForm,
                }),
            })
                .then(function (r) { return r.json(); })
                .then(function (res) {
                    if (res && res.result === "success") {
                        pesan(st, "text-success", res.message || "Terima kasih! Testimoni Anda akan tampil setelah disetujui admin.");
                        try { localStorage.setItem(SIMPAN_TERAKHIR, String(Date.now())); } catch (err) { /* abaikan */ }
                        form.reset();
                        hitung.textContent = "0";
                        setTimeout(function () { var m = window.bootstrap && bootstrap.Modal.getInstance(modalEl); if (m) m.hide(); pesan(st, "", ""); }, 3500);
                    } else {
                        pesan(st, "text-danger", (res && res.message) || "Gagal mengirim. Silakan coba lagi.");
                    }
                })
                .catch(function () { pesan(st, "text-danger", "Gagal terhubung. Periksa koneksi internet Anda lalu coba lagi."); })
                .then(function () { tombol.disabled = false; });
        });
    }

    document.addEventListener("DOMContentLoaded", function () {
        pasangForm();
        muatDisetujui();
    });
})();
