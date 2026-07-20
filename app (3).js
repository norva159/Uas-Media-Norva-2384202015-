/* ============================================================
   RelFun Interactive — app.js
   Menyimpan progres belajar siswa di perangkat masing-masing
   (localStorage). Struktur data disiapkan agar mudah disambungkan
   ke Firebase/backend guru di kemudian hari — cukup ganti fungsi
   loadState() & saveState() dengan pemanggilan API/Firestore.
   ============================================================ */

const RF_KEY = "relfun_v1";

const RF_SECTIONS = [
  { key: "tujuan",     label: "Tujuan Pembelajaran",     href: "tujuan.html",     icon: "🎯" },
  { key: "petakonsep", label: "Peta Konsep",             href: "petakonsep.html", icon: "🧠" },
  { key: "materi",     label: "Materi Pembelajaran",     href: "materi.html",     icon: "📚" },
  { key: "diagram",    label: "Diagram Panah",           href: "diagram.html",    icon: "➡️" },
  { key: "animasi",    label: "Domain Kodomain Range",   href: "animasi.html",    icon: "🎬" },
  { key: "grafik",     label: "Grafik Fungsi",           href: "grafik.html",     icon: "📈" },
  { key: "video",      label: "Video Pembelajaran",      href: "video.html",      icon: "🎥" },
  { key: "latihan",    label: "Latihan Soal",            href: "latihan.html",    icon: "📝" },
  { key: "refleksi",   label: "Refleksi Diri",           href: "refleksi.html",   icon: "💭" },
];

const RF_BADGES = ["Pemula", "Penjelajah Relasi", "Pemecah Kode Fungsi", "Ahli Pemetaan", "Master Fungsi"];

function rfDefaultState() {
  const sections = {};
  RF_SECTIONS.forEach(s => sections[s.key] = false);
  return {
    nama: "Siswa RelFun",
    points: 0,
    sections,
    latihan: { done: false, score: 0, total: 10, answers: {} },
    refleksi: { done: false, answers: {} },
    updatedAt: Date.now(),
  };
}

function rfLoadState() {
  try {
    const raw = localStorage.getItem(RF_KEY);
    if (!raw) return rfDefaultState();
    const parsed = JSON.parse(raw);
    const def = rfDefaultState();
    return { ...def, ...parsed, sections: { ...def.sections, ...(parsed.sections || {}) } };
  } catch (e) {
    return rfDefaultState();
  }
}

function rfSaveState(state) {
  state.updatedAt = Date.now();
  localStorage.setItem(RF_KEY, JSON.stringify(state));
  rfRenderShell();
}

function rfMarkDone(key, points = 10) {
  const state = rfLoadState();
  if (!state.sections[key]) {
    state.sections[key] = true;
    state.points += points;
  }
  rfSaveState(state);
}

function rfProgressPercent(state) {
  const total = RF_SECTIONS.length;
  const done = RF_SECTIONS.filter(s => state.sections[s.key]).length;
  return Math.round((done / total) * 100);
}

function rfComputeLevel(state) {
  const pct = rfProgressPercent(state);
  let level = 1;
  if (pct >= 90) level = 5;
  else if (pct >= 65) level = 4;
  else if (pct >= 40) level = 3;
  else if (pct >= 15) level = 2;
  return { level, badge: RF_BADGES[level - 1], pct };
}

function rfToast(msg) {
  let el = document.querySelector(".toast");
  if (!el) {
    el = document.createElement("div");
    el.className = "toast";
    document.body.appendChild(el);
  }
  el.textContent = msg;
  requestAnimationFrame(() => el.classList.add("show"));
  clearTimeout(el._t);
  el._t = setTimeout(() => el.classList.remove("show"), 2600);
}

function rfRenderShell() {
  const state = rfLoadState();
  const { level, badge, pct } = rfComputeLevel(state);

  const namaEl = document.getElementById("namaSiswa");
  if (namaEl) namaEl.textContent = state.nama;

  const levelEl = document.getElementById("level");
  if (levelEl) levelEl.textContent = level;

  const badgeEl = document.getElementById("badge");
  if (badgeEl) badgeEl.textContent = badge;

  const fillEl = document.getElementById("progressFill");
  if (fillEl) fillEl.style.width = pct + "%";

  const persenEl = document.getElementById("persenProgress");
  if (persenEl) persenEl.textContent = pct + "% selesai";

  const pointsEl = document.getElementById("poinSiswa");
  if (pointsEl) pointsEl.textContent = state.points;

  document.querySelectorAll(".menu-card[data-section]").forEach(card => {
    const key = card.getAttribute("data-section");
    const done = !!state.sections[key];
    card.classList.toggle("done", done);
    const check = card.querySelector(".check");
    if (check) check.textContent = done ? "✓" : "";
  });

  document.querySelectorAll("[data-persen-progress]").forEach(el => el.textContent = pct + "%");
  document.querySelectorAll("[data-total-points]").forEach(el => el.textContent = state.points);
}

function rfEditName() {
  const state = rfLoadState();
  const nama = prompt("Siapa namamu?", state.nama !== "Siswa RelFun" ? state.nama : "");
  if (nama && nama.trim()) {
    state.nama = nama.trim();
    rfSaveState(state);
    rfToast("Nama berhasil disimpan ✨");
  }
}

document.addEventListener("DOMContentLoaded", () => {
  rfRenderShell();
  const editBtn = document.getElementById("editNameBtn");
  if (editBtn) editBtn.addEventListener("click", rfEditName);
});
