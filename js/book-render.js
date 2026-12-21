/* ============================================================
 * Memento — Stage 3 shared read-only book renderer
 *
 * Single source of truth for painting an album's pages outside
 * the editor: the dedicated reader, the offscreen PDF render
 * pipeline and the standalone HTML exporter all use this module.
 *
 * It reproduces the exact DOM structure / classes / inline
 * geometry produced by editor.js (paper, border layer, sorted
 * items, theme photo frames, text bodies, sticker variants)
 * but intentionally renders NO selection chrome / handles /
 * guides / empty hints.
 * ============================================================ */
(function () {
  'use strict';

  var Store = window.MementoStore;
  var Images = window.MementoImages;
  var Catalogs = window.MementoCatalogs;
  var UI = window.MementoUI;
  var uid = window.MementoUID;
  var I18n = window.MementoI18n;

  function i18n(key, vars, fallback) {
    return I18n ? I18n.t(key, vars, fallback) : (fallback != null ? fallback : key);
  }

  var PAGE_W = 960;
  var PAGE_H = 640;

  var THEME_BORDER = { vintage: '#9c5a26', minimal: '#374151', pastel: '#e279aa' };

  /* Wide decorations keep their native 120×60-ish ratio; square
   * ones scale around a roughly square box. (Mirrors editor.js.) */
  var WIDE_DECO = {
    tapeBlush: 1, tapeMint: 1, tapeSky: 1, tapeKraft: 1, tapeLilac: 1,
    labelCream: 1, labelKraft: 1, ribbonPink: 1
  };

  var MISSING_PHOTO_SVG =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">' +
    '<rect x="3" y="4.5" width="18" height="15" rx="2.5"/><circle cx="8.7" cy="9.7" r="1.7"/>' +
    '<path d="m4.5 17.2 4.4-4.2a2 2 0 0 1 2.7-.1l4.6 4.3 1.8-1.7a2 2 0 0 1 2.8.1l1 1.1"/></svg>';

  function esc(value) {
    return UI && UI.escapeHTML ? UI.escapeHTML(value) : String(value == null ? '' : value);
  }

  /* ----------------------------------------------------------
   * Backward-compatible normalization (same defaults the editor
   * applies) so Stage 1 albums render correctly everywhere.
   * ---------------------------------------------------------- */
  function normalizeAlbum(data) {
    if (!data || typeof data !== 'object') return data;
    if (!Array.isArray(data.pages) || !data.pages.length) {
      data.pages = [{ id: uid ? uid('pg') : 'pg_' + Date.now(), items: [] }];
    }
    data.pages.forEach(function (p) {
      if (!p.id) p.id = uid ? uid('pg') : 'pg_' + Date.now() + Math.random().toString(36).slice(2, 7);
      if (!Array.isArray(p.items)) p.items = [];
      if (!p.bg || typeof p.bg !== 'object') p.bg = { kind: 'theme' };
      if (!p.border || typeof p.border !== 'object') p.border = { id: 'none', color: null };
      p.items.forEach(function (it) {
        if (typeof it.locked !== 'boolean') it.locked = false;
        if (it.type === 'text') {
          if (!Catalogs.FONT_MAP[it.font]) it.font = 'display';
          if (typeof it.fontSize !== 'number') it.fontSize = 30;
          if (typeof it.w !== 'number') it.w = 380;
          if (!it.align) it.align = 'left';
          if (!it.color) it.color = '#48331c';
          it.text = it.text || '';
        }
      });
    });
    if (!Array.isArray(data.images)) data.images = [];
    if (!data.cover || typeof data.cover !== 'object') {
      data.cover = {
        type: 'color',
        color: UI.THEME_MAP[data.theme] ? UI.THEME_MAP[data.theme].defaultCover : '#e3cfa3',
        imageId: null
      };
    }
    if (!UI.THEME_MAP[data.theme]) data.theme = 'vintage';
    return data;
  }

  function textBodyStyle(item) {
    var f = Catalogs.FONT_MAP[item.font] || Catalogs.FONT_MAP.display;
    /* The stack contains double-quoted family names and this string is
     * injected into a double-quoted style="..." attribute, so normalize
     * inner quotes to single quotes to avoid terminating the attribute. */
    var stack = String(f.stack || 'inherit').replace(/"/g, "'");
    return 'font-family:' + stack + ';' +
      'font-size:' + item.fontSize + 'px;' +
      'font-weight:' + (item.bold ? '700' : '400') + ';' +
      'font-style:' + (item.italic ? 'italic' : 'normal') + ';' +
      'color:' + item.color + ';' +
      'text-align:' + item.align + ';';
  }

  function decoWidth(item) {
    return item.size * (WIDE_DECO[item.deco] ? 2.25 : 1.25);
  }

  /* ----------------------------------------------------------
   * Border layer markup (mirrors renderBorderLayer in editor.js)
   * ---------------------------------------------------------- */
  function borderHTML(page, theme) {
    var border = page.border || { id: 'none', color: null };
    var id = border.id || 'none';
    if (id === 'none') return '';
    var c = border.color || THEME_BORDER[theme] || THEME_BORDER.vintage;
    if (id === 'double') return '<span class="pb-fill pb-double" style="border-color:' + c + '"></span>';
    if (id === 'dashed') return '<span class="pb-fill pb-dashed" style="border-color:' + c + '"></span>';
    if (id === 'solid') return '<span class="pb-fill pb-solid" style="border-color:' + c + '"></span>';
    if (id === 'doodle') {
      return '<svg class="pb-svg" viewBox="0 0 960 640" preserveAspectRatio="none" aria-hidden="true">' +
        '<rect x="26" y="26" width="908" height="588" rx="30" fill="none" stroke="' + c + '" stroke-width="5" stroke-linecap="round" stroke-dasharray="1 17"/>' +
        '<path d="M64 70 l7 15 16 2 -12 11 3 16 -14 -8 -14 8 3 -16 -12 -11 16 -2 z" fill="' + c + '" opacity="0.85"/>' +
        '<path d="M896 570 l5 11 12 2 -9 8 2 12 -10 -6 -10 6 2 -12 -9 -8 12 -2 z" fill="' + c + '" opacity="0.7"/>' +
        '</svg>';
    }
    if (id === 'corners') {
      return '<svg class="pb-svg" viewBox="0 0 960 640" fill="none" aria-hidden="true">' +
        '<g stroke="' + c + '" stroke-width="6" stroke-linecap="round">' +
        '<path d="M46 96 V58 a12 12 0 0 1 12 -12 h38"/>' +
        '<path d="M864 46 h38 a12 12 0 0 1 12 12 v38"/>' +
        '<path d="M914 544 v38 a12 12 0 0 1 -12 12 h-38"/>' +
        '<path d="M96 594 H58 a12 12 0 0 1 -12 -12 v-38"/>' +
        '</g>' +
        '<circle cx="60" cy="60" r="5" fill="' + c + '"/><circle cx="900" cy="60" r="5" fill="' + c + '"/>' +
        '<circle cx="900" cy="580" r="5" fill="' + c + '"/><circle cx="60" cy="580" r="5" fill="' + c + '"/>' +
        '</svg>';
    }
    if (id === 'tape') {
      return '<span class="pb-tape tl">' + Catalogs.decoSVG('tapeBlush') + '</span>' +
        '<span class="pb-tape tr">' + Catalogs.decoSVG('tapeSky') + '</span>' +
        '<span class="pb-tape bl">' + Catalogs.decoSVG('tapeMint') + '</span>' +
        '<span class="pb-tape br">' + Catalogs.decoSVG('tapeLilac') + '</span>';
    }
    return '';
  }

  /* ----------------------------------------------------------
   * One item's markup (mirrors renderItemEl, minus chrome)
   * ---------------------------------------------------------- */
  function itemHTML(item) {
    var typeClass = item.type === 'sticker' ? 'sticker-item' : item.type === 'text' ? 'text-item' : 'photo-item';
    var widthCss = (item.type === 'photo' || item.type === 'text') ? 'width:' + item.w + 'px;' : '';
    var style = 'left:' + item.x + 'px;top:' + item.y + 'px;z-index:' + (item.z || 1) + ';' +
      widthCss + 'transform:translate(-50%,-50%) rotate(' + (item.rot || 0) + 'deg);';
    var html = '<div class="scrap-item ' + typeClass + '" data-id="' + esc(item.id) + '" style="' + style + '">';

    if (item.type === 'photo') {
      html += '<div class="photo-frame"><img alt="" draggable="false" data-mb-image="' + esc(item.imageId || '') + '"/></div>';
    } else if (item.type === 'text') {
      html += '<div class="text-body" style="' + textBodyStyle(item) + '">' + esc(item.text || '') + '</div>';
    } else if (item.deco) {
      html += '<span class="sticker-deco" style="width:' + decoWidth(item) + 'px">' + Catalogs.decoSVG(item.deco) + '</span>';
    } else if (item.imageId) {
      html += '<img class="sticker-img" alt="' + i18n('book.customStickerAlt') + '" draggable="false" style="width:' + item.size + 'px" data-mb-image="' + esc(item.imageId) + '"/>';
    } else {
      var asWord = item.emoji && !/\p{Extended_Pictographic}/u.test(item.emoji);
      html += '<span class="sticker-emoji' + (asWord ? ' sticker-word' : '') + '" style="font-size:' + item.size + 'px">' + esc(item.emoji) + '</span>';
    }
    html += '</div>';
    return html;
  }

  /* ----------------------------------------------------------
   * Full page markup
   * ---------------------------------------------------------- */
  function pagePaperAttrs(page, album) {
    var bg = page.bg || { kind: 'theme' };
    var paperId = 'theme';
    var bgStyle = '';
    if (bg.kind === 'paper') paperId = bg.id;
    else if (bg.kind === 'color' && bg.color) { paperId = 'solid'; bgStyle = 'background-color:' + bg.color + ';'; }
    var border = page.border || { id: 'none', color: null };
    var c = border.color || THEME_BORDER[album.theme] || THEME_BORDER.vintage;
    return 'data-theme="' + esc(album.theme) + '" data-paper="' + esc(paperId) +
      '" data-border="' + esc(border.id || 'none') + '" style="--pb-color:' + c + ';' + bgStyle + '"';
  }

  function pageHTML(page, album) {
    var items = (page.items || []).slice().sort(function (a, b) { return (a.z || 0) - (b.z || 0); });
    return '<section class="paper mb-page-paper" ' + pagePaperAttrs(page, album) + ' aria-label="' + i18n('book.pageAria') + '">' +
      '<div class="paper-border-layer" aria-hidden="true">' + borderHTML(page, album.theme) + '</div>' +
      '<div class="paper-rule" aria-hidden="true"></div>' +
      '<div class="paper-inner">' + items.map(itemHTML).join('') + '</div>' +
      '<div class="paper-grain" aria-hidden="true"></div>' +
      '</section>';
  }

  /* ----------------------------------------------------------
   * Cover / back boards at the same 960×640 design size
   * (used by PDF export and HTML serialization)
   * ---------------------------------------------------------- */
  function coverBoardHTML(album, kind) {
    var cover = album.cover || {};
    var theme = UI.THEME_MAP[album.theme] || UI.THEME_MAP.vintage;
    var color = cover.color || theme.defaultCover;
    var isImage = kind === 'front' && cover.type === 'image' && cover.imageId;
    var dateLabel = album.updatedAt ? UI.formatDate(album.updatedAt) : '';

    if (kind === 'back') {
      return '<section class="mb-cover-board mb-back-board" data-theme="' + esc(album.theme) +
        '" style="--cover-color:' + color + '">' +
        '<span class="mb-cover-frame" aria-hidden="true"></span>' +
        '<div class="mb-cover-inner">' +
          '<div class="mb-back-mark" aria-hidden="true">✦</div>' +
          '<h2 class="mb-cover-title">' + i18n('book.theEnd') + '</h2>' +
          '<div class="mb-cover-rule" aria-hidden="true"></div>' +
          '<p class="mb-cover-sub">' + esc(album.title || i18n('book.untitled')) +
            (dateLabel ? ' &nbsp;·&nbsp; ' + esc(dateLabel) : '') + '</p>' +
        '</div></section>';
    }

    return '<section class="mb-cover-board mb-front-board' + (isImage ? ' has-image' : '') +
      '" data-theme="' + esc(album.theme) + '" style="--cover-color:' + color + '">' +
      (isImage ? '<img class="mb-cover-photo" alt="" data-mb-image="' + esc(cover.imageId) + '"/><div class="mb-cover-scrim" aria-hidden="true"></div>' : '') +
      '<span class="mb-cover-frame" aria-hidden="true"></span>' +
      '<div class="mb-cover-inner">' +
        '<div class="mb-cover-kicker">' + i18n('book.memoryBook') + '</div>' +
        '<h2 class="mb-cover-title">' + esc(album.title || i18n('book.untitled')) + '</h2>' +
        '<div class="mb-cover-rule" aria-hidden="true"></div>' +
        '<p class="mb-cover-sub">' + esc(album.description || (dateLabel ? i18n('book.coverSubDate', { date: dateLabel }) : i18n('book.coverSubFallback'))) + '</p>' +
      '</div></section>';
  }

  /* ----------------------------------------------------------
   * Missing-media placeholder (mirrors editor.markMediaMissing)
   * ---------------------------------------------------------- */
  function markMissing(img, id) {
    if (!img || img.dataset.mbMissing) return;
    img.dataset.mbMissing = '1';
    var itemEl = img.closest('.scrap-item');
    if (img.classList.contains('sticker-img')) {
      if (itemEl) {
        itemEl.classList.add('is-missing-media');
        if (!itemEl.querySelector('.sticker-missing')) {
          var ph = document.createElement('span');
          ph.className = 'sticker-missing';
          ph.textContent = '🖼️';
          itemEl.appendChild(ph);
        }
      }
      return;
    }
    var frame = img.closest('.photo-frame');
    if (frame) {
      frame.classList.add('is-missing');
      if (!frame.querySelector('.media-missing-note')) {
        var note = document.createElement('span');
        note.className = 'media-missing-note';
        note.innerHTML = MISSING_PHOTO_SVG + '<small>' + i18n('book.photoUnavailable') + '</small>';
        frame.appendChild(note);
      }
    }
    if (itemEl) itemEl.classList.add('is-missing-media');
  }

  /* ----------------------------------------------------------
   * Hydrate every data-mb-image inside a root.
   * resolveImage(id) -> Promise<string|null>; defaults to the
   * app object-URL cache. Never rejects: failures become
   * visible placeholders and are reported via onMissing.
   * ---------------------------------------------------------- */
  function hydrate(root, resolveImage, onMissing) {
    var resolver = resolveImage || function (id) { return Images.url(id); };
    var imgs = Array.prototype.slice.call(root.querySelectorAll('img[data-mb-image]'));
    return Promise.all(imgs.map(function (img) {
      var id = img.getAttribute('data-mb-image');
      if (!id) { markMissing(img); if (onMissing) onMissing(id); return Promise.resolve(); }
      return Promise.resolve()
        .then(function () { return resolver(id); })
        .then(function (url) {
          if (!url) { markMissing(img, id); if (onMissing) onMissing(id); return; }
          return new Promise(function (resolve) {
            img.addEventListener('load', function () { resolve(); }, { once: true });
            img.addEventListener('error', function () {
              markMissing(img, id); if (onMissing) onMissing(id); resolve();
            }, { once: true });
            img.src = url;
          });
        })
        .catch(function () { markMissing(img, id); if (onMissing) onMissing(id); });
    }));
  }

  /* Build a detached page element and start hydration.
   * Returns { el, ready } where ready resolves once all images settle. */
  function renderPage(page, album, opts) {
    opts = opts || {};
    var wrap = document.createElement('div');
    wrap.className = 'mb-render-wrap';
    wrap.innerHTML = pageHTML(page, album);
    var el = wrap.firstElementChild;
    var missing = [];
    var ready = hydrate(el, opts.resolveImage, function (id) { missing.push(id); })
      .then(function () { return { el: el, missing: missing }; });
    return { el: el, ready: ready };
  }

  function renderCoverBoard(album, kind, opts) {
    opts = opts || {};
    var wrap = document.createElement('div');
    wrap.className = 'mb-render-wrap';
    wrap.innerHTML = coverBoardHTML(album, kind || 'front');
    var el = wrap.firstElementChild;
    var missing = [];
    var ready = hydrate(el, opts.resolveImage, function (id) { missing.push(id); })
      .then(function () { return { el: el, missing: missing }; });
    return { el: el, ready: ready };
  }

  /* ----------------------------------------------------------
   * Media collection + data-URL conversion (HTML export embeds
   * everything; PDF uses data URLs so canvas capture is clean).
   * ---------------------------------------------------------- */
  function collectMediaIds(album) {
    var ids = [];
    function add(id) { if (id && ids.indexOf(id) < 0) ids.push(id); }
    var cover = album.cover || {};
    if (cover.type === 'image') add(cover.imageId);
    (album.pages || []).forEach(function (p) {
      (p.items || []).forEach(function (it) {
        if (it.type === 'photo') add(it.imageId);
        else if (it.type === 'sticker' && it.imageId) add(it.imageId);
      });
    });
    return ids;
  }

  function blobToDataURL(blob) {
    return new Promise(function (resolve, reject) {
      var reader = new FileReader();
      reader.onload = function () { resolve(reader.result); };
      reader.onerror = function () { reject(reader.error || new Error('Could not read image blob')); };
      reader.readAsDataURL(blob);
    });
  }

  function dataURLForId(id) {
    if (!id || !Store) return Promise.resolve(null);
    return Store.getImageRecord(id).then(function (record) {
      if (!record) return null;
      if (record.dataUrl) return record.dataUrl;
      if (record.blob) return blobToDataURL(record.blob);
      return null;
    }).catch(function () { return null; });
  }

  /* Resolve every media id to a data URL sequentially (bounded
   * memory pressure) while reporting progress. */
  function preloadDataURLs(album, onProgress) {
    var ids = collectMediaIds(album);
    var map = new Map();
    var missing = [];
    var chain = Promise.resolve();
    ids.forEach(function (id, i) {
      chain = chain.then(function () {
        return dataURLForId(id).then(function (url) {
          if (url) map.set(id, url);
          else missing.push(id);
          if (onProgress) onProgress({ done: i + 1, total: ids.length, id: id });
        });
      });
    });
    return chain.then(function () { return { map: map, missing: missing, ids: ids }; });
  }

  function makeDataResolver(map) {
    return function (id) {
      if (map && map.has(id)) return Promise.resolve(map.get(id));
      return dataURLForId(id);
    };
  }

  /* ----------------------------------------------------------
   * Small shared helpers
   * ---------------------------------------------------------- */
  function loadScript(src) {
    if (loadScript.cache[src]) return loadScript.cache[src];
    loadScript.cache[src] = new Promise(function (resolve, reject) {
      var s = document.createElement('script');
      s.src = src;
      s.async = false;
      s.onload = function () { resolve(); };
      s.onerror = function () { reject(new Error('Could not load script: ' + src)); };
      document.head.appendChild(s);
    });
    return loadScript.cache[src];
  }
  loadScript.cache = {};

  function downloadBlob(blob, filename) {
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    setTimeout(function () {
      if (a.parentNode) a.parentNode.removeChild(a);
      URL.revokeObjectURL(url);
    }, 4000);
  }

  function safeFilename(title, ext) {
    var base = String(title || 'memento-book')
      .replace(/[\\/:*?"<>|\u0000-\u001f]+/g, '-')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 80) || 'memento-book';
    return base + '.' + ext;
  }

  /* Parse "1-3, 5, 8-10" into a sorted unique array of 1-based
   * page numbers. Throws Error with a friendly message. */
  function parseRange(text, max) {
    var out = [];
    String(text || '').split(',').forEach(function (part) {
      var token = part.trim();
      if (!token) return;
      var m = token.match(/^(\d+)\s*[-–—]\s*(\d+)$/);
      if (m) {
        var a = parseInt(m[1], 10), b = parseInt(m[2], 10);
        if (a > b) { var t = a; a = b; b = t; }
        for (var i = a; i <= b; i++) out.push(i);
      } else if (/^\d+$/.test(token)) {
        out.push(parseInt(token, 10));
      } else {
        throw new Error(i18n('range.invalidToken', { token: token }));
      }
    });
    if (!out.length) throw new Error(i18n('range.empty'));
    out = out.filter(function (n, i) { return out.indexOf(n) === i; }).sort(function (a, b) { return a - b; });
    var bad = out.filter(function (n) { return n < 1 || n > max; });
    if (bad.length) throw new Error(i18n('range.outOfRange', { n: bad[0], max: max }));
    return out;
  }

  window.MementoBookRender = {
    PAGE_W: PAGE_W,
    PAGE_H: PAGE_H,
    normalizeAlbum: normalizeAlbum,
    textBodyStyle: textBodyStyle,
    decoWidth: decoWidth,
    borderHTML: borderHTML,
    itemHTML: itemHTML,
    pageHTML: pageHTML,
    coverBoardHTML: coverBoardHTML,
    renderPage: renderPage,
    renderCoverBoard: renderCoverBoard,
    hydrate: hydrate,
    markMissing: markMissing,
    collectMediaIds: collectMediaIds,
    dataURLForId: dataURLForId,
    preloadDataURLs: preloadDataURLs,
    makeDataResolver: makeDataResolver,
    loadScript: loadScript,
    downloadBlob: downloadBlob,
    safeFilename: safeFilename,
    parseRange: parseRange
  };
})();
