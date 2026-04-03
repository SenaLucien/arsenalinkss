/* ============================================================
   ARSENA BIO — script.js
   ============================================================ */

"use strict";

// ─── STATE ────────────────────────────────────────────────────
const state = {
  username: "arsena",
  name: "Arsena Luciendra",
  bio: "",
  photoSrc: "",         // base64 or URL
  bgSrc: "",            // base64 or URL
  theme: "dark-neon",
  links: []
};

// ─── DOM REFS ─────────────────────────────────────────────────
const $ = id => document.getElementById(id);
const inpUsername   = $("inp-username");
const inpName       = $("inp-name");
const inpBio        = $("inp-bio");
const inpPhotoUrl   = $("inp-photo-url");
const inpPhotoFile  = $("inp-photo-file");
const photoWrap     = $("photo-preview-wrap");
const photoImg      = $("photo-preview-img");
const removePhoto   = $("remove-photo");
const inpBgUrl      = $("inp-bg-url");
const inpBgFile     = $("inp-bg-file");
const linksContainer = $("links-container");
const addLinkBtn    = $("add-link-btn");
const btnDownload   = $("btn-download");
const deploySection = $("deploy-section");
const deployFilename = $("deploy-filename");
const btnDeploy     = $("btn-deploy");
const btnExport     = $("btn-export-json");
const inpImport     = $("inp-import-json");
const btnReset      = $("btn-reset");
const previewFrame  = $("preview-frame");
const filenamePreview = $("filename-preview");

// ─── PLATFORM ICONS ──────────────────────────────────────────
const PLATFORM_MAP = [
  { match: /instagram\.com/i,  icon: "📸", label: "Instagram" },
  { match: /tiktok\.com/i,     icon: "🎵", label: "TikTok" },
  { match: /youtube\.com|youtu\.be/i, icon: "▶️", label: "YouTube" },
  { match: /twitter\.com|x\.com/i, icon: "𝕏", label: "X / Twitter" },
  { match: /facebook\.com/i,   icon: "🔵", label: "Facebook" },
  { match: /github\.com/i,     icon: "🐙", label: "GitHub" },
  { match: /linkedin\.com/i,   icon: "💼", label: "LinkedIn" },
  { match: /discord\.gg|discord\.com/i, icon: "🎮", label: "Discord" },
  { match: /t\.me|telegram/i,  icon: "✈️", label: "Telegram" },
  { match: /wa\.me|whatsapp/i, icon: "💬", label: "WhatsApp" },
  { match: /shopee/i,          icon: "🛒", label: "Shopee" },
  { match: /tokopedia/i,       icon: "🏪", label: "Tokopedia" },
  { match: /spotify\.com/i,    icon: "🎧", label: "Spotify" },
  { match: /mailto:/i,         icon: "📧", label: "Email" },
];

function detectPlatform(url) {
  for (const p of PLATFORM_MAP) {
    if (p.match.test(url)) return { icon: p.icon, label: p.label };
  }
  return { icon: "🔗", label: "Link" };
}

// ─── SANITIZE USERNAME ────────────────────────────────────────
function sanitizeUsername(raw) {
  return raw.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9_\-]/g, "").slice(0, 30) || "bio";
}

// ─── UPDATE FILENAME PREVIEW ─────────────────────────────────
function updateFilenamePreview() {
  const u = sanitizeUsername(state.username);
  filenamePreview.textContent = u + ".html";
  deployFilename.textContent = u + ".html";
}

// ─── LINKS ────────────────────────────────────────────────────
let linkIdCounter = 0;

function addLink(data = {}) {
  const id = ++linkIdCounter;
  const linkObj = {
    id,
    label: data.label || "",
    url: data.url || "",
    icon: data.icon || "🔗"
  };
  state.links.push(linkObj);
  renderLinkItem(linkObj);
  renderPreview();
}

function renderLinkItem(linkObj) {
  const div = document.createElement("div");
  div.className = "link-item";
  div.dataset.id = linkObj.id;

  div.innerHTML = `
    <div class="link-item-top">
      <div class="link-icon-preview" data-id="${linkObj.id}">${linkObj.icon}</div>
      <input type="text" placeholder="Label (contoh: Instagram)" value="${esc(linkObj.label)}" data-field="label" data-id="${linkObj.id}" />
      <input type="url" placeholder="https://..." value="${esc(linkObj.url)}" data-field="url" data-id="${linkObj.id}" />
      <button class="link-delete" data-id="${linkObj.id}" title="Hapus">✕</button>
    </div>
  `;
  linksContainer.appendChild(div);

  // Input events
  div.querySelectorAll("input").forEach(inp => {
    inp.addEventListener("input", e => {
      const id = parseInt(e.target.dataset.id);
      const field = e.target.dataset.field;
      const link = state.links.find(l => l.id === id);
      if (!link) return;
      link[field] = e.target.value;
      if (field === "url") {
        const { icon } = detectPlatform(e.target.value);
        link.icon = icon;
        div.querySelector(`.link-icon-preview[data-id="${id}"]`).textContent = icon;
      }
      renderPreview();
    });
  });

  // Delete
  div.querySelector(".link-delete").addEventListener("click", e => {
    const id = parseInt(e.target.dataset.id);
    state.links = state.links.filter(l => l.id !== id);
    div.remove();
    renderPreview();
  });
}

// ─── THEME CONFIGS ────────────────────────────────────────────
const THEMES = {
  "dark-neon": {
    bg: "#080a0e",
    card: "rgba(13,15,20,0.85)",
    text: "#e8eaf0",
    sub: "#7c84a0",
    accent: "#7c6dfa",
    accentGlow: "rgba(124,109,250,0.3)",
    btnBg: "linear-gradient(135deg, #7c6dfa, #5b52e8)",
    btnText: "#ffffff",
    border: "rgba(255,255,255,0.08)",
    avatarBorder: "#7c6dfa",
    photoFilter: ""
  },
  "clean-minimal": {
    bg: "#f5f5f5",
    card: "rgba(255,255,255,0.9)",
    text: "#111111",
    sub: "#666666",
    accent: "#111111",
    accentGlow: "rgba(0,0,0,0.1)",
    btnBg: "#111111",
    btnText: "#ffffff",
    border: "rgba(0,0,0,0.1)",
    avatarBorder: "#111111",
    photoFilter: ""
  },
  "gold-luxury": {
    bg: "#07060a",
    card: "rgba(12,10,6,0.9)",
    text: "#f5e6c5",
    sub: "#9a7d4a",
    accent: "#d4a843",
    accentGlow: "rgba(212,168,67,0.3)",
    btnBg: "linear-gradient(135deg, #d4a843, #8b6914)",
    btnText: "#07060a",
    border: "rgba(212,168,67,0.15)",
    avatarBorder: "#d4a843",
    photoFilter: "sepia(0.2)"
  }
};

// ─── GENERATE HTML ────────────────────────────────────────────
function generateHTML(forDownload = false) {
  const t = THEMES[state.theme] || THEMES["dark-neon"];
  const username = sanitizeUsername(state.username) || "bio";
  const name = state.name || "Nama Kamu";
  const bio = state.bio || "";
  const photo = state.photoSrc;
  const bg = state.bgSrc;

  const linksHTML = state.links.filter(l => l.url).map(l => `
    <a href="${esc(l.url)}" target="_blank" rel="noopener" class="link-btn">
      <span class="link-btn-icon">${l.icon || "🔗"}</span>
      <span class="link-btn-label">${esc(l.label || l.url)}</span>
      <span class="link-btn-arrow">→</span>
    </a>`).join("\n");

  const bgStyle = bg
    ? `background: url('${bg}') center/cover no-repeat; background-attachment: fixed;`
    : `background: ${t.bg};`;

  const overlayStyle = bg
    ? `background: linear-gradient(to bottom, rgba(0,0,0,0.5) 0%, rgba(0,0,0,0.7) 100%);`
    : "";

  const avatarHTML = photo
    ? `<img src="${photo}" alt="${esc(name)}" class="avatar" />`
    : `<div class="avatar avatar-placeholder">${(name[0] || "A").toUpperCase()}</div>`;

  return `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${esc(name)} — Link Bio</title>
  <meta name="description" content="${esc(bio)}" />
  <meta property="og:title" content="${esc(name)}" />
  <meta property="og:description" content="${esc(bio)}" />
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link href="https://fonts.googleapis.com/css2?family=Syne:wght@400;600;700;800&family=DM+Sans:wght@300;400;500&display=swap" rel="stylesheet">
  <style>
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
    html { scroll-behavior: smooth; }
    body {
      font-family: 'DM Sans', sans-serif;
      min-height: 100vh;
      ${bgStyle}
      color: ${t.text};
      display: flex; flex-direction: column; align-items: center;
    }
    .page-overlay {
      position: fixed; inset: 0; z-index: 0;
      ${overlayStyle}
      pointer-events: none;
    }
    .container {
      position: relative; z-index: 1;
      width: 100%; max-width: 480px;
      margin: 0 auto; padding: 48px 20px 80px;
      display: flex; flex-direction: column; align-items: center;
      gap: 0;
    }
    .avatar {
      width: 90px; height: 90px; border-radius: 50%; object-fit: cover;
      border: 2px solid ${t.avatarBorder};
      box-shadow: 0 0 24px ${t.accentGlow};
      margin-bottom: 16px;
      filter: ${t.photoFilter || ""};
      animation: fadeUp 0.6s ease;
    }
    .avatar-placeholder {
      width: 90px; height: 90px; border-radius: 50%;
      background: ${t.card}; border: 2px solid ${t.avatarBorder};
      display: flex; align-items: center; justify-content: center;
      font-family: 'Syne', sans-serif; font-size: 32px; font-weight: 800;
      color: ${t.accent}; margin-bottom: 16px;
      box-shadow: 0 0 24px ${t.accentGlow};
      animation: fadeUp 0.6s ease;
    }
    .profile-name {
      font-family: 'Syne', sans-serif; font-size: 22px; font-weight: 800;
      color: ${t.text}; text-align: center; margin-bottom: 8px;
      letter-spacing: -0.02em;
      animation: fadeUp 0.6s 0.1s ease both;
    }
    .profile-bio {
      font-size: 13px; color: ${t.sub}; text-align: center;
      line-height: 1.5; margin-bottom: 32px; max-width: 300px;
      animation: fadeUp 0.6s 0.15s ease both;
    }
    .links-list {
      width: 100%; display: flex; flex-direction: column; gap: 10px;
    }
    .link-btn {
      display: flex; align-items: center; gap: 12px;
      background: ${t.card}; border: 1px solid ${t.border};
      border-radius: 12px; padding: 14px 18px;
      text-decoration: none; color: ${t.text};
      font-size: 14px; font-weight: 500;
      backdrop-filter: blur(10px);
      transition: transform 0.2s ease, box-shadow 0.2s ease, border-color 0.2s ease;
      animation: fadeUp 0.5s ease both;
    }
    .link-btn:hover {
      transform: translateY(-2px);
      box-shadow: 0 8px 24px ${t.accentGlow};
      border-color: ${t.accent};
    }
    .link-btn:active { transform: translateY(0); }
    .link-btn-icon { font-size: 18px; flex-shrink: 0; }
    .link-btn-label { flex: 1; }
    .link-btn-arrow { color: ${t.sub}; font-size: 12px; transition: transform 0.2s; }
    .link-btn:hover .link-btn-arrow { transform: translateX(3px); color: ${t.accent}; }
    .footer {
      margin-top: 48px; text-align: center;
      font-size: 11px; color: ${t.sub}; opacity: 0.6;
      letter-spacing: 0.05em;
    }
    .footer a { color: ${t.sub}; text-decoration: none; }
    @keyframes fadeUp {
      from { opacity: 0; transform: translateY(16px); }
      to   { opacity: 1; transform: translateY(0); }
    }
    ${state.links.filter(l => l.url).map((_, i) =>
      `.links-list .link-btn:nth-child(${i + 1}) { animation-delay: ${0.2 + i * 0.07}s; }`
    ).join("\n    ")}
  </style>
</head>
<body>
  <div class="page-overlay"></div>
  <div class="container">
    ${avatarHTML}
    <div class="profile-name">${esc(name)}</div>
    ${bio ? `<div class="profile-bio">${esc(bio)}</div>` : '<div class="profile-bio"></div>'}
    <div class="links-list">
      ${linksHTML || '<p style="color:' + t.sub + ';font-size:13px;text-align:center;opacity:0.5;">Belum ada link.</p>'}
    </div>
    <div class="footer">
      &copy; 2026 Powered by <a href="https://arsena.web.id" style="color:${t.sub};opacity:0.6;text-decoration:none;">arsena</a> link costum &mdash; all right
    </div>
  </div>
</body>
</html>`;
}

// ─── ESCAPE HTML ─────────────────────────────────────────────
function esc(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

// ─── RENDER PREVIEW ──────────────────────────────────────────
function renderPreview() {
  previewFrame.innerHTML = generateHTML(false);
}

// ─── DOWNLOAD HTML ────────────────────────────────────────────
function downloadHTML() {
  if (!state.name.trim()) {
    showToast("⚠️", "Isi nama dulu ya!", "error");
    return;
  }
  const html = generateHTML(true);
  const username = sanitizeUsername(state.username) || "bio";
  const blob = new Blob([html], { type: "text/html;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = `${username}.html`;
  document.body.appendChild(a); a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);

  showToast("✅", `${username}.html berhasil didownload!`, "success");

  // Show deploy section
  deploySection.classList.add("visible");
  deploySection.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

// ─── EXPORT JSON ─────────────────────────────────────────────
function exportJSON() {
  const data = {
    username: state.username,
    name: state.name,
    bio: state.bio,
    photoSrc: state.photoSrc,
    bgSrc: state.bgSrc,
    theme: state.theme,
    links: state.links.map(l => ({ label: l.label, url: l.url, icon: l.icon }))
  };
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = `${sanitizeUsername(state.username) || "bio"}-config.json`;
  document.body.appendChild(a); a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  showToast("📦", "Config JSON diekspor!", "success");
}

// ─── IMPORT JSON ─────────────────────────────────────────────
function importJSON(file) {
  const reader = new FileReader();
  reader.onload = e => {
    try {
      const data = JSON.parse(e.target.result);
      state.username = data.username || "";
      state.name = data.name || "";
      state.bio = data.bio || "";
      state.photoSrc = data.photoSrc || "";
      state.bgSrc = data.bgSrc || "";
      state.theme = data.theme || "dark-neon";
      state.links = [];

      inpUsername.value = state.username;
      inpName.value = state.name;
      inpBio.value = state.bio;
      inpPhotoUrl.value = "";
      inpBgUrl.value = "";

      // Set theme radio
      document.querySelectorAll('input[name="theme"]').forEach(r => {
        r.checked = r.value === state.theme;
      });
      document.querySelectorAll(".theme-opt").forEach(o => {
        o.classList.toggle("active", o.dataset.theme === state.theme);
      });

      // Photo preview
      if (state.photoSrc) {
        photoImg.src = state.photoSrc;
        photoWrap.style.display = "inline-flex";
      } else {
        photoWrap.style.display = "none";
      }

      // Reload links
      linksContainer.innerHTML = "";
      linkIdCounter = 0;
      (data.links || []).forEach(l => addLink(l));

      updateFilenamePreview();
      renderPreview();
      showToast("📥", "Config berhasil diimport!", "success");
    } catch (err) {
      showToast("❌", "File JSON tidak valid.", "error");
    }
  };
  reader.readAsText(file);
}

// ─── RESET ────────────────────────────────────────────────────
function resetAll() {
  if (!confirm("Reset semua data? Aksi ini tidak bisa dibatalkan.")) return;
  state.username = ""; state.name = ""; state.bio = "";
  state.photoSrc = ""; state.bgSrc = ""; state.theme = "dark-neon";
  state.links = [];

  inpUsername.value = ""; inpName.value = ""; inpBio.value = "";
  inpPhotoUrl.value = ""; inpBgUrl.value = "";
  photoWrap.style.display = "none";
  linksContainer.innerHTML = "";
  linkIdCounter = 0;

  document.querySelector('input[name="theme"][value="dark-neon"]').checked = true;
  deploySection.classList.remove("visible");
  updateFilenamePreview();
  renderPreview();
  showToast("🔄", "Form berhasil direset.", "success");
}

// ─── TOAST ────────────────────────────────────────────────────
function showToast(icon, msg, type = "success") {
  const container = $("toast-container");
  const el = document.createElement("div");
  el.className = `toast ${type}`;
  el.innerHTML = `<span class="toast-icon">${icon}</span><span>${msg}</span>`;
  container.appendChild(el);
  setTimeout(() => {
    el.classList.add("out");
    el.addEventListener("animationend", () => el.remove());
  }, 3000);
}

// ─── FILE TO BASE64 ───────────────────────────────────────────
function fileToBase64(file) {
  return new Promise((res, rej) => {
    const r = new FileReader();
    r.onload = e => res(e.target.result);
    r.onerror = rej;
    r.readAsDataURL(file);
  });
}

// ─── EVENT LISTENERS ─────────────────────────────────────────

// Username
inpUsername.addEventListener("input", e => {
  state.username = e.target.value;
  updateFilenamePreview();
  renderPreview();
});

// Name
inpName.addEventListener("input", e => {
  state.name = e.target.value;
  renderPreview();
});

// Bio
inpBio.addEventListener("input", e => {
  state.bio = e.target.value;
  renderPreview();
});

// Photo URL
inpPhotoUrl.addEventListener("input", e => {
  const url = e.target.value.trim();
  if (url) {
    state.photoSrc = url;
    photoImg.src = url;
    photoWrap.style.display = "inline-flex";
  } else {
    state.photoSrc = "";
    photoWrap.style.display = "none";
  }
  renderPreview();
});

// Photo file upload
inpPhotoFile.addEventListener("change", async e => {
  const file = e.target.files[0];
  if (!file) return;
  try {
    const b64 = await fileToBase64(file);
    state.photoSrc = b64;
    photoImg.src = b64;
    inpPhotoUrl.value = "";
    photoWrap.style.display = "inline-flex";
    renderPreview();
  } catch { showToast("❌", "Gagal upload foto.", "error"); }
});

// Remove photo
removePhoto.addEventListener("click", () => {
  state.photoSrc = "";
  inpPhotoUrl.value = "";
  photoImg.src = "";
  photoWrap.style.display = "none";
  renderPreview();
});

// BG URL
inpBgUrl.addEventListener("input", e => {
  state.bgSrc = e.target.value.trim();
  renderPreview();
});

// BG file
inpBgFile.addEventListener("change", async e => {
  const file = e.target.files[0];
  if (!file) return;
  try {
    const b64 = await fileToBase64(file);
    state.bgSrc = b64;
    inpBgUrl.value = "";
    renderPreview();
    showToast("🖼️", "Background berhasil dipasang!", "success");
  } catch { showToast("❌", "Gagal upload background.", "error"); }
});

// Theme
document.querySelectorAll('input[name="theme"]').forEach(r => {
  r.addEventListener("change", e => {
    state.theme = e.target.value;
    renderPreview();
  });
});

// Add link
addLinkBtn.addEventListener("click", () => {
  addLink();
  showToast("🔗", "Link baru ditambahkan!", "success");
});

// Download
btnDownload.addEventListener("click", downloadHTML);

// Deploy
btnDeploy.addEventListener("click", () => {
  window.open("https://arsen-deploy-vercel.vercel.app/", "_blank");
});

// Export JSON
btnExport.addEventListener("click", exportJSON);

// Import JSON
inpImport.addEventListener("change", e => {
  const file = e.target.files[0];
  if (file) importJSON(file);
  e.target.value = "";
});

// Reset
btnReset.addEventListener("click", resetAll);

// ─── INITIAL RENDER ───────────────────────────────────────────
function init() {
  // Pre-fill demo data
  state.username = "arsena";
  state.name = "Arsena Luciendra";
  state.bio = "Developer · Creator · Bot Maker 🤖";
  state.theme = "dark-neon";

  inpUsername.value = state.username;
  inpName.value = state.name;
  inpBio.value = state.bio;

  // Demo links
  addLink({ label: "WhatsApp Bot", url: "https://wa.me/", icon: "💬" });
  addLink({ label: "GitHub", url: "https://github.com/", icon: "🐙" });
  addLink({ label: "Instagram", url: "https://instagram.com/", icon: "📸" });

  updateFilenamePreview();
  renderPreview();
}

init();
