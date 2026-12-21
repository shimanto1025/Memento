/* ============================================================
 * Memento — Stage 3 standalone interactive HTML export
 *
 * Produces ONE self-contained .html file:
 *   - every photograph / sticker / cover image embedded as data URI
 *   - all page CSS + reader chrome CSS inlined
 *   - the full dependency-free reader controller inlined
 *   - optional embedded woff2 fonts (js/export-fonts.js)
 *
 * The result opens from file://, works offline, never touches
 * IndexedDB / blob: URLs / app-relative resources.
 * ============================================================ */
(function () {
  'use strict';

  var BR = window.MementoBookRender;
  var CSS = window.MementoBookCSS;
  var TPL = window.MementoExportTemplate;
  var I18n = window.MementoI18n;

  function i18n(key, vars, fallback) {
    return I18n ? I18n.t(key, vars, fallback) : (fallback != null ? fallback : key);
  }

  var ICON_FS = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 3H5a2 2 0 0 0-2 2v3"/><path d="M21 8V5a2 2 0 0 0-2-2h-3"/><path d="M3 16v3a2 2 0 0 0 2 2h3"/><path d="M16 21h3a2 2 0 0 0 2-2v-3"/></svg>';
  var ICON_PREV = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg>';
  var ICON_NEXT = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg>';
  var ICON_FIRST = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M19 20L9 12l10-8v16Z"/><path d="M5 19V5"/></svg>';
  var ICON_LAST = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 4l10 8-10 8V4Z"/><path d="M19 5v14"/></svg>';

  function readerBody() {
    return '' +
      '<div class="xr-app" id="xrApp" data-phase="cover" data-mode="spread">' +
        '<header class="xr-top"><div class="xr-top-inner">' +
          '<span class="xr-brand"><span class="xr-dot" aria-hidden="true">✦</span><span class="xr-brand-text">Memento</span></span>' +
          '<span class="xr-top-sep" aria-hidden="true"></span>' +
          '<div class="xr-title" id="xrTitle"></div>' +
          '<button class="xr-icon" id="xrFs" type="button" title="' + i18n('reader.fsTitle') + '" aria-label="' + i18n('reader.fsAria') + '">' + ICON_FS + '</button>' +
        '</div></header>' +

        '<main class="xr-stage">' +
          '<section class="xr-cover-stage" id="xrCoverStage">' +
            '<div class="xr-book-wrap"><div class="xr-closed-book" id="xrClosedBook">' +
              '<div class="xr-pages" aria-hidden="true"></div>' +
              '<div class="xr-cover" id="xrCover"></div>' +
            '</div></div>' +
            '<div class="xr-cover-actions">' +
              '<button class="xr-btn xr-btn-primary" id="xrOpen" type="button">' + i18n('reader.openBook') + '</button>' +
            '</div>' +
            '<p class="xr-hint">' + i18n('reader.coverHintHtml') + '</p>' +
          '</section>' +

          '<section class="xr-book-stage" id="xrBookStage" hidden>' +
            '<button class="xr-edge xr-prev" id="xrEdgePrev" type="button" aria-label="' + i18n('reader.prevPage') + '">' + ICON_PREV + '</button>' +
            '<div class="xr-viewport" id="xrViewport"><div class="xr-scale" id="xrScale"><div class="xr-design" id="xrDesign">' +
              '<div class="xr-book"><div class="xr-spread" id="xrSpread">' +
                '<div class="xr-slot xr-left" id="xrLeft"></div>' +
                '<div class="xr-spine" aria-hidden="true"></div>' +
                '<div class="xr-slot xr-right" id="xrRight"></div>' +
              '</div><div class="xr-turn" id="xrTurn"></div></div>' +
            '</div></div></div>' +
            '<button class="xr-edge xr-next" id="xrEdgeNext" type="button" aria-label="' + i18n('reader.nextPage') + '">' + ICON_NEXT + '</button>' +
          '</section>' +

          '<section class="xr-back-stage" id="xrBackStage" hidden>' +
            '<div class="xr-closed-book"><div class="xr-pages" aria-hidden="true"></div><div class="xr-cover" id="xrBackCover"></div></div>' +
            '<p class="xr-back-note">' + i18n('reader.backNote') + '</p>' +
            '<div class="xr-cover-actions">' +
              '<button class="xr-btn xr-btn-primary" id="xrAgain" type="button">' + i18n('reader.readAgain') + '</button>' +
            '</div>' +
          '</section>' +
        '</main>' +

        '<nav class="xr-nav" aria-label="' + i18n('reader.navAria') + '">' +
          '<button id="xrFirst" type="button" aria-label="' + i18n('reader.firstAria') + '">' + ICON_FIRST + '</button>' +
          '<button id="xrPrev" class="xr-step" type="button" aria-label="' + i18n('reader.prevPage') + '">' + ICON_PREV + '</button>' +
          '<div class="xr-ind" id="xrInd">' + i18n('reader.indicatorCover') + '</div>' +
          '<button id="xrNext" class="xr-step" type="button" aria-label="' + i18n('reader.nextPage') + '">' + ICON_NEXT + '</button>' +
          '<button id="xrLast" type="button" aria-label="' + i18n('reader.lastAria') + '">' + ICON_LAST + '</button>' +
        '</nav>' +
      '</div>';
  }

  /* Escape "<" inside the JSON payload as unicode escapes so user
   * content can never terminate the <script> block. JS parses them
   * straight back to the original characters. */
  function safeJSON(value) {
    return JSON.stringify(value)
      .replace(/</g, '\\u003c')
      .replace(/>/g, '\\u003e')
      .replace(/\u2028/g, '\\u2028')
      .replace(/\u2029/g, '\\u2029');
  }

  function exportBook(opts) {
    var album = opts.album;
    var pageNumbers = opts.pages || album.pages.map(function (_, i) { return i + 1; });
    var onProgress = opts.onProgress || function () {};

    if (!album || !Array.isArray(album.pages)) {
      return Promise.reject(new Error(i18n('exp.albumUnreadable')));
    }
    if (!pageNumbers.length) return Promise.reject(new Error(i18n('exp.selectPage')));
    if (!TPL || !TPL.readerJs || !TPL.readerCss) {
      return Promise.reject(new Error(i18n('exp.templateMissing')));
    }

    var warnings = [];

    onProgress({ phase: 'media', done: 0, total: 1, label: i18n('exp.preparingFonts') });

    /* Load the 1.4MB embedded-fonts module only when actually exporting. */
    var fontReady = window.MementoExportFonts
      ? Promise.resolve()
      : BR.loadScript('js/export-fonts.js').catch(function () { return null; });

    return fontReady.then(function () {
      onProgress({ phase: 'media', done: 0, total: 1, label: i18n('exp.embeddingPhotos') });
      return BR.preloadDataURLs(album, function (p) {
      onProgress({ phase: 'media', done: p.done, total: Math.max(1, p.total), label: i18n('exp.embeddingImage', { done: p.done, total: p.total }) });
    }).then(function (media) {
      warnings = media.missing || [];
      var resolver = BR.makeDataResolver(media.map);

      onProgress({ phase: 'render', done: 0, total: pageNumbers.length, label: i18n('exp.buildingPages') });

      /* Render each selected page to static HTML with data-URI images. */
      var htmlPages = [];
      var chain = Promise.resolve();
      pageNumbers.forEach(function (num, i) {
        chain = chain.then(function () {
          var page = album.pages[num - 1];
          if (!page) throw new Error(i18n('exp.pageMissing', { n: num }));
          var rendered = BR.renderPage(page, album, { resolveImage: resolver });
          return rendered.ready.then(function (res) {
            (res.missing || []).forEach(function (id) { if (warnings.indexOf(id) < 0) warnings.push(id); });
            var el = rendered.el;
            var imgs = el.querySelectorAll('img[data-mb-image]');
            Array.prototype.forEach.call(imgs, function (img) { img.removeAttribute('data-mb-image'); });
            htmlPages.push({ number: num, html: el.outerHTML });
            onProgress({ phase: 'render', done: i + 1, total: pageNumbers.length, label: i18n('exp.buildingPage', { n: num }) });
          });
        });
      });

      return chain.then(function () {
        var cover = album.cover || {};
        var coverImage = null;
        if (cover.type === 'image' && cover.imageId) {
          coverImage = media.map.get(cover.imageId) || null;
          if (!coverImage && warnings.indexOf(cover.imageId) < 0) warnings.push(cover.imageId);
        }

        var dateLabel = album.updatedAt ? window.MementoUI.formatDate(album.updatedAt) : '';
        var payload = {
          title: album.title || i18n('reader.untitled'),
          theme: album.theme || 'vintage',
          lang: I18n ? I18n.getLang() : 'en',
          subtitle: album.description || (dateLabel ? i18n('reader.coverSubDate', { date: dateLabel }) : i18n('reader.coverSubFallback')),
          backSub: (album.description ? album.description + '  ·  ' : '') +
            (dateLabel ? i18n('reader.backSubDate', { date: dateLabel }) : i18n('reader.backSubFallback')),
          cover: { color: cover.color || null, image: coverImage },
          /* Chrome strings consumed by the inlined offline reader controller. */
          strings: {
            cover: i18n('reader.indicatorCover'),
            frontCover: i18n('reader.frontCover'),
            backCover: i18n('reader.backCover'),
            theEnd: i18n('reader.theEnd'),
            backKicker: i18n('reader.backKicker'),
            coverKicker: i18n('reader.coverKicker'),
            pageN: i18n('reader.pageN'),
            ofN: i18n('reader.ofN'),
            pagesRange: i18n('reader.pagesRange'),
            docFallback: i18n('reader.docFallback'),
            backTitleFallback: i18n('reader.backTitleFallback'),
            backSubFallback: i18n('reader.backSubFallback'),
            untitled: i18n('reader.untitled'),
            coverSubFallback: i18n('reader.coverSubFallback')
          },
          pages: htmlPages
        };

        onProgress({ phase: 'build', done: 1, total: 1, label: i18n('exp.wrappingFile') });

        var fontCss = (window.MementoExportFonts && window.MementoExportFonts.css) || '';
        var allCss = fontCss + '\n' + CSS.exportBase + '\n' + CSS.page + '\n' + TPL.readerCss;

        var docLang = payload.lang === 'zh-CN' ? 'zh-CN' : 'en';
        var docTitle = i18n('exp.standaloneDocTitle', { title: payload.title }, payload.title + ' · Memento Book');

        var doc = '<!DOCTYPE html>\n<html lang="' + docLang + '">\n<head>\n' +
          '<meta charset="UTF-8"/>\n' +
          '<meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover"/>\n' +
          '<meta name="generator" content="Memento scrapbook"/>\n' +
          '<title>' + (window.MementoUI.escapeHTML(docTitle)) + '</title>\n' +
          '<style>\n' + allCss + '\n</style>\n' +
          '</head>\n<body>\n' +
          readerBody() + '\n' +
          '<script>\n' +
          'window.__MEMENTO_BOOK__ = ' + safeJSON(payload) + ';\n' +
          TPL.readerJs + '\n' +
          '<\/script>\n' +
          '</body>\n</html>\n';

        /* Hard guarantees for a portable file. */
        if (/\bblob:/i.test(doc)) {
          throw new Error(i18n('exp.blobUrlAbort'));
        }
        if (/(src|href)\s*=\s*["']https?:\/\//i.test(doc) || /url\(\s*["']?https?:/i.test(doc)) {
          throw new Error(i18n('exp.externalRefs'));
        }

        var blob = new Blob([doc], { type: 'text/html;charset=utf-8' });
        var filename = BR.safeFilename(album.title, 'html');
        BR.downloadBlob(blob, filename);

        return {
          filename: filename,
          bytes: blob.size,
          pageCount: htmlPages.length,
          warnings: warnings,
          embeddedFonts: !!fontCss
        };
      });
    });
    });
  }

  window.MementoHTMLExport = { exportBook: exportBook };
})();
