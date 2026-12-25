/*=========================================
KELOLA TESTIMONI (admin): moderasi testimoni kiriman publik
Bergantung pada admin.js: ADMIN_PASSWORD, postAction().
Status: Menunggu | Disetujui | Ditolak. Hanya yang Disetujui tampil di Beranda.
=========================================*/
(function () {
    "use strict";

    const STATUS = ["Menunggu", "Disetujui", "Ditolak"];
    const WARNA = { Menunggu: "warning text-dark", Disetujui: "success", Ditolak: "secondary" };
    let data = [];
    let filter = "Menunggu";
    let editId = null;
    let dimuat = false;

    const el = (id) => document.getElementById(id);
    const esc = (s) => String(s === undefined || s === null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
    const tgl = (v) => {
        const d = new Date(v);
        return isNaN(d) ? "" : d.toLocaleString("id-ID", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
    };
    const jumlah = (s) => data.filter((x) => x.status === s).length;

    function lencana() {
        const n = jumlah("Menunggu");
        const b = el("tsBadge");
        if (b) { b.textContent = n; b.style.display = n ? "inline-block" : "none"; }
    }

    function render() {
        lencana();
        el("tsFilter").innerHTML = STATUS.concat(["Semua"]).map((s) => {
            const n = s === "Semua" ? data.length : jumlah(s);
            return `<button type="button" class="btn btn-sm ${filter === s ? "btn-success" : "btn-outline-success"}" data-ts-filter="${s}">${s} (${n})</button>`;
        }).join("");
        const daftar = data.filter((x) => filter === "Semua" || x.status === filter);
        if (!daftar.length) {
            el("tsDaftar").innerHTML = `<div class="text-center text-muted py-4">Tidak ada testimoni ${filter === "Semua" ? "" : "berstatus " + filter.toLowerCase()}.</div>`;
            return;
        }
        el("tsDaftar").innerHTML = daftar.map((x) => {
            const aksi = [
                x.status !== "Disetujui" ? `<button type="button" class="btn btn-sm btn-success" data-ts-aksi="setuju" data-id="${esc(x.id)}"><i class="bi bi-check-lg"></i> Setujui</button>` : "",
                x.status !== "Ditolak" ? `<button type="button" class="btn btn-sm btn-outline-secondary" data-ts-aksi="tolak" data-id="${esc(x.id)}"><i class="bi bi-x-lg"></i> ${x.status === "Disetujui" ? "Tarik dari website" : "Tolak"}</button>` : "",
                `<button type="button" class="btn btn-sm btn-outline-primary" data-ts-aksi="edit" data-id="${esc(x.id)}"><i class="bi bi-pencil"></i> Edit</button>`,
                `<button type="button" class="btn btn-sm btn-outline-danger" data-ts-aksi="hapus" data-id="${esc(x.id)}"><i class="bi bi-trash"></i> Hapus</button>`,
            ].join(" ");
            if (editId === x.id) {
                return `<div class="border rounded-3 p-3 mb-3 bg-light" data-ts-item="${esc(x.id)}">
                    <div class="row g-2">
                        <div class="col-md-6"><label class="form-label small mb-1">Nama</label><input type="text" class="form-control form-control-sm" id="tsEditNama" maxlength="60" value="${esc(x.nama)}"></div>
                        <div class="col-md-6"><label class="form-label small mb-1">Peran</label><input type="text" class="form-control form-control-sm" id="tsEditPeran" maxlength="60" value="${esc(x.peran)}"></div>
                        <div class="col-12"><label class="form-label small mb-1">Isi testimoni (maks 400 karakter)</label><textarea class="form-control form-control-sm" id="tsEditIsi" rows="4" maxlength="400">${esc(x.isi)}</textarea></div>
                    </div>
                    <div class="d-flex gap-2 align-items-center mt-2">
                        <button type="button" class="btn btn-sm btn-success" data-ts-aksi="simpan" data-id="${esc(x.id)}"><i class="bi bi-save"></i> Simpan</button>
                        <button type="button" class="btn btn-sm btn-light" data-ts-aksi="batal">Batal</button>
                        <span class="small" id="tsEditStatus"></span>
                    </div></div>`;
            }
            return `<div class="border rounded-3 p-3 mb-3" data-ts-item="${esc(x.id)}">
                <div class="d-flex flex-wrap justify-content-between gap-2 mb-1">
                    <div><strong>${esc(x.nama)}</strong> <span class="text-muted small">&bull; ${esc(x.peran)}</span></div>
                    <span class="badge bg-${WARNA[x.status] || "secondary"}">${esc(x.status)}</span>
                </div>
                <div class="small text-muted mb-2">${esc(tgl(x.tanggal))}${x.kontak ? " &bull; Kontak: " + esc(x.kontak) : ""}</div>
                <p class="mb-3" style="white-space:pre-line;">${esc(x.isi)}</p>
                <div class="d-flex flex-wrap gap-2">${aksi}</div></div>`;
        }).join("");
    }

    function muat() {
        const st = el("tsStatus");
        st.innerHTML = '<span class="text-muted"><span class="spinner-border spinner-border-sm"></span> Memuat...</span>';
        return postAction({ action: "list_testimoni_admin", kunci: ADMIN_PASSWORD })
            .then((res) => {
                if (!res || res.result !== "success") throw new Error((res && res.message) || "Respons tidak dikenali. Deploy ulang Code.gs terbaru.");
                data = Array.isArray(res.data) ? res.data : [];
                dimuat = true;
                st.innerHTML = "";
                render();
            })
            .catch((err) => { st.innerHTML = `<span class="text-danger"><i class="bi bi-exclamation-triangle-fill"></i> Gagal memuat: ${esc(err.message)}</span>`; });
    }

    function kirim(payload, berhasil) {
        const st = el("tsStatus");
        return postAction(Object.assign({ kunci: ADMIN_PASSWORD }, payload))
            .then((res) => {
                if (!res || res.result !== "success") throw new Error((res && res.message) || "Gagal");
                berhasil();
                render();
            })
            .catch((err) => { st.innerHTML = `<span class="text-danger">Gagal: ${esc(err.message)}</span>`; });
    }

    function cari(id) { return data.find((x) => x.id === id); }

    function klik(e) {
        const f = e.target.closest("[data-ts-filter]");
        if (f) { filter = f.dataset.tsFilter; editId = null; render(); return; }
        const b = e.target.closest("[data-ts-aksi]");
        if (!b) return;
        const id = b.dataset.id;
        const x = id ? cari(id) : null;
        const aksi = b.dataset.tsAksi;
        el("tsStatus").innerHTML = "";
        if (aksi === "setuju" && x) {
            b.disabled = true;
            kirim({ action: "set_status_testimoni", id, status: "Disetujui" }, () => { x.status = "Disetujui"; });
        } else if (aksi === "tolak" && x) {
            b.disabled = true;
            kirim({ action: "set_status_testimoni", id, status: "Ditolak" }, () => { x.status = "Ditolak"; });
        } else if (aksi === "hapus" && x) {
            if (!confirm("Hapus testimoni dari " + x.nama + "? Tindakan ini tidak bisa dibatalkan.")) return;
            b.disabled = true;
            kirim({ action: "delete_testimoni", id }, () => { data = data.filter((d) => d.id !== id); });
        } else if (aksi === "edit" && x) {
            editId = id;
            render();
        } else if (aksi === "batal") {
            editId = null;
            render();
        } else if (aksi === "simpan" && x) {
            const nama = el("tsEditNama").value.trim();
            const peran = el("tsEditPeran").value.trim();
            const isi = el("tsEditIsi").value.trim();
            if (!nama || !isi) { el("tsEditStatus").innerHTML = '<span class="text-danger">Nama dan isi wajib diisi.</span>'; return; }
            b.disabled = true;
            kirim({ action: "update_testimoni", id, nama, peran, isi }, () => { Object.assign(x, { nama, peran, isi }); editId = null; });
        }
    }

    document.addEventListener("DOMContentLoaded", () => {
        el("tsMuat")?.addEventListener("click", () => { editId = null; muat(); });
        el("tabTestimoni")?.addEventListener("click", klik);
        document.querySelector('#adminTabs [data-tab="tabTestimoni"]')?.addEventListener("click", () => { if (!dimuat) muat(); });
        // Muat diam-diam untuk lencana jumlah menunggu, HANYA kalau sudah login.
        window.muatTestimoni = muat;
        if (sessionStorage.getItem("admin_ok") === "1") muat();
    });
})();
