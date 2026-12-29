// Tombol naik/turun untuk paket biaya, persyaratan, prestasi, dan fasilitas
(function () {
  const root = document.getElementById("adminContent");
  const daftar = { biaya: "#biayaList", persyaratan: "#persyaratanList", prestasi: "#prestasiBody", fasilitas: "#fasDaftar" };
  const timer = {};
  const items = (jenis) => [...root.querySelectorAll(daftar[jenis] + " > [data-id]")];

  function simpan(jenis) {
    clearTimeout(timer[jenis]);
    timer[jenis] = setTimeout(() => {
      postAction({ action: "atur_urutan", kunci: ADMIN_PASSWORD, jenis, mode: "manual", ids: items(jenis).map((x) => x.dataset.id) })
        .then((res) => {
          if (!res || res.result !== "success") throw new Error((res && res.message) || "Gagal menyimpan urutan.");
          if (jenis === "prestasi") muatPrestasi();
        })
        .catch((err) => alert(err.message + " Pastikan Apps Script sudah di-deploy ulang, lalu muat ulang halaman."));
    }, 900);
  }

  function pasang() {
    // saat prestasi difilter, urutan tidak boleh diubah (hanya sebagian data yang tampil)
    const filter = document.getElementById("prestasiFilterJenis");
    Object.keys(daftar).forEach((jenis) => {
      if (jenis === "prestasi" && filter && filter.value) return;
      items(jenis).forEach((el) => {
        if (el.querySelector(".adm-urut")) return;
        const box = document.createElement(el.tagName === "TR" ? "td" : "div");
        box.className = "adm-urut";
        box.innerHTML = '<button type="button" class="btn btn-sm btn-outline-secondary" data-arah="-1" aria-label="Naikkan">&uarr;</button> <button type="button" class="btn btn-sm btn-outline-secondary" data-arah="1" aria-label="Turunkan">&darr;</button>';
        el.append(box);
      });
    });
    const th = root.querySelector("#prestasiBody")?.closest("table")?.querySelector("thead tr");
    if (th && !th.querySelector(".adm-th")) th.insertAdjacentHTML("beforeend", '<th class="adm-th">Urutan</th>');
  }

  root.addEventListener("click", (e) => {
    const btn = e.target.closest(".adm-urut button");
    if (!btn) return;
    const el = btn.closest("[data-id]");
    const jenis = Object.keys(daftar).find((j) => el.parentElement.matches(daftar[j]));
    const naik = btn.dataset.arah === "-1";
    const lain = naik ? el.previousElementSibling : el.nextElementSibling;
    if (!jenis || !lain) return;
    naik ? lain.before(el) : lain.after(el);
    btn.focus();
    simpan(jenis);
  });

  new MutationObserver(pasang).observe(root, { childList: true, subtree: true });
  pasang();
})();
