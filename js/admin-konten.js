/*=========================================
EDITOR KONTEN HALAMAN (admin)
Formulir dibangun otomatis dari js/konten-skema.js (KONTEN_SKEMA + KONTEN_DEFAULT).
Nilai yang sama dengan isi bawaan HTML tidak disimpan (kolom dikosongkan di server),
sehingga halaman tetap memakai teks asli sampai admin benar-benar mengubahnya.
Bergantung pada admin.js: GOOGLE_SCRIPT_URL, ADMIN_PASSWORD, postAction().
=========================================*/
(function () {
    "use strict";

    const IKON = [
        "bi-mortarboard-fill", "bi-people-fill", "bi-person-workspace", "bi-person-badge-fill", "bi-book-fill", "bi-book-half",
        "bi-journal-bookmark-fill", "bi-trophy-fill", "bi-award-fill", "bi-star-fill", "bi-stars", "bi-heart-fill", "bi-moon-stars-fill",
        "bi-sunrise-fill", "bi-brightness-high-fill", "bi-water", "bi-calendar-check", "bi-calendar-week", "bi-clipboard-data-fill",
        "bi-clipboard-check-fill", "bi-building", "bi-house-door-fill", "bi-snow2", "bi-chat-heart-fill", "bi-chat-dots-fill",
        "bi-envelope-fill", "bi-telephone-fill", "bi-geo-alt-fill", "bi-clock-fill", "bi-eye-fill", "bi-flag-fill", "bi-list-check",
        "bi-patch-check-fill", "bi-shield-check", "bi-lightbulb-fill", "bi-music-note-beamed", "bi-palette-fill", "bi-bicycle",
        "bi-camera-fill", "bi-globe", "bi-laptop", "bi-calculator-fill", "bi-pencil-fill", "bi-emoji-smile-fill",
        "bi-hand-thumbs-up-fill", "bi-bus-front-fill", "bi-cup-hot-fill", "bi-tree-fill", "bi-activity", "bi-bank", "bi-wallet2",
    ];
    const MAKS_SISI_FOTO = { logo_url: 512, beranda_testimoni: 300, ks_galeri_foto: 1600 };

    let nilai = {};      // kunci -> nilai kerja (string). Untuk kartu: diambil dari kartuState saat disimpan.
    let tersimpan = {};  // nilai terakhir di server
    const kartuState = {}; // kunci -> array item kartu
    let dimuat = false;
    let kotor = false;
    const semuaField = [];
    KONTEN_SKEMA.forEach((g) => g.fields.forEach((f) => { f._grup = g.id; semuaField.push(f); }));

    const el = (id) => document.getElementById(id);

    function h(tag, props, ...kids) {
        const e = document.createElement(tag);
        if (props) {
            Object.keys(props).forEach((k) => {
                const v = props[k];
                if (v === undefined || v === null || v === false) return;
                if (k === "class") e.className = v;
                else if (k === "text") e.textContent = v;
                else if (k.indexOf("on") === 0) e.addEventListener(k.slice(2), v);
                else e.setAttribute(k, v === true ? "" : v);
            });
        }
        kids.flat().forEach((c) => { if (c !== null && c !== undefined && c !== false) e.append(c); });
        return e;
    }

    function urlGambar(u) {
        u = String(u || "").trim();
        if (u.indexOf("drive.google.com") === -1) return u;
        const m = u.match(/\/d\/([a-zA-Z0-9_-]+)/) || u.match(/[?&]id=([a-zA-Z0-9_-]+)/);
        return m ? "https://lh3.googleusercontent.com/d/" + m[1] + "=w600" : u;
    }

    // ---------- normalisasi & perbandingan dengan bawaan ----------
    function bersihkanIkon(v) {
        v = String(v || "").trim().replace(/^bi\s+/, "");
        if (v && v.indexOf("bi-") !== 0) v = "bi-" + v;
        return v;
    }

    function kartuKeJson(f, arr) {
        const bersih = arr.map((it) => {
            const o = {};
            f.sub.forEach((s) => {
                let v = it[s.k];
                v = v === undefined || v === null ? "" : String(v).trim();
                if (s.tipe === "ikon") v = bersihkanIkon(v);
                if (v !== "") o[s.k] = v;
            });
            return o;
        }).filter((o) => Object.keys(o).length);
        return JSON.stringify(bersih);
    }

    function bawaanKartu(f) {
        try { return JSON.parse(KONTEN_DEFAULT[f.k] || "[]"); } catch (e) { return []; }
    }

    function nilaiSimpan(f) {
        if (f.tipe === "cards") {
            const json = kartuKeJson(f, kartuState[f.k] || []);
            const def = kartuKeJson(f, bawaanKartu(f));
            return json === def || json === "[]" ? "" : json;
        }
        const v = String(nilai[f.k] === undefined || nilai[f.k] === null ? "" : nilai[f.k]).trim();
        if (f.tipe === "onoff") return v === "Tidak" ? "Tidak" : "";
        return v === String(KONTEN_DEFAULT[f.k] || "").trim() ? "" : v;
    }

    function berubah(f) {
        return nilaiSimpan(f) !== "";
    }

    function setKotor(v) {
        kotor = v;
        const e = el("kkKotor");
        if (e) e.style.display = v ? "inline" : "none";
    }

    // ---------- kontrol per tipe ----------
    function kontrolFoto(f, val, onChange, maks) {
        const img = h("img", { class: "kk-prev", alt: "" });
        const st = h("div", { class: "small text-muted" });
        const tampil = (v) => {
            img.style.display = v ? "" : "none";
            img.src = v ? urlGambar(v) : "";
        };
        tampil(val);
        const input = h("input", {
            type: "file", accept: "image/png,image/jpeg,image/webp", class: "form-control form-control-sm",
            onchange: async () => {
                const file = input.files[0];
                if (!file) return;
                st.className = "small text-muted";
                st.textContent = "Mengunggah...";
                try {
                    const k = await kecilkan(file, maks);
                    const res = await postAction({
                        action: "upload_foto_pengaturan", kunci: ADMIN_PASSWORD,
                        foto_base64: k.base64, foto_mime: k.mime, foto_nama: k.nama,
                    });
                    if (!res || res.result !== "success") throw new Error((res && res.message) || "Gagal mengunggah");
                    onChange(res.foto_url);
                    tampil(res.foto_url);
                    st.className = "small text-success";
                    st.textContent = "Terunggah. Klik Simpan Semua Perubahan untuk menerapkan.";
                } catch (err) {
                    st.className = "small text-danger";
                    st.textContent = "Gagal: " + err.message;
                }
                input.value = "";
            },
        });
        const box = h("div", { class: "kk-foto" }, img, h("div", { class: "flex-grow-1" }, input, st));
        box._set = tampil;
        return box;
    }

    function kecilkan(file, maksSisi) {
        maksSisi = maksSisi || 1400;
        return new Promise((resolve, reject) => {
            const url = URL.createObjectURL(file);
            const img = new Image();
            img.onload = () => {
                let w = img.naturalWidth, hh = img.naturalHeight;
                if (!w || !hh) { URL.revokeObjectURL(url); reject(new Error("Gambar tidak terbaca")); return; }
                const skala = Math.min(1, maksSisi / Math.max(w, hh));
                w = Math.round(w * skala);
                hh = Math.round(hh * skala);
                const c = document.createElement("canvas");
                c.width = w;
                c.height = hh;
                const ctx = c.getContext("2d");
                const png = file.type === "image/png"; // PNG dipertahankan agar latar transparan tidak hilang
                if (!png) { ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, w, hh); }
                ctx.drawImage(img, 0, 0, w, hh);
                URL.revokeObjectURL(url);
                const mime = png ? "image/png" : "image/jpeg";
                c.toBlob((blob) => {
                    if (!blob) { reject(new Error("Gagal memproses gambar")); return; }
                    const r = new FileReader();
                    r.onload = () => resolve({
                        base64: String(r.result).split(",")[1] || "", mime,
                        nama: file.name.replace(/\.[^.]+$/, "") + (png ? ".png" : ".jpg"),
                    });
                    r.onerror = () => reject(new Error("Gagal membaca gambar"));
                    r.readAsDataURL(blob);
                }, mime, 0.85);
            };
            img.onerror = () => { URL.revokeObjectURL(url); reject(new Error("Format tidak didukung browser")); };
            img.src = url;
        });
    }

    // def: {k, tipe, label, ph}; val: nilai awal; onChange(v)
    function kontrol(def, val, onChange, induk) {
        const t = def.tipe;
        if (t === "area" || t === "list") {
            const rows = t === "list" ? 5 : 3;
            return h("textarea", { class: "form-control form-control-sm", rows, text: val || "", oninput: (e) => onChange(e.target.value) });
        }
        if (t === "foto") return kontrolFoto(def, val, onChange, MAKS_SISI_FOTO[induk || def.k]);
        if (t === "onoff") {
            return h("div", { class: "form-check form-switch" },
                h("input", { class: "form-check-input", type: "checkbox", role: "switch", checked: val !== "Tidak", onchange: (e) => onChange(e.target.checked ? "Ya" : "Tidak") }),
                h("label", { class: "form-check-label small text-muted", text: "Tampil" }));
        }
        if (t === "ikon") {
            const prev = h("i", { class: "bi " + (bersihkanIkon(val) || "bi-question-circle") });
            const dl = "kkIkon";
            const input = h("input", {
                type: "text", class: "form-control form-control-sm", list: dl, value: val || "", placeholder: "bi-star-fill", spellcheck: "false",
                oninput: (e) => {
                    const v = bersihkanIkon(e.target.value);
                    prev.className = "bi " + (/^bi-[a-z0-9-]+$/.test(v) ? v : "bi-question-circle");
                    onChange(v);
                },
            });
            return h("div", { class: "input-group input-group-sm" }, h("span", { class: "input-group-text" }, prev), input);
        }
        return h("input", {
            type: t === "num" ? "number" : "text", min: t === "num" ? "0" : null, class: "form-control form-control-sm",
            value: val || "", placeholder: def.ph || null, oninput: (e) => onChange(e.target.value),
        });
    }

    function kontrolKartu(f, perbarui) {
        const wadah = h("div", { class: "kk-kartu" });
        const arr = () => kartuState[f.k];
        const commit = () => { setKotor(true); perbarui(); };
        const judulItem = (it, i) => it.judul || it.nama || it.bank || it.label || ("Item " + (i + 1));

        function render() {
            wadah.replaceChildren();
            arr().forEach((it, i) => {
                const tombol = f.tetap ? [] : [
                    h("button", { type: "button", class: "btn btn-sm btn-outline-secondary", title: "Naikkan", disabled: i === 0, onclick: () => { const a = arr(); [a[i - 1], a[i]] = [a[i], a[i - 1]]; commit(); render(); } }, h("i", { class: "bi bi-arrow-up" })),
                    h("button", { type: "button", class: "btn btn-sm btn-outline-secondary", title: "Turunkan", disabled: i === arr().length - 1, onclick: () => { const a = arr(); [a[i + 1], a[i]] = [a[i], a[i + 1]]; commit(); render(); } }, h("i", { class: "bi bi-arrow-down" })),
                    h("button", { type: "button", class: "btn btn-sm btn-outline-danger", title: "Hapus item", onclick: () => { if (!confirm("Hapus item ini?")) return; arr().splice(i, 1); commit(); render(); } }, h("i", { class: "bi bi-trash" })),
                ];
                const judul = h("div", { class: "fw-semibold small text-truncate", text: (i + 1) + ". " + judulItem(it, i) });
                const grid = h("div", { class: "row g-2" }, f.sub.map((s) => {
                    const lebar = s.tipe === "ikon" || s.tipe === "num" ? "col-md-4" : (s.tipe === "area" || s.tipe === "list" || s.tipe === "foto" ? "col-12" : "col-md-8");
                    return h("div", { class: lebar },
                        h("label", { class: "form-label small mb-1", text: s.label }),
                        kontrol(s, it[s.k], (v) => { it[s.k] = v; if (s.k === "judul" || s.k === "nama" || s.k === "bank" || s.k === "label") judul.textContent = (i + 1) + ". " + (v || "Item " + (i + 1)); commit(); }, f.k));
                }));
                wadah.append(h("div", { class: "kk-item" },
                    h("div", { class: "d-flex align-items-center gap-2 mb-2" }, h("div", { class: "flex-grow-1 min-w-0" }, judul), h("div", { class: "btn-group" }, tombol)),
                    grid));
            });
            if (!f.tetap && (!f.maks || arr().length < f.maks)) {
                wadah.append(h("button", {
                    type: "button", class: "btn btn-sm btn-outline-success",
                    onclick: () => {
                        const a = arr();
                        const baru = {};
                        if (a.length && a[a.length - 1].ikon) baru.ikon = a[a.length - 1].ikon;
                        a.push(baru);
                        commit();
                        render();
                    },
                }, h("i", { class: "bi bi-plus-lg" }), " Tambah item"));
            }
        }
        render();
        wadah._render = render;
        return wadah;
    }

    function buatField(f) {
        const wrap = h("div", { class: "kk-field mb-3" });
        const reset = h("button", {
            type: "button", class: "btn btn-link btn-sm p-0 text-decoration-none", title: "Kembalikan ke teks bawaan halaman",
            onclick: () => {
                if (f.tipe === "cards") kartuState[f.k] = bawaanKartu(f).map((x) => Object.assign({}, x));
                else nilai[f.k] = KONTEN_DEFAULT[f.k];
                setKotor(true);
                wrap.replaceWith(buatField(f));
                perbaruiLencana();
            },
        }, h("i", { class: "bi bi-arrow-counterclockwise" }), " bawaan");
        const sinkron = () => { reset.style.display = berubah(f) ? "" : "none"; perbaruiLencana(); };

        let ctl;
        if (f.tipe === "cards") {
            ctl = kontrolKartu(f, sinkron);
        } else {
            ctl = kontrol(f, nilai[f.k], (v) => { nilai[f.k] = v; setKotor(true); sinkron(); });
        }
        wrap.append(
            h("div", { class: "d-flex justify-content-between align-items-center mb-1" }, h("label", { class: "form-label fw-semibold small mb-0", text: f.label }), reset),
            ctl,
            f.hint ? h("div", { class: "form-text", text: f.hint }) : null,
        );
        reset.style.display = berubah(f) ? "" : "none";
        return wrap;
    }

    function perbaruiLencana() {
        KONTEN_SKEMA.forEach((g) => {
            const n = g.fields.filter(berubah).length;
            const b = el("kkLencana_" + g.id);
            if (!b) return;
            b.textContent = n ? n + " diubah" : "";
            b.style.display = n ? "" : "none";
        });
    }

    function bangunForm() {
        const akor = el("kkAkordeon");
        akor.replaceChildren();
        akor.append(h("datalist", { id: "kkIkon" }, IKON.map((i) => h("option", { value: i }))));
        KONTEN_SKEMA.forEach((g, idx) => {
            const idCol = "kkCol_" + g.id;
            akor.append(h("div", { class: "accordion-item" },
                h("h2", { class: "accordion-header" },
                    h("button", { class: "accordion-button collapsed", type: "button", "data-bs-toggle": "collapse", "data-bs-target": "#" + idCol },
                        h("i", { class: "bi " + g.ikon + " me-2 text-success" }), g.judul,
                        h("span", { class: "badge bg-warning text-dark ms-2", id: "kkLencana_" + g.id, style: "display:none;" }))),
                h("div", { id: idCol, class: "accordion-collapse collapse", "data-bs-parent": "#kkAkordeon" },
                    h("div", { class: "accordion-body" },
                        g.ket ? h("p", { class: "small text-muted", text: g.ket }) : null,
                        g.fields.map(buatField)))));
        });
        perbaruiLencana();
    }

    // ---------- muat & simpan ----------
    function isiNilai(dataServer) {
        nilai = {};
        semuaField.forEach((f) => {
            const sv = dataServer[f.k];
            const ada = sv !== undefined && sv !== null && String(sv).trim() !== "";
            if (f.tipe === "cards") {
                let arr = null;
                if (ada) { try { arr = JSON.parse(sv); } catch (e) { arr = null; } }
                kartuState[f.k] = (Array.isArray(arr) && arr.length ? arr : bawaanKartu(f)).map((x) => Object.assign({}, x));
            } else {
                nilai[f.k] = ada ? String(sv) : KONTEN_DEFAULT[f.k];
            }
        });
    }

    function muat() {
        const st = el("kkStatusMuat");
        st.innerHTML = '<span class="text-muted"><span class="spinner-border spinner-border-sm"></span> Memuat...</span>';
        fetch(`${GOOGLE_SCRIPT_URL}?action=get_web_settings`)
            .then((r) => { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); })
            .then((data) => {
                if (!data || typeof data !== "object" || data.result === "error") throw new Error((data && data.message) || "Respons tidak dikenali. Deploy ulang Code.gs terbaru.");
                tersimpan = data;
                isiNilai(data);
                bangunForm();
                dimuat = true;
                setKotor(false);
                st.innerHTML = "";
            })
            .catch((err) => {
                st.innerHTML = `<span class="text-danger"><i class="bi bi-exclamation-triangle-fill"></i> Gagal memuat: ${err.message}. Jangan simpan sebelum berhasil dimuat.</span>`;
            });
    }

    function validasi(f, v) {
        if (v === "") return null;
        if (f.tipe === "url" && (/^\s*javascript:/i.test(v) || v.length > 1000)) return f.label + ": tautan tidak valid.";
        if (f.k === "ppdb_wa_nomor" && !/^\d{9,15}$/.test(v)) return "Nomor WhatsApp admin PPDB harus 9-15 angka, diawali kode negara.";
        if (f.tipe === "cards") {
            let arr = [];
            try { arr = JSON.parse(v); } catch (e) { return f.label + ": data kartu rusak."; }
            for (const it of arr) {
                if (it.angka !== undefined && !/^\d{1,7}$/.test(it.angka)) return f.label + ": angka harus berupa bilangan bulat.";
                if (it.ikon && !/^bi-[a-z0-9-]+$/.test(it.ikon)) return f.label + ": nama ikon tidak valid (contoh bi-star-fill).";
            }
        }
        return null;
    }

    function simpan(btn) {
        const st = el("kkStatusSimpan");
        if (!dimuat) { st.innerHTML = '<span class="text-danger">Belum berhasil dimuat. Klik Muat Ulang dulu.</span>'; return; }
        const kirim = {};
        const salah = [];
        semuaField.forEach((f) => {
            const v = nilaiSimpan(f);
            const err = validasi(f, v);
            if (err) salah.push(err);
            if (String(tersimpan[f.k] === undefined || tersimpan[f.k] === null ? "" : tersimpan[f.k]) !== v) kirim[f.k] = v;
        });
        if (salah.length) { st.innerHTML = '<span class="text-danger"><i class="bi bi-x-circle-fill"></i> ' + Array.from(new Set(salah)).join("<br>") + "</span>"; return; }
        if (!Object.keys(kirim).length) { st.innerHTML = '<span class="text-muted">Tidak ada perubahan untuk disimpan.</span>'; setKotor(false); return; }

        const asli = btn.innerHTML;
        btn.disabled = true;
        btn.innerHTML = '<span class="spinner-border spinner-border-sm"></span> Menyimpan...';
        st.innerHTML = "";
        postAction(Object.assign({ action: "update_web_settings", kunci: ADMIN_PASSWORD }, kirim))
            .then((res) => {
                if (res && res.result === "success") {
                    tersimpan = Object.assign({}, tersimpan, res.data || kirim);
                    setKotor(false);
                    try { localStorage.removeItem("web_settings_v1"); } catch (e) { /* abaikan */ }
                    st.innerHTML = `<span class="text-success"><i class="bi bi-check-circle-fill"></i> Tersimpan (${Object.keys(kirim).length} isian). Pengunjung melihat perubahan saat memuat ulang halaman.</span>`;
                } else {
                    st.innerHTML = `<span class="text-danger">Gagal: ${(res && res.message) || "Terjadi kesalahan."}</span>`;
                }
            })
            .catch((err) => { st.innerHTML = `<span class="text-danger">Gagal menyimpan: ${err.message}</span>`; })
            .finally(() => { btn.disabled = false; btn.innerHTML = asli; });
    }

    document.addEventListener("DOMContentLoaded", () => {
        document.querySelector('#adminTabs [data-tab="tabKonten"]')?.addEventListener("click", () => { if (!dimuat) muat(); });
        el("kkMuat")?.addEventListener("click", () => {
            if (kotor && !confirm("Ada perubahan yang belum disimpan. Muat ulang dan buang perubahan?")) return;
            muat();
        });
        el("kkSimpan")?.addEventListener("click", function () { simpan(this); });
        window.addEventListener("beforeunload", (e) => { if (kotor) { e.preventDefault(); e.returnValue = ""; } });
    });
})();
