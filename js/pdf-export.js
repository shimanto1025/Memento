/* ============================================================
 * Memento — Stage 3 PDF export
 *
 * Dedicated rendering pipeline (never a screenshot of the editor):
 *   1. resolve every media id to an embedded data URL
 *   2. build each sheet offscreen with the shared MementoBookRender
 *   3. wait for fonts/images, rasterize at the chosen quality
 *   4. place each 960×640 sheet into jsPDF without cropping
 *   5. save only after every sheet has rendered successfully
 *
 * Vendor libs (jsPDF + html2canvas) live in /vendor and are
 * loaded on demand so normal app startup stays light.
 * ============================================================ */
(function () {
  'use strict';

  var BR = window.MementoBookRender;
  var CSS = window.MementoBookCSS;
  var I18n = window.MementoI18n;

  function i18n(key, vars, fallback) {
    return I18n ? I18n.t(key, vars, fallback) : (fallback != null ? fallback : key);
  }

  var LIB_JSPDF = 'vendor/jspdf.umd.min.js';
  var LIB_H2C = 'vendor/html2canvas.min.js';

  var QUALITY = {
    compact: { scale: 1.5, jpeg: 0.8, label: 'Compact' },
    standard: { scale: 2.0, jpeg: 0.88, label: 'Standard' },
    high: { scale: 2.4, jpeg: 0.93, label: 'High detail' }
  };

  function nextFrame() {
    return new Promise(function (r) { requestAnimationFrame(function () { r(); }); });
  }

  /* Make sure every font family/weight a book may use is actually
   * loaded before rasterization. */
  function ensureFontsLoaded() {
    if (!document.fonts || !document.fonts.load) return Promise.resolve();
    var specs = [
      '400 18px "Fraunces"', '600 18px "Fraunces"', '700 18px "Fraunces"',
      'italic 500 18px "Fraunces"', 'italic 600 18px "Fraunces"',
      '500 18px "Caveat"', '600 18px "Caveat"', '700 18px "Caveat"',
      '400 18px "Nunito"', '700 18px "Nunito"', '800 18px "Nunito"', '900 18px "Nunito"',
      '400 18px "Special Elite"',
      '400 18px "Inter"', '500 18px "Inter"', '600 18px "Inter"', '700 18px "Inter"',
      '500 18px "Quicksand"', '600 18px "Quicksand"', '700 18px "Quicksand"'
    ];
    return Promise.all(specs.map(function (s) {
      try { return document.fonts.load(s).catch(function () { return null; }); }
      catch (e) { return null; }
    })).then(function () {
      if (document.fonts.ready) return document.fonts.ready.catch(function () { return null; });
      return null;
    });
  }

  function ensurePageStyles() {
    if (!document.getElementById('mbBookPageStyles') && CSS) {
      var st = document.createElement('style');
      st.id = 'mbBookPageStyles';
      st.textContent = CSS.page;
      document.head.appendChild(st);
    }
    /* Embedded offline fonts (optional module export-fonts.js). */
    var fontCss = window.MementoExportFonts && window.MementoExportFonts.css;
    if (fontCss && !document.getElementById('mbExportFonts')) {
      var fs = document.createElement('style');
      fs.id = 'mbExportFonts';
      fs.textContent = fontCss;
      document.head.appendChild(fs);
      return fs;
    }
    return null;
  }

  function createHost() {
    var host = document.createElement('div');
    host.id = 'mbPdfHost';
    host.setAttribute('aria-hidden', 'true');
    host.style.cssText = 'position:fixed;left:-10000px;top:0;z-index:-1;width:960px;pointer-events:none;';
    document.body.appendChild(host);
    return host;
  }

  function rasterize(stage, scale) {
    return window.html2canvas(stage, {
      width: 960,
      height: 640,
      windowWidth: 1280,
      windowHeight: 800,
      scale: scale,
      backgroundColor: '#ffffff',
      logging: false,
      useCORS: true,
      allowTaint: false,
      imageTimeout: 20000,
      removeContainer: true
    });
  }

  /* opts:
   *   album                normalized album object
   *   pages                array of 1-based page numbers to include
   *   includeCover         add front + back cover sheets
   *   format               'book' | 'a4' | 'letter'
   *   orientation          'auto' | 'landscape' | 'portrait'
   *   quality              'compact' | 'standard' | 'high'
   *   onProgress(fn)
   */
  function exportBook(opts) {
    var album = opts.album;
    var pageNumbers = opts.pages || album.pages.map(function (_, i) { return i + 1; });
    var includeCover = opts.includeCover !== false;
    var format = opts.format || 'book';
    var orientationPref = opts.orientation || 'auto';
    var q = QUALITY[opts.quality] || QUALITY.standard;
    var onProgress = opts.onProgress || function () {};

    var host = null;
    var fontStyle = null;
    var missingAll = [];
    var sheetCount = pageNumbers.length + (includeCover ? 2 : 0);
    var doneSheets = 0;

    function progress(phase, label) {
      onProgress({
        phase: phase,
        done: doneSheets,
        total: sheetCount,
        label: label || ''
      });
    }

    return Promise.resolve()
      .then(function () {
        if (!album || !Array.isArray(album.pages)) throw new Error(i18n('exp.albumUnreadable'));
        if (!pageNumbers.length) throw new Error(i18n('exp.selectPage'));
        progress('libs', i18n('exp.loadingPdfEngine'));
        return BR.loadScript(LIB_JSPDF).then(function () { return BR.loadScript(LIB_H2C); });
      })
      .then(function () {
        if (!window.jspdf || !window.jspdf.jsPDF) throw new Error(i18n('exp.jspdfMissing'));
        if (!window.html2canvas) throw new Error(i18n('exp.rendererMissing'));
        fontStyle = ensurePageStyles();
        return ensureFontsLoaded();
      })
      .then(function () {
        progress('media', i18n('exp.preparingPhotos'));
        return BR.preloadDataURLs(album, function (p) {
          onProgress({ phase: 'media', done: p.done, total: Math.max(1, p.total), label: i18n('exp.embeddingImage', { done: p.done, total: p.total }) });
        });
      })
      .then(function (media) {
        missingAll = media.missing || [];
        var resolver = BR.makeDataResolver(media.map);
        host = createHost();

        var jsPDF = window.jspdf.jsPDF;
        var doc = null;

        var sheets = [];
        if (includeCover) sheets.push({ kind: 'front' });
        pageNumbers.forEach(function (n) { sheets.push({ kind: 'page', number: n, index: n - 1 }); });
        if (includeCover) sheets.push({ kind: 'back' });

        /* Process sheets sequentially to cap memory usage. */
        var chain = Promise.resolve();
        sheets.forEach(function (sheet) {
          chain = chain.then(function () {
            progress('render', sheet.kind === 'page'
              ? i18n('exp.renderingPage', { n: sheet.number })
              : (sheet.kind === 'front' ? i18n('exp.renderingFront') : i18n('exp.renderingBack')));

            var rendered;
            if (sheet.kind === 'page') {
              var page = album.pages[sheet.index];
              if (!page) throw new Error(i18n('exp.pageMissing', { n: sheet.number }));
              rendered = BR.renderPage(page, album, { resolveImage: resolver });
            } else {
              rendered = BR.renderCoverBoard(album, sheet.kind, { resolveImage: resolver });
            }
            return rendered.ready.then(function (res) {
              (res.missing || []).forEach(function (id) { if (missingAll.indexOf(id) < 0) missingAll.push(id); });

              var stage = document.createElement('div');
              stage.className = 'mb-pdf-stage';
              stage.style.cssText = 'width:960px;height:640px;overflow:hidden;background:#ffffff;';
              stage.appendChild(rendered.el);
              host.appendChild(stage);
              return nextFrame().then(nextFrame).then(function () {
                return rasterize(stage, q.scale);
              }).then(function (canvas) {
                var dataUrl;
                try {
                  dataUrl = canvas.toDataURL('image/jpeg', q.jpeg);
                } catch (e) {
                  throw new Error(i18n('exp.encodeFail', { msg: e.message }));
                }
                if (!dataUrl || dataUrl.length < 2000) throw new Error(i18n('exp.emptyRender'));

                var pdfW, pdfH, unit, fmt, orient;
                if (format === 'book') {
                  unit = 'pt'; fmt = [960, 640]; orient = 'landscape';
                  pdfW = 960; pdfH = 640;
                } else {
                  unit = 'mm';
                  fmt = format === 'letter' ? 'letter' : 'a4';
                  orient = orientationPref === 'auto' ? 'landscape' : orientationPref;
                  pdfW = orient === 'landscape' ? (fmt === 'letter' ? 279.4 : 297) : (fmt === 'letter' ? 215.9 : 210);
                  pdfH = orient === 'landscape' ? (fmt === 'letter' ? 215.9 : 210) : (fmt === 'letter' ? 279.4 : 297);
                }

                if (!doc) {
                  doc = new jsPDF({ orientation: orient, unit: unit, format: fmt, compress: true });
                } else {
                  doc.addPage(fmt, orient);
                }

                /* Contain the 3:2 sheet inside the PDF page, centered,
                 * never cropped or stretched. */
                var w = pdfW, h = w / (960 / 640);
                if (h > pdfH) { h = pdfH; w = h * (960 / 640); }
                var x = (pdfW - w) / 2;
                var y = (pdfH - h) / 2;
                doc.addImage(dataUrl, 'JPEG', x, y, w, h, undefined, 'FAST');

                /* Release raster memory eagerly. */
                canvas.width = 1; canvas.height = 1;
                if (stage.parentNode) stage.parentNode.removeChild(stage);
                doneSheets++;
                progress('render', i18n('exp.pageReady', { done: doneSheets, total: sheetCount }));
                return nextFrame();
              });
            });
          });
        });

        return chain.then(function () {
          if (!doc) throw new Error(i18n('exp.noPages'));
          var actual = doc.getNumberOfPages();
          if (actual !== sheetCount) {
            throw new Error(i18n('exp.countMismatch', { expected: sheetCount, actual: actual }));
          }
          progress('save', i18n('exp.savingPdf'));
          var filename = BR.safeFilename(album.title, 'pdf');
          var bytes = doc.output('arraybuffer').byteLength;
          doc.save(filename);
          return {
            filename: filename,
            pageCount: actual,
            bytes: bytes,
            warnings: missingAll,
            quality: q.label,
            format: format,
            sheets: sheetCount
          };
        });
      })
      .finally(function () {
        if (host && host.parentNode) host.parentNode.removeChild(host);
        /* Keep embedded font stylesheet for the session once injected;
         * it is harmless and speeds a repeat export. */
      });
  }

  window.MementoPDF = {
    exportBook: exportBook,
    QUALITY: QUALITY
  };
})();
