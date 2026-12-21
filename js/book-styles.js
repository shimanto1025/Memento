/* ============================================================
 * Memento — Stage 3 shared book-page styles
 *
 * Canonical, dependency-free CSS for rendering one 960×640
 * scrapbook page (.paper and every item on it) OUTSIDE the
 * editor: the dedicated reader, the offscreen PDF render host
 * and the self-contained exported HTML book all embed this
 * exact string so pages look identical everywhere.
 *
 * It consolidates the paper / item / texture / border rules
 * from themes.css + editor.css (editor-only chrome omitted).
 * ============================================================ */
(function () {
  'use strict';

  var PAGE_CSS = `
:root {
  --font-display: "Fraunces", Georgia, "Times New Roman", serif;
  --font-body: "Nunito", "Segoe UI", system-ui, -apple-system, sans-serif;
  --font-hand: "Caveat", "Comic Sans MS", cursive;
  --font-type: "Special Elite", "Courier New", monospace;
  --font-min: "Inter", "Segoe UI", system-ui, sans-serif;
  --font-round: "Quicksand", "Nunito", "Segoe UI", sans-serif;
  --ink: #3d3126;
  --ink-soft: #806f5c;
  --ink-faint: #ab9a85;
  --line: #e9dcc6;
  --line-strong: #d9c6a6;
  --shadow-xs: 0 1px 2px rgba(84, 58, 30, 0.08);
}
.mb-page-root, .mb-page-root * { box-sizing: border-box; }
.mb-page-root { margin: 0; }

/* ---------------- Theme tokens ---------------- */
[data-theme="vintage"] {
  --t-paper: #f1e0b6;
  --t-paper-2: #e4cb97;
  --t-ink: #48331c;
  --t-ink-soft: #7c6038;
  --t-accent: #9c5a26;
  --t-accent-2: #c08a3e;
  --t-accent-soft: rgba(156, 90, 38, 0.15);
  --t-frame: #fbf2de;
  --t-radius: 7px;
  --t-faint: rgba(72, 51, 28, 0.45);
  --t-font-title: "Special Elite", "Fraunces", Georgia, serif;
  --t-font-body: "Special Elite", "Nunito", "Courier New", monospace;
  --t-cover-ink: #48331c;
}
[data-theme="minimal"] {
  --t-paper: #fdfdfc;
  --t-paper-2: #f0f0ec;
  --t-ink: #202124;
  --t-ink-soft: #6b7280;
  --t-accent: #1f2937;
  --t-accent-2: #9aa0a6;
  --t-accent-soft: rgba(31, 41, 55, 0.07);
  --t-frame: #ffffff;
  --t-radius: 4px;
  --t-faint: rgba(32, 33, 36, 0.38);
  --t-font-title: "Inter", "Segoe UI", system-ui, sans-serif;
  --t-font-body: "Inter", "Segoe UI", system-ui, sans-serif;
  --t-cover-ink: #1f2937;
}
[data-theme="pastel"] {
  --t-paper: #fff8fc;
  --t-paper-2: #e8f3ff;
  --t-ink: #604d6b;
  --t-ink-soft: #94809e;
  --t-accent: #e279aa;
  --t-accent-2: #7fb2e5;
  --t-accent-soft: rgba(226, 121, 170, 0.16);
  --t-frame: #ffffff;
  --t-radius: 22px;
  --t-faint: rgba(96, 77, 107, 0.42);
  --t-font-title: "Quicksand", "Nunito", "Segoe UI", sans-serif;
  --t-font-body: "Quicksand", "Nunito", "Segoe UI", sans-serif;
  --t-cover-ink: #8a4b6d;
}

/* ---------------- The 960×640 paper ---------------- */
.paper {
  position: relative;
  width: 960px;
  height: 640px;
  overflow: hidden;
  outline: none;
  font-family: var(--t-font-body);
  color: var(--t-ink);
  background: var(--t-paper);
  border-radius: var(--t-radius);
  margin: 0;
  flex: none;
}
.paper-inner { position: absolute; inset: 0; z-index: 1; }

.paper[data-theme="vintage"] {
  border: 1px solid rgba(96, 64, 26, 0.4);
  background-image:
    radial-gradient(ellipse at 16% 10%, rgba(122, 82, 32, 0.13), transparent 52%),
    radial-gradient(ellipse at 86% 90%, rgba(110, 72, 26, 0.16), transparent 55%),
    radial-gradient(circle at 72% 18%, rgba(255, 250, 234, 0.55), transparent 42%),
    radial-gradient(circle at 30% 82%, rgba(150, 104, 44, 0.10), transparent 45%);
  box-shadow:
    inset 0 0 70px rgba(120, 78, 28, 0.16),
    0 2px 5px rgba(66, 42, 16, 0.18),
    0 30px 60px -20px rgba(66, 42, 16, 0.5);
}
.paper[data-theme="vintage"] .paper-grain {
  position: absolute;
  inset: 0;
  z-index: 4;
  pointer-events: none;
  opacity: 0.42;
  mix-blend-mode: multiply;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='220' height='220'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.75' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.5'/%3E%3C/svg%3E");
}
.paper[data-theme="minimal"] {
  border: 1px solid #e6e6e1;
  box-shadow:
    0 1px 2px rgba(15, 15, 15, 0.05),
    0 34px 64px -34px rgba(20, 20, 20, 0.4);
}
.paper[data-theme="minimal"] .paper-rule {
  position: absolute;
  inset: 28px;
  border: 1px solid #efefeb;
  pointer-events: none;
  z-index: 0;
}
.paper[data-theme="pastel"] {
  border: 1px solid rgba(255, 255, 255, 0.9);
  background-image:
    radial-gradient(420px 300px at 8% 0%, rgba(255, 214, 232, 0.65), transparent 62%),
    radial-gradient(460px 340px at 100% 100%, rgba(201, 228, 255, 0.7), transparent 62%),
    radial-gradient(380px 280px at 96% 4%, rgba(231, 220, 255, 0.6), transparent 60%),
    radial-gradient(300px 240px at 4% 100%, rgba(214, 244, 226, 0.5), transparent 60%);
  box-shadow:
    0 2px 6px rgba(150, 100, 160, 0.10),
    0 34px 70px -28px rgba(150, 100, 180, 0.45);
}

/* ---------------- Items ---------------- */
.scrap-item {
  position: absolute;
  user-select: none;
  -webkit-user-select: none;
}
.photo-item .photo-frame { position: relative; background: var(--t-frame); border-radius: calc(var(--t-radius) + 2px); }
.photo-item img {
  display: block;
  width: 100%;
  height: auto;
  pointer-events: none;
  -webkit-user-drag: none;
  user-select: none;
}
.paper[data-theme="vintage"] .photo-item .photo-frame {
  padding: 11px 11px 38px;
  border: 1px solid rgba(96, 64, 26, 0.22);
  box-shadow:
    0 2px 4px rgba(66, 42, 16, 0.25),
    0 16px 30px -12px rgba(66, 42, 16, 0.55);
}
.paper[data-theme="vintage"] .photo-item img {
  filter: sepia(0.24) saturate(0.9) contrast(0.99) brightness(1.01);
  border-radius: 2px;
}
.paper[data-theme="minimal"] .photo-item .photo-frame {
  padding: 0;
  overflow: hidden;
  border: 1px solid rgba(17, 17, 17, 0.12);
  box-shadow: 0 12px 28px -14px rgba(15, 15, 15, 0.45);
}
.paper[data-theme="minimal"] .photo-item img { border-radius: 0; }
.paper[data-theme="pastel"] .photo-item .photo-frame {
  padding: 9px 9px 12px;
  border-radius: 20px;
  box-shadow:
    0 3px 8px rgba(190, 120, 160, 0.16),
    0 18px 36px -14px rgba(150, 100, 180, 0.45);
}
.paper[data-theme="pastel"] .photo-item img { border-radius: 13px; }

.text-item { min-width: 46px; min-height: 26px; }
.text-item .text-body {
  position: relative;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
  word-break: break-word;
  line-height: 1.34;
  border-radius: 5px;
}

.sticker-item {
  line-height: 1;
  display: grid;
  place-items: center;
  filter: drop-shadow(0 7px 9px rgba(60, 40, 18, 0.28));
}
.sticker-item > span { display: block; line-height: 1; }
.sticker-item .sticker-deco { display: inline-block; line-height: 0; }
.sticker-item .sticker-deco svg { display: block; width: 100%; height: auto; }
.sticker-item .sticker-img { display: block; border-radius: 7px; }
.sticker-item .sticker-emoji.sticker-word {
  font-family: var(--font-hand);
  font-weight: 700;
  line-height: 1.15;
  white-space: nowrap;
  color: var(--ink);
  background: rgba(255, 253, 247, 0.94);
  border: 1.5px solid var(--line-strong);
  border-radius: 12px;
  padding: 5px 13px;
  box-shadow: 0 7px 16px -10px rgba(60, 40, 18, 0.6);
}

/* ---------------- Paper textures ---------------- */
.paper[data-paper="cream"] { background-color: #fbf3e2; background-image: none; }
.paper[data-paper="kraft"] {
  background-color: #d3b183;
  background-image:
    radial-gradient(ellipse at 14% 8%, rgba(110, 74, 30, 0.16), transparent 55%),
    radial-gradient(ellipse at 88% 92%, rgba(104, 68, 26, 0.18), transparent 55%),
    repeating-linear-gradient(93deg, rgba(120, 82, 40, 0.06) 0 2px, transparent 2px 9px),
    repeating-linear-gradient(4deg, rgba(255, 240, 214, 0.05) 0 1px, transparent 1px 7px);
}
.paper[data-paper="linen"] {
  background-color: #f1e6d0;
  background-image:
    repeating-linear-gradient(45deg, rgba(255, 255, 255, 0.30) 0 2px, transparent 2px 4px),
    repeating-linear-gradient(-45deg, rgba(120, 90, 50, 0.07) 0 2px, transparent 2px 4px);
}
.paper[data-paper="dots"] {
  background-color: #fff6fa;
  background-image: radial-gradient(#e9b9cf 2.6px, transparent 2.9px);
  background-size: 27px 27px;
  background-position: 6px 6px;
}
.paper[data-paper="grid"] {
  background-color: #fbfdff;
  background-image:
    repeating-linear-gradient(0deg, transparent 0 23px, rgba(110, 155, 210, 0.34) 23px 24px),
    repeating-linear-gradient(90deg, transparent 0 23px, rgba(110, 155, 210, 0.34) 23px 24px);
}
.paper[data-paper="ruled"] {
  background-color: #fffdf6;
  background-image:
    linear-gradient(90deg, transparent 62px, rgba(226, 114, 91, 0.40) 62px 64px, transparent 64px),
    repeating-linear-gradient(0deg, transparent 0 31px, rgba(110, 155, 210, 0.45) 31px 32px);
}
.paper[data-paper="blush"] {
  background-color: #fff4f9;
  background-image:
    radial-gradient(circle at 18% 12%, #ffd9e8 0, rgba(255, 217, 232, 0) 55%),
    radial-gradient(circle at 86% 92%, #ffe9f3 0, rgba(255, 233, 243, 0) 60%);
}
.paper[data-paper="sky"] {
  background-color: #f4faff;
  background-image:
    radial-gradient(circle at 82% 8%, #cfe6ff 0, rgba(207, 230, 255, 0) 55%),
    radial-gradient(circle at 10% 95%, #e2f0ff 0, rgba(226, 240, 255, 0) 58%);
}
.paper[data-paper="mint"] {
  background-color: #f6fdf8;
  background-image:
    radial-gradient(circle at 22% 88%, #d3ead9 0, rgba(211, 234, 217, 0) 58%),
    radial-gradient(circle at 88% 10%, #e4f5e9 0, rgba(228, 245, 233, 0) 55%);
}
.paper[data-paper="lavender"] {
  background-color: #faf7ff;
  background-image:
    radial-gradient(circle at 75% 82%, #e6dcff 0, rgba(230, 220, 255, 0) 58%),
    radial-gradient(circle at 12% 12%, #f0e9ff 0, rgba(240, 233, 255, 0) 55%);
}
.paper[data-paper="charcoal"] {
  background-color: #2b2b30;
  background-image:
    radial-gradient(ellipse at 20% 10%, rgba(255, 255, 255, 0.07), transparent 55%),
    linear-gradient(150deg, #3a3a40, #26262b);
}
.paper[data-paper="solid"] { background-image: none; }

/* ---------------- Decorative borders ---------------- */
.paper-border-layer { position: absolute; inset: 0; z-index: 0; pointer-events: none; }
.pb-fill { position: absolute; pointer-events: none; }
.pb-double {
  inset: 15px;
  border: 3px solid var(--pb-color, #9c5a26);
  border-radius: 4px;
  outline: 1.6px solid var(--pb-color, #9c5a26);
  outline-offset: 5px;
}
.pb-dashed { inset: 18px; border: 3px dashed var(--pb-color, #9c5a26); border-radius: 8px; }
.pb-solid { inset: 22px; border: 2px solid var(--pb-color, #9c5a26); border-radius: 3px; }
.pb-svg { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; }
.pb-tape {
  position: absolute;
  width: 118px;
  height: 59px;
  pointer-events: none;
  filter: drop-shadow(0 4px 6px rgba(60, 40, 18, 0.28));
}
.pb-tape svg { width: 100%; height: 100%; display: block; }
.pb-tape.tl { top: 12px; left: 20px; transform: rotate(-36deg); }
.pb-tape.tr { top: 12px; right: 20px; transform: rotate(36deg); }
.pb-tape.bl { bottom: 12px; left: 20px; transform: rotate(36deg); }
.pb-tape.br { bottom: 12px; right: 20px; transform: rotate(-36deg); }

/* ---------------- Missing-media placeholders ---------------- */
.photo-item .photo-frame.is-missing {
  display: flex;
  align-items: stretch;
  justify-content: center;
  min-width: 190px;
}
.photo-item .photo-frame.is-missing > img { display: none; }
.media-missing-note {
  flex: 1 1 auto;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 9px;
  width: 100%;
  min-height: 168px;
  aspect-ratio: 4 / 3;
  border-radius: 9px;
  border: 2px dashed var(--line-strong, #d8c3a2);
  background: repeating-linear-gradient(-45deg, rgba(124, 85, 54, 0.055) 0 10px, rgba(255, 255, 255, 0.4) 10px 20px);
  color: var(--ink-faint, #9a8568);
  text-align: center;
  padding: 14px;
}
.media-missing-note svg { width: 34px; height: 34px; flex: none; opacity: 0.8; }
.media-missing-note small {
  font-family: var(--font-body);
  font-size: 12px;
  font-weight: 800;
  letter-spacing: 0.03em;
}
.paper[data-theme="minimal"] .media-missing-note { border-radius: 5px; }
.paper[data-paper="charcoal"] .media-missing-note {
  border-color: rgba(255, 255, 255, 0.35);
  color: rgba(255, 255, 255, 0.72);
  background: repeating-linear-gradient(-45deg, rgba(255, 255, 255, 0.05) 0 10px, rgba(255, 255, 255, 0.02) 10px 20px);
}
.sticker-item.is-missing-media .sticker-img { display: none; }
.sticker-missing {
  width: 56px;
  height: 56px;
  display: grid;
  place-items: center;
  font-size: 25px;
  line-height: 1;
  border-radius: 14px;
  border: 2px dashed var(--line-strong, #d8c3a2);
  background: rgba(255, 253, 247, 0.92);
  box-shadow: var(--shadow-xs);
}

/* ---------------- Cover art boards (PDF / export) ---------------- */
.mb-cover-board {
  position: relative;
  width: 960px;
  height: 640px;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  padding: 70px 90px;
  background-color: var(--cover-color, #e3cfa3);
  color: var(--t-cover-ink, #48331c);
  font-family: var(--t-font-title, var(--font-display));
}
.mb-cover-board[data-theme="vintage"] {
  background-image:
    radial-gradient(ellipse at 18% 12%, rgba(122, 82, 32, 0.16), transparent 55%),
    radial-gradient(ellipse at 85% 90%, rgba(110, 72, 26, 0.18), transparent 55%);
}
.mb-cover-board[data-theme="pastel"] {
  background-image:
    radial-gradient(360px 240px at 10% 0%, rgba(255, 255, 255, 0.55), transparent 60%),
    radial-gradient(380px 260px at 100% 100%, rgba(201, 228, 255, 0.55), transparent 60%);
}
.mb-cover-board > img.mb-cover-photo {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.mb-cover-board .mb-cover-scrim {
  position: absolute;
  inset: 0;
  background: linear-gradient(180deg, rgba(30, 20, 10, 0.08), rgba(30, 20, 10, 0.34));
}
.mb-cover-board .mb-cover-inner { position: relative; z-index: 2; max-width: 760px; }
.mb-cover-board .mb-cover-kicker {
  font-family: var(--font-body);
  font-size: 17px;
  font-weight: 900;
  letter-spacing: 0.42em;
  text-transform: uppercase;
  opacity: 0.72;
  margin-bottom: 26px;
  padding-left: 0.42em;
}
.mb-cover-board .mb-cover-title {
  font-size: 76px;
  font-weight: 700;
  line-height: 1.06;
  letter-spacing: 0.01em;
  text-wrap: balance;
  margin: 0 0 24px;
  text-shadow: 0 2px 18px rgba(255, 246, 226, 0.35);
  word-break: break-word;
}
.mb-cover-board.has-image .mb-cover-title { color: #fff8ec; text-shadow: 0 3px 22px rgba(20, 12, 4, 0.65); }
.mb-cover-board .mb-cover-rule {
  width: 118px; height: 3px; margin: 0 auto 22px; border-radius: 3px;
  background: currentColor; opacity: 0.55;
}
.mb-cover-board .mb-cover-sub {
  font-family: var(--font-body);
  font-size: 19px;
  font-weight: 700;
  line-height: 1.6;
  opacity: 0.82;
  max-width: 560px;
  margin: 0 auto;
}
.mb-cover-board.has-image .mb-cover-sub { color: #fdf3e4; opacity: 0.92; }
.mb-cover-board .mb-cover-frame {
  position: absolute;
  inset: 34px;
  border: 2px solid currentColor;
  opacity: 0.4;
  border-radius: 10px;
  pointer-events: none;
  z-index: 1;
}
.mb-cover-board[data-theme="vintage"] .mb-cover-frame { border-style: dashed; }
.mb-back-board .mb-cover-title { font-size: 54px; }
.mb-back-mark { font-size: 46px; margin-bottom: 18px; opacity: 0.85; }
`;

  /* Minimal base reset used inside the standalone exported book. */
  var EXPORT_BASE_CSS = `
*, *::before, *::after { box-sizing: border-box; }
html, body { margin: 0; padding: 0; }
body {
  font-family: "Nunito", "Segoe UI", system-ui, -apple-system, sans-serif;
  color: #3d3126;
  background:
    radial-gradient(1100px 700px at 50% -10%, rgba(224, 164, 110, 0.20), transparent 60%),
    linear-gradient(165deg, #4a3826 0%, #33261a 55%, #241a11 100%);
  min-height: 100vh;
  -webkit-font-smoothing: antialiased;
}
img { max-width: 100%; }
button { font-family: inherit; }
[hidden] { display: none !important; }
`;

  window.MementoBookCSS = {
    page: PAGE_CSS,
    exportBase: EXPORT_BASE_CSS
  };
})();
