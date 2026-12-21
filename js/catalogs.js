/* ============================================================
 * Memento — Stage 2 creative catalogs
 *
 * Static, editor-only content: text presets/fonts, the expanded
 * sticker library (emoji + hand-built SVG decorations), page
 * papers, borders and one-click page presets.
 *
 * Everything here is plain data / pure string builders so the
 * editor controller stays focused on state and interaction.
 * ============================================================ */
(function () {
  'use strict';

  /* ----------------------------------------------------------
   * Text element presets
   * Props are merged onto a new text item in editor.js.
   * ---------------------------------------------------------- */
  var TEXT_FONTS = [
    { id: 'display', label: 'Fraunces · Elegant', stack: '"Fraunces", Georgia, serif' },
    { id: 'hand', label: 'Caveat · Handwritten', stack: '"Caveat", "Comic Sans MS", cursive' },
    { id: 'type', label: 'Special Elite · Typewriter', stack: '"Special Elite", "Courier New", monospace' },
    { id: 'round', label: 'Quicksand · Soft round', stack: '"Quicksand", "Nunito", sans-serif' },
    { id: 'body', label: 'Nunito · Friendly', stack: '"Nunito", "Segoe UI", sans-serif' },
    { id: 'min', label: 'Inter · Clean', stack: '"Inter", "Segoe UI", sans-serif' }
  ];
  var FONT_MAP = {};
  TEXT_FONTS.forEach(function (f) { FONT_MAP[f.id] = f; });

  var TEXT_COLORS = [
    '#48331c', '#7c5536', '#c26b4e', '#a8522d',
    '#8a4b6d', '#e279aa', '#5b6e8c', '#3f6b54',
    '#2b2b2b', '#6b7280', '#b8860b', '#ffffff'
  ];

  var TEXT_PRESETS = [
    {
      id: 'title', label: 'Big title', hint: 'A page headline', icon: 'T',
      text: 'Our Summer Story', font: 'display', fontSize: 52, bold: true, italic: false,
      align: 'center', color: '#48331c', w: 560
    },
    {
      id: 'heading', label: 'Heading', hint: 'Section or place name', icon: 'H',
      text: 'Lisbon, together', font: 'display', fontSize: 36, bold: true, italic: false,
      align: 'left', color: '#9c5a26', w: 420
    },
    {
      id: 'caption', label: 'Caption', hint: 'A short photo caption', icon: 'C',
      text: 'Golden evenings, salty air, the best company.', font: 'round', fontSize: 21,
      bold: false, italic: false, align: 'center', color: '#7c6038', w: 380
    },
    {
      id: 'note', label: 'Memory note', hint: 'A little handwritten memory', icon: 'N',
      text: 'I want to remember this feeling forever — the laughter, the light, and us.',
      font: 'hand', fontSize: 30, bold: false, italic: false, align: 'left',
      color: '#5d4630', w: 360
    },
    {
      id: 'date', label: 'Date / tiny text', hint: 'Dates & decorative labels', icon: 'D',
      text: 'JULY 2026  ·  DAY 12', font: 'type', fontSize: 17, bold: false, italic: false,
      align: 'center', color: '#a8522d', w: 300
    },
    {
      id: 'quote', label: 'Little quote', hint: 'An italic line to treasure', icon: 'Q',
      text: '"Collect moments, not things."', font: 'display', fontSize: 27, bold: false,
      italic: true, align: 'center', color: '#8a4b6d', w: 420
    }
  ];

  /* ----------------------------------------------------------
   * Stickers — emoji categories
   * ---------------------------------------------------------- */
  var STICKER_CATEGORIES = [
    {
      id: 'all', label: 'All', icon: '✦',
      items: null /* filled from every category below */
    },
    {
      id: 'travel', label: 'Travel', icon: '✈️',
      items: ['✈️', '🗺️', '🧭', '🏖️', '🏔️', '⛺', '🧳', '📷', '🚲', '🎡', '🗼', '🎢',
              '🚂', '⛵', '🌅', '🏕️', '🌋', '🗽', '🎫', '🛤️']
    },
    {
      id: 'moments', label: 'Moments', icon: '💌',
      items: ['💌', '📸', '🎀', '🎁', '🎂', '🍰', '🥂', '🍷', '☕', '🫖', '🍓', '🍋',
              '🌮', '🍦', '🎈', '🎉', '🎊', '🪅', '🎄', '🕯️', '📖', '🎵', '🎶', '⭐']
    },
    {
      id: 'nature', label: 'Nature', icon: '🌸',
      items: ['🌸', '🌼', '🌻', '🌹', '🌷', '🪻', '🌿', '🍀', '🍃', '🌱', '🌵', '🌴',
              '🦋', '🐝', '🐞', '🐚', '🍄', '🌙', '☀️', '🌈', '⛅', '❄️', '🔥', '💧']
    },
    {
      id: 'dates', label: 'Dates', icon: '📅',
      items: ['📅', '🗓️', '⏰', '⏳', '🕰️', '⌛', '🔖', '🏷️', '📌', '📍', '✏️', '🖋️',
              '📝', '🗒️', '🗞️', '🔔', '⭐', '✨', '🌟', '💫']
    },
    {
      id: 'hearts', label: 'Hearts', icon: '❤️',
      items: ['❤️', '🧡', '💛', '💚', '💙', '💜', '🤎', '🩷', '🩵', '🖤', '🤍', '💕',
              '💞', '💓', '💗', '💖', '💘', '💝', '💟', '♥️', '😍', '🥰', '😘', '🫶']
    },
    {
      id: 'shapes', label: 'Frames', icon: '🏷️',
      items: ['⭐', '🌟', '✴️', '❇️', '🔆', '💠', '🔶', '🔷', '🟡', '🟠', '🔴', '🩷',
              '🟣', '🔵', '🟢', '🟤', '⚪', '⚫', '🎗️', '🏵️', '💮', '🎴']
    },
    {
      id: 'tape', label: 'Tape & paper', icon: '🎞️',
      deco: true,
      items: ['tapeBlush', 'tapeMint', 'tapeSky', 'tapeKraft', 'tapeLilac',
              'labelCream', 'labelKraft', 'badgeStar', 'burstCoral', 'ribbonPink',
              'frameDoodle', 'frameScallop', 'cornerFlourish', 'paperClip', 'pinRed', 'stampTravel']
    }
  ];

  /* "All" aggregates every emoji sticker (decorations stay in their tab). */
  (function fillAll() {
    var all = [];
    STICKER_CATEGORIES.forEach(function (cat) {
      if (cat.id === 'all' || cat.deco) return;
      cat.items.forEach(function (s) { if (all.indexOf(s) < 0) all.push(s); });
    });
    STICKER_CATEGORIES[0].items = all;
  })();

  /* ----------------------------------------------------------
   * SVG decorations (tape, labels, frames…)
   * Each returns an SVG string using currentColor-friendly,
   * fixed warm palette so they read on every theme.
   * ---------------------------------------------------------- */
  function decoSVG(id) {
    var common = 'xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 60"';
    switch (id) {
      case 'tapeBlush':
        return '<svg ' + common + ' preserveAspectRatio="none">' +
          '<rect x="4" y="10" width="112" height="40" rx="3" fill="#f6b8cf" opacity="0.82"/>' +
          '<g stroke="#ffffff" stroke-width="2" opacity="0.55" stroke-dasharray="5 5">' +
          '<line x1="14" y1="14" x2="14" y2="46"/><line x1="106" y1="14" x2="106" y2="46"/></g>' +
          '<g stroke="#e58aae" stroke-width="1.4" opacity="0.5"><line x1="26" y1="12" x2="26" y2="48"/>' +
          '<line x1="46" y1="12" x2="46" y2="48"/><line x1="66" y1="12" x2="66" y2="48"/>' +
          '<line x1="86" y1="12" x2="86" y2="48"/></g></svg>';
      case 'tapeMint':
        return '<svg ' + common + ' preserveAspectRatio="none">' +
          '<rect x="4" y="10" width="112" height="40" rx="3" fill="#a9d8c2" opacity="0.85"/>' +
          '<g stroke="#ffffff" stroke-width="2" opacity="0.6" stroke-dasharray="5 5">' +
          '<line x1="14" y1="14" x2="14" y2="46"/><line x1="106" y1="14" x2="106" y2="46"/></g>' +
          '<g fill="#7fbfa3" opacity="0.55"><circle cx="34" cy="30" r="3"/><circle cx="60" cy="30" r="3"/><circle cx="86" cy="30" r="3"/></g></svg>';
      case 'tapeSky':
        return '<svg ' + common + ' preserveAspectRatio="none">' +
          '<rect x="4" y="10" width="112" height="40" rx="3" fill="#a9cdf0" opacity="0.85"/>' +
          '<g stroke="#ffffff" stroke-width="2" opacity="0.6" stroke-dasharray="5 5">' +
          '<line x1="14" y1="14" x2="14" y2="46"/><line x1="106" y1="14" x2="106" y2="46"/></g>' +
          '<path d="M24 30 h72" stroke="#7fa9d8" stroke-width="2" stroke-dasharray="7 6" opacity="0.7"/></svg>';
      case 'tapeKraft':
        return '<svg ' + common + ' preserveAspectRatio="none">' +
          '<rect x="4" y="10" width="112" height="40" rx="3" fill="#c9a06a" opacity="0.9"/>' +
          '<g stroke="#8a6234" stroke-width="1.3" opacity="0.4"><path d="M10 20h100M10 30h100M10 40h100"/></g>' +
          '<g stroke="#f3e2c2" stroke-width="2" opacity="0.7" stroke-dasharray="4 5">' +
          '<line x1="14" y1="14" x2="14" y2="46"/><line x1="106" y1="14" x2="106" y2="46"/></g></svg>';
      case 'tapeLilac':
        return '<svg ' + common + ' preserveAspectRatio="none">' +
          '<rect x="4" y="10" width="112" height="40" rx="3" fill="#cdbcf2" opacity="0.85"/>' +
          '<g stroke="#ffffff" stroke-width="2" opacity="0.6" stroke-dasharray="5 5">' +
          '<line x1="14" y1="14" x2="14" y2="46"/><line x1="106" y1="14" x2="106" y2="46"/></g>' +
          '<g stroke="#a48bdd" stroke-width="1.6" opacity="0.6" fill="none"><path d="M24 34 q6 -10 12 0 t12 0 t12 0 t12 0 t12 0"/></g></svg>';

      case 'labelCream':
        return '<svg ' + common + '>' +
          '<path d="M14 12 h80 a6 6 0 0 1 6 6 v24 a6 6 0 0 1 -6 6 H22 l-10 8 v-8 a6 6 0 0 1 -4 -6 V18 a6 6 0 0 1 6 -6 z" ' +
          'fill="#fbf1dc" stroke="#c9a06a" stroke-width="2.4"/>' +
          '<line x1="30" y1="26" x2="90" y2="26" stroke="#d8bd92" stroke-width="3" stroke-linecap="round"/>' +
          '<line x1="30" y1="36" x2="74" y2="36" stroke="#e2cda8" stroke-width="3" stroke-linecap="round"/></svg>';
      case 'labelKraft':
        return '<svg ' + common + '>' +
          '<rect x="10" y="12" width="100" height="36" rx="5" fill="#b98a52" stroke="#8a6234" stroke-width="2.2"/>' +
          '<circle cx="22" cy="30" r="4" fill="#f3e2c2"/>' +
          '<line x1="34" y1="25" x2="100" y2="25" stroke="#f0ddba" stroke-width="3" stroke-linecap="round" opacity="0.85"/>' +
          '<line x1="34" y1="35" x2="84" y2="35" stroke="#f0ddba" stroke-width="3" stroke-linecap="round" opacity="0.6"/></svg>';

      case 'badgeStar':
        return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80">' +
          '<path d="M40 6 l9.5 20.6 22.5 2.6 -16.7 15.3 4.5 22.2 L40 55.8 20.2 66.7 l4.5 -22.2 L8 29.2 l22.5 -2.6 z" ' +
          'fill="#e0a93f" stroke="#b9801f" stroke-width="2.5" stroke-linejoin="round"/>' +
          '<circle cx="40" cy="38" r="9" fill="#fff3d6" opacity="0.9"/></svg>';
      case 'burstCoral':
        return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80">' +
          '<path d="M40 4 l7 15 16 -4 -4 16 15 7 -15 7 4 16 -16 -4 -7 15 -7 -15 -16 4 4 -16 -15 -7 15 -7 -4 -16 16 4 z" ' +
          'fill="#e2725b" stroke="#c0503a" stroke-width="2.2" stroke-linejoin="round"/>' +
          '<text x="40" y="46" text-anchor="middle" font-size="18" font-weight="bold" fill="#fff4ec" font-family="Georgia,serif">YAY</text></svg>';
      case 'ribbonPink':
        return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 60">' +
          '<path d="M8 18 h104 v24 H8 z" fill="#e58ab0"/>' +
          '<path d="M8 18 l-6 12 6 12 z" fill="#c9668f"/><path d="M112 18 l6 12 -6 12 z" fill="#c9668f"/>' +
          '<path d="M30 18 v24 M90 18 v24" stroke="#ffffff" stroke-width="2" opacity="0.5" stroke-dasharray="4 4"/>' +
          '<text x="60" y="36" text-anchor="middle" font-size="15" font-weight="bold" fill="#ffffff" font-family="Quicksand,sans-serif">memory</text></svg>';

      case 'frameDoodle':
        return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" fill="none">' +
          '<rect x="10" y="10" width="100" height="100" rx="10" stroke="#9c5a26" stroke-width="3.5" stroke-dasharray="9 7" stroke-linecap="round"/>' +
          '<path d="M22 22 q-8 2 -8 10 M98 22 q8 2 8 10 M22 98 q-8 -2 -8 -10 M98 98 q8 -2 8 -10" stroke="#c26b4e" stroke-width="3" stroke-linecap="round"/></svg>';
      case 'frameScallop':
        return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" fill="none">' +
          '<rect x="14" y="14" width="92" height="92" rx="6" stroke="#e279aa" stroke-width="3"/>' +
          '<g fill="#ffd9e8" stroke="#e279aa" stroke-width="2.4">' +
          '<circle cx="24" cy="14" r="7"/><circle cx="44" cy="14" r="7"/><circle cx="64" cy="14" r="7"/><circle cx="84" cy="14" r="7"/><circle cx="100" cy="14" r="7"/>' +
          '<circle cx="24" cy="106" r="7"/><circle cx="44" cy="106" r="7"/><circle cx="64" cy="106" r="7"/><circle cx="84" cy="106" r="7"/><circle cx="100" cy="106" r="7"/>' +
          '<circle cx="14" cy="34" r="7"/><circle cx="14" cy="54" r="7"/><circle cx="14" cy="74" r="7"/><circle cx="14" cy="92" r="7"/>' +
          '<circle cx="106" cy="34" r="7"/><circle cx="106" cy="54" r="7"/><circle cx="106" cy="74" r="7"/><circle cx="106" cy="92" r="7"/></g></svg>';
      case 'cornerFlourish':
        return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" fill="none">' +
          '<path d="M8 60 C 8 28, 28 8, 60 8" stroke="#7fa074" stroke-width="4" stroke-linecap="round"/>' +
          '<path d="M20 52 C 20 34, 34 20, 52 20" stroke="#a9c69d" stroke-width="3" stroke-linecap="round"/>' +
          '<path d="M40 12 c6 8 2 18 -8 20 c10 4 20 -2 22 -12 c-4 2 -9 0 -14 -8z" fill="#9cbe8f"/>' +
          '<circle cx="14" cy="66" r="4" fill="#e58ab0"/></svg>';
      case 'paperClip':
        return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 120" fill="none">' +
          '<path d="M38 14 C 24 14 16 24 16 38 v52 c0 12 8 20 19 20 c11 0 19 -8 19 -20 V34 c0 -9 -6 -15 -14 -15 c-8 0 -14 6 -14 15 v50 c0 5 3 8 7 8 c4 0 7 -3 7 -8 V40" ' +
          'stroke="#8fa3b8" stroke-width="7" stroke-linecap="round"/></svg>';
      case 'pinRed':
        return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 80">' +
          '<circle cx="30" cy="24" r="17" fill="#d2573f" stroke="#a83a26" stroke-width="2.5"/>' +
          '<circle cx="24" cy="18" r="5" fill="#f0a48f" opacity="0.9"/>' +
          '<path d="M26 38 L30 74 L34 38 z" fill="#9aa0a6" stroke="#6b7280" stroke-width="1.6" stroke-linejoin="round"/></svg>';
      case 'stampTravel':
        return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">' +
          '<rect x="10" y="10" width="100" height="100" rx="8" fill="none" stroke="#9c5a26" stroke-width="3" stroke-dasharray="6 5"/>' +
          '<circle cx="60" cy="52" r="24" fill="none" stroke="#c26b4e" stroke-width="3"/>' +
          '<path d="M44 56 l12 -12 7 7 6 -6 9 11" fill="none" stroke="#9c5a26" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>' +
          '<text x="60" y="94" text-anchor="middle" font-size="13" font-weight="bold" letter-spacing="2" fill="#9c5a26" font-family="Special Elite,monospace">VOYAGE</text></svg>';
      default:
        return '';
    }
  }

  function decoLabel(id) {
    var map = {
      tapeBlush: 'Blush tape', tapeMint: 'Mint tape', tapeSky: 'Sky tape',
      tapeKraft: 'Kraft tape', tapeLilac: 'Lilac tape',
      labelCream: 'Cream label', labelKraft: 'Kraft label',
      badgeStar: 'Star badge', burstCoral: 'Yay burst', ribbonPink: 'Pink ribbon',
      frameDoodle: 'Doodle frame', frameScallop: 'Scallop frame',
      cornerFlourish: 'Flourish', paperClip: 'Paper clip', pinRed: 'Red pin',
      stampTravel: 'Travel stamp'
    };
    return map[id] || id;
  }

  /* ----------------------------------------------------------
   * Page papers (textures implemented in editor.css via
   * [data-paper="…"]) — metadata drives the picker UI.
   * ---------------------------------------------------------- */
  var PAPER_TEXTURES = [
    { id: 'theme', name: 'Theme paper', swatch: 'linear-gradient(150deg,#f1e0b6,#e4cb97)' },
    { id: 'cream', name: 'Cream card', swatch: '#fbf3e2' },
    { id: 'kraft', name: 'Kraft', swatch: 'linear-gradient(150deg,#d3b183,#bd945f)' },
    { id: 'linen', name: 'Linen', swatch: 'repeating-linear-gradient(45deg,#f4ead6 0 3px,#efe2c8 3px 6px)' },
    { id: 'dots', name: 'Soft dots', swatch: 'radial-gradient(#e9b9cf 2.4px,#fff6fa 2.6px)' },
    { id: 'grid', name: 'Grid notes', swatch: 'repeating-linear-gradient(0deg,transparent 0 15px,#cfe0f2 15px 16px),repeating-linear-gradient(90deg,transparent 0 15px,#cfe0f2 15px 16px),#fbfdff' },
    { id: 'ruled', name: 'Ruled lines', swatch: 'repeating-linear-gradient(0deg,transparent 0 21px,#a9cdf0 21px 22px),#fffdf6' },
    { id: 'blush', name: 'Blush wash', swatch: 'radial-gradient(circle at 20% 15%,#ffd9e8,#fff4f9 70%)' },
    { id: 'sky', name: 'Sky wash', swatch: 'radial-gradient(circle at 80% 10%,#cfe6ff,#f4faff 70%)' },
    { id: 'mint', name: 'Mint wash', swatch: 'radial-gradient(circle at 25% 85%,#d3ead9,#f6fdf8 70%)' },
    { id: 'lavender', name: 'Lavender', swatch: 'radial-gradient(circle at 75% 80%,#e6dcff,#faf7ff 70%)' },
    { id: 'charcoal', name: 'Charcoal', swatch: 'linear-gradient(150deg,#3a3a40,#26262b)' }
  ];

  var BORDER_STYLES = [
    { id: 'none', name: 'None' },
    { id: 'double', name: 'Classic double' },
    { id: 'dashed', name: 'Craft dashed' },
    { id: 'solid', name: 'Fine frame' },
    { id: 'doodle', name: 'Doodle dots' },
    { id: 'corners', name: 'Corner marks' },
    { id: 'tape', name: 'Tape corners' }
  ];

  var PAGE_PRESETS = [
    { id: 'classic', name: 'Classic album', paper: 'theme', border: 'double' },
    { id: 'journal', name: 'Travel journal', paper: 'kraft', border: 'dashed' },
    { id: 'soft', name: 'Soft memories', paper: 'dots', border: 'corners' },
    { id: 'minimal', name: 'Minimal frame', paper: 'cream', border: 'solid' },
    { id: 'notes', name: 'Grid notes', paper: 'grid', border: 'none' },
    { id: 'dream', name: 'Pastel dream', paper: 'lavender', border: 'doodle' }
  ];

  window.MementoCatalogs = {
    TEXT_FONTS: TEXT_FONTS,
    FONT_MAP: FONT_MAP,
    TEXT_COLORS: TEXT_COLORS,
    TEXT_PRESETS: TEXT_PRESETS,
    STICKER_CATEGORIES: STICKER_CATEGORIES,
    PAPER_TEXTURES: PAPER_TEXTURES,
    BORDER_STYLES: BORDER_STYLES,
    PAGE_PRESETS: PAGE_PRESETS,
    decoSVG: decoSVG,
    decoLabel: decoLabel
  };
})();
