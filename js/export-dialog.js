/* ============================================================
 * Memento — Stage 3 Export dialog
 *
 * Single friendly entry point for PDF and standalone HTML export.
 * Handles scope (whole book / validated page range), PDF page
 * format + orientation + image quality, cover inclusion,
 * progress, and explicit success / warning / error reporting.
 * ============================================================ */
(function () {
  'use strict';

  var Store = window.MementoStore;
  var BR = window.MementoBookRender;
  var UI = window.MementoUI;
  var I18n = window.MementoI18n;

  function i18n(key, vars, fallback) {
    return I18n ? I18n.t(key, vars, fallback) : (fallback != null ? fallback : key);
  }

  var current = null; /* active dialog controller state */

  function $(root, id) { return root.querySelector('#' + id); }

  function formatBytes(n) {
    if (!n && n !== 0) return '';
    if (n < 1024) return n + ' B';
    if (n < 1024 * 1024) return (n / 1024).toFixed(0) + ' KB';
    return (n / (1024 * 1024)).toFixed(1) + ' MB';
  }

  function icon(name) {
    var icons = {
      download: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="M7 10l5 5 5-5"/><path d="M12 15V3"/></svg>',
      pdf: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z"/><path d="M14 2v6h6"/></svg>',
      html: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m8 6-6 6 6 6"/><path d="m16 6 6 6-6 6"/></svg>',
      close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M18 6 6 18M6 6l12 12"/></svg>',
      alert: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 8v4"/><path d="M12 16h.01"/></svg>',
      check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>',
      info: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/></svg>'
    };
    return icons[name] || '';
  }

  function buildMarkup(pageCount) {
    var scopeAllLabel = i18n(pageCount === 1 ? 'exd.scopeAllOne' : 'exd.scopeAllMany', { n: pageCount });
    return '' +
      '<div class="exd-overlay" id="exportModal" role="dialog" aria-modal="true" aria-labelledby="exdTitle">' +
        '<div class="exd-dialog" role="document">' +
          '<div class="exd-head">' +
            '<span class="exd-head-icon">' + icon('download') + '</span>' +
            '<div class="exd-head-text">' +
              '<h2 class="exd-title" id="exdTitle">' + i18n('exd.title') + '</h2>' +
              '<p class="exd-subtitle">' + i18n('exd.subtitle') + '</p>' +
            '</div>' +
            '<button class="exd-close" id="exdClose" type="button" aria-label="' + i18n('exd.closeAria') + '">' + icon('close') + '</button>' +
          '</div>' +

          '<div class="exd-body">' +
            '<div class="exd-field">' +
              '<span class="exd-label">' + i18n('exd.format') + '</span>' +
              '<div class="exd-formats">' +
                '<label class="exd-format is-active" id="exdFormatPdfCard">' +
                  '<input type="radio" name="exd-type" value="pdf" id="exdTypePdf" checked/>' +
                  '<span class="exd-format-icon">' + icon('pdf') + '</span>' +
                  '<span><span class="exd-format-name">' + i18n('exd.pdfName') + '</span>' +
                  '<span class="exd-format-desc">' + i18n('exd.pdfDesc') + '</span></span>' +
                '</label>' +
                '<label class="exd-format" id="exdFormatHtmlCard">' +
                  '<input type="radio" name="exd-type" value="html" id="exdTypeHtml"/>' +
                  '<span class="exd-format-icon">' + icon('html') + '</span>' +
                  '<span><span class="exd-format-name">' + i18n('exd.htmlName') + '</span>' +
                  '<span class="exd-format-desc">' + i18n('exd.htmlDesc') + '</span></span>' +
                '</label>' +
              '</div>' +
            '</div>' +

            '<div class="exd-field">' +
              '<span class="exd-label">' + i18n('exd.pages') + '</span>' +
              '<div class="exd-segment">' +
                '<label class="exd-radio-pill is-active" id="exdScopeAllPill"><input type="radio" name="exd-scope" value="all" id="exdScopeAll" checked/><span class="exd-radio-dot"></span>' + scopeAllLabel + '</label>' +
                '<label class="exd-radio-pill" id="exdScopeRangePill"><input type="radio" name="exd-scope" value="range" id="exdScopeRange"/><span class="exd-radio-dot"></span>' + i18n('exd.range') + '</label>' +
              '</div>' +
              '<div class="exd-range-row" id="exdRangeRow">' +
                '<input class="exd-range-input" id="exdRangeInput" type="text" inputmode="numeric" placeholder="' + i18n('exd.rangePlaceholder') + '" autocomplete="off" aria-label="' + i18n('exd.rangeAria') + '"/>' +
                '<span class="exd-range-hint">1–' + pageCount + '</span>' +
              '</div>' +
              '<div class="exd-range-error" id="exdRangeError"></div>' +
            '</div>' +

            '<div class="exd-field" data-pdf-only>' +
              '<span class="exd-label">' + i18n('exd.setup') + '</span>' +
              '<div class="exd-grid-2">' +
                '<div class="exd-select-wrap">' +
                  '<select class="exd-select" id="exdFormat" aria-label="' + i18n('exd.pdfSizeAria') + '">' +
                    '<option value="book" selected>' + i18n('exd.sizeBook') + '</option>' +
                    '<option value="a4">' + i18n('exd.sizeA4') + '</option>' +
                    '<option value="letter">' + i18n('exd.sizeLetter') + '</option>' +
                  '</select>' +
                '</div>' +
                '<div class="exd-select-wrap">' +
                  '<select class="exd-select" id="exdOrientation" aria-label="' + i18n('exd.orientationAria') + '">' +
                    '<option value="auto" selected>' + i18n('exd.orientationAuto') + '</option>' +
                    '<option value="landscape">' + i18n('exd.orientationLandscape') + '</option>' +
                    '<option value="portrait">' + i18n('exd.orientationPortrait') + '</option>' +
                  '</select>' +
                '</div>' +
              '</div>' +
            '</div>' +

            '<div class="exd-field" data-pdf-only>' +
              '<span class="exd-label">' + i18n('exd.quality') + '</span>' +
              '<div class="exd-segment">' +
                '<label class="exd-radio-pill" id="exdQCompactPill"><input type="radio" name="exd-quality" value="compact"/><span class="exd-radio-dot"></span>' + i18n('exd.qualityCompact') + '</label>' +
                '<label class="exd-radio-pill is-active" id="exdQStdPill"><input type="radio" name="exd-quality" value="standard" checked/><span class="exd-radio-dot"></span>' + i18n('exd.qualityStandard') + '</label>' +
                '<label class="exd-radio-pill" id="exdQHighPill"><input type="radio" name="exd-quality" value="high"/><span class="exd-radio-dot"></span>' + i18n('exd.qualityHigh') + '</label>' +
              '</div>' +
            '</div>' +

            '<div class="exd-field" data-pdf-only>' +
              '<label class="exd-check-row">' +
                '<input type="checkbox" id="exdCover" checked/>' +
                '<span>' + i18n('exd.includeCover') +
                  '<span class="exd-check-note">' + i18n('exd.includeCoverNote') + '</span>' +
                '</span>' +
              '</label>' +
            '</div>' +

            '<div class="exd-note" id="exdNote">' + icon('info') +
              '<span id="exdNoteText">' + i18n('exd.pdfNote') + '</span>' +
            '</div>' +

            '<div class="exd-progress" id="exdProgress" role="progressbar" aria-valuemin="0" aria-valuemax="100">' +
              '<div class="exd-progress-label"><span id="exdProgressLabel">' + i18n('exd.working') + '</span><span id="exdProgressPct"></span></div>' +
              '<div class="exd-progress-track"><div class="exd-progress-bar" id="exdProgressBar"></div></div>' +
            '</div>' +

            '<div class="exd-alert" id="exdAlert" role="alert">' + icon('alert') + '<span id="exdAlertText"></span></div>' +

            '<div class="exd-success" id="exdSuccess" role="status">' +
              '<div class="exd-success-mark">' + icon('check') + '</div>' +
              '<h3 id="exdSuccessTitle">' + i18n('exd.successTitle') + '</h3>' +
              '<p id="exdSuccessText"></p>' +
            '</div>' +
          '</div>' +

          '<div class="exd-foot">' +
            '<button class="exd-btn exd-btn-ghost" id="exdCancelBtn" type="button">' + i18n('exd.close') + '</button>' +
            '<button class="exd-btn exd-btn-primary" id="exdExportBtn" type="button">' + icon('download') + '<span id="exdExportLabel">' + i18n('exd.exportPdf') + '</span></button>' +
          '</div>' +
        '</div>' +
      '</div>';
  }

  function setPillActive(container, checkedInput) {
    container.querySelectorAll('.exd-radio-pill, .exd-format').forEach(function (pill) {
      var input = pill.querySelector('input');
      if (input) pill.classList.toggle('is-active', input === checkedInput || (input.checked && pill.querySelector('input:checked') === input));
    });
  }

  function open(opts) {
    opts = opts || {};
    close(); /* single instance */

    var mount = document.getElementById('exportModalRoot') || document.body;
    var state = {
      busy: false,
      done: false,
      album: opts.album || null,
      albumId: opts.albumId || (opts.album && opts.album.id) || new URLSearchParams(location.search).get('id'),
      source: opts.source || 'app'
    };
    current = state;

    function render(album) {
      state.album = BR.normalizeAlbum(album);
      var pageCount = state.album.pages.length;
      mount.insertAdjacentHTML('beforeend', buildMarkup(pageCount));
      var overlay = document.getElementById('exportModal');
      state.overlay = overlay;

      var typeHtml = overlay.querySelector('#exdTypeHtml');
      var pdfCard = overlay.querySelector('#exdFormatPdfCard');
      var htmlCard = overlay.querySelector('#exdFormatHtmlCard');
      var scopeAll = overlay.querySelector('#exdScopeAll');
      var scopeRange = overlay.querySelector('#exdScopeRange');
      var scopeAllPill = overlay.querySelector('#exdScopeAllPill');
      var scopeRangePill = overlay.querySelector('#exdScopeRangePill');
      var rangeRow = overlay.querySelector('#exdRangeRow');
      var rangeInput = overlay.querySelector('#exdRangeInput');
      var rangeError = overlay.querySelector('#exdRangeError');
      var formatSel = overlay.querySelector('#exdFormat');
      var orientationSel = overlay.querySelector('#exdOrientation');
      var coverChk = overlay.querySelector('#exdCover');
      var exportBtn = overlay.querySelector('#exdExportBtn');
      var exportLabel = overlay.querySelector('#exdExportLabel');
      var cancelBtn = overlay.querySelector('#exdCancelBtn');
      var closeBtn = overlay.querySelector('#exdClose');
      var progress = overlay.querySelector('#exdProgress');
      var progressBar = overlay.querySelector('#exdProgressBar');
      var progressLabel = overlay.querySelector('#exdProgressLabel');
      var progressPct = overlay.querySelector('#exdProgressPct');
      var alertBox = overlay.querySelector('#exdAlert');
      var alertText = overlay.querySelector('#exdAlertText');
      var successBox = overlay.querySelector('#exdSuccess');
      var successText = overlay.querySelector('#exdSuccessText');
      var note = overlay.querySelector('#exdNote');
      var noteText = overlay.querySelector('#exdNoteText');

      overlay.setAttribute('data-busy', 'false');
      overlay.setAttribute('data-done', 'false');
      overlay.setAttribute('data-type', 'pdf');

      function selectedType() { return overlay.querySelector('input[name="exd-type"]:checked').value; }
      function selectedScope() { return overlay.querySelector('input[name="exd-scope"]:checked').value; }
      function selectedQuality() { return overlay.querySelector('input[name="exd-quality"]:checked').value; }

      function syncType() {
        var type = selectedType();
        overlay.setAttribute('data-type', type);
        pdfCard.classList.toggle('is-active', type === 'pdf');
        htmlCard.classList.toggle('is-active', type === 'html');
        overlay.querySelectorAll('[data-pdf-only]').forEach(function (el) { el.hidden = type !== 'pdf'; });
        exportLabel.textContent = state.done ? i18n('exd.exportAgain') : (type === 'pdf' ? i18n('exd.exportPdf') : i18n('exd.exportHtml'));
        if (type === 'html') {
          note.classList.add('is-html');
          noteText.textContent = i18n('exd.htmlNote');
        } else {
          note.classList.remove('is-html');
          noteText.textContent = i18n('exd.pdfNote');
        }
      }

      function syncScope() {
        var range = selectedScope() === 'range';
        scopeAllPill.classList.toggle('is-active', !range);
        scopeRangePill.classList.toggle('is-active', range);
        rangeRow.classList.toggle('is-visible', range);
        if (range) window.setTimeout(function () { rangeInput.focus(); }, 60);
      }

      function syncQualityPills() {
        overlay.querySelectorAll('input[name="exd-quality"]').forEach(function (input) {
          var pill = input.closest('.exd-radio-pill');
          if (pill) pill.classList.toggle('is-active', input.checked);
        });
      }

      /* After a completed export, editing any setting starts a fresh
       * configuration: drop the stale success panel and return the
       * primary button label to describing the pending action. */
      function invalidateSuccess() {
        if (!state.done) return;
        state.done = false;
        overlay.setAttribute('data-done', 'false');
        successBox.classList.remove('is-visible');
        syncType();
      }

      overlay.querySelectorAll('input[name="exd-type"]').forEach(function (input) {
        input.addEventListener('change', function () { invalidateSuccess(); syncType(); });
      });
      overlay.querySelectorAll('input[name="exd-scope"]').forEach(function (input) {
        input.addEventListener('change', function () {
          invalidateSuccess();
          syncScope();
          rangeError.classList.remove('is-visible');
        });
      });
      overlay.querySelectorAll('input[name="exd-quality"]').forEach(function (input) {
        input.addEventListener('change', function () { invalidateSuccess(); syncQualityPills(); });
      });
      rangeInput.addEventListener('input', function () { rangeError.classList.remove('is-visible'); invalidateSuccess(); });
      coverChk.addEventListener('change', invalidateSuccess);

      /* Orientation only applies to the fixed paper formats (A4/Letter);
       * the exact 3:2 "book" format always renders landscape 960x640. */
      function syncFormat() {
        var isBook = formatSel.value === 'book';
        orientationSel.disabled = isBook;
        if (isBook) orientationSel.value = 'auto';
      }
      formatSel.addEventListener('change', function () { invalidateSuccess(); syncFormat(); });
      orientationSel.addEventListener('change', invalidateSuccess);
      syncFormat();

      function requestClose() {
        if (state.busy) return;
        close();
      }
      closeBtn.addEventListener('click', requestClose);
      cancelBtn.addEventListener('click', requestClose);
      overlay.addEventListener('mousedown', function (e) { if (e.target === overlay) requestClose(); });
      document.addEventListener('keydown', escHandler, true);

      function escHandler(e) {
        if (e.key === 'Escape' && current === state) { e.stopPropagation(); requestClose(); }
      }
      state._escHandler = escHandler;

      function setBusy(busy) {
        state.busy = busy;
        overlay.setAttribute('data-busy', String(busy));
        exportBtn.disabled = busy;
        cancelBtn.disabled = busy;
        closeBtn.disabled = busy;
        if (busy) {
          exportBtn.innerHTML = '<span class="exd-spinner"></span><span id="exdExportLabel">' + i18n('exd.exporting') + '</span>';
        } else {
          exportBtn.innerHTML = icon('download') + '<span id="exdExportLabel">' + (state.done ? i18n('exd.exportAgain') : (selectedType() === 'pdf' ? i18n('exd.exportPdf') : i18n('exd.exportHtml'))) + '</span>';
        }
        /* The innerHTML rebuild replaces the cached label node. */
        exportLabel = exportBtn.querySelector('#exdExportLabel');
      }

      function showProgress(label, pct, indeterminate) {
        progress.classList.add('is-visible');
        progress.classList.toggle('is-indeterminate', !!indeterminate);
        progressLabel.textContent = label || i18n('exd.working');
        if (indeterminate) { progressPct.textContent = ''; progressBar.style.width = '38%'; }
        else {
          var p = Math.max(0, Math.min(100, Math.round(pct)));
          progressBar.style.width = p + '%';
          progressPct.textContent = p + '%';
          progress.setAttribute('aria-valuenow', String(p));
        }
      }
      function hideProgress() { progress.classList.remove('is-visible'); }

      function showError(message) {
        alertText.textContent = message || i18n('exd.errorFallback');
        alertBox.classList.add('is-visible');
      }
      function clearError() { alertBox.classList.remove('is-visible'); alertText.textContent = ''; }

      function showSuccess(result, type) {
        state.done = true;
        overlay.setAttribute('data-done', 'true');
        var warningHtml = '';
        if (result.warnings && result.warnings.length) {
          var warnKey = result.warnings.length === 1 ? 'exd.warnOne' : 'exd.warnMany';
          warningHtml = '<br><strong>' + i18n('exd.notePrefix') + '</strong> ' +
            i18n(warnKey, { n: result.warnings.length });
        }
        var pagesLabel = i18n(result.pageCount === 1 ? 'exd.successPagesOne' : 'exd.successPagesMany', { n: result.pageCount });
        var doneNote = type === 'pdf' ? i18n('exd.successPdf') : i18n('exd.successHtml');
        successText.innerHTML = '<strong>' + UI.escapeHTML(result.filename) + '</strong> · ' +
          UI.escapeHTML(pagesLabel) +
          (result.bytes ? ' · ' + formatBytes(result.bytes) : '') +
          '<br>' + doneNote + warningHtml;
        successBox.classList.add('is-visible');
        syncType();
        try { UI.toast(i18n('exd.exportedToast', { name: result.filename }), 'success', 4200); } catch (e) { /* toast optional */ }
      }

      function runExport() {
        clearError();
        successBox.classList.remove('is-visible');

        var type = selectedType();
        var scope = selectedScope();
        var pages;
        try {
          pages = scope === 'all'
            ? state.album.pages.map(function (_, i) { return i + 1; })
            : BR.parseRange(rangeInput.value, state.album.pages.length);
        } catch (e) {
          rangeError.textContent = e.message;
          rangeError.classList.add('is-visible');
          rangeInput.focus();
          return;
        }

        setBusy(true);
        showProgress(i18n('exd.preparingExport'), 2, true);

        var onProgress = function (p) {
          if (p.phase === 'media') {
            var ratio = p.total ? p.done / p.total : 0;
            showProgress(p.label || i18n('exd.embeddingImagesFallback'), 4 + ratio * 30, false);
          } else if (p.phase === 'render') {
            var r = p.total ? p.done / p.total : 0;
            showProgress(p.label || i18n('exd.renderingPagesFallback'), 36 + r * 58, false);
          } else {
            showProgress(p.label || i18n('exd.finishing'), 97, true);
          }
        };

        var job;
        if (type === 'pdf') {
          if (!window.MementoPDF) { setBusy(false); hideProgress(); showError(i18n('exd.pdfModuleFail')); return; }
          job = window.MementoPDF.exportBook({
            album: state.album,
            pages: pages,
            includeCover: coverChk.checked,
            format: formatSel.value,
            orientation: orientationSel.value,
            quality: selectedQuality(),
            onProgress: onProgress
          });
        } else {
          if (!window.MementoHTMLExport) { setBusy(false); hideProgress(); showError(i18n('exd.htmlModuleFail')); return; }
          job = window.MementoHTMLExport.exportBook({
            album: state.album,
            pages: pages,
            onProgress: onProgress
          });
        }

        job.then(function (result) {
          hideProgress();
          setBusy(false);
          showSuccess(result, type);
        }).catch(function (err) {
          hideProgress();
          setBusy(false);
          var msg = (err && err.message) ? err.message : String(err || i18n('exd.unknownError'));
          console.error('[Memento export] failed', err);
          showError(msg);
          try { UI.toast(i18n('exd.failToast'), 'error', 4200); } catch (e) { /* ignore */ }
        });
      }

      exportBtn.addEventListener('click', function () {
        /* After a success the button reads "Export again"; one click
         * starts a fresh export (runExport clears the success panel). */
        if (state.busy) return;
        if (state.done) {
          state.done = false;
          overlay.setAttribute('data-done', 'false');
        }
        runExport();
      });

      syncType();
      syncScope();
      syncQualityPills();
      document.body.style.overflow = 'hidden';
      window.setTimeout(function () { closeBtn.focus(); }, 80);
    }

    if (state.album) {
      render(state.album);
    } else if (state.albumId && Store) {
      Store.init().then(function () { return Store.getAlbum(state.albumId); }).then(function (album) {
        if (current !== state) return;
        if (!album) {
          var mount = document.getElementById('exportModalRoot') || document.body;
          mount.insertAdjacentHTML('beforeend', buildMarkup(0));
          var ov = document.getElementById('exportModal');
          ov.querySelector('.exd-body').innerHTML = '<div class="exd-alert is-visible" style="display:flex">' + icon('alert') +
            '<span>' + i18n('exd.albumLoadInline') + '</span></div>';
          ov.querySelector('#exdExportBtn').disabled = true;
          ov.querySelector('#exdClose').addEventListener('click', close);
          ov.querySelector('#exdCancelBtn').addEventListener('click', close);
          state.overlay = ov;
          current = state;
        } else {
          render(album);
        }
      }).catch(function () {
        if (current === state) close();
        try { UI.toast(i18n('exd.albumLoadToast'), 'error'); } catch (e) { /* ignore */ }
      });
    }
  }

  function close() {
    if (current && current._escHandler) document.removeEventListener('keydown', current._escHandler, true);
    var overlay = document.getElementById('exportModal');
    if (overlay && overlay.parentNode) overlay.parentNode.removeChild(overlay);
    if (current) current = null;
    document.body.style.overflow = '';
  }

  function isOpen() { return !!document.getElementById('exportModal'); }

  function getState() {
    var ov = document.getElementById('exportModal');
    if (!ov) return { open: false };
    return {
      open: true,
      busy: ov.getAttribute('data-busy') === 'true',
      done: ov.getAttribute('data-done') === 'true',
      type: ov.getAttribute('data-type')
    };
  }

  window.MementoExportDialog = { open: open, close: close, isOpen: isOpen, getState: getState };
})();
