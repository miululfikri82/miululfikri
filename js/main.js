/* ==========================
   LOADER
========================== */

window.addEventListener("load", function () {

    const loader = document.getElementById("loader");

    if (loader) {

        loader.classList.add("loader-hidden");

        loader.addEventListener("transitionend", function () {
            loader.style.display = "none";
        });

    }

});

/* ==========================
   COUNTER STATISTIK
========================== */

document.addEventListener("DOMContentLoaded", function () {

    const counters = document.querySelectorAll(".counter-number");

    if (!counters.length) return;

    const animateCounter = (el) => {

        const target = parseInt(el.getAttribute("data-target"), 10) || 0;

        const duration = 1500;

        const start = performance.now();

        function step(now) {

            const progress = Math.min((now - start) / duration, 1);

            el.textContent = Math.floor(progress * target);

            if (progress < 1) {

                requestAnimationFrame(step);

            } else {

                el.textContent = target;
                el.setAttribute("data-selesai", "1");

            }

        }

        requestAnimationFrame(step);

    };

    const observer = new IntersectionObserver((entries, obs) => {

        entries.forEach((entry) => {

            if (entry.isIntersecting) {

                animateCounter(entry.target);

                obs.unobserve(entry.target);

            }

        });

    }, { threshold: 0.5 });

    counters.forEach((counter) => observer.observe(counter));

});

/* ==========================
   TESTIMONI SLIDER
========================== */

// Slider testimoni. Dibungkus fungsi supaya bisa dipanggil ulang saat isi testimoni berubah
// (js/settings.js dan js/testimoni.js).
// Gulir otomatis: berhenti saat kursor di atas kartu, saat disentuh / difokuskan / dibaca (jendela terbuka),
// dan bisa dijeda manual lewat tombol di pojok kanan bawah.
let testiJedaManual = false;
let testiModalTerbuka = false;
let testiTimer = null;
let testiInstance = null;

function testiPerbaruiTombol() {
    const b = document.getElementById("testiJeda");
    if (!b) return;
    const jalan = !testiJedaManual;
    b.innerHTML = '<i class="bi ' + (jalan ? "bi-pause-fill" : "bi-play-fill") + '"></i>';
    b.setAttribute("aria-label", jalan ? "Jeda gulir otomatis" : "Putar gulir otomatis");
    b.title = jalan ? "Jeda gulir otomatis" : "Putar gulir otomatis";
}

function testiJedaSementara(ms) {
    if (!testiInstance || !testiInstance.autoplay || testiJedaManual) return;
    testiInstance.autoplay.stop();
    clearTimeout(testiTimer);
    testiTimer = setTimeout(function () {
        if (!testiJedaManual && !testiModalTerbuka && testiInstance && testiInstance.autoplay) testiInstance.autoplay.start();
    }, ms);
}

// Beri tombol "Baca selengkapnya" hanya pada kartu yang teksnya terpotong.
function testiTandaiPanjang() {
    document.querySelectorAll(".testimonialSwiper .testimonial-card").forEach(function (kartu) {
        const p = kartu.querySelector("p");
        if (!p) return;
        kartu.querySelectorAll(".testi-lanjut").forEach(function (b) { b.remove(); });
        if (p.scrollHeight - p.clientHeight > 1) {
            const b = document.createElement("button");
            b.type = "button";
            b.className = "testi-lanjut";
            b.textContent = "Baca selengkapnya";
            p.insertAdjacentElement("afterend", b);
        }
    });
}

window.initTestimoniSwiper = function () {
    if (typeof Swiper === "undefined" || !document.querySelector(".testimonialSwiper")) return;

    const lama = document.querySelector(".testimonialSwiper").swiper;
    if (lama) lama.destroy(true, true);
    clearTimeout(testiTimer);

    testiInstance = new Swiper(".testimonialSwiper", {
        loop: true,

        autoplay: {
            delay: 7000,
            disableOnInteraction: false,
            pauseOnMouseEnter: true,
        },

        spaceBetween: 30,

        pagination: {
            el: ".swiper-pagination",
            clickable: true,
        },

        breakpoints: {
            0: {
                slidesPerView: 1
            },
            768: {
                slidesPerView: 2
            },
            1200: {
                slidesPerView: 3
            }
        },

        on: {
            touchStart: function () { testiJedaSementara(12000); },
            resize: testiTandaiPanjang,
            breakpoint: function () { setTimeout(testiTandaiPanjang, 50); },
        }
    });

    if (testiJedaManual) testiInstance.autoplay.stop();
    testiPerbaruiTombol();
    testiTandaiPanjang();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(testiTandaiPanjang);
};

(function pasangKontrolTestimoni() {
    const swiperEl = document.querySelector(".testimonialSwiper");
    if (!swiperEl) return;

    const jeda = document.getElementById("testiJeda");
    if (jeda) {
        jeda.addEventListener("click", function () {
            testiJedaManual = !testiJedaManual;
            if (testiInstance && testiInstance.autoplay) {
                if (testiJedaManual) testiInstance.autoplay.stop();
                else if (!testiModalTerbuka) testiInstance.autoplay.start();
            }
            testiPerbaruiTombol();
        });
    }

    // klik "Baca selengkapnya" (juga pada slide duplikat saat loop)
    swiperEl.addEventListener("click", function (e) {
        const b = e.target.closest(".testi-lanjut");
        if (!b) return;
        const kartu = b.closest(".testimonial-card");
        const modalEl = document.getElementById("modalBacaTestimoni");
        if (!kartu || !modalEl || !window.bootstrap) return;
        const nama = kartu.querySelector("h5");
        const peran = kartu.querySelector(".testimonial-profile span");
        const isi = kartu.querySelector("p");
        document.getElementById("bacaTestiNama").textContent = nama ? nama.textContent : "";
        document.getElementById("bacaTestiPeran").textContent = peran ? peran.textContent : "";
        // pertahankan paragraf (<br>) dari isi testimoni
        let teks = "";
        if (isi) {
            const salin = isi.cloneNode(true);
            salin.querySelectorAll("br").forEach(function (br) { br.replaceWith("\n"); });
            teks = salin.textContent.replace(/[ \t]+\n/g, "\n").trim();
        }
        document.getElementById("bacaTestiIsi").textContent = teks;
        bootstrap.Modal.getOrCreateInstance(modalEl).show();
    });

    const modalEl = document.getElementById("modalBacaTestimoni");
    if (modalEl) {
        modalEl.addEventListener("show.bs.modal", function () {
            testiModalTerbuka = true;
            if (testiInstance && testiInstance.autoplay) testiInstance.autoplay.stop();
        });
        modalEl.addEventListener("hidden.bs.modal", function () {
            testiModalTerbuka = false;
            if (!testiJedaManual && testiInstance && testiInstance.autoplay) testiInstance.autoplay.start();
        });
    }

    // Fokus keyboard / klik pada pagination: beri waktu membaca
    swiperEl.addEventListener("focusin", function () { testiJedaSementara(15000); });
    const pag = swiperEl.querySelector(".swiper-pagination");
    if (pag) pag.addEventListener("click", function () { testiJedaSementara(12000); });
})();

window.initTestimoniSwiper();

/*========================================
BACK TO TOP
========================================*/

const backToTop = document.getElementById("backToTop");

if (backToTop) {

    window.addEventListener("scroll", function () {

        if (window.scrollY > 300) {

            backToTop.classList.add("show");

        } else {

            backToTop.classList.remove("show");

        }

    });

    backToTop.addEventListener("click", function () {

        window.scrollTo({

            top: 0,

            behavior: "smooth"

        });

    });

}
/*=========================================
DARK MODE
=========================================*/
document.addEventListener("DOMContentLoaded", function () {

    const themeToggle = document.getElementById("themeToggle");

    if (!themeToggle) return;

    const body = document.body;

    // Cek tema tersimpan
    if (localStorage.getItem("theme") === "dark") {

        body.classList.add("dark-mode");

        themeToggle.innerHTML =
            '<i class="bi bi-sun-fill"></i>';

    }

    // Klik tombol
    themeToggle.addEventListener("click", function () {

        body.classList.toggle("dark-mode");

        if (body.classList.contains("dark-mode")) {

            localStorage.setItem("theme", "dark");

            themeToggle.innerHTML =
                '<i class="bi bi-sun-fill"></i>';

        } else {

            localStorage.setItem("theme", "light");

            themeToggle.innerHTML =
                '<i class="bi bi-moon-stars-fill"></i>';

        }

    });

});