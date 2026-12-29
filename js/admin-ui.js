// Perapian tampilan admin: sidebar, judul halaman, tabel kartu di HP
(function () {
  const root = document.getElementById("adminContent");
  const tabs = document.getElementById("adminTabs");
  if (!root || !tabs) return;
  const icons = { tabPpdb: "person-check", tabPengaturan: "sliders", tabBerita: "newspaper", tabPengumuman: "megaphone", tabGaleri: "images", tabTestimoni: "chat-quote", tabFasilitas: "building", tabEkskul: "trophy", tabPrestasi: "award", tabGuru: "people", tabKonten: "file-earmark-text", tabWebSettings: "gear" };
  const groups = [["Pendaftaran", ["tabPpdb", "tabPengaturan"]], ["Publikasi", ["tabBerita", "tabPengumuman", "tabGaleri", "tabTestimoni"]], ["Data madrasah", ["tabGuru", "tabEkskul", "tabPrestasi", "tabFasilitas"]], ["Website", ["tabKonten", "tabWebSettings"]]];
  const el = (tag, cls, html) => Object.assign(document.createElement(tag), { className: cls, innerHTML: html || "" });

  const oldHead = root.firstElementChild;
  const side = el("aside", "adm-side", '<div class="adm-brand"><img src="assets/img/logo.png" alt="">Admin MI Ulul Fikri</div>');
  side.id = "admSide";
  groups.forEach(([name, ids]) => {
    tabs.append(el("li", "nav-group", name));
    ids.forEach((id) => {
      const btn = tabs.querySelector(`[data-tab="${id}"]`);
      if (!btn) return;
      btn.type = "button";
      btn.insertAdjacentHTML("afterbegin", `<i class="bi bi-${icons[id]}" aria-hidden="true"></i>`);
      tabs.append(btn.parentElement);
    });
  });
  side.append(tabs);

  const top = el("header", "adm-top", '<button type="button" class="btn btn-outline-success adm-menu" aria-label="Buka menu" aria-controls="admSide" aria-expanded="false"><i class="bi bi-list"></i></button><h1></h1><a href="index.html" class="btn btn-outline-secondary btn-sm adm-web" aria-label="Lihat website"><i class="bi bi-box-arrow-up-right"></i> <span>Lihat website</span></a>');
  const shade = el("div", "adm-shade");
  oldHead.remove();
  root.prepend(side, shade, top);

  const menu = top.querySelector(".adm-menu");
  const toggle = (open) => { root.classList.toggle("adm-open", open); menu.setAttribute("aria-expanded", open); };
  menu.onclick = () => toggle(true);
  shade.onclick = () => toggle(false);
  document.addEventListener("keydown", (e) => e.key === "Escape" && toggle(false));

  const setTitle = (btn) => {
    top.querySelector("h1").textContent = [...btn.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join("").trim();
  };
  tabs.addEventListener("click", (e) => {
    const btn = e.target.closest(".nav-link");
    if (!btn) return;
    setTitle(btn); toggle(false); window.scrollTo(0, 0);
  });
  setTitle(tabs.querySelector(".nav-link.active"));

  // Beri label tiap sel dari judul kolom
  const label = () => root.querySelectorAll(".table-responsive table").forEach((t) => {
    const heads = [...t.querySelectorAll("thead th")].map((th) => th.textContent.trim());
    if (!heads.length) return;
    t.classList.add("adm-cards");
    t.querySelectorAll("tbody tr").forEach((tr) => [...tr.children].forEach((td, i) => {
      if (td.colSpan === 1 && heads[i]) td.dataset.label = heads[i];
    }));
  });
  label();
  new MutationObserver(label).observe(root, { childList: true, subtree: true });
})();
