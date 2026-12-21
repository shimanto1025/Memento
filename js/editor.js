/* ============================================================
 * Memento — album editor (Stage 2)
 *
 * Three-column studio with a fixed-design paper stage (960×640)
 * scaled to fit. All item coordinates are design pixels.
 *
 * Stage 2 adds: rich text items, direct manipulation handles
 * (resize / rotate / alignment snapping), categorized stickers
 * with SVG decorations + custom stickers, per-page paper and
 * border styling, a layers panel, locking and richer ordering.
 * ============================================================ */
(function () {
  'use strict';

  var UI = window.MementoUI;
  var Store = window.MementoStore;
  var Images = window.MementoImages;
  var Catalogs = window.MementoCatalogs;
  var uid = window.MementoUID;
  var I18n = window.MementoI18n;

  /* Translate a key; fall back to the original English literal so the
   * editor stays usable even if the i18n module is unavailable. */
  function i18n(key, vars, fallback) {
    return I18n ? I18n.t(key, vars, fallback) : (fallback != null ? fallback : key);
  }

  var PAGE_W = 960;
  var PAGE_H = 640;

  var THEME_BORDER = { vintage: '#9c5a26', minimal: '#374151', pastel: '#e279aa' };

  var TRASH_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6M14 11v6"/></svg>';
  var LOCK_SVG = '<svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="11" width="16" height="10" rx="2.5"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>';

  /* Wide decorations keep their native 120×60-ish ratio; square
   * ones scale around a roughly square box. */
  var WIDE_DECO = {
    tapeBlush: 1, tapeMint: 1, tapeSky: 1, tapeKraft: 1, tapeLilac: 1,
    labelCream: 1, labelKraft: 1, ribbonPink: 1
  };

  /* ---------------- DOM ---------------- */
  var editorShell = document.getElementById('editorShell');
  var editorMissing = document.getElementById('editorMissing');
  var topAlbumTitle = document.getElementById('topAlbumTitle');
  var saveState = document.getElementById('saveState');
  var saveText = document.getElementById('saveText');

  var leftPanel = document.getElementById('leftPanel');
  var rightPanel = document.getElementById('rightPanel');
  var panelBackdrop = document.getElementById('panelBackdrop');
  var toggleLeftBtn = document.getElementById('toggleLeftBtn');
  var toggleRightBtn = document.getElementById('toggleRightBtn');

  var pageList = document.getElementById('pageList');
  var addPageBtn = document.getElementById('addPageBtn');
  var addPageTopBtn = document.getElementById('addPageTopBtn');
  var layersList = document.getElementById('layersList');
  var layersCount = document.getElementById('layersCount');

  var textPresetGrid = document.getElementById('textPresetGrid');

  var uploadBtn = document.getElementById('uploadBtn');
  var fileInput = document.getElementById('fileInput');
  var photoLibrary = document.getElementById('photoLibrary');

  var stickerCats = document.getElementById('stickerCats');
  var stickerGrid = document.getElementById('stickerGrid');
  var customStickerInput = document.getElementById('customStickerInput');
  var addCustomStickerBtn = document.getElementById('addCustomStickerBtn');
  var uploadStickerBtn = document.getElementById('uploadStickerBtn');
  var stickerFileInput = document.getElementById('stickerFileInput');

  var canvasScroll = document.getElementById('canvasScroll');
  var pageFrame = document.getElementById('pageFrame');
  var pageScaler = document.getElementById('pageScaler');
  var paper = document.getElementById('paper');
  var paperInner = document.getElementById('paperInner');
  var paperBorder = document.getElementById('paperBorder');
  var guideV = document.getElementById('guideV');
  var guideH = document.getElementById('guideH');
  var emptyHint = document.getElementById('emptyHint');
  var pageIndicator = document.getElementById('pageIndicator');

  var coverPreview = document.getElementById('coverPreview');
  var coverTitleText = document.getElementById('coverTitleText');
  var coverUploadBtn = document.getElementById('coverUploadBtn');
  var coverInput = document.getElementById('coverInput');
  var coverRemoveBtn = document.getElementById('coverRemoveBtn');
  var coverSwatches = document.getElementById('coverSwatches');
  var coverColorInput = document.getElementById('coverColorInput');
  var coverColorHex = document.getElementById('coverColorHex');

  var detailTitleInput = document.getElementById('detailTitleInput');
  var detailDescInput = document.getElementById('detailDescInput');
  var editorThemePicker = document.getElementById('editorThemePicker');
  var themeNote = document.getElementById('themeNote');

  var selectedEmpty = document.getElementById('selectedEmpty');
  var selectedControls = document.getElementById('selectedControls');
  var selectedBlock = document.getElementById('selectedBlock');
  var rightScroll = document.getElementById('rightScroll');
  var itemTypeBadge = document.getElementById('itemTypeBadge');
  var lockItemBtn = document.getElementById('lockItemBtn');

  var inspectorText = document.getElementById('inspectorText');
  var itemTextInput = document.getElementById('itemTextInput');
  var textFontSelect = document.getElementById('textFontSelect');
  var textSizeInput = document.getElementById('textSizeInput');
  var textSizeValue = document.getElementById('textSizeValue');
  var textBoldBtn = document.getElementById('textBoldBtn');
  var textItalicBtn = document.getElementById('textItalicBtn');
  var textAlignSeg = document.getElementById('textAlignSeg');
  var textSwatches = document.getElementById('textSwatches');
  var textColorInput = document.getElementById('textColorInput');
  var textColorHex = document.getElementById('textColorHex');

  var sizeField = document.getElementById('sizeField');
  var sizeLabel = document.getElementById('sizeLabel');
  var sizeLabelText = document.getElementById('sizeLabelText');
  var sizeValue = document.getElementById('sizeValue');
  var itemSizeInput = document.getElementById('itemSizeInput');
  var itemRotInput = document.getElementById('itemRotInput');
  var rotValue = document.getElementById('rotValue');
  var bringFrontBtn = document.getElementById('bringFrontBtn');
  var layerForwardBtn = document.getElementById('layerForwardBtn');
  var layerBackwardBtn = document.getElementById('layerBackwardBtn');
  var sendBackBtn = document.getElementById('sendBackBtn');
  var deleteItemBtn = document.getElementById('deleteItemBtn');

  var pagePresetRow = document.getElementById('pagePresetRow');
  var paperGrid = document.getElementById('paperGrid');
  var borderRow = document.getElementById('borderRow');
  var borderColorField = document.getElementById('borderColorField');
  var borderColorInput = document.getElementById('borderColorInput');
  var borderColorHex = document.getElementById('borderColorHex');

  /* ---------------- State ---------------- */
  var album = null;
  var currentPageId = null;
  var selectedId = null;
  var editingId = null;
  var viewScale = 1;
  var saveTimer = null;
  var activeStickerCat = 'all';

  /* ============================================================
   * Boot
   * ============================================================ */
  function init() {
    Store.init().then(function () {
      var id = new URLSearchParams(window.location.search).get('id');
      if (!id) { showMissing(); return null; }
      return Store.getAlbum(id).then(function (data) {
        if (!data) { showMissing(); return; }
        album = normalizeAlbum(data);
        currentPageId = album.pages[0].id;

        document.body.dataset.theme = album.theme;
        paper.dataset.theme = album.theme;
        canvasScroll.dataset.theme = album.theme;
        coverPreview.dataset.theme = album.theme;
        document.title = (album.title || i18n('common.untitledAlbum')) + ' · Memento';

        renderThemePicker();
        renderCoverSwatches();
        renderTextFontOptions();
        renderTextSwatches();
        renderTextPresets();
        renderStickerCats();
        renderStickers();
        renderPageStylePicker();
        bindEvents();
        renderAll();
        setupScaler();
      });
    }).catch(function (err) {
      console.error('[Memento] editor boot failed', err);
      showMissing();
    });
  }

  /* Backward-compatible normalization: Session 1 albums load untouched
   * apart from newly-defaulted optional fields. */
  function normalizeAlbum(data) {
    if (!Array.isArray(data.pages) || !data.pages.length) {
      data.pages = [{ id: uid('pg'), items: [] }];
    }
    data.pages.forEach(function (p) {
      if (!p.id) p.id = uid('pg');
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
      data.cover = { type: 'color', color: UI.THEME_MAP[data.theme] ? UI.THEME_MAP[data.theme].defaultCover : '#e3cfa3', imageId: null };
    }
    if (!UI.THEME_MAP[data.theme]) data.theme = 'vintage';
    return data;
  }

  function showMissing() {
    editorShell.hidden = true;
    var topbar = document.querySelector('.editor-topbar');
    if (topbar) topbar.hidden = true;
    editorMissing.hidden = false;
    document.title = i18n('editor.docNotFoundTitle');
  }

  /* ============================================================
   * Rendering — aggregate
   * ============================================================ */
  function renderAll() {
    topAlbumTitle.textContent = album.title || i18n('common.untitledAlbum');
    detailTitleInput.value = album.title || '';
    detailDescInput.value = album.description || '';
    renderPages();
    renderLibrary();
    renderPaper();
    renderLayers();
    renderPageStyleControls();
    renderCover();
    renderSelectedControls();
  }

  function currentPage() {
    for (var i = 0; i < album.pages.length; i++) {
      if (album.pages[i].id === currentPageId) return album.pages[i];
    }
    currentPageId = album.pages[0].id;
    return album.pages[0];
  }

  function findItem(id) {
    var items = currentPage().items;
    for (var i = 0; i < items.length; i++) if (items[i].id === id) return items[i];
    return null;
  }

  function getSelectedItem() {
    return selectedId ? findItem(selectedId) : null;
  }

  function getItemEl(id) {
    return paperInner.querySelector('.scrap-item[data-id="' + id + '"]');
  }

  function nextZ(page) {
    return page.items.reduce(function (max, item) {
      return Math.max(max, item.z || 0);
    }, 0) + 1;
  }

  function clamp(v, min, max) { return Math.min(max, Math.max(min, v)); }

  function transformFor(item) {
    return 'translate(-50%, -50%) rotate(' + (item.rot || 0) + 'deg)';
  }

  /* ============================================================
   * Scaled stage
   * ============================================================ */
  function setupScaler() {
    function compute() {
      var cs = window.getComputedStyle(canvasScroll);
      var availW = canvasScroll.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
      var availH = canvasScroll.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
      var scale = Math.min(availW / PAGE_W, availH / PAGE_H, 1.25);
      viewScale = Math.max(0.15, scale);
      paper.style.setProperty('--vs', String(viewScale));
      pageScaler.style.transform = 'scale(' + viewScale + ')';
      pageFrame.style.width = (PAGE_W * viewScale) + 'px';
      pageFrame.style.height = (PAGE_H * viewScale) + 'px';
    }
    compute();
    if (window.ResizeObserver) new ResizeObserver(compute).observe(canvasScroll);
    window.addEventListener('resize', compute);
  }

  /* Convert a mouse/touch event to fixed design-pixel coordinates. */
  function pointerDesign(e) {
    var rect = paper.getBoundingClientRect();
    return {
      x: (e.clientX - rect.left) * (PAGE_W / rect.width),
      y: (e.clientY - rect.top) * (PAGE_H / rect.height)
    };
  }

  /* ============================================================
   * Pages panel
   * ============================================================ */
  function renderPages() {
    pageList.innerHTML = album.pages.map(function (p, idx) {
      var active = p.id === currentPageId ? ' is-active' : '';
      var delDisabled = album.pages.length <= 1 ? ' disabled' : '';
      var pageLabel = i18n('editor.pageN', { n: idx + 1 });
      var countLabel = i18n(p.items.length === 1 ? 'editor.itemCountOne' : 'editor.itemCountMany', { n: p.items.length });
      var deleteLabel = i18n('editor.deletePageTitleAria', { n: idx + 1 });
      return '' +
        '<div class="page-row' + active + '" data-page-id="' + p.id + '" role="button" tabindex="0" ' +
          'aria-label="' + i18n('editor.pageAria', { n: idx + 1 }) + '">' +
          '<span class="page-thumb" data-theme="' + album.theme + '">' + (idx + 1) + '</span>' +
          '<span class="page-row-meta">' +
            '<strong>' + pageLabel + '</strong>' +
            '<small>' + countLabel + '</small>' +
          '</span>' +
          '<button class="icon-btn page-row-delete" type="button" data-page-delete="' + p.id + '" ' +
            'title="' + deleteLabel + '" aria-label="' + deleteLabel + '"' + delDisabled + '>' +
            TRASH_SVG +
          '</button>' +
        '</div>';
    }).join('');
    updatePageIndicator();
  }

  function updatePageIndicator() {
    var idx = album.pages.findIndex(function (p) { return p.id === currentPageId; });
    pageIndicator.textContent = i18n('editor.pageOfN', { cur: idx + 1, total: album.pages.length });
  }

  function switchPage(id) {
    if (id === currentPageId) return;
    commitTextEdit(true);
    currentPageId = id;
    selectedId = null;
    renderPages();
    renderPaper();
    renderLayers();
    renderPageStyleControls();
    renderSelectedControls();
  }

  function addPage() {
    commitTextEdit(true);
    var page = { id: uid('pg'), items: [], bg: { kind: 'theme' }, border: { id: 'none', color: null } };
    album.pages.push(page);
    currentPageId = page.id;
    selectedId = null;
    renderPages();
    renderPaper();
    renderLayers();
    renderPageStyleControls();
    renderSelectedControls();
    scheduleSave();
  }

  function requestDeletePage(id) {
    if (album.pages.length <= 1) {
      UI.toast(i18n('editor.needPageToast'), 'info', 1800);
      return;
    }
    var idx = album.pages.findIndex(function (p) { return p.id === id; });
    if (idx < 0) return;
    var page = album.pages[idx];
    UI.confirmDialog({
      title: i18n('editor.deletePageQuestion', { n: idx + 1 }),
      message: i18n('editor.deletePageMessage', { n: page.items.length }),
      confirmText: i18n('editor.deletePageConfirm'),
      cancelText: i18n('editor.keepPage'),
      danger: true
    }).then(function (confirmed) {
      if (!confirmed) return;
      if (currentPageId === id) { commitTextEdit(true); selectedId = null; editingId = null; }
      album.pages.splice(idx, 1);
      if (currentPageId === id) {
        var next = album.pages[Math.min(idx, album.pages.length - 1)];
        currentPageId = next.id;
      }
      renderPages();
      renderPaper();
      renderLayers();
      renderPageStyleControls();
      renderSelectedControls();
      scheduleSave();
      UI.toast(i18n('editor.pageDeletedToast'), 'success', 1600);
    });
  }

  /* ============================================================
   * Photos library + upload
   * ============================================================ */
  function renderLibrary(justAddedId) {
    if (!album.images.length) {
      photoLibrary.innerHTML =
        '<div class="lib-empty">' + i18n('editor.libEmptyHtml') + '</div>';
      return;
    }
    photoLibrary.innerHTML = album.images.map(function (id) {
      return '<button type="button" class="lib-thumb' + (id === justAddedId ? ' is-new' : '') +
        '" data-photo-id="' + id + '" draggable="true" title="' + i18n('editor.thumbTitle') + '">' +
        '<img data-lib-img="' + id + '" alt="' + i18n('editor.uploadedPhotoAlt') + '" draggable="false" />' +
        '<span class="lib-add">' + i18n('editor.addToPage') + '</span>' +
      '</button>';
    }).join('');

    album.images.forEach(function (id) {
      Images.url(id).then(function (url) {
        if (!url) return;
        var img = photoLibrary.querySelector('[data-lib-img="' + id + '"]');
        if (img) img.src = url;
      });
    });
  }

  function handleFiles(files, atPoint) {
    var imageFiles = (files || []).filter(function (f) {
      return f && f.type && f.type.indexOf('image/') === 0;
    });
    if (!imageFiles.length) {
      UI.toast(i18n('editor.badImageTypeToast'), 'error');
      return;
    }

    uploadBtn.disabled = true;
    var originalHTML = uploadBtn.innerHTML;
    uploadBtn.innerHTML = i18n('editor.processing');
    var added = [];

    imageFiles.reduce(function (chain, file) {
      return chain.then(function () {
        return Store.saveImageFile(file).then(function (meta) {
          album.images.push(meta.id);
          added.push(meta);
        });
      }).catch(function (err) {
        console.error(err);
        UI.toast(i18n('editor.importFailToast', { name: file.name }), 'error', 3200);
      });
    }, Promise.resolve()).then(function () {
      return Store.putAlbum(album);
    }).then(function () {
      renderLibrary(added.length ? added[added.length - 1].id : null);
      if (atPoint) {
        added.forEach(function (meta, i) {
          addPhotoItem(meta.id, {
            x: clamp(atPoint.x + i * 32, 90, PAGE_W - 90),
            y: clamp(atPoint.y + i * 32, 90, PAGE_H - 90)
          }, meta);
        });
      } else {
        UI.toast(
          i18n(added.length === 1 ? 'editor.photosReadyOne' : 'editor.photosReadyMany', { n: added.length }),
          'success', 3400
        );
      }
      scheduleSave();
    }).catch(function (err) {
      console.error(err);
      UI.toast(i18n('editor.savePhotosErrorToast'), 'error');
    }).then(function () {
      uploadBtn.disabled = false;
      uploadBtn.innerHTML = originalHTML;
    });
  }

  /* First photos land in a loose spread so they don't stack. */
  var PHOTO_SPOTS = [
    { x: 262, y: 232 },
    { x: 698, y: 246 },
    { x: 282, y: 432 },
    { x: 678, y: 446 }
  ];

  function defaultPhotoSpot(count) {
    if (count < PHOTO_SPOTS.length) return PHOTO_SPOTS[count];
    var extra = count - PHOTO_SPOTS.length;
    return {
      x: clamp(PAGE_W / 2 + ((extra % 5) - 2) * 44, 90, PAGE_W - 90),
      y: clamp(PAGE_H / 2 + ((extra % 4) - 1) * 40, 90, PAGE_H - 90)
    };
  }

  function addPhotoItem(imageId, point, meta) {
    var page = currentPage();
    var count = page.items.length;
    var portrait = meta && meta.height > meta.width;
    var spot = defaultPhotoSpot(count);
    var item = {
      id: uid('it'),
      type: 'photo',
      imageId: imageId,
      x: point ? clamp(point.x, 70, PAGE_W - 70) : spot.x,
      y: point ? clamp(point.y, 70, PAGE_H - 70) : spot.y,
      w: portrait ? 250 : 330,
      rot: Math.round((Math.random() * 5 - 2.5) * 10) / 10,
      z: nextZ(page),
      locked: false
    };
    page.items.push(item);
    selectedId = item.id;
    renderPaper();
    renderPages();
    renderLayers();
    renderSelectedControls();
    scheduleSave();
    autoCloseLeftDrawer();
    return item;
  }

  /* ============================================================
   * Text elements
   * ============================================================ */
  function renderTextPresets() {
    textPresetGrid.innerHTML = Catalogs.TEXT_PRESETS.map(function (p) {
      var font = Catalogs.FONT_MAP[p.font] || Catalogs.FONT_MAP.display;
      var presetLabel = i18n('preset.' + p.id + '.label', null, p.label);
      var presetHint = i18n('preset.' + p.id + '.hint', null, p.hint);
      return '<button type="button" class="text-preset-card" data-text-preset="' + p.id + '">' +
        '<span class="tpc-icon" style="font-family:' + font.stack.replace(/"/g, "'") + '">' + p.icon + '</span>' +
        '<span class="tpc-text"><strong>' + presetLabel + '</strong><small>' + presetHint + '</small></span>' +
        '<span class="tpc-add" aria-hidden="true">＋</span>' +
      '</button>';
    }).join('');
  }

  function renderTextFontOptions() {
    textFontSelect.innerHTML = Catalogs.TEXT_FONTS.map(function (f) {
      return '<option value="' + f.id + '" style="font-family:' + f.stack.replace(/"/g, "'") + '">' + i18n('font.' + f.id, null, f.label) + '</option>';
    }).join('');
  }

  function renderTextSwatches() {
    textSwatches.innerHTML = Catalogs.TEXT_COLORS.map(function (c) {
      return '<button type="button" class="text-swatch" data-text-color="' + c +
        '" style="background:' + c + '" role="radio" aria-label="' + i18n('editor.textColorAria') + ' ' + c + '"></button>';
    }).join('');
  }

  function textSpot(count) {
    return {
      x: clamp(PAGE_W / 2 + ((count % 3) - 1) * 80, 130, PAGE_W - 130),
      y: clamp(PAGE_H / 2 + ((count % 4) - 1.5) * 62, 90, PAGE_H - 90)
    };
  }

  function addText(presetId) {
    var preset = null;
    for (var i = 0; i < Catalogs.TEXT_PRESETS.length; i++) {
      if (Catalogs.TEXT_PRESETS[i].id === presetId) { preset = Catalogs.TEXT_PRESETS[i]; break; }
    }
    if (!preset) preset = Catalogs.TEXT_PRESETS[0];

    var page = currentPage();
    var count = page.items.filter(function (it) { return it.type === 'text'; }).length;
    var spot = textSpot(count);
    var item = {
      id: uid('it'),
      type: 'text',
      text: i18n('preset.' + preset.id + '.text', null, preset.text),
      x: spot.x,
      y: spot.y,
      w: preset.w,
      fontSize: preset.fontSize,
      font: preset.font,
      bold: preset.bold,
      italic: preset.italic,
      color: preset.color,
      align: preset.align,
      rot: Math.round((Math.random() * 3 - 1.5) * 10) / 10,
      z: nextZ(page),
      locked: false
    };
    page.items.push(item);
    selectedId = item.id;
    renderPaper();
    renderPages();
    renderLayers();
    renderSelectedControls();
    scheduleSave();
    autoCloseLeftDrawer();
    UI.toast(i18n('editor.textAddedToast'), 'success', 2200);
    return item;
  }

  function textBodyStyle(item) {
    var f = Catalogs.FONT_MAP[item.font] || Catalogs.FONT_MAP.display;
    return 'font-family:' + f.stack + ';' +
      'font-size:' + item.fontSize + 'px;' +
      'font-weight:' + (item.bold ? '700' : '400') + ';' +
      'font-style:' + (item.italic ? 'italic' : 'normal') + ';' +
      'color:' + item.color + ';' +
      'text-align:' + item.align + ';';
  }

  function startTextEdit(item) {
    if (!item || item.locked) return;
    var el = getItemEl(item.id);
    if (!el) return;
    var body = el.querySelector('.text-body');
    if (!body) return;
    commitTextEdit(true);
    editingId = item.id;
    selectedId = item.id;
    el.classList.add('is-selected', 'is-editing');
    body.setAttribute('contenteditable', 'true');
    body.focus();
    try {
      var range = document.createRange();
      range.selectNodeContents(body);
      range.collapse(false);
      var sel = window.getSelection();
      sel.removeAllRanges();
      sel.addRange(range);
    } catch (err) { /* caret placement is progressive */ }
    renderSelectedControls();
  }

  /* silent=true used when switching away; returns the committed text */
  function commitTextEdit(silent) {
    if (!editingId) return;
    var id = editingId;
    var item = findItem(id);
    var el = getItemEl(id);
    if (el) {
      var body = el.querySelector('.text-body');
      if (body) {
        if (item) item.text = body.innerText.replace(/\n+$/, '');
        body.removeAttribute('contenteditable');
      }
      el.classList.remove('is-editing');
    }
    editingId = null;
    if (item) {
      if (!silent) scheduleSave();
      else scheduleSave();
      renderLayers();
      if (selectedId === id) syncTextInspector(item);
    }
  }

  function syncTextInspector(item) {
    if (document.activeElement !== itemTextInput) itemTextInput.value = item.text || '';
    textFontSelect.value = item.font || 'display';
    textSizeInput.value = item.fontSize;
    textSizeValue.textContent = Math.round(item.fontSize);
    textBoldBtn.classList.toggle('is-active', !!item.bold);
    textBoldBtn.setAttribute('aria-pressed', String(!!item.bold));
    textItalicBtn.classList.toggle('is-active', !!item.italic);
    textItalicBtn.setAttribute('aria-pressed', String(!!item.italic));
    textAlignSeg.querySelectorAll('.align-btn').forEach(function (b) {
      b.classList.toggle('is-active', b.dataset.align === item.align);
    });
    textSwatches.querySelectorAll('.text-swatch').forEach(function (s) {
      s.classList.toggle('is-active', s.dataset.textColor.toLowerCase() === String(item.color).toLowerCase());
    });
    if (/^#[0-9a-f]{6}$/i.test(item.color || '')) {
      textColorInput.value = item.color;
      textColorHex.textContent = item.color.toUpperCase();
    }
  }

  /* ============================================================
   * Stickers — categories, catalog, custom + image stickers
   * ============================================================ */
  function renderStickerCats() {
    stickerCats.innerHTML = Catalogs.STICKER_CATEGORIES.map(function (cat) {
      return '<button type="button" class="sticker-cat' + (cat.id === activeStickerCat ? ' is-active' : '') +
        '" data-sticker-cat="' + cat.id + '" role="tab" aria-selected="' + (cat.id === activeStickerCat) + '">' +
        '<span class="cat-ico">' + cat.icon + '</span>' + i18n('cat.' + cat.id, null, cat.label) + '</button>';
    }).join('');
  }

  function activeCategory() {
    for (var i = 0; i < Catalogs.STICKER_CATEGORIES.length; i++) {
      if (Catalogs.STICKER_CATEGORIES[i].id === activeStickerCat) return Catalogs.STICKER_CATEGORIES[i];
    }
    return Catalogs.STICKER_CATEGORIES[0];
  }

  function renderStickers() {
    var cat = activeCategory();
    if (cat.deco) {
      stickerGrid.classList.add('is-deco-grid');
      stickerGrid.innerHTML = cat.items.map(function (id) {
        var decoName = i18n('deco.' + id, null, Catalogs.decoLabel(id));
        return '<button type="button" class="sticker-btn sticker-deco-btn" data-deco="' + id +
          '" title="' + decoName + '" aria-label="' + decoName + '">' +
          Catalogs.decoSVG(id) + '</button>';
      }).join('');
    } else {
      stickerGrid.classList.remove('is-deco-grid');
      stickerGrid.innerHTML = cat.items.map(function (s) {
        return '<button type="button" class="sticker-btn" data-sticker="' + s +
          '" aria-label="' + i18n('editor.addStickerAria', { emoji: s }) + '">' + s + '</button>';
      }).join('');
    }
  }

  function stickerSpot(count) {
    return {
      x: clamp(PAGE_W / 2 + ((count % 6) - 2.5) * 78, 50, PAGE_W - 50),
      y: clamp(PAGE_H / 2 + ((count % 4) - 1.5) * 64, 50, PAGE_H - 50)
    };
  }

  function addStickerItem(partial) {
    var page = currentPage();
    var count = page.items.filter(function (i) { return i.type === 'sticker'; }).length;
    var spot = stickerSpot(count);
    var item = Object.assign({
      id: uid('it'),
      type: 'sticker',
      x: spot.x,
      y: spot.y,
      size: 58,
      rot: Math.round(Math.random() * 12 - 6),
      z: nextZ(page),
      locked: false
    }, partial);
    page.items.push(item);
    selectedId = item.id;
    renderPaper();
    renderPages();
    renderLayers();
    renderSelectedControls();
    scheduleSave();
    return item;
  }

  function addSticker(emoji) {
    return addStickerItem({ emoji: emoji });
  }

  function addDecoSticker(decoId) {
    return addStickerItem({ deco: decoId, size: 62, rot: Math.round(Math.random() * 10 - 5) });
  }

  function addCustomSticker(raw) {
    var value = String(raw || '').trim();
    if (!value) {
      UI.toast(i18n('editor.emojiRequiredToast'), 'info', 1800);
      return;
    }
    if (value.length > 12) value = value.slice(0, 12);
    /* A short word renders a touch smaller so it stays sticker-like.
     * Extended_Pictographic ignores ASCII digits / '#' which also carry
     * the generic Emoji property. */
    var isEmojiLike = /\p{Extended_Pictographic}/u.test(value) && value.length <= 4;
    addStickerItem({ emoji: value, size: isEmojiLike ? 58 : 34 });
    UI.toast(i18n('editor.customStickerAddedToast'), 'success', 1500);
  }

  function handleStickerFile(file) {
    if (!file || !file.type || file.type.indexOf('image/') !== 0) {
      UI.toast(i18n('editor.stickerImageInvalidToast'), 'error');
      return;
    }
    uploadStickerBtn.disabled = true;
    Store.saveStickerFile(file).then(function (meta) {
      album.images.push(meta.id);
      return Store.putAlbum(album).then(function () {
        addStickerItem({ imageId: meta.id, size: 96, rot: Math.round(Math.random() * 10 - 5) });
        renderLibrary();
        UI.toast(i18n('editor.pictureStickerAddedToast'), 'success', 1900);
      });
    }).catch(function (err) {
      console.error(err);
      UI.toast(i18n('editor.stickerImportFailToast'), 'error');
    }).then(function () {
      uploadStickerBtn.disabled = false;
      stickerFileInput.value = '';
    });
  }

  function decoWidth(item) {
    return item.size * (WIDE_DECO[item.deco] ? 2.25 : 1.25);
  }

  function applyStickerSizing(el, item) {
    var emoji = el.querySelector('.sticker-emoji');
    if (emoji) emoji.style.fontSize = item.size + 'px';
    var img = el.querySelector('.sticker-img');
    if (img) img.style.width = item.size + 'px';
    var deco = el.querySelector('.sticker-deco');
    if (deco) deco.style.width = decoWidth(item) + 'px';
  }

  /* ============================================================
   * Page backgrounds & borders
   * ============================================================ */
  function pageBgState(page) {
    if (!page.bg) page.bg = { kind: 'theme' };
    return page.bg;
  }

  function pageBorderState(page) {
    if (!page.border) page.border = { id: 'none', color: null };
    return page.border;
  }

  function renderPageStylePicker() {
    pagePresetRow.innerHTML = Catalogs.PAGE_PRESETS.map(function (p) {
      var paper = Catalogs.PAPER_TEXTURES.filter(function (t) { return t.id === p.paper; })[0];
      var sw = paper ? paper.swatch : '#f1e0b6';
      var presetName = i18n('pagePreset.' + p.id, null, p.name);
      return '<button type="button" class="preset-chip" data-preset="' + p.id + '" title="' + presetName + '">' +
        '<span class="pc-swatch" style="background:' + sw + '"></span>' +
        '<small>' + presetName + '</small></button>';
    }).join('');

    paperGrid.innerHTML = Catalogs.PAPER_TEXTURES.map(function (t) {
      var paperName = i18n('paper.' + t.id, null, t.name);
      return '<button type="button" class="paper-chip" data-paper-id="' + t.id +
        '" role="radio" aria-label="' + paperName + '" title="' + paperName + '">' +
        '<span style="background:' + t.swatch + '"></span></button>';
    }).join('');

    borderRow.innerHTML = Catalogs.BORDER_STYLES.map(function (b) {
      return '<button type="button" class="border-chip" data-border-id="' + b.id +
        '" role="radio">' + i18n('border.' + b.id, null, b.name) + '</button>';
    }).join('');
  }

  function renderPageStyleControls() {
    var page = currentPage();
    var bg = pageBgState(page);
    var border = pageBorderState(page);

    paperGrid.querySelectorAll('.paper-chip').forEach(function (chip) {
      var id = chip.dataset.paperId;
      var active = (bg.kind === 'paper' && bg.id === id) || (bg.kind === 'theme' && id === 'theme');
      chip.classList.toggle('is-active', active);
      chip.setAttribute('aria-checked', String(active));
    });
    borderRow.querySelectorAll('.border-chip').forEach(function (chip) {
      var active = chip.dataset.borderId === border.id;
      chip.classList.toggle('is-active', active);
      chip.setAttribute('aria-checked', String(active));
    });
    pagePresetRow.querySelectorAll('.preset-chip').forEach(function (chip) {
      var p = Catalogs.PAGE_PRESETS.filter(function (x) { return x.id === chip.dataset.preset; })[0];
      var active = p && bg.kind === 'paper' ? bg.id === p.paper && border.id === p.border
        : p && bg.kind === 'theme' && p.paper === 'theme' && border.id === p.border;
      chip.classList.toggle('is-active', !!active);
    });

    var showColor = border.id !== 'none';
    borderColorField.hidden = !showColor;
    if (showColor) {
      var color = border.color || THEME_BORDER[album.theme] || THEME_BORDER.vintage;
      borderColorInput.value = /^#[0-9a-f]{6}$/i.test(color) ? color : '#9c5a26';
      borderColorHex.textContent = borderColorInput.value.toUpperCase();
    }
  }

  function applyPageStyle() {
    var page = currentPage();
    var bg = pageBgState(page);
    var border = pageBorderState(page);

    if (bg.kind === 'paper') {
      paper.dataset.paper = bg.id;
      paper.style.backgroundColor = '';
    } else if (bg.kind === 'color' && bg.color) {
      paper.dataset.paper = 'solid';
      paper.style.backgroundColor = bg.color;
    } else {
      paper.dataset.paper = 'theme';
      paper.style.backgroundColor = '';
    }

    paper.dataset.border = border.id;
    var color = border.color || THEME_BORDER[album.theme] || THEME_BORDER.vintage;
    paper.style.setProperty('--pb-color', color);
    renderBorderLayer(border.id, color);
  }

  function renderBorderLayer(id, color) {
    if (!id || id === 'none') { paperBorder.innerHTML = ''; return; }
    var c = color || THEME_BORDER[album.theme] || THEME_BORDER.vintage;
    var html = '';
    if (id === 'double') {
      html = '<span class="pb-fill pb-double" style="border-color:' + c + '"></span>';
    } else if (id === 'dashed') {
      html = '<span class="pb-fill pb-dashed" style="border-color:' + c + '"></span>';
    } else if (id === 'solid') {
      html = '<span class="pb-fill pb-solid" style="border-color:' + c + '"></span>';
    } else if (id === 'doodle') {
      html =
        '<svg class="pb-svg" viewBox="0 0 960 640" preserveAspectRatio="none" aria-hidden="true">' +
        '<rect x="26" y="26" width="908" height="588" rx="30" fill="none" stroke="' + c + '" stroke-width="5" stroke-linecap="round" stroke-dasharray="1 17"/>' +
        '<path d="M64 70 l7 15 16 2 -12 11 3 16 -14 -8 -14 8 3 -16 -12 -11 16 -2 z" fill="' + c + '" opacity="0.85"/>' +
        '<path d="M896 570 l5 11 12 2 -9 8 2 12 -10 -6 -10 6 2 -12 -9 -8 12 -2 z" fill="' + c + '" opacity="0.7"/>' +
        '</svg>';
    } else if (id === 'corners') {
      html =
        '<svg class="pb-svg" viewBox="0 0 960 640" fill="none" aria-hidden="true">' +
        '<g stroke="' + c + '" stroke-width="6" stroke-linecap="round">' +
        '<path d="M46 96 V58 a12 12 0 0 1 12 -12 h38"/>' +
        '<path d="M864 46 h38 a12 12 0 0 1 12 12 v38"/>' +
        '<path d="M914 544 v38 a12 12 0 0 1 -12 12 h-38"/>' +
        '<path d="M96 594 H58 a12 12 0 0 1 -12 -12 v-38"/>' +
        '</g>' +
        '<circle cx="60" cy="60" r="5" fill="' + c + '"/><circle cx="900" cy="60" r="5" fill="' + c + '"/>' +
        '<circle cx="900" cy="580" r="5" fill="' + c + '"/><circle cx="60" cy="580" r="5" fill="' + c + '"/>' +
        '</svg>';
    } else if (id === 'tape') {
      html =
        '<span class="pb-tape tl">' + Catalogs.decoSVG('tapeBlush') + '</span>' +
        '<span class="pb-tape tr">' + Catalogs.decoSVG('tapeSky') + '</span>' +
        '<span class="pb-tape bl">' + Catalogs.decoSVG('tapeMint') + '</span>' +
        '<span class="pb-tape br">' + Catalogs.decoSVG('tapeLilac') + '</span>';
    }
    paperBorder.innerHTML = html;
  }

  function setPaperTexture(id) {
    var page = currentPage();
    if (id === 'theme') page.bg = { kind: 'theme' };
    else page.bg = { kind: 'paper', id: id };
    applyPageStyle();
    renderPageStyleControls();
    scheduleSave();
    var t = Catalogs.PAPER_TEXTURES.filter(function (x) { return x.id === id; })[0];
    var paperName = t ? i18n('paper.' + t.id, null, t.name) : i18n('editor.paperFallbackName');
    UI.toast(i18n('editor.paperAppliedToast', { name: paperName }), 'success', 1500);
  }

  function setBorderStyle(id) {
    var page = currentPage();
    var prevColor = page.border && page.border.color;
    page.border = { id: id, color: prevColor || null };
    applyPageStyle();
    renderPageStyleControls();
    scheduleSave();
  }

  function applyPreset(presetId) {
    var p = Catalogs.PAGE_PRESETS.filter(function (x) { return x.id === presetId; })[0];
    if (!p) return;
    var page = currentPage();
    page.bg = p.paper === 'theme' ? { kind: 'theme' } : { kind: 'paper', id: p.paper };
    page.border = { id: p.border, color: (page.border && page.border.color) || null };
    applyPageStyle();
    renderPageStyleControls();
    scheduleSave();
    UI.toast(i18n('editor.presetAppliedToast', { name: i18n('pagePreset.' + p.id, null, p.name) }), 'success', 1700);
  }

  /* ============================================================
   * Paper rendering & item chrome
   * ============================================================ */
  function renderPaper() {
    var page = currentPage();
    applyPageStyle();
    paperInner.innerHTML = '';
    page.items.slice().sort(function (a, b) {
      return (a.z || 0) - (b.z || 0);
    }).forEach(function (item) {
      paperInner.appendChild(renderItemEl(item));
    });
    emptyHint.hidden = page.items.length > 0;
    hideGuides();
  }

  function renderItemEl(item) {
    var el = document.createElement('div');
    var typeClass = item.type === 'sticker' ? 'sticker-item' : item.type === 'text' ? 'text-item' : 'photo-item';
    el.className = 'scrap-item ' + typeClass;
    el.dataset.id = item.id;
    if (selectedId === item.id) el.classList.add('is-selected');
    if (item.locked) el.classList.add('is-locked');
    applyItemGeometry(el, item);

    if (item.type === 'photo') {
      var frame = document.createElement('div');
      frame.className = 'photo-frame';
      var img = document.createElement('img');
      img.alt = '';
      img.draggable = false;
      frame.appendChild(img);
      el.appendChild(frame);
      img.addEventListener('error', function () {
        if (el.isConnected) markMediaMissing(el, frame, 'photo');
      });
      Images.url(item.imageId).then(function (url) {
        if (!el.isConnected) return;
        if (url) img.src = url;
        else markMediaMissing(el, frame, 'photo');
      });
    } else if (item.type === 'text') {
      var body = document.createElement('div');
      body.className = 'text-body';
      body.style.cssText = textBodyStyle(item);
      body.textContent = item.text || '';
      el.appendChild(body);
    } else if (item.deco) {
      var deco = document.createElement('span');
      deco.className = 'sticker-deco';
      deco.style.width = decoWidth(item) + 'px';
      deco.innerHTML = Catalogs.decoSVG(item.deco);
      el.appendChild(deco);
    } else if (item.imageId) {
      var simg = document.createElement('img');
      simg.className = 'sticker-img';
      simg.alt = i18n('editor.customStickerAlt');
      simg.draggable = false;
      simg.style.width = item.size + 'px';
      simg.addEventListener('error', function () {
        if (el.isConnected) markMediaMissing(el, null, 'sticker');
      });
      el.appendChild(simg);
      Images.url(item.imageId).then(function (url) {
        if (!el.isConnected) return;
        if (url) simg.src = url;
        else markMediaMissing(el, null, 'sticker');
      });
    } else {
      var span = document.createElement('span');
      var asWord = item.emoji && !/\p{Extended_Pictographic}/u.test(item.emoji);
      span.className = 'sticker-emoji' + (asWord ? ' sticker-word' : '');
      span.textContent = item.emoji;
      span.style.fontSize = item.size + 'px';
      el.appendChild(span);
    }

    el.appendChild(buildChrome(item));
    return el;
  }

  /* Stored blobs can disappear (browser storage eviction, or a legacy
   * album seeded with a missing image). Keep the object visible,
   * selectable and deletable with a gentle placeholder instead of a
   * collapsed 1px frame. */
  var MISSING_PHOTO_SVG =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">' +
    '<rect x="3" y="4.5" width="18" height="15" rx="2.5"/><circle cx="8.7" cy="9.7" r="1.7"/>' +
    '<path d="m4.5 17.2 4.4-4.2a2 2 0 0 1 2.7-.1l4.6 4.3 1.8-1.7a2 2 0 0 1 2.8.1l1 1.1"/></svg>';
  function markMediaMissing(el, frame, kind) {
    if (!el || !el.isConnected) return;
    el.classList.add('is-missing-media');
    if (kind === 'photo' && frame) {
      frame.classList.add('is-missing');
      if (!frame.querySelector('.media-missing-note')) {
        var note = document.createElement('span');
        note.className = 'media-missing-note';
        note.innerHTML = MISSING_PHOTO_SVG + '<small>' + i18n('editor.photoUnavailable') + '</small>';
        frame.appendChild(note);
      }
    } else if (!el.querySelector('.sticker-missing')) {
      var ph = document.createElement('span');
      ph.className = 'sticker-missing';
      ph.textContent = '🖼️';
      el.appendChild(ph);
    }
  }

  /* Selection frame, resize/rotation handles and the lock badge
   * live in a non-interactive chrome layer; handles opt back in. */
  function buildChrome(item) {
    var chrome = document.createElement('div');
    chrome.className = 'item-chrome';

    var frame = document.createElement('span');
    frame.className = 'sel-frame';
    chrome.appendChild(frame);

    if (!item.locked) {
      var handles = ['nw', 'n', 'ne', 'e', 'se', 's', 'sw', 'w'];
      handles.forEach(function (h) {
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'handle handle-' + h;
        b.dataset.handle = h;
        b.setAttribute('aria-label', i18n('editor.resizeHandleAria', { dir: i18n('dir.' + h, null, h) }));
        b.tabIndex = -1;
        chrome.appendChild(b);
      });
      var rot = document.createElement('button');
      rot.type = 'button';
      rot.className = 'handle handle-rot';
      rot.dataset.handle = 'rot';
      rot.setAttribute('aria-label', i18n('editor.rotateHandleAria'));
      rot.tabIndex = -1;
      rot.innerHTML =
        '<svg viewBox="0 0 24 24" width="11" height="11" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 1 1 -2.64 -6.36"/><path d="M21 3v6h-6"/></svg>';
      chrome.appendChild(rot);
    }

    var lock = document.createElement('span');
    lock.className = 'lock-badge';
    lock.innerHTML = LOCK_SVG;
    chrome.appendChild(lock);

    return chrome;
  }

  function applyItemGeometry(el, item) {
    el.style.left = item.x + 'px';
    el.style.top = item.y + 'px';
    el.style.zIndex = item.z || 1;
    if (item.type === 'photo') el.style.width = item.w + 'px';
    else if (item.type === 'text') el.style.width = item.w + 'px';
    else el.style.width = 'auto';
    el.style.transform = transformFor(item);
  }

  /* ============================================================
   * Direct manipulation — move / resize / rotate
   * ============================================================ */
  function onItemPointerDown(e) {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    var el = e.target.closest('.scrap-item');
    if (!el || !paperInner.contains(el)) return;
    var item = findItem(el.dataset.id);
    if (!item) return;

    /* Let the caret work inside an active text editor. */
    if (item.type === 'text' && editingId === item.id && e.target.closest('.text-body')) return;

    e.preventDefault();
    /* If focus is still in a sidebar field (e.g. the custom-sticker
     * input), move it back to the canvas so Delete / arrows / layer
     * shortcuts act on the selected object instead of editing text. */
    var active = document.activeElement;
    if (active && /^(INPUT|TEXTAREA|SELECT)$/.test(active.tagName) && active !== document.body) {
      active.blur();
    }
    selectItem(item.id);
    if (item.locked) return;

    var handleEl = e.target.closest('[data-handle]');
    if (handleEl) {
      var handle = handleEl.dataset.handle;
      if (handle === 'rot') beginRotate(e, item, el);
      else beginResize(e, item, el, handle);
    } else {
      beginMove(e, item, el);
    }
  }

  function trackGesture(onMove, onUp) {
    function move(ev) { onMove(ev); }
    function up(ev) {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', up);
      if (onUp) onUp(ev);
      scheduleSave();
    }
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
  }

  function showGuides(guides) {
    if (guides && typeof guides.v === 'number') {
      guideV.style.left = guides.v + 'px';
      guideV.classList.add('is-on');
    } else guideV.classList.remove('is-on');
    if (guides && typeof guides.h === 'number') {
      guideH.style.top = guides.h + 'px';
      guideH.classList.add('is-on');
    } else guideH.classList.remove('is-on');
  }
  function hideGuides() {
    guideV.classList.remove('is-on');
    guideH.classList.remove('is-on');
  }

  function snapPosition(x, y, item) {
    var T = 7;
    var result = { x: x, y: y, guides: {} };
    var xTargets = [PAGE_W / 2];
    var yTargets = [PAGE_H / 2];
    currentPage().items.forEach(function (o) {
      if (o.id === item.id) return;
      xTargets.push(o.x);
      yTargets.push(o.y);
    });
    for (var i = 0; i < xTargets.length; i++) {
      if (Math.abs(x - xTargets[i]) <= T) { result.x = xTargets[i]; result.guides.v = xTargets[i]; break; }
    }
    for (var j = 0; j < yTargets.length; j++) {
      if (Math.abs(y - yTargets[j]) <= T) { result.y = yTargets[j]; result.guides.h = yTargets[j]; break; }
    }
    return result;
  }

  function beginMove(e, item, el) {
    var start = pointerDesign(e);
    var origX = item.x;
    var origY = item.y;
    trackGesture(function (ev) {
      var p = pointerDesign(ev);
      var nx = clamp(origX + (p.x - start.x), 24, PAGE_W - 24);
      var ny = clamp(origY + (p.y - start.y), 24, PAGE_H - 24);
      var snapped = snapPosition(nx, ny, item);
      item.x = snapped.x;
      item.y = snapped.y;
      el.style.left = item.x + 'px';
      el.style.top = item.y + 'px';
      showGuides(snapped.guides);
    }, function () {
      hideGuides();
      renderLayers();
    });
  }

  function beginRotate(e, item, el) {
    trackGesture(function (ev) {
      var p = pointerDesign(ev);
      var deg = Math.atan2(p.y - item.y, p.x - item.x) * 180 / Math.PI + 90;
      if (ev.shiftKey) deg = Math.round(deg / 15) * 15;
      item.rot = Math.round(deg * 10) / 10;
      el.style.transform = transformFor(item);
      itemRotInput.value = Math.round(item.rot);
      rotValue.textContent = Math.round(item.rot) + '°';
    });
  }

  /* Rotation-aware opposite-anchor resize. The pointer delta is
   * rotated into the item's unrotated local frame so handles stay
   * predictable even when the object is rotated. */
  var HANDLE_SIGNS = {
    nw: [-1, -1], n: [0, -1], ne: [1, -1], e: [1, 0],
    se: [1, 1], s: [0, 1], sw: [-1, 1], w: [-1, 0]
  };

  function beginResize(e, item, el, handle) {
    var start = pointerDesign(e);
    var startRect = el.getBoundingClientRect();
    var startW = startRect.width / viewScale;
    var startH = startRect.height / viewScale;
    var startSize = item.size || 58;
    var rotRad = (item.rot || 0) * Math.PI / 180;
    var cos = Math.cos(rotRad);
    var sin = Math.sin(rotRad);
    var signs = HANDLE_SIGNS[handle] || [1, 1];
    var hx = signs[0], hy = signs[1];

    /* Anchor = the handle's opposite corner, fixed during the drag. */
    var alx = -hx * startW / 2;
    var aly = -hy * startH / 2;
    var anchorX = item.x + alx * cos - aly * sin;
    var anchorY = item.y + alx * sin + aly * cos;

    trackGesture(function (ev) {
      var p = pointerDesign(ev);
      var dx = p.x - anchorX;
      var dy = p.y - anchorY;
      /* Rotate delta into local frame: R(-rot). */
      var lx = dx * cos + dy * sin;
      var ly = -dx * sin + dy * cos;
      var newW = hx !== 0 ? hx * lx : startW;
      var newH = hy !== 0 ? hy * ly : startH;

      if (item.type === 'photo') {
        var w = clamp(newW, 130, 640);
        item.w = Math.round(w);
        el.style.width = item.w + 'px';
        itemSizeInput.value = item.w;
        sizeValue.textContent = item.w;
      } else if (item.type === 'text') {
        var tw = clamp(hx !== 0 ? newW : newH * (item.w / Math.max(1, startH)), 150, 800);
        item.w = Math.round(tw);
        el.style.width = item.w + 'px';
      } else {
        /* Stickers scale uniformly from the diagonal length ratio. */
        var diag0 = Math.hypot(startW, startH) || 1;
        var diag1 = Math.hypot(Math.max(8, newW), Math.max(8, newH));
        var s = clamp(diag1 / diag0, 0.35, 3.4);
        item.size = Math.round(clamp(startSize * s, 20, 220));
        applyStickerSizing(el, item);
        itemSizeInput.value = item.size;
        sizeValue.textContent = item.size;
      }
    }, function () {
      renderLayers();
    });
  }

  /* ============================================================
   * Selection + inspector
   * ============================================================ */
  function selectItem(id) {
    /* Switching selection (canvas press, layer row, keyboard) while a text
     * body is still contenteditable must first persist and close that editor,
     * otherwise the old element stays editable and its text is lost on save. */
    if (editingId && editingId !== id) commitTextEdit(true);
    selectedId = id;
    paperInner.querySelectorAll('.scrap-item').forEach(function (el) {
      var on = el.dataset.id === id;
      el.classList.toggle('is-selected', on);
      var it = findItem(el.dataset.id);
      el.classList.toggle('is-locked', !!(it && it.locked));
    });
    layersList.querySelectorAll('.layer-row').forEach(function (row) {
      row.classList.toggle('is-active', row.dataset.layerId === id);
    });
    renderSelectedControls();
  }

  function renderSelectedControls() {
    var item = getSelectedItem();
    if (!item) {
      selectedEmpty.hidden = false;
      selectedControls.hidden = true;
      if (selectedBlock) selectedBlock.classList.remove('is-active');
      return;
    }
    selectedEmpty.hidden = true;
    selectedControls.hidden = false;
    if (selectedBlock) {
      selectedBlock.classList.add('is-active');
      if (window.innerWidth > 1180 && rightScroll) {
        var blockRect = selectedBlock.getBoundingClientRect();
        var scrollRect = rightScroll.getBoundingClientRect();
        if (blockRect.top < scrollRect.top + 4 || blockRect.bottom > scrollRect.bottom - 4) {
          rightScroll.scrollTo({ top: 0, behavior: 'smooth' });
        }
      }
    }

    var typeLabel = item.type === 'text' ? i18n('editor.typeText')
      : item.type === 'sticker' ? i18n('editor.typeSticker')
      : i18n('editor.typePhoto');
    itemTypeBadge.textContent = typeLabel;

    var locked = !!item.locked;
    lockItemBtn.classList.toggle('is-locked', locked);
    lockItemBtn.setAttribute('aria-pressed', String(locked));
    lockItemBtn.querySelector('.lock-label').textContent = locked ? i18n('editor.unlock') : i18n('editor.lock');
    lockItemBtn.title = locked ? i18n('editor.unlockItemTitle') : i18n('editor.lockItemTitle');

    inspectorText.hidden = item.type !== 'text';
    sizeField.hidden = item.type === 'text';

    if (item.type === 'text') {
      syncTextInspector(item);
    } else if (item.type === 'photo') {
      if (sizeLabelText) sizeLabelText.textContent = i18n('editor.width');
      itemSizeInput.min = 140;
      itemSizeInput.max = 640;
      itemSizeInput.step = 2;
      itemSizeInput.value = item.w;
      sizeValue.textContent = Math.round(item.w);
    } else {
      if (sizeLabelText) sizeLabelText.textContent = i18n('editor.size');
      itemSizeInput.min = 24;
      itemSizeInput.max = 170;
      itemSizeInput.step = 1;
      itemSizeInput.value = item.size;
      sizeValue.textContent = Math.round(item.size);
    }
    itemRotInput.value = Math.round(item.rot || 0);
    rotValue.textContent = Math.round(item.rot || 0) + '°';

    /* Locked items can't be transformed until unlocked. */
    [itemSizeInput, itemRotInput, textSizeInput, textFontSelect, textBoldBtn, textItalicBtn,
      textAlignSeg, textColorInput, itemTextInput].forEach(function (ctrl) {
        if (!ctrl) return;
        if (ctrl === textAlignSeg) {
          ctrl.querySelectorAll('button').forEach(function (b) { b.disabled = locked; });
        } else if (ctrl === textSwatches) {
          /* handled below */
        } else {
          ctrl.disabled = locked;
        }
      });
    textSwatches.querySelectorAll('.text-swatch').forEach(function (b) { b.disabled = locked; });
  }

  function deleteItem(id) {
    var page = currentPage();
    var idx = page.items.findIndex(function (i) { return i.id === id; });
    if (idx < 0) return;
    if (editingId === id) { editingId = null; }
    page.items.splice(idx, 1);
    if (selectedId === id) selectedId = null;
    renderPaper();
    renderPages();
    renderLayers();
    renderSelectedControls();
    scheduleSave();
  }

  function nudgeSelected(dx, dy) {
    var item = getSelectedItem();
    if (!item || item.locked) return;
    item.x = clamp(item.x + dx, 24, PAGE_W - 24);
    item.y = clamp(item.y + dy, 24, PAGE_H - 24);
    var el = getItemEl(item.id);
    if (el) { el.style.left = item.x + 'px'; el.style.top = item.y + 'px'; }
    scheduleSave();
  }

  /* ============================================================
   * Layers panel + ordering + lock
   * ============================================================ */
  function layerIconHTML(item) {
    if (item.type === 'photo') {
      return '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="M21 15l-5-5L5 21"/></svg>';
    }
    if (item.type === 'text') return '<span class="layer-ico-t">T</span>';
    if (item.deco) return '<span class="layer-ico-e">🎞️</span>';
    if (item.imageId) return '<span class="layer-ico-e">🖼️</span>';
    return '<span class="layer-ico-e">' + (item.emoji || '✦') + '</span>';
  }

  function layerName(item) {
    if (item.type === 'photo') return i18n('editor.layerPhotoName');
    if (item.type === 'text') {
      var t = (item.text || '').replace(/\s+/g, ' ').trim();
      return t ? (t.length > 22 ? t.slice(0, 22) + '…' : t) : i18n('editor.layerEmptyText');
    }
    if (item.deco) return i18n('deco.' + item.deco, null, Catalogs.decoLabel(item.deco));
    if (item.imageId) return i18n('editor.layerPictureSticker');
    return i18n('editor.layerStickerName', { emoji: item.emoji || '' });
  }

  function renderLayers() {
    var page = currentPage();
    var ordered = page.items.slice().sort(function (a, b) { return (b.z || 0) - (a.z || 0); });
    layersCount.textContent = ordered.length
      ? i18n(ordered.length === 1 ? 'editor.layersCountOne' : 'editor.layersCountMany', { n: ordered.length })
      : '';
    if (!ordered.length) {
      layersList.innerHTML = '<div class="layers-empty">' + i18n('editor.layersEmptyHtml') + '</div>';
      return;
    }
    layersList.innerHTML = ordered.map(function (item) {
      var name = layerName(item);
      var lockShort = item.locked ? i18n('editor.unlock') : i18n('editor.lock');
      var lockAria = item.locked ? i18n('editor.unlockItemAria') : i18n('editor.lockItemAria');
      return '<div class="layer-row' + (item.id === selectedId ? ' is-active' : '') + (item.locked ? ' is-locked' : '') +
        '" data-layer-id="' + item.id + '" role="button" tabindex="0" aria-label="' + UI.escapeHTML(i18n('editor.selectLayerAria', { name: name })) + '">' +
        '<span class="layer-ico layer-ico-' + item.type + '">' + layerIconHTML(item) + '</span>' +
        '<span class="layer-name">' + UI.escapeHTML(name) + '</span>' +
        '<button class="layer-lock-btn' + (item.locked ? ' is-locked' : '') + '" type="button" ' +
          'data-layer-lock="' + item.id + '" title="' + lockShort + '" ' +
          'aria-label="' + lockAria + '">' +
          (item.locked ? LOCK_SVG : '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="11" width="16" height="10" rx="2.5"/><path d="M8 11V7a4 4 0 0 1 7.6-1.7"/></svg>') +
        '</button>' +
      '</div>';
    }).join('');
  }

  function toggleLock(id, force) {
    var item = findItem(id);
    if (!item) return;
    item.locked = typeof force === 'boolean' ? force : !item.locked;
    var el = getItemEl(id);
    if (el) el.classList.toggle('is-locked', item.locked);
    if (selectedId === id) renderSelectedControls();
    renderLayers();
    scheduleSave();
    UI.toast(item.locked ? i18n('editor.lockedToast') : i18n('editor.unlockedToast'), 'info', 1500);
  }

  function moveLayer(mode) {
    var item = getSelectedItem();
    if (!item) return;
    var page = currentPage();
    var ordered = page.items.slice().sort(function (a, b) { return (a.z || 0) - (b.z || 0); });
    var idx = ordered.indexOf(item);
    if (mode === 'front' && idx < ordered.length - 1) {
      ordered.splice(idx, 1); ordered.push(item);
    } else if (mode === 'back' && idx > 0) {
      ordered.splice(idx, 1); ordered.unshift(item);
    } else if (mode === 'forward' && idx < ordered.length - 1) {
      var a = ordered[idx], b = ordered[idx + 1];
      ordered[idx] = b; ordered[idx + 1] = a;
    } else if (mode === 'backward' && idx > 0) {
      var c = ordered[idx], d = ordered[idx - 1];
      ordered[idx] = d; ordered[idx - 1] = c;
    }
    ordered.forEach(function (it, i) { it.z = i + 1; });
    ordered.forEach(function (it) {
      var el = getItemEl(it.id);
      if (el) el.style.zIndex = it.z;
    });
    renderLayers();
    scheduleSave();
  }

  /* ============================================================
   * Cover customization
   * ============================================================ */
  function renderCoverSwatches() {
    coverSwatches.innerHTML = COVER_COLORS.map(function (c) {
      return '<button type="button" class="swatch-dot" data-color="' + c +
        '" style="background:' + c + '" role="radio" aria-label="' + i18n('editor.coverColorAria', { hex: c }) + '"></button>';
    }).join('');
  }

  var COVER_COLORS = [
    '#e3cfa3', '#d9b98c', '#c9a06a', '#f3ddbd',
    '#f6e6ea', '#ffd9e8', '#f3c6dd', '#e6dcff',
    '#cfe6ff', '#d3ead9', '#f4f3ef', '#2b2b2b'
  ];

  function setCoverColor(color) {
    album.cover.type = 'color';
    album.cover.color = color;
    renderCover();
    scheduleSave();
  }

  function renderCover() {
    var cover = album.cover;
    coverPreview.dataset.theme = album.theme;
    coverPreview.style.setProperty('--cover-color', cover.color || '');
    coverTitleText.textContent = album.title || i18n('common.untitledAlbum');

    var isImage = cover.type === 'image' && cover.imageId;
    coverPreview.classList.toggle('has-image', !!isImage);
    coverRemoveBtn.hidden = !isImage;

    var existingImg = coverPreview.querySelector('img.cover-image');
    if (isImage) {
      var img = existingImg || document.createElement('img');
      img.className = 'cover-image';
      img.alt = '';
      if (!existingImg) coverPreview.insertBefore(img, coverPreview.firstChild);
      Images.url(cover.imageId).then(function (url) {
        if (url && coverPreview.isConnected) img.src = url;
      });
    } else if (existingImg) {
      existingImg.remove();
    }

    coverSwatches.querySelectorAll('.swatch-dot').forEach(function (dot) {
      dot.classList.toggle('is-active',
        cover.type === 'color' && dot.dataset.color.toLowerCase() === String(cover.color || '').toLowerCase());
    });

    if (/^#[0-9a-f]{6}$/i.test(cover.color || '')) {
      coverColorInput.value = cover.color;
      coverColorHex.textContent = cover.color.toUpperCase();
    }
  }

  function handleCoverFile(file) {
    if (!file || !file.type || file.type.indexOf('image/') !== 0) {
      UI.toast(i18n('editor.coverImageInvalidToast'), 'error');
      return;
    }
    coverUploadBtn.disabled = true;
    var original = coverUploadBtn.innerHTML;
    coverUploadBtn.innerHTML = i18n('editor.processing');
    Store.saveImageFile(file).then(function (meta) {
      album.images.push(meta.id);
      album.cover.type = 'image';
      album.cover.imageId = meta.id;
      renderCover();
      scheduleSave();
      UI.toast(i18n('editor.coverUpdatedToast'), 'success', 1700);
    }).catch(function (err) {
      console.error(err);
      UI.toast(i18n('editor.coverProcessFailToast'), 'error');
    }).then(function () {
      coverUploadBtn.disabled = false;
      coverUploadBtn.innerHTML = original;
      coverInput.value = '';
    });
  }

  /* ============================================================
   * Theme picker (right panel)
   * ============================================================ */
  function themeSwatchHTML(theme) {
    var dots = theme.colors.map(function (c) {
      return '<i style="background:' + c + '"></i>';
    }).join('');
    return '<div class="theme-swatch" style="background:' + theme.defaultCover + '">' + dots + '</div>';
  }

  function renderThemePicker() {
    editorThemePicker.innerHTML = UI.THEMES.map(function (theme) {
      var active = theme.id === album.theme;
      return '<button type="button" class="theme-option' + (active ? ' is-selected' : '') +
        '" data-theme-option="' + theme.id + '" role="radio" aria-checked="' + active + '">' +
        themeSwatchHTML(theme) +
        '<span><strong>' + i18n('theme.' + theme.id + '.name', null, theme.name) + '</strong><small>' + i18n('theme.' + theme.id + '.tagline', null, theme.tagline) + '</small></span>' +
      '</button>';
    }).join('');
    var meta = UI.THEME_MAP[album.theme];
    themeNote.textContent = meta ? i18n('theme.' + album.theme + '.desc', null, meta.description) : '';
  }

  function setTheme(themeId) {
    if (!UI.THEME_MAP[themeId] || themeId === album.theme) return;
    album.theme = themeId;
    document.body.dataset.theme = themeId;
    paper.dataset.theme = themeId;
    canvasScroll.dataset.theme = themeId;
    coverPreview.dataset.theme = themeId;
    editorThemePicker.querySelectorAll('.theme-option').forEach(function (b) {
      var on = b.dataset.themeOption === themeId;
      b.classList.toggle('is-selected', on);
      b.setAttribute('aria-checked', String(on));
    });
    var meta = UI.THEME_MAP[themeId];
    themeNote.textContent = meta ? i18n('theme.' + themeId + '.desc', null, meta.description) : '';
    renderPages();
    applyPageStyle();
    scheduleSave();
    UI.toast(i18n('editor.themeAppliedToast', { name: i18n('theme.' + themeId + '.name', null, meta.name) }), 'success', 1700);
  }

  /* ============================================================
   * Autosave
   * ============================================================ */
  function scheduleSave() {
    if (!album) return;
    setSaveState('saving');
    clearTimeout(saveTimer);
    saveTimer = setTimeout(saveNow, 380);
  }

  function saveNow() {
    if (!album) return Promise.resolve();
    clearTimeout(saveTimer);
    album.updatedAt = Date.now();
    setSaveState('saving');
    return Store.putAlbum(album).then(function () {
      setSaveState('saved');
    }).catch(function (err) {
      console.error('[Memento] save failed', err);
      setSaveState('error');
      UI.toast(i18n('editor.saveErrorToast'), 'error', 3200);
    });
  }

  function setSaveState(state) {
    saveState.dataset.state = state;
    saveText.textContent = state === 'saving' ? i18n('editor.saveSaving')
      : state === 'error' ? i18n('editor.saveFailed')
      : i18n('editor.saveSaved');
  }

  /* ============================================================
   * Tabs + mobile drawers
   * ============================================================ */
  function activateTab(name) {
    document.querySelectorAll('.panel-tab').forEach(function (t) {
      var on = t.dataset.tab === name;
      t.classList.toggle('is-active', on);
      t.setAttribute('aria-selected', String(on));
    });
    document.querySelectorAll('.tab-pane').forEach(function (p) {
      var on = p.dataset.pane === name;
      p.classList.toggle('is-active', on);
      p.hidden = !on;
    });
  }

  function openDrawer(which) {
    if (window.innerWidth > 1180) return;
    var panel = which === 'left' ? leftPanel : rightPanel;
    var other = which === 'left' ? rightPanel : leftPanel;
    other.classList.remove('is-open');
    panel.classList.add('is-open');
    panelBackdrop.hidden = false;
    requestAnimationFrame(function () { panelBackdrop.classList.add('is-open'); });
  }
  function closeDrawers() {
    leftPanel.classList.remove('is-open');
    rightPanel.classList.remove('is-open');
    panelBackdrop.classList.remove('is-open');
    setTimeout(function () { panelBackdrop.hidden = true; }, 220);
  }

  /* After adding an object from a mobile drawer the panel dismisses
   * itself immediately; the backdrop must go with it (without the
   * close transition's delayed hidden flag, which could race a quick
   * re-open). No-op on desktop where drawers are permanently visible. */
  function autoCloseLeftDrawer() {
    if (window.innerWidth > 1180) return;
    leftPanel.classList.remove('is-open');
    panelBackdrop.classList.remove('is-open');
    panelBackdrop.hidden = true;
  }

  /* ============================================================
   * Events
   * ============================================================ */
  function bindEvents() {
    /* ---- Tabs ---- */
    document.querySelector('.panel-tabs').addEventListener('click', function (e) {
      var tab = e.target.closest('[data-tab]');
      if (!tab) return;
      activateTab(tab.dataset.tab);
      if (window.innerWidth <= 1180) openDrawer('left');
    });

    /* ---- Mobile drawers ---- */
    toggleLeftBtn.addEventListener('click', function () {
      if (leftPanel.classList.contains('is-open')) closeDrawers(); else openDrawer('left');
    });
    toggleRightBtn.addEventListener('click', function () {
      if (rightPanel.classList.contains('is-open')) closeDrawers(); else openDrawer('right');
    });
    panelBackdrop.addEventListener('click', closeDrawers);

    /* ---- Pages ---- */
    addPageBtn.addEventListener('click', addPage);
    addPageTopBtn.addEventListener('click', addPage);
    pageList.addEventListener('click', function (e) {
      var del = e.target.closest('[data-page-delete]');
      if (del) { e.stopPropagation(); requestDeletePage(del.dataset.pageDelete); return; }
      var row = e.target.closest('.page-row');
      if (row) switchPage(row.dataset.pageId);
    });
    pageList.addEventListener('keydown', function (e) {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      var row = e.target.closest('.page-row');
      if (row && !e.target.closest('[data-page-delete]')) { e.preventDefault(); switchPage(row.dataset.pageId); }
    });

    /* ---- Layers ---- */
    layersList.addEventListener('click', function (e) {
      var lockBtn = e.target.closest('[data-layer-lock]');
      if (lockBtn) { e.stopPropagation(); toggleLock(lockBtn.dataset.layerLock); return; }
      var row = e.target.closest('.layer-row');
      if (row) selectItem(row.dataset.layerId);
    });
    layersList.addEventListener('keydown', function (e) {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      var row = e.target.closest('.layer-row');
      if (row) { e.preventDefault(); selectItem(row.dataset.layerId); }
    });

    /* ---- Photo upload + library ---- */
    uploadBtn.addEventListener('click', function () { fileInput.click(); });
    fileInput.addEventListener('change', function () {
      handleFiles(Array.prototype.slice.call(fileInput.files));
      fileInput.value = '';
    });
    photoLibrary.addEventListener('click', function (e) {
      var thumb = e.target.closest('.lib-thumb');
      if (thumb) addPhotoItem(thumb.dataset.photoId);
    });
    photoLibrary.addEventListener('dragstart', function (e) {
      var thumb = e.target.closest('.lib-thumb');
      if (!thumb) return;
      e.dataTransfer.setData('text/memento-photo', thumb.dataset.photoId);
      e.dataTransfer.effectAllowed = 'copy';
    });

    /* ---- Paper drop targets ---- */
    paper.addEventListener('dragover', function (e) {
      e.preventDefault();
      e.dataTransfer.dropEffect = 'copy';
      paper.classList.add('is-drag-over');
    });
    paper.addEventListener('dragleave', function (e) {
      if (e.target === paper) paper.classList.remove('is-drag-over');
    });
    paper.addEventListener('drop', function (e) {
      e.preventDefault();
      paper.classList.remove('is-drag-over');
      var point = pointerDesign(e);
      var photoId = e.dataTransfer.getData('text/memento-photo');
      if (photoId) { addPhotoItem(photoId, point); return; }
      if (e.dataTransfer.files && e.dataTransfer.files.length) {
        handleFiles(Array.prototype.slice.call(e.dataTransfer.files), point);
      }
    });

    /* ---- Stickers ---- */
    stickerCats.addEventListener('click', function (e) {
      var chip = e.target.closest('[data-sticker-cat]');
      if (!chip) return;
      activeStickerCat = chip.dataset.stickerCat;
      renderStickerCats();
      renderStickers();
    });
    stickerGrid.addEventListener('click', function (e) {
      var decoBtn = e.target.closest('[data-deco]');
      if (decoBtn) { addDecoSticker(decoBtn.dataset.deco); return; }
      var btn = e.target.closest('[data-sticker]');
      if (btn) addSticker(btn.dataset.sticker);
    });
    addCustomStickerBtn.addEventListener('click', function () {
      addCustomSticker(customStickerInput.value);
      customStickerInput.value = '';
      customStickerInput.focus();
    });
    customStickerInput.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') {
        e.preventDefault();
        addCustomSticker(customStickerInput.value);
        customStickerInput.value = '';
      }
    });
    uploadStickerBtn.addEventListener('click', function () { stickerFileInput.click(); });
    stickerFileInput.addEventListener('change', function () {
      handleStickerFile(stickerFileInput.files && stickerFileInput.files[0]);
    });

    /* ---- Text presets ---- */
    textPresetGrid.addEventListener('click', function (e) {
      var card = e.target.closest('[data-text-preset]');
      if (card) addText(card.dataset.textPreset);
    });

    /* ---- Canvas pointer manipulation ---- */
    paperInner.addEventListener('pointerdown', onItemPointerDown);
    paperInner.addEventListener('dblclick', function (e) {
      var textEl = e.target.closest('.text-item');
      if (textEl) startTextEdit(findItem(textEl.dataset.id));
    });
    paperInner.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && editingId) {
        e.stopPropagation();
        if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
        commitTextEdit();
      }
    });
    /* Commit inline text when focus leaves the editable body. */
    paperInner.addEventListener('focusout', function (e) {
      if (editingId && e.target.classList && e.target.classList.contains('text-body')) {
        commitTextEdit();
      }
    });

    /* Click empty paper deselects. */
    paper.addEventListener('pointerdown', function (e) {
      if (!e.target.closest('.scrap-item')) {
        var ae = document.activeElement;
        if (ae && /^(INPUT|TEXTAREA|SELECT)$/.test(ae.tagName)) ae.blur();
        selectItem(null);
      }
    });

    /* ---- Inspector: text ---- */
    itemTextInput.addEventListener('input', function () {
      var item = getSelectedItem();
      if (!item || item.type !== 'text') return;
      item.text = itemTextInput.value;
      var body = textBodyEl(item);
      if (body && editingId !== item.id) body.textContent = item.text;
      scheduleSave();
      renderLayers();
    });
    textFontSelect.addEventListener('change', function () {
      var item = getSelectedItem();
      if (!item || item.type !== 'text') return;
      item.font = textFontSelect.value;
      var body = textBodyEl(item);
      if (body) body.style.cssText = textBodyStyle(item);
      scheduleSave();
    });
    textSizeInput.addEventListener('input', function () {
      var item = getSelectedItem();
      if (!item || item.type !== 'text') return;
      item.fontSize = parseInt(textSizeInput.value, 10) || 30;
      textSizeValue.textContent = item.fontSize;
      var body = textBodyEl(item);
      if (body) body.style.fontSize = item.fontSize + 'px';
      scheduleSave();
    });
    textBoldBtn.addEventListener('click', function () {
      var item = getSelectedItem();
      if (!item || item.type !== 'text' || item.locked) return;
      item.bold = !item.bold;
      var body = textBodyEl(item);
      if (body) body.style.fontWeight = item.bold ? '700' : '400';
      syncTextInspector(item);
      scheduleSave();
    });
    textItalicBtn.addEventListener('click', function () {
      var item = getSelectedItem();
      if (!item || item.type !== 'text' || item.locked) return;
      item.italic = !item.italic;
      var body = textBodyEl(item);
      if (body) body.style.fontStyle = item.italic ? 'italic' : 'normal';
      syncTextInspector(item);
      scheduleSave();
    });
    textAlignSeg.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-align]');
      if (!btn) return;
      var item = getSelectedItem();
      if (!item || item.type !== 'text' || item.locked) return;
      item.align = btn.dataset.align;
      var body = textBodyEl(item);
      if (body) body.style.textAlign = item.align;
      syncTextInspector(item);
      scheduleSave();
    });
    textSwatches.addEventListener('click', function (e) {
      var sw = e.target.closest('[data-text-color]');
      if (!sw) return;
      var item = getSelectedItem();
      if (!item || item.type !== 'text' || item.locked) return;
      item.color = sw.dataset.textColor;
      var body = textBodyEl(item);
      if (body) body.style.color = item.color;
      syncTextInspector(item);
      scheduleSave();
    });
    textColorInput.addEventListener('input', function () {
      var item = getSelectedItem();
      if (!item || item.type !== 'text' || item.locked) return;
      item.color = textColorInput.value;
      textColorHex.textContent = item.color.toUpperCase();
      var body = textBodyEl(item);
      if (body) body.style.color = item.color;
      textSwatches.querySelectorAll('.text-swatch').forEach(function (s) {
        s.classList.toggle('is-active', s.dataset.textColor.toLowerCase() === item.color.toLowerCase());
      });
      scheduleSave();
    });

    /* ---- Inspector: shared size / rotation ---- */
    itemSizeInput.addEventListener('input', function () {
      var item = getSelectedItem();
      if (!item || item.locked) return;
      var val = parseInt(itemSizeInput.value, 10);
      var el = getItemEl(item.id);
      if (item.type === 'photo') {
        item.w = val;
        sizeValue.textContent = val;
        if (el) el.style.width = item.w + 'px';
      } else if (item.type === 'sticker') {
        item.size = val;
        sizeValue.textContent = val;
        if (el) applyStickerSizing(el, item);
      }
      scheduleSave();
    });
    itemRotInput.addEventListener('input', function () {
      var item = getSelectedItem();
      if (!item || item.locked) return;
      item.rot = parseInt(itemRotInput.value, 10) || 0;
      rotValue.textContent = item.rot + '°';
      var el = getItemEl(item.id);
      if (el) el.style.transform = transformFor(item);
      scheduleSave();
    });

    /* ---- Inspector: layers / lock / delete ---- */
    bringFrontBtn.addEventListener('click', function () { moveLayer('front'); });
    layerForwardBtn.addEventListener('click', function () { moveLayer('forward'); });
    layerBackwardBtn.addEventListener('click', function () { moveLayer('backward'); });
    sendBackBtn.addEventListener('click', function () { moveLayer('back'); });
    lockItemBtn.addEventListener('click', function () {
      var item = getSelectedItem();
      if (item) toggleLock(item.id);
    });
    deleteItemBtn.addEventListener('click', function () {
      var item = getSelectedItem();
      if (item) deleteItem(item.id);
    });

    /* ---- Page style ---- */
    pagePresetRow.addEventListener('click', function (e) {
      var chip = e.target.closest('[data-preset]');
      if (chip) applyPreset(chip.dataset.preset);
    });
    paperGrid.addEventListener('click', function (e) {
      var chip = e.target.closest('[data-paper-id]');
      if (chip) setPaperTexture(chip.dataset.paperId);
    });
    borderRow.addEventListener('click', function (e) {
      var chip = e.target.closest('[data-border-id]');
      if (chip) setBorderStyle(chip.dataset.borderId);
    });
    borderColorInput.addEventListener('input', function () {
      var page = currentPage();
      var border = pageBorderState(page);
      border.color = borderColorInput.value;
      borderColorHex.textContent = borderColorInput.value.toUpperCase();
      paper.style.setProperty('--pb-color', border.color);
      renderBorderLayer(border.id, border.color);
      scheduleSave();
    });

    /* ---- Cover ---- */
    coverUploadBtn.addEventListener('click', function () { coverInput.click(); });
    coverInput.addEventListener('change', function () {
      handleCoverFile(coverInput.files && coverInput.files[0]);
    });
    coverRemoveBtn.addEventListener('click', function () {
      album.cover = { type: 'color', color: coverColorInput.value || '#e3cfa3', imageId: null };
      renderCover();
      scheduleSave();
    });
    coverSwatches.addEventListener('click', function (e) {
      var dot = e.target.closest('[data-color]');
      if (dot) setCoverColor(dot.dataset.color);
    });
    coverColorInput.addEventListener('input', function () { setCoverColor(coverColorInput.value); });

    /* ---- Album details ---- */
    detailTitleInput.addEventListener('input', function () {
      album.title = detailTitleInput.value;
      topAlbumTitle.textContent = album.title || i18n('common.untitledAlbum');
      coverTitleText.textContent = album.title || i18n('common.untitledAlbum');
      document.title = (album.title || i18n('common.untitledAlbum')) + ' · Memento';
      scheduleSave();
    });
    detailDescInput.addEventListener('input', function () {
      album.description = detailDescInput.value;
      scheduleSave();
    });

    /* ---- Theme ---- */
    editorThemePicker.addEventListener('click', function (e) {
      var opt = e.target.closest('[data-theme-option]');
      if (opt) setTheme(opt.dataset.themeOption);
    });

    /* ---- Keyboard ---- */
    document.addEventListener('keydown', onDocumentKeydown);

    /* ---- Flush save when leaving / hiding ---- */
    document.addEventListener('visibilitychange', function () {
      if (document.visibilityState === 'hidden') saveNow();
    });
    window.addEventListener('beforeunload', function () { saveNow(); });
  }

  function textBodyEl(item) {
    var el = getItemEl(item.id);
    return el ? el.querySelector('.text-body') : null;
  }

  function onDocumentKeydown(e) {
    var target = e.target;
    var typing = target && (
      target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT' ||
      target.isContentEditable
    );

    if (e.key === 'Escape') {
      if (editingId) { commitTextEdit(); return; }
      if (leftPanel.classList.contains('is-open') || rightPanel.classList.contains('is-open')) {
        closeDrawers();
        return;
      }
      if (selectedId) { selectItem(null); return; }
    }

    if (typing) return;

    var item = getSelectedItem();

    if ((e.key === 'Delete' || e.key === 'Backspace') && item) {
      e.preventDefault();
      deleteItem(item.id);
      return;
    }
    if (e.key === 'Enter' && item && item.type === 'text') {
      e.preventDefault();
      startTextEdit(item);
      return;
    }
    if (e.key === 'ArrowUp' || e.key === 'ArrowDown' || e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      if (!item) return;
      e.preventDefault();
      var step = e.shiftKey ? 14 : 4;
      if (e.key === 'ArrowUp') nudgeSelected(0, -step);
      if (e.key === 'ArrowDown') nudgeSelected(0, step);
      if (e.key === 'ArrowLeft') nudgeSelected(-step, 0);
      if (e.key === 'ArrowRight') nudgeSelected(step, 0);
      return;
    }
    if (item && (e.key === ']' || e.key === '[')) {
      e.preventDefault();
      if (e.key === ']') moveLayer(e.shiftKey ? 'front' : 'forward');
      else moveLayer(e.shiftKey ? 'back' : 'backward');
    }
  }

  /* ============================================================
   * Stage 3 bridge — lets the Read / Export top-bar entry flush
   * the latest edits before leaving the editor or rendering.
   * Read-only exposure; all editing still flows through this IIFE.
   * ============================================================ */
  window.MementoEditorAPI = {
    getAlbum: function () { return album; },
    getAlbumId: function () { return new URLSearchParams(window.location.search).get('id'); },
    flush: function () { return saveNow(); }
  };

  /* ============================================================
   * Language switching — re-render localized chrome in place.
   * Never reloads and never touches album data, current page or
   * the selected element.
   * ============================================================ */
  function refreshEditorLanguage() {
    if (!album) {
      if (editorMissing && !editorMissing.hidden) document.title = i18n('editor.docNotFoundTitle');
      return;
    }
    /* Persist any half-finished inline text before rebuilding the paper. */
    if (editingId) commitTextEdit(true);

    document.title = (album.title || i18n('common.untitledAlbum')) + ' · Memento';

    /* Catalog-driven pickers are rendered once at boot; rebuild them so
     * category / font / preset / paper / border / deco labels update. */
    renderThemePicker();
    renderCoverSwatches();
    renderTextFontOptions();
    renderTextSwatches();
    renderTextPresets();
    renderStickerCats();
    renderStickers();
    renderPageStylePicker();

    /* renderAll refreshes title/description fields, pages, library, paper,
     * layers, page-style controls, cover and the selected-item inspector. */
    renderAll();
    setSaveState(saveState.dataset.state || 'saved');
  }

  window.addEventListener('memento:langchange', refreshEditorLanguage);

  init();
})();