const fasEsc = (s) => String(s || "").replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const fasGambar = (u, w) => {
    const m = String(u).match(/[-\w]{25,}/);
    return m ? `https://drive.google.com/thumbnail?id=${m[0]}&sz=w${w}` : u;
};
const fasYoutube = (u) => (String(u).match(/(?:youtu\.be\/|v=|shorts\/|live\/|embed\/)([\w-]{11})/) || [])[1];
