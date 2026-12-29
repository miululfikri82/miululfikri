(function () {
    const kotak = document.getElementById("tabFasilitas");
    kotak.innerHTML = `<div class="card p-3 mb-3"><h5 class="fw-bold" id="fasJudul">Tambah Fasilitas</h5>
        <input class="form-control mb-2" id="fasNama" maxlength="80" placeholder="Nama fasilitas">
        <textarea class="form-control mb-2" id="fasKet" maxlength="400" placeholder="Keterangan singkat"></textarea>
        <label class="form-label">Foto (maksimal 6)</label>
        <input type="file" class="form-control mb-2" id="fasFoto" accept="image/*" multiple>
        <textarea class="form-control mb-2" id="fasLink" placeholder="Atau tempel link foto (Facebook, Instagram, Google Foto, dll.), satu link per baris"></textarea>
        <div id="fasLama" class="d-flex flex-wrap gap-2 mb-2"></div>
        <input class="form-control mb-2" id="fasVideo" placeholder="Link video dari mana saja (opsional)">
        <div class="d-flex gap-2"><button class="btn btn-success" id="fasSimpan">Simpan</button><button class="btn btn-light" id="fasBatal">Batal</button></div>
        <div id="fasStatus" class="mt-2"></div></div><div id="fasDaftar"></div>`;
    const $ = (id) => document.getElementById(id);
    let data = [], idUbah = "";
    const status = (t) => { $("fasStatus").textContent = t; };
    function kosongkan() {
        idUbah = "";
        ["fasNama", "fasKet", "fasLink", "fasFoto", "fasVideo"].forEach((i) => { $(i).value = ""; });
        $("fasLama").innerHTML = "";
        $("fasJudul").textContent = "Tambah Fasilitas";
    }
    function muat() {
        fetch(GOOGLE_SCRIPT_URL + "?action=list_fasilitas").then((r) => r.json()).then((d) => {
            data = d;
            $("fasDaftar").innerHTML = d.map((f, i) => `<div data-id="${fasEsc(f.id)}" class="card p-2 mb-2 d-flex flex-row justify-content-between align-items-center"><strong>${fasEsc(f.nama)}</strong><span><button class="btn btn-sm btn-outline-success me-1" data-ubah="${i}">Ubah</button><button class="btn btn-sm btn-outline-danger" data-hapus="${i}">Hapus</button></span></div>`).join("") || "Belum ada fasilitas.";
        }).catch(() => status("Gagal memuat. Pastikan Apps Script sudah di-deploy ulang."));
    }
    function kecilkan(file) {
        return createImageBitmap(file).then((b) => {
            const s = Math.min(1, 1280 / Math.max(b.width, b.height));
            const c = document.createElement("canvas");
            c.width = b.width * s; c.height = b.height * s;
            c.getContext("2d").drawImage(b, 0, 0, c.width, c.height);
            return c.toDataURL("image/jpeg", 0.8).split(",")[1];
        });
    }
    $("fasSimpan").onclick = async () => {
        const video = $("fasVideo").value.trim();
        const link = $("fasLink").value.split(/\s+/).filter(Boolean);
        if (![...link, video].filter(Boolean).every(fasAman)) return status("Link harus diawali http:// atau https://");
        const tombol = $("fasSimpan");
        tombol.disabled = true;
        status("Menyimpan...");
        try {
            const foto = await Promise.all([...$("fasFoto").files].map(kecilkan));
            const buang = [...document.querySelectorAll("#fasLama input:checked")].map((c) => c.value);
            const r = await postAction({ action: "simpan_fasilitas", id: idUbah, nama: $("fasNama").value, keterangan: $("fasKet").value, video, foto, link, buang });
            if (r.result !== "success") status(r.message || "Gagal menyimpan.");
            else { kosongkan(); status("Tersimpan."); muat(); }
        } catch (e) { status("Gagal menyimpan. Periksa koneksi dan file foto."); }
        tombol.disabled = false;
    };
    $("fasBatal").onclick = () => { kosongkan(); status(""); };
    $("fasDaftar").onclick = async (e) => {
        const { ubah, hapus } = e.target.dataset;
        if (ubah !== undefined) {
            const f = data[ubah];
            kosongkan();
            idUbah = f.id; $("fasNama").value = f.nama; $("fasKet").value = f.keterangan; $("fasVideo").value = f.video;
            $("fasJudul").textContent = "Ubah Fasilitas";
            $("fasLama").innerHTML = JSON.parse(f.foto_list || "[]").map((u) => `<label><img src="${fasEsc(fasGambar(u, 160))}" alt="Foto ${fasEsc(f.nama)}" width="80" class="d-block rounded"><input type="checkbox" value="${fasEsc(u)}"> Hapus</label>`).join("");
            kotak.scrollIntoView();
        } else if (hapus !== undefined && confirm("Hapus " + data[hapus].nama + "?")) {
            const r = await postAction({ action: "hapus_fasilitas", id: data[hapus].id });
            status(r.result === "success" ? "Terhapus." : r.message);
            kosongkan(); muat();
        }
    };
    document.querySelector('#adminTabs [data-tab="tabFasilitas"]').addEventListener("click", muat);
})();