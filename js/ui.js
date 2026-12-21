/* ============================================================
 * Memento — shared UI helpers: themes, toasts, confirm dialog,
 * date formatting, generated-image wiring and image fallbacks.
 * ============================================================ */
(function () {
  'use strict';

  var GEN_ENDPOINT = 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image';

  var THEMES = [
    {
      id: 'vintage',
      name: 'Vintage',
      tagline: 'Old paper & film',
      description: 'Aged paper, typewriter titles and warm film tones.',
      colors: ['#e3cfa3', '#9a5b28', '#c26b4e'],
      defaultCover: '#e3cfa3'
    },
    {
      id: 'minimal',
      name: 'Minimalist',
      tagline: 'Clean & modern',
      description: 'White space, crisp lines and quiet neutral colors.',
      colors: ['#f4f3ef', '#2b2b2b', '#9aa0a6'],
      defaultCover: '#efeee9'
    },
    {
      id: 'pastel',
      name: 'Pastel',
      tagline: 'Soft & dreamy',
      description: 'Gentle pinks, blues and lilac with rounded edges.',
      colors: ['#ffd9e8', '#cfe6ff', '#e6dcff'],
      defaultCover: '#ffe3ef'
    }
  ];

  var THEME_MAP = {};
  THEMES.forEach(function (t) { THEME_MAP[t.id] = t; });

  function escapeHTML(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatDate(ts) {
    if (!ts) return (window.MementoI18n ? window.MementoI18n.t('common.justNow') : 'just now');
    try {
      var locale = window.MementoI18n ? window.MementoI18n.locale() : 'en-US';
      return new Intl.DateTimeFormat(locale, {
        month: 'short', day: 'numeric', year: 'numeric'
      }).format(new Date(ts));
    } catch (err) {
      return '';
    }
  }

  /* ----------------------------------------------------------
   * Toast notifications
   * ---------------------------------------------------------- */
  function toast(message, type, wait) {
    type = type || 'info';
    wait = wait || 2600;
    var region = document.querySelector('.toast-region');
    if (!region) {
      region = document.createElement('div');
      region.className = 'toast-region';
      region.setAttribute('aria-live', 'polite');
      document.body.appendChild(region);
    }
    var el = document.createElement('div');
    el.className = 'toast toast-' + type;
    var icon = type === 'success' ? '✓' : type === 'error' ? '!' : '✦';
    el.innerHTML = '<span class="toast-icon">' + icon + '</span><span class="toast-msg"></span>';
    el.querySelector('.toast-msg').textContent = message;
    region.appendChild(el);
    requestAnimationFrame(function () { el.classList.add('show'); });
    setTimeout(function () {
      el.classList.remove('show');
      setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 260);
    }, wait);
  }

  /* ----------------------------------------------------------
   * Themed confirmation modal (Promise<boolean>)
   * ---------------------------------------------------------- */
  function confirmDialog(options) {
    var i18n = window.MementoI18n;
    var o = Object.assign({
      title: i18n ? i18n.t('common.areYouSure') : 'Are you sure?',
      message: '',
      confirmText: i18n ? i18n.t('common.confirm') : 'Confirm',
      cancelText: i18n ? i18n.t('common.cancel') : 'Cancel',
      danger: true
    }, options || {});

    return new Promise(function (resolve) {
      var overlay = document.createElement('div');
      overlay.className = 'modal-overlay confirm-overlay';
      overlay.innerHTML =
        '<div class="modal modal-sm" role="alertdialog" aria-modal="true" aria-labelledby="cfTitle">' +
          '<div class="confirm-badge">' +
            '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6M14 11v6"/></svg>' +
          '</div>' +
          '<h2 id="cfTitle">' + escapeHTML(o.title) + '</h2>' +
          (o.message ? '<p class="confirm-message">' + escapeHTML(o.message) + '</p>' : '') +
          '<div class="modal-actions confirm-actions">' +
            '<button type="button" class="btn btn-ghost" data-cf="cancel">' + escapeHTML(o.cancelText) + '</button>' +
            '<button type="button" class="btn ' + (o.danger ? 'btn-danger' : 'btn-primary') + '" data-cf="ok">' + escapeHTML(o.confirmText) + '</button>' +
          '</div>' +
        '</div>';

      document.body.appendChild(overlay);
      requestAnimationFrame(function () { overlay.classList.add('is-open'); });

      var settled = false;
      function close(result) {
        if (settled) return;
        settled = true;
        document.removeEventListener('keydown', onKey, true);
        overlay.classList.remove('is-open');
        setTimeout(function () { if (overlay.parentNode) overlay.parentNode.removeChild(overlay); }, 200);
        resolve(result);
      }
      function onKey(e) {
        if (e.key === 'Escape') { e.stopPropagation(); close(false); }
        else if (e.key === 'Enter' && e.target.tagName !== 'TEXTAREA') { close(true); }
      }

      overlay.addEventListener('click', function (e) {
        if (e.target === overlay) { close(false); return; }
        var btn = e.target.closest('[data-cf]');
        if (btn) close(btn.dataset.cf === 'ok');
      });
      document.addEventListener('keydown', onKey, true);
      setTimeout(function () {
        var ok = overlay.querySelector('[data-cf="ok"]');
        if (ok) ok.focus();
      }, 40);
    });
  }

  /* ----------------------------------------------------------
   * Generated imagery (service URL) + graceful SVG fallback
   * ---------------------------------------------------------- */
  function fallbackDataURI(label, c1, c2) {
    c1 = c1 || '#f6e7d2';
    c2 = c2 || '#ddb489';
    var caption = '';
    if (label && String(label).length <= 30) {
      caption =
        "<text x='400' y='520' font-family='Georgia, serif' font-style='italic' font-size='36' " +
        "fill='#7c5536' text-anchor='middle' opacity='0.85'>" + escapeHTML(label) + '</text>';
    }
    var svg =
      "<svg xmlns='http://www.w3.org/2000/svg' width='800' height='600' viewBox='0 0 800 600'>" +
      "<defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'>" +
      "<stop offset='0' stop-color='" + c1 + "'/>" +
      "<stop offset='1' stop-color='" + c2 + "'/>" +
      "</linearGradient></defs>" +
      "<rect width='800' height='600' fill='url(#g)'/>" +
      "<circle cx='652' cy='122' r='88' fill='#ffffff' opacity='0.34'/>" +
      "<circle cx='128' cy='498' r='122' fill='#ffffff' opacity='0.20'/>" +
      "<circle cx='212' cy='148' r='9' fill='#ffffff' opacity='0.7'/>" +
      "<circle cx='256' cy='116' r='6' fill='#ffffff' opacity='0.55'/>" +
      "<g fill='none' stroke='#ffffff' stroke-opacity='0.92' stroke-width='10' stroke-linecap='round' stroke-linejoin='round'>" +
      "<rect x='250' y='188' width='300' height='224' rx='20'/>" +
      "<circle cx='400' cy='282' r='40'/>" +
      "<path d='M286 392 l80 -80 50 50 34 -34 64 64'/>" +
      "</g>" +
      caption +
      "</svg>";
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  }

  function applyFallback(img) {
    if (!img || img.dataset.fbDone) return;
    img.dataset.fbDone = '1';
    img.classList.add('gen-fallback');
    img.src = fallbackDataURI(img.dataset.fbLabel || '', img.dataset.c1, img.dataset.c2);
  }

  function expectedOrientation(size) {
    if (size.indexOf('landscape') === 0) return 'landscape';
    if (size.indexOf('portrait') === 0) return 'portrait';
    return 'square';
  }

  function wireGeneratedImages(root) {
    (root || document).querySelectorAll('img[data-gen-prompt]').forEach(function (img) {
      if (img.dataset.wired) return;
      img.dataset.wired = '1';
      var size = img.dataset.genSize || 'landscape_4_3';
      var orientation = expectedOrientation(size);

      img.addEventListener('error', function () { applyFallback(img); });
      img.addEventListener('load', function () {
        if (!img.naturalWidth || !img.naturalHeight || img.dataset.fbDone) return;
        /* When the image service cannot produce an image it answers every
         * request with one fixed square placeholder ("The image is
         * generating...") regardless of the requested crop. A shape
         * mismatch reveals that placeholder for non-square requests. */
        if (orientation === 'landscape' && img.naturalWidth <= img.naturalHeight) applyFallback(img);
        else if (orientation === 'portrait' && img.naturalHeight <= img.naturalWidth) applyFallback(img);
      });

      img.src = GEN_ENDPOINT +
        '?prompt=' + encodeURIComponent(img.dataset.genPrompt) +
        '&image_size=' + encodeURIComponent(size);

      /* Safety net for a request that never settles. */
      setTimeout(function () {
        if (!img.dataset.fbDone && (!img.complete || img.naturalWidth === 0)) applyFallback(img);
      }, 20000);
    });
  }

  document.addEventListener('error', function (e) {
    var t = e.target;
    if (t && t.tagName === 'IMG' && t.hasAttribute('data-fallback')) {
      applyFallback(t);
    }
  }, true);

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { wireGeneratedImages(); });
  } else {
    wireGeneratedImages();
  }

  window.MementoUI = {
    THEMES: THEMES,
    THEME_MAP: THEME_MAP,
    escapeHTML: escapeHTML,
    formatDate: formatDate,
    toast: toast,
    confirmDialog: confirmDialog,
    wireGeneratedImages: wireGeneratedImages,
    fallbackDataURI: fallbackDataURI
  };
})();
