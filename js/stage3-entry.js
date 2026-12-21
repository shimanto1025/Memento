/* ============================================================
 * Memento — Stage 3 editor entry wiring
 *
 * Tiny bridge between the editor chrome and the Stage 3 modules:
 *   - "Read book" carries the current album id to reader.html
 *   - "Export" flushes pending autosave, then opens the export
 *     dialog with the live album (falling back to a fresh store
 *     read if the editor API is unavailable).
 *
 * All reader / PDF / HTML logic lives in its own modules.
 * ============================================================ */
(function () {
  'use strict';

  function currentId() {
    return new URLSearchParams(window.location.search).get('id') || '';
  }

  function init() {
    var id = currentId();
    var readBtn = document.getElementById('readBookTopBtn');
    var exportBtn = document.getElementById('exportBookTopBtn');
    var root = document.getElementById('exportModalRoot');

    if (readBtn && id) {
      readBtn.href = 'reader.html?id=' + encodeURIComponent(id);
    }

    if (!exportBtn || !window.MementoExportDialog) return;

    exportBtn.addEventListener('click', function () {
      if (exportBtn.dataset.busy === '1') return;

      var dialog = window.MementoExportDialog;
      var api = window.MementoEditorAPI;
      var Store = window.MementoStore;

      function openWith(album) {
        if (!album) {
          /* The editor may still be booting (or the album is missing).
           * Let the dialog perform its own fetch / error state. */
          dialog.open({ albumId: id, source: 'editor' });
          return;
        }
        dialog.open({ album: album, albumId: id || album.id, source: 'editor' });
      }

      exportBtn.dataset.busy = '1';
      exportBtn.classList.add('is-busy');

      var flush = Promise.resolve();
      if (api && typeof api.flush === 'function') {
        flush = Promise.resolve(api.flush()).catch(function () { /* save toast already shown */ });
      }

      flush.then(function () {
        var album = api && typeof api.getAlbum === 'function' ? api.getAlbum() : null;
        if (album) {
          openWith(album);
          return;
        }
        if (Store && id) {
          return Store.getAlbum(id).then(openWith).catch(function () { openWith(null); });
        }
        openWith(null);
      }).then(function () {
        exportBtn.dataset.busy = '';
        exportBtn.classList.remove('is-busy');
      }, function () {
        exportBtn.dataset.busy = '';
        exportBtn.classList.remove('is-busy');
      });
    });

    /* If the dialog mounts itself elsewhere, make sure the host exists. */
    if (!root) {
      var host = document.createElement('div');
      host.id = 'exportModalRoot';
      document.body.appendChild(host);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
