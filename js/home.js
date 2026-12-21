/* ============================================================
 * Memento — homepage: album collection, create-album flow,
 * album cards and deletion.
 * ============================================================ */
(function () {
  'use strict';

  var UI = window.MementoUI;
  var Store = window.MementoStore;
  var Images = window.MementoImages;
  var uid = window.MementoUID;
  var I18n = window.MementoI18n;
  function t(key, vars) { return I18n.t(key, vars); }

  var grid = document.getElementById('albumGrid');
  var emptyState = document.getElementById('emptyState');
  var countLabel = document.getElementById('albumCountLabel');

  var createModal = document.getElementById('createModal');
  var createForm = document.getElementById('createForm');
  var titleInput = document.getElementById('albumTitleInput');
  var descInput = document.getElementById('albumDescInput');
  var errorBox = document.getElementById('createFormError');
  var themePicker = document.getElementById('createThemePicker');

  var albums = [];
  var selectedTheme = localStorage.getItem('memento.lastTheme') || 'vintage';
  if (!UI.THEME_MAP[selectedTheme]) selectedTheme = 'vintage';

  /* ----------------------------------------------------------
   * Theme picker
   * ---------------------------------------------------------- */
  function swatchHTML(theme) {
    var dots = theme.colors.map(function (c) {
      return '<i style="background:' + c + '"></i>';
    }).join('');
    return '<div class="theme-swatch" style="background:' + theme.defaultCover + '">' + dots + '</div>';
  }

  function renderThemePicker() {
    themePicker.innerHTML = UI.THEMES.map(function (theme) {
      return '<button type="button" class="theme-option' +
        (theme.id === selectedTheme ? ' is-selected' : '') +
        '" data-theme-option="' + theme.id + '" role="radio" aria-checked="' +
        (theme.id === selectedTheme) + '">' +
        swatchHTML(theme) +
        '<strong>' + UI.escapeHTML(t('theme.' + theme.id + '.name')) + '</strong>' +
        '<small>' + UI.escapeHTML(t('theme.' + theme.id + '.tagline')) + '</small>' +
        '</button>';
    }).join('');
  }

  themePicker.addEventListener('click', function (e) {
    var option = e.target.closest('[data-theme-option]');
    if (!option) return;
    selectedTheme = option.dataset.themeOption;
    localStorage.setItem('memento.lastTheme', selectedTheme);
    themePicker.querySelectorAll('.theme-option').forEach(function (el) {
      var active = el === option;
      el.classList.toggle('is-selected', active);
      el.setAttribute('aria-checked', active ? 'true' : 'false');
    });
  });

  /* ----------------------------------------------------------
   * Create modal
   * ---------------------------------------------------------- */
  var lastFocused = null;

  function openCreateModal() {
    lastFocused = document.activeElement;
    createModal.hidden = false;
    document.body.style.overflow = 'hidden';
    requestAnimationFrame(function () { createModal.classList.add('is-open'); });
    setTimeout(function () { titleInput.focus(); }, 120);
  }

  function closeCreateModal() {
    createModal.classList.remove('is-open');
    document.body.style.overflow = '';
    setTimeout(function () {
      createModal.hidden = true;
      createForm.reset();
      errorBox.hidden = true;
      titleInput.closest('.field').classList.remove('has-error');
      if (lastFocused && lastFocused.focus) lastFocused.focus();
    }, 200);
  }

  ['navCreateBtn', 'heroCreateBtn', 'sectionCreateBtn', 'emptyCreateBtn'].forEach(function (id) {
    var btn = document.getElementById(id);
    if (btn) btn.addEventListener('click', openCreateModal);
  });

  createModal.addEventListener('click', function (e) {
    if (e.target === createModal || e.target.closest('[data-close-modal]')) closeCreateModal();
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !createModal.hidden) closeCreateModal();
  });

  titleInput.addEventListener('input', function () {
    if (titleInput.value.trim()) {
      errorBox.hidden = true;
      titleInput.closest('.field').classList.remove('has-error');
    }
  });

  function createAlbumDraft(title, description, theme) {
    var now = Date.now();
    return {
      id: uid('alb'),
      title: title,
      description: description,
      theme: theme,
      cover: { type: 'color', color: UI.THEME_MAP[theme].defaultCover, imageId: null },
      images: [],
      pages: [{ id: uid('pg'), items: [] }],
      createdAt: now,
      updatedAt: now
    };
  }

  createForm.addEventListener('submit', function (e) {
    e.preventDefault();
    var title = titleInput.value.trim();
    var description = descInput.value.trim();

    if (!title) {
      errorBox.hidden = false;
      titleInput.closest('.field').classList.add('has-error');
      titleInput.focus();
      return;
    }

    var submitBtn = document.getElementById('createSubmitBtn');
    submitBtn.disabled = true;
    submitBtn.textContent = t('home.creating');

    var album = createAlbumDraft(title, description, selectedTheme);
    Store.putAlbum(album).then(function () {
      localStorage.setItem('memento.lastTheme', selectedTheme);
      window.location.href = 'editor.html?id=' + encodeURIComponent(album.id);
    }).catch(function (err) {
      console.error(err);
      submitBtn.disabled = false;
      submitBtn.textContent = t('home.createSubmit');
      UI.toast(t('home.createError'), 'error', 4200);
    });
  });

  /* ----------------------------------------------------------
   * Album grid
   * ---------------------------------------------------------- */
  function coverHTML(album) {
    var theme = UI.THEME_MAP[album.theme] || UI.THEME_MAP.vintage;
    var cover = album.cover || {};
    var color = cover.color || theme.defaultCover;
    var themeName = UI.escapeHTML(t('theme.' + theme.id + '.name'));
    var albumTitle = UI.escapeHTML(album.title || t('common.untitledAlbum'));

    if (cover.type === 'image' && cover.imageId) {
      return '<div class="album-cover cover-surface has-image" data-theme="' + album.theme +
        '" style="--cover-color:' + color + '">' +
        '<img class="cover-image" data-cover-img="' + album.id + '" alt="" />' +
        '<span class="cover-theme-badge"><span class="badge-dot" style="background:' +
          theme.colors[1] + '"></span>' + themeName + '</span>' +
        '</div>';
    }

    return '<div class="album-cover cover-surface" data-theme="' + album.theme +
      '" style="--cover-color:' + color + '">' +
      '<span class="cover-title-text">' + albumTitle + '</span>' +
      '<span class="cover-theme-badge"><span class="badge-dot" style="background:' +
        theme.colors[1] + '"></span>' + themeName + '</span>' +
      '</div>';
  }

  function cardHTML(album, index) {
    var pageCount = (album.pages && album.pages.length) || 0;
    var albumTitle = album.title || t('common.untitledAlbum');
    var desc = album.description
      ? UI.escapeHTML(album.description)
      : '<span style="color:var(--ink-faint);font-style:italic">' + UI.escapeHTML(t('home.cardNoDesc')) + '</span>';
    var pagesLabel = pageCount === 1
      ? t('home.pagesOne', { n: pageCount })
      : t('home.pagesMany', { n: pageCount });

    return '<article class="album-card" data-album-id="' + album.id + '" tabindex="0" ' +
      'role="link" aria-label="' + UI.escapeHTML(t('home.cardReadAria', { title: albumTitle })) + '" ' +
      'style="animation-delay:' + Math.min(index * 70, 420) + 'ms">' +
      coverHTML(album) +
      '<button class="icon-btn album-delete" type="button" data-delete-album="' + album.id +
        '" aria-label="' + UI.escapeHTML(t('home.cardDeleteAria', { title: albumTitle })) + '" title="' +
        UI.escapeHTML(t('home.cardDeleteTitle')) + '">' +
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6M14 11v6"/></svg>' +
      '</button>' +
      '<div class="album-card-body">' +
        '<h3 class="album-title">' + UI.escapeHTML(albumTitle) + '</h3>' +
        '<p class="album-desc">' + desc + '</p>' +
        '<div class="album-meta">' +
          '<span>' + UI.escapeHTML(pagesLabel) + '</span>' +
          '<span class="meta-dot"></span>' +
          '<span>' + UI.escapeHTML(t('home.updated', { date: UI.formatDate(album.updatedAt) })) + '</span>' +
        '</div>' +
        '<div class="album-card-actions">' +
          '<span class="card-read-label">' +
            '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 4.5A2.5 2.5 0 0 1 4.5 2H12v18H4.5A2.5 2.5 0 0 0 2 22.5z"/><path d="M22 4.5A2.5 2.5 0 0 0 19.5 2H12v18h7.5a2.5 2.5 0 0 1 2.5 2.5z"/></svg>' +
            UI.escapeHTML(t('home.readBook')) + '<span class="card-read-arrow" aria-hidden="true">→</span>' +
          '</span>' +
          '<button class="card-edit-btn" type="button" data-edit-album="' + album.id +
            '" aria-label="' + UI.escapeHTML(t('home.editAria', { title: albumTitle })) + '" title="' +
            UI.escapeHTML(t('home.editTitle')) + '">' +
            '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>' +
            UI.escapeHTML(t('home.edit')) +
          '</button>' +
        '</div>' +
      '</div>' +
    '</article>';
  }

  function hydrateCoverImages() {
    albums.forEach(function (album) {
      var cover = album.cover || {};
      if (cover.type === 'image' && cover.imageId) {
        Images.url(cover.imageId).then(function (url) {
          if (!url) return;
          var img = grid.querySelector('[data-cover-img="' + album.id + '"]');
          if (img) img.src = url;
        });
      }
    });
  }

  function render() {
    if (!albums.length) {
      grid.innerHTML = '';
      emptyState.hidden = false;
      countLabel.textContent = t('home.countEmpty');
      return;
    }
    emptyState.hidden = true;
    countLabel.textContent = albums.length === 1
      ? t('home.countOne', { n: albums.length })
      : t('home.countMany', { n: albums.length });
    grid.innerHTML = albums.map(cardHTML).join('');
    hydrateCoverImages();
  }

  function loadAlbums() {
    return Store.listAlbums().then(function (list) {
      albums = list || [];
      render();
    }).catch(function (err) {
      console.error(err);
      countLabel.textContent = t('home.loadFailInline');
      UI.toast(t('home.loadFailToast'), 'error');
    });
  }

  /* ----------------------------------------------------------
   * Open / delete interactions (event delegation)
   * ---------------------------------------------------------- */
  grid.addEventListener('click', function (e) {
    var deleteBtn = e.target.closest('[data-delete-album]');
    if (deleteBtn) {
      e.stopPropagation();
      e.preventDefault();
      handleDelete(deleteBtn.dataset.deleteAlbum);
      return;
    }
    var editBtn = e.target.closest('[data-edit-album]');
    if (editBtn) {
      e.stopPropagation();
      e.preventDefault();
      editAlbum(editBtn.dataset.editAlbum);
      return;
    }
    var card = e.target.closest('.album-card');
    if (card) openReader(card.dataset.albumId);
  });

  grid.addEventListener('keydown', function (e) {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    /* Native buttons (Edit / Delete) handle their own activation. */
    if (e.target.closest('button, a')) return;
    var card = e.target.closest('.album-card');
    if (!card) return;
    e.preventDefault();
    openReader(card.dataset.albumId);
  });

  /* Stage 3: the card's primary action is reading the finished book;
   * editing stays one explicit click away via the card's Edit button. */
  function openReader(id) {
    window.location.href = 'reader.html?id=' + encodeURIComponent(id);
  }

  function editAlbum(id) {
    window.location.href = 'editor.html?id=' + encodeURIComponent(id);
  }

  function handleDelete(id) {
    var album = albums.filter(function (a) { return a.id === id; })[0];
    if (!album) return;

    var albumTitle = album.title || t('common.untitledAlbum');
    UI.confirmDialog({
      title: t('home.deleteQuestion', { title: albumTitle }),
      message: t('home.deleteMessage'),
      confirmText: t('home.deleteConfirm'),
      cancelText: t('home.keepIt'),
      danger: true
    }).then(function (confirmed) {
      if (!confirmed) return;
      var imageIds = (album.images || []).slice();
      Store.deleteImages(imageIds).then(function () {
        return Store.deleteAlbum(id);
      }).then(function () {
        albums = albums.filter(function (a) { return a.id !== id; });
        render();
        UI.toast(t('home.deletedToast'), 'success');
      }).catch(function (err) {
        console.error(err);
        UI.toast(t('home.deleteFailToast'), 'error');
      });
    });
  }

  /* Returning from the editor via back/forward cache should refresh cards */
  window.addEventListener('pageshow', function (e) {
    if (e.persisted) loadAlbums();
  });

  /* Language switch: re-render all dynamic home UI from the same data. */
  window.addEventListener('memento:langchange', function () {
    renderThemePicker();
    render();
  });

  /* ----------------------------------------------------------
   * Boot
   * ---------------------------------------------------------- */
  renderThemePicker();
  Store.init().then(loadAlbums);
})();
