(function () {
    const URL_API = "https://script.google.com/macros/s/AKfycbxjedZtAtzXnoxqAQ7y4KY8gKa5BjH3cfPMa_otQajEE02gKADm0poUIvA3R1Wol86sXw/exec";
    const wadah = document.getElementById("fasilitasRow");
    if (!wadah) return;
    fetch(URL_API + "?action=list_fasilitas").then((r) => r.json()).then((data) => {
        if (!Array.isArray(data) || !data.length) return;
        wadah.innerHTML = data.map((d) => {
            const foto = JSON.parse(d.foto_list || "[]");
            const yt = fasYoutube(d.video);
            return `<div class="col-lg-4 col-md-6"><div class="card h-100 border-0 shadow-sm p-3">
                <div class="d-flex gap-2 overflow-auto">${foto.map((u) => `<a href="${fasEsc(fasGambar(u, 1600))}" target="_blank" rel="noopener" class="flex-shrink-0 ${foto.length > 1 ? "w-75" : "w-100"}"><img src="${fasEsc(fasGambar(u, 600))}" alt="Foto ${fasEsc(d.nama)}" loading="lazy" class="w-100 rounded-3" style="height:200px;object-fit:cover"></a>`).join("")}</div>
                <h4 class="mt-3">${fasEsc(d.nama)}</h4><p>${fasEsc(d.keterangan)}</p>
                ${yt ? `<div class="ratio ratio-16x9"><iframe src="https://www.youtube-nocookie.com/embed/${yt}" title="Video ${fasEsc(d.nama)}" loading="lazy" allowfullscreen></iframe></div>` : ""}
            </div></div>`;
        }).join("");
        document.getElementById("fasilitasBagian").hidden = false;
    }).catch(() => {});
})();
