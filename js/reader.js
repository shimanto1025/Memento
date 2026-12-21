/* ============================================================
 * Memento — Stage 3 dedicated Book Reader controller
 *
 * Owns the finished-book experience:
 *   cover  ->  open transition  ->  spread/single reading  ->  back cover
 * Handles fit-to-stage scaling, spread pagination, the CSS 3D
 * page-turn leaf, first/prev/next/last navigation, keyboard,
 * touch swipe, fullscreen and responsive mode switching.
 *
 * Rendering of every page is delegated to MementoBookRender so
 * the reader, PDF pipeline and HTML export stay pixel-consistent.
 * ============================================================ */
(function () {
  'use strict';

  var Store = window.MementoStore;
  var Images = window.MementoImages;
  var UI = window.MementoUI;
  var BR = window.MementoBookRender;
  var CSS = window.MementoBookCSS;
  var I18n = window.MementoI18n;

  function i18n(key, vars, fallback) {
    return I18n ? I18n.t(key, vars, fallback) : (fallback != null ? fallback : key);
  }

  /* Design coordinates (must match css/reader.css geometry). */
  var PW = BR.PAGE_W;   // 960
  var PH = BR.PAGE_H;   // 640
  var PAD_X = 22, PAD_Y = 18, SPINE = 26;
  var SPREAD_W = PW * 2 + SPINE + PAD_X * 2; // 1990
  var SPREAD_H = PH + PAD_Y * 2;             // 676
  var SINGLE_PAD = 14;
  var SINGLE_W = PW + SINGLE_PAD * 2;         // 988
  var SINGLE_H = PH + SINGLE_PAD * 2;         // 668
  var TURN_MS = 620;

  function $(id) { return document.getElementById(id); }

  /* Inject the canonical page CSS (same string exports embed). */
  var styleEl = document.createElement('style');
  styleEl.id = 'mbBookPageStyles';
  styleEl.textContent = CSS.page;
  document.head.appendChild(styleEl);

  var root = $('readerRoot');
  var stage = $('readerStage');
  var loadingEl = $('readerLoading');
  var missingEl = $('readerMissing');
  var coverStage = $('coverStage');
  var bookStage = $('bookStage');
  var backStage = $('backStage');
  var closedBook = $('closedBook');
  var frontCover = $('frontCover');
  var backCover = $('backCover');
  var coverTitle = $('coverTitle');
  var coverSub = $('coverSub');
  var backTitle = $('backTitle');
  var backSub = $('backSub');

  var bookViewport = $('bookViewport');
  var bookScale = $('bookScale');
  var bookDesign = $('bookDesign');
  var leftSlot = $('leftSlot');
  var rightSlot = $('rightSlot');
  var turnLayer = $('turnLayer');

  var indicatorMain = $('indicatorMain');
  var indicatorSub = $('indicatorSub');
  var keyhint = $('readerKeyhint');

  var state = {
    albumId: new URLSearchParams(location.search).get('id'),
    album: null,
    pages: [],
    phase: 'loading',       // loading | cover | opening | reading | back | missing
    mode: 'spread',         // spread | single
    index: 0,               // group index (spread) or page index (single)
    page: 0,                // last primary 0-based page
    turning: false
  };

  var reduceMotion = window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ----------------------------------------------------------
   * Small helpers
   * ---------------------------------------------------------- */
  function setPhase(phase) {
    state.phase = phase;
    root.setAttribute('data-phase', phase);
    loadingEl.hidden = phase !== 'loading';
    missingEl.hidden = phase !== 'missing';
    coverStage.hidden = phase !== 'cover' && phase !== 'opening';
    bookStage.hidden = phase !== 'reading';
    backStage.hidden = phase !== 'back';
    updateChrome();
    emitState();
  }

  function setMode(mode) {
    state.mode = mode;
    root.setAttribute('data-mode', mode);
    applyScale();
    updateChrome();
    emitState();
  }

  function groupCount(n) { return Math.floor(n / 2) + 1; }

  /* Resolve which 0-based page sits in a slot for the current pos. */
  function slotIndex(side) {
    var n = state.pages.length;
    if (state.mode === 'single') return side === 'right' ? state.index : null;
    var g = state.index;
    if (g === 0) return side === 'right' ? 0 : null;
    var left = 2 * g - 1;
    if (side === 'left') return left < n ? left : null;
    var right = 2 * g;
    return right < n ? right : null;
  }

  function primaryPage() {
    var r = slotIndex('right');
    if (r != null) return r;
    var l = slotIndex('left');
    return l == null ? 0 : l;
  }

  function endpaperHTML(side) {
    return '<div class="paper mb-endpaper" data-theme="' + state.album.theme + '" aria-hidden="true">' +
      '<div class="mb-end-mark">' + (side === 'left' ? '✦' : '❀') + '</div></div>';
  }

  function renderSlot(slotEl, pageIndex) {
    slotEl.innerHTML = '';
    if (pageIndex == null) {
      slotEl.innerHTML = endpaperHTML(slotEl === leftSlot ? 'left' : 'right');
      return;
    }
    var page = state.pages[pageIndex];
    var rendered = BR.renderPage(page, state.album);
    slotEl.appendChild(rendered.el);
    rendered.ready.catch(function () { /* placeholders already painted */ });
  }

  function renderBook() {
    turnLayer.innerHTML = '';
    renderSlot(leftSlot, slotIndex('left'));
    renderSlot(rightSlot, slotIndex('right'));
    state.page = primaryPage();
  }

  /* ----------------------------------------------------------
   * Responsive fit scaling
   * ---------------------------------------------------------- */
  function computeMode() {
    var wide = window.matchMedia('(min-width: 1100px) and (min-height: 600px)').matches;
    return wide ? 'spread' : 'single';
  }

  function applyScale() {
    var spread = state.mode === 'spread';
    var dw = spread ? SPREAD_W : SINGLE_W;
    var dh = spread ? SPREAD_H : SINGLE_H;
    var vw = bookViewport.clientWidth || 1;
    var vh = bookViewport.clientHeight || 1;
    var s = Math.min(vw / dw, vh / dh);
    s = Math.max(0.18, Math.min(s, 1.4));
    bookScale.style.width = (dw * s) + 'px';
    bookScale.style.height = (dh * s) + 'px';
    bookDesign.style.width = dw + 'px';
    bookDesign.style.height = dh + 'px';
    bookDesign.style.transform = 'scale(' + s + ')';
  }

  /* ----------------------------------------------------------
   * Chrome (indicator + enabled states)
   * ---------------------------------------------------------- */
  function updateChrome() {
    var n = state.pages.length;
    var phase = state.phase;
    var atStart = false, atEnd = false;

    if (phase === 'reading') {
      if (state.mode === 'single') {
        atStart = state.index <= 0;
        atEnd = state.index >= n - 1;
        indicatorMain.textContent = i18n('reader.pageN', { n: state.index + 1 });
        indicatorSub.textContent = i18n('reader.ofN', { n: n });
      } else {
        var li = slotIndex('left'), ri = slotIndex('right');
        var nums = [li, ri].filter(function (x) { return x != null; }).map(function (x) { return x + 1; });
        atStart = state.index <= 0;
        atEnd = state.index >= groupCount(n) - 1;
        indicatorMain.textContent = nums.length === 1
          ? i18n('reader.pageN', { n: nums[0] })
          : i18n('reader.pagesRange', { a: nums[0], b: nums[nums.length - 1] });
        indicatorSub.textContent = i18n('reader.ofN', { n: n });
      }
    } else if (phase === 'opening' || phase === 'cover' || phase === 'loading') {
      indicatorMain.textContent = i18n('reader.indicatorCover');
      indicatorSub.textContent = i18n('reader.frontCover');
    } else if (phase === 'back') {
      indicatorMain.textContent = i18n('reader.backCover');
      indicatorSub.textContent = i18n('reader.theEnd');
    } else if (phase === 'missing') {
      indicatorMain.textContent = i18n('reader.unavailable');
      indicatorSub.textContent = i18n('reader.bookNotFound');
    }

    var reading = phase === 'reading';
    var onCover = phase === 'cover' || phase === 'opening' || phase === 'loading';
    var onBack = phase === 'back';
    var missing = phase === 'missing';

    $('firstBtn').disabled = state.turning || onCover || missing;
    $('prevBtn').disabled = state.turning || onCover || missing;
    $('edgePrev').disabled = state.turning || onCover || missing;
    $('lastBtn').disabled = state.turning || onBack || missing || (reading && atEnd);
    /* Next stays enabled on the last page so readers can reach the back cover. */
    $('nextBtn').disabled = state.turning || onBack || missing;
    $('edgeNext').disabled = state.turning || onBack || missing;

    root.setAttribute('data-index', String(state.index));
    root.setAttribute('data-page', String(state.page + 1));
    root.setAttribute('data-page-count', String(n));
    root.setAttribute('data-at-start', String(reading && atStart));
    root.setAttribute('data-at-end', String(reading && atEnd));
  }

  function emitState() {
    try {
      document.dispatchEvent(new CustomEvent('memento:reader-state', { detail: getState() }));
    } catch (e) { /* CustomEvent unsupported — harmless */ }
  }

  function getState() {
    return {
      phase: state.phase,
      mode: state.mode,
      index: state.index,
      page: state.page + 1,
      pageCount: state.pages.length,
      groupCount: groupCount(state.pages.length),
      turning: state.turning,
      albumId: state.albumId
    };
  }

  /* ----------------------------------------------------------
   * Phase transitions
   * ---------------------------------------------------------- */
  function populateCovers(album) {
    var theme = UI.THEME_MAP[album.theme] || UI.THEME_MAP.vintage;
    var cover = album.cover || {};
    var color = cover.color || theme.defaultCover;
    var dateLabel = album.updatedAt ? UI.formatDate(album.updatedAt) : '';

    document.body.setAttribute('data-theme', album.theme);
    root.setAttribute('data-theme', album.theme);
    document.title = i18n('reader.docDynamic', { title: album.title || i18n('reader.docFallback') });
    $('readerAlbumTitle').textContent = album.title || i18n('reader.untitled');
    var pageLabel = i18n(album.pages.length === 1 ? 'reader.pagesCountOne' : 'reader.pagesCountMany', { n: album.pages.length });
    var subEl = $('readerAlbumSub');
    subEl.innerHTML = '<span class="ras-pages">' + UI.escapeHTML(pageLabel) + '</span>' +
      (dateLabel ? '<span class="ras-sep" aria-hidden="true">·</span><span class="ras-date">' + UI.escapeHTML(dateLabel) + '</span>' : '');

    coverTitle.textContent = album.title || i18n('reader.untitled');
    coverSub.textContent = album.description ||
      (dateLabel ? i18n('reader.coverSubDate', { date: dateLabel }) : i18n('reader.coverSubFallback'));
    frontCover.style.setProperty('--cover-color', color);
    frontCover.setAttribute('data-theme', album.theme);

    backCover.style.setProperty('--cover-color', color);
    backCover.setAttribute('data-theme', album.theme);
    backTitle.textContent = album.title || i18n('reader.backTitleFallback');
    backSub.textContent = (album.description ? album.description + '  ·  ' : '') +
      (dateLabel ? i18n('reader.backSubDate', { date: dateLabel }) : i18n('reader.backSubFallback'));

    if (cover.type === 'image' && cover.imageId && Images) {
      Images.url(cover.imageId).then(function (url) {
        if (!url) return;
        if (frontCover.querySelector('.cb-cover-photo')) return;
        var img = document.createElement('img');
        img.className = 'cb-cover-photo';
        img.alt = '';
        img.src = url;
        var scrim = document.createElement('div');
        scrim.className = 'cb-cover-scrim';
        frontCover.insertBefore(img, frontCover.firstChild);
        frontCover.insertBefore(scrim, img.nextSibling);
        frontCover.classList.add('has-image');
      }).catch(function () { /* color cover still looks complete */ });
    }

    var editHref = 'editor.html?id=' + encodeURIComponent(album.id);
    $('readerEditBtn').href = editHref;
    $('coverEditBtn').href = editHref;
  }

  function showMissing() {
    $('readerAlbumTitle').textContent = i18n('reader.topMissingTitle');
    $('readerAlbumSub').textContent = i18n('reader.topSub');
    document.title = i18n('reader.docMissing');
    setPhase('missing');
  }

  function openBook() {
    if (state.phase !== 'cover') return;
    hideHint();
    if (reduceMotion) {
      state.index = 0;
      setPhase('reading');
      renderBook();
      applyScale();
      updateChrome();
      return;
    }
    setPhase('opening');
    closedBook.classList.add('is-opening');
    window.setTimeout(function () {
      closedBook.classList.remove('is-opening');
      state.index = 0;
      setPhase('reading');
      renderBook();
      applyScale();
      updateChrome();
    }, 980);
  }

  function goCover() {
    if (state.phase === 'cover') return;
    state.turning = false;
    turnLayer.innerHTML = '';
    setPhase('cover');
  }

  function goBackCover() {
    hideHint();
    state.turning = false;
    turnLayer.innerHTML = '';
    setPhase('back');
  }

  function readAgain() {
    hideHint();
    state.index = 0;
    setPhase('reading');
    renderBook();
    applyScale();
  }

  /* Jump straight to the reading view at a 0-based page. */
  function enterAtPage(pageIndex) {
    var n = state.pages.length;
    var p = Math.max(0, Math.min(pageIndex, n - 1));
    if (state.mode === 'single') {
      state.index = p;
    } else {
      state.index = p === 0 ? 0 : Math.ceil(p / 2);
    }
    if (state.phase !== 'reading') setPhase('reading');
    renderBook();
    applyScale();
    updateChrome();
  }

  function firstPage() {
    hideHint();
    if (state.phase === 'cover' || state.phase === 'opening') { openBook(); return; }
    enterAtPage(0);
  }

  function lastPage() {
    hideHint();
    if (!state.pages.length) return;
    enterAtPage(state.pages.length - 1);
  }

  function goToPage(oneBased) {
    var n = state.pages.length;
    var p = Math.max(1, Math.min(parseInt(oneBased, 10) || 1, n)) - 1;
    enterAtPage(p);
  }

  /* ----------------------------------------------------------
   * Page turning
   * ---------------------------------------------------------- */
  function capturePaper(slotEl) {
    var paper = slotEl.querySelector('.paper');
    return paper ? paper.cloneNode(true) : null;
  }

  function buildLeaf(dir, frontNode, backNode) {
    var leaf = document.createElement('div');
    leaf.className = 'turn-leaf ' + (dir > 0 ? 'turn-next' : 'turn-prev');

    var front = document.createElement('div');
    front.className = 'leaf-face leaf-front';
    if (frontNode) front.appendChild(frontNode);
    var fs = document.createElement('span');
    fs.className = 'leaf-shade leaf-shade-front';
    front.appendChild(fs);

    var back = document.createElement('div');
    back.className = 'leaf-face leaf-back';
    if (backNode) back.appendChild(backNode);
    var bs = document.createElement('span');
    bs.className = 'leaf-shade leaf-shade-back';
    back.appendChild(bs);

    leaf.appendChild(front);
    leaf.appendChild(back);

    /* Position over the turning slot in design coordinates. */
    if (state.mode === 'spread') {
      if (dir > 0) { leaf.style.left = (PAD_X + PW + SPINE) + 'px'; leaf.style.top = PAD_Y + 'px'; }
      else { leaf.style.left = PAD_X + 'px'; leaf.style.top = PAD_Y + 'px'; }
    } else {
      leaf.style.left = SINGLE_PAD + 'px';
      leaf.style.top = SINGLE_PAD + 'px';
    }
    leaf.style.width = PW + 'px';
    leaf.style.height = PH + 'px';
    return leaf;
  }

  function turn(dir) {
    if (state.turning) return;
    if (state.phase === 'cover' || state.phase === 'opening') {
      if (dir > 0) openBook();
      return;
    }
    if (state.phase === 'back') {
      if (dir < 0) { hideHint(); enterAtPage(state.pages.length - 1); }
      return;
    }
    if (state.phase !== 'reading') return;

    var n = state.pages.length;
    var targetIndex;

    if (state.mode === 'single') {
      targetIndex = state.index + dir;
      if (targetIndex >= n) { goBackCover(); return; }
      if (targetIndex < 0) { goCover(); return; }
    } else {
      var gc = groupCount(n);
      targetIndex = state.index + dir;
      if (targetIndex >= gc) { goBackCover(); return; }
      if (targetIndex < 0) { goCover(); return; }
    }

    hideHint();

    if (reduceMotion) {
      state.index = targetIndex;
      renderBook();
      updateChrome();
      return;
    }

    /* Capture moving faces BEFORE re-rendering the underneath spread. */
    var frontNode, backNode;
    if (state.mode === 'spread') {
      if (dir > 0) {
        frontNode = capturePaper(rightSlot);
        /* target left page = 2*targetIndex - 1 */
        var tl = 2 * targetIndex - 1;
        backNode = tl >= 0 && tl < n ? BR.renderPage(state.pages[tl], state.album).el : null;
      } else {
        frontNode = capturePaper(leftSlot);
        /* target right page of previous group */
        var tr = targetIndex === 0 ? 0 : 2 * targetIndex;
        backNode = tr < n ? BR.renderPage(state.pages[tr], state.album).el : null;
      }
    } else {
      frontNode = capturePaper(rightSlot);
      backNode = BR.renderPage(state.pages[targetIndex], state.album).el;
    }

    state.turning = true;
    state.index = targetIndex;
    renderBook();
    updateChrome();

    var leaf = buildLeaf(dir, frontNode, backNode);
    turnLayer.appendChild(leaf);

    var settled = false;
    function finish() {
      if (settled) return;
      settled = true;
      state.turning = false;
      if (leaf.parentNode) leaf.parentNode.removeChild(leaf);
      updateChrome();
    }
    leaf.addEventListener('animationend', finish, { once: true });
    window.setTimeout(finish, TURN_MS + 180);
  }

  function next() { turn(1); }
  function prev() { turn(-1); }

  var hintTimer = null;
  function hideHint() {
    if (!keyhint || keyhint.classList.contains('is-hidden')) return;
    keyhint.classList.add('is-hidden');
    try { localStorage.setItem('memento_reader_hint_seen', '1'); } catch (e) { /* private mode */ }
  }
  try {
    if (localStorage.getItem('memento_reader_hint_seen') === '1' && keyhint) keyhint.classList.add('is-hidden');
  } catch (e) { /* ignore */ }

  /* ----------------------------------------------------------
   * Wire controls
   * ---------------------------------------------------------- */
  function wireControls() {
    $('openBookBtn').addEventListener('click', openBook);
    $('readAgainBtn').addEventListener('click', readAgain);
    $('backEditBtn').addEventListener('click', function () {
      window.location.href = 'editor.html?id=' + encodeURIComponent(state.albumId);
    });

    $('firstBtn').addEventListener('click', firstPage);
    $('lastBtn').addEventListener('click', lastPage);
    $('prevBtn').addEventListener('click', prev);
    $('nextBtn').addEventListener('click', next);
    $('edgePrev').addEventListener('click', prev);
    $('edgeNext').addEventListener('click', next);

    $('readerExportBtn').addEventListener('click', function () {
      if (window.MementoExportDialog) {
        window.MementoExportDialog.open({ album: state.album, albumId: state.albumId, source: 'reader' });
      }
    });

    var fsBtn = $('readerFsBtn');
    fsBtn.addEventListener('click', toggleFullscreen);
    document.addEventListener('fullscreenchange', function () {
      var active = !!document.fullscreenElement;
      fsBtn.setAttribute('aria-pressed', String(active));
      fsBtn.title = active ? i18n('reader.exitFsTitle') : i18n('reader.fsTitle');
      window.setTimeout(applyScale, 60);
    });

    /* Keyboard navigation */
    document.addEventListener('keydown', function (e) {
      var tag = (e.target && e.target.tagName) || '';
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (e.target && e.target.isContentEditable)) return;
      if (document.querySelector('.exd-overlay')) return; /* export modal owns keys */
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      switch (e.key) {
        case 'ArrowRight':
        case 'ArrowDown':
        case 'PageDown':
          e.preventDefault(); next(); break;
        case 'ArrowLeft':
        case 'ArrowUp':
        case 'PageUp':
          e.preventDefault(); prev(); break;
        case 'Home':
          e.preventDefault(); firstPage(); break;
        case 'End':
          e.preventDefault(); lastPage(); break;
        case ' ':
          /* Let focused buttons activate natively; otherwise turn. */
          if (tag !== 'BUTTON') { e.preventDefault(); next(); }
          break;
        case 'f':
        case 'F':
          if (tag !== 'BUTTON') toggleFullscreen();
          break;
        default:
          break;
      }
    });

    /* Touch swipe on the book stage */
    var tx = 0, ty = 0, ttime = 0, touching = false;
    bookStage.addEventListener('touchstart', function (e) {
      if (e.touches.length !== 1) return;
      if (e.target.closest('.edge-nav')) return;
      touching = true;
      tx = e.touches[0].clientX;
      ty = e.touches[0].clientY;
      ttime = Date.now();
    }, { passive: true });

    bookStage.addEventListener('touchend', function (e) {
      if (!touching) return;
      touching = false;
      var t = e.changedTouches[0];
      var dx = t.clientX - tx;
      var dy = t.clientY - ty;
      var dt = Date.now() - ttime;
      if (Math.abs(dx) < 44 || Math.abs(dx) <= Math.abs(dy) * 1.15) return;
      if (dt > 900) return;
      if (dx < 0) next(); else prev();
    }, { passive: true });

    /* Swipe on the cover opens the book */
    var cx = 0;
    coverStage.addEventListener('touchstart', function (e) { cx = e.touches[0].clientX; }, { passive: true });
    coverStage.addEventListener('touchend', function (e) {
      var dx = e.changedTouches[0].clientX - cx;
      if (dx < -50) openBook();
    }, { passive: true });

    /* Responsive mode + scale */
    var resizeRaf = 0;
    window.addEventListener('resize', function () {
      if (resizeRaf) cancelAnimationFrame(resizeRaf);
      resizeRaf = requestAnimationFrame(function () {
        var want = computeMode();
        if (want !== state.mode && state.phase === 'reading') {
          var keepPage = state.page;
          setMode(want);
          enterAtPage(keepPage);
        } else {
          if (want !== state.mode) setMode(want);
          applyScale();
        }
      });
    });

    if (window.ResizeObserver) {
      var ro = new ResizeObserver(function () { applyScale(); });
      ro.observe(bookViewport);
    }
  }

  function toggleFullscreen() {
    try {
      if (!document.fullscreenElement) {
        var el = document.documentElement;
        if (el.requestFullscreen) el.requestFullscreen().catch(function () { /* user gesture issues */ });
      } else if (document.exitFullscreen) {
        document.exitFullscreen().catch(function () { /* ignore */ });
      }
    } catch (e) { /* fullscreen unavailable */ }
  }

  /* ----------------------------------------------------------
   * Boot
   * ---------------------------------------------------------- */
  function boot() {
    wireControls();
    setMode(computeMode());

    if (!state.albumId || !Store) { showMissing(); return; }

    Store.init().then(function () {
      return Store.getAlbum(state.albumId);
    }).then(function (album) {
      if (!album) { showMissing(); return; }
      BR.normalizeAlbum(album);
      state.album = album;
      state.pages = album.pages;
      populateCovers(album);
      applyScale();
      /* Brief loading beat so the opening feels intentional. */
      window.setTimeout(function () { setPhase('cover'); }, 250);
    }).catch(function (err) {
      console.error('[Memento reader] failed to load album', err);
      showMissing();
    });
  }

  /* ----------------------------------------------------------
   * Language switching — refresh localized chrome in place.
   * Reading position, phase and album data are untouched.
   * ---------------------------------------------------------- */
  function refreshReaderLanguage() {
    if (!state.album) {
      if (state.phase === 'missing') showMissing();
      updateChrome();
      return;
    }
    populateCovers(state.album);
    updateChrome();
    if (state.phase === 'reading') renderBook();
    applyScale();
  }
  window.addEventListener('memento:langchange', refreshReaderLanguage);

  /* Deterministic test / automation hooks. */
  window.__mementoReader = {
    next: next,
    prev: prev,
    first: firstPage,
    last: lastPage,
    openBook: openBook,
    goCover: goCover,
    goBack: goBackCover,
    readAgain: readAgain,
    goToPage: goToPage,
    getState: getState,
    applyScale: applyScale
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
