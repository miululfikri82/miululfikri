const fasEsc = (s) => String(s || "").replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const fasGambar = (u, w) => {
    const m = String(u).match(/[-\w]{25,}/);
    return m ? `https://drive.google.com/thumbnail?id=${m[0]}&sz=w${w}` : u;
};
const fasYoutube = (u) => (String(u).match(/(?:youtu\.be\/|v=|shorts\/|live\/|embed\/)([\w-]{11})/) || [])[1];

// Menampilkan link foto/video dari mana saja; yang tidak bisa disematkan jadi tombol.
const fasAman = (u) => /^https?:\/\/\S+$/i.test(String(u).trim());
const fasTombol = (u, teks) => `<a href="${fasEsc(u)}" target="_blank" rel="noopener" class="btn btn-outline-success w-100">${teks}</a>`;
const fasBingkai = (src, tinggi) => `<iframe src="${fasEsc(src)}" title="Media fasilitas" loading="lazy" allowfullscreen class="w-100 border-0" style="height:${tinggi}px"></iframe>`;
function fasMedia(u, video, nama) {
    if (!fasAman(u)) return "";
    const teks = video ? "Tonton video" : "Lihat foto";
    let m;
    if (video && (m = fasYoutube(u))) return fasBingkai(`https://www.youtube-nocookie.com/embed/${m}`, 220);
    if ((m = u.match(/instagram\.com\/(?:[\w.]+\/)?(p|reel|tv)\/([\w-]+)/))) return fasBingkai(`https://www.instagram.com/${m[1]}/${m[2]}/embed`, 420);
    if (/(facebook\.com|fb\.watch)\//.test(u)) return fasBingkai(`https://www.facebook.com/plugins/${video ? "video" : "post"}.php?show_text=false&href=${encodeURIComponent(u)}`, video ? 260 : 400) + fasTombol(u, "Buka di Facebook");
    if (video && (m = u.match(/tiktok\.com\/.*video\/(\d+)/))) return fasBingkai(`https://www.tiktok.com/embed/v2/${m[1]}`, 560);
    if (video && (m = u.match(/drive\.google\.com\/(?:file\/d\/|open\?id=)([-\w]+)/))) return fasBingkai(`https://drive.google.com/file/d/${m[1]}/preview`, 220);
    if (video && /\.(mp4|webm)(\?|$)/i.test(u)) return `<video src="${fasEsc(u)}" controls preload="metadata" class="w-100"></video>`;
    if (video || /photos\.app\.goo\.gl|photos\.google\.com/.test(u)) return fasTombol(u, teks);
    const gambar = u.includes("drive.google.com") ? fasGambar(u, 600) : u;
    return `<a href="${fasEsc(u)}" target="_blank" rel="noopener"><img src="${fasEsc(gambar)}" alt="Foto ${fasEsc(nama)}" loading="lazy" referrerpolicy="no-referrer" class="w-100 rounded-3" style="height:200px;object-fit:cover" onerror="this.parentNode.className='btn btn-outline-success w-100';this.parentNode.textContent='Lihat foto'"></a>`;
}
