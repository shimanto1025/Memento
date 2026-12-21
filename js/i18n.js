/* ============================================================
 * Memento — central bilingual infrastructure (English / 简体中文)
 *
 * One flat dictionary per language, dotted namespaces. Static
 * markup is translated through data-i18n* attributes; dynamic
 * UI uses MementoI18n.t(key, vars). Language changes are
 * broadcast via the `memento:langchange` window event so each
 * page can re-render its dynamic regions without a reload and
 * without touching any saved user data.
 *
 * To add another language: add its code to SUPPORTED, add a
 * dictionary object, and add one <option> to [data-lang-select].
 * ============================================================ */
(function (window, document) {
  'use strict';

  var STORAGE_KEY = 'memento.lang';
  var DEFAULT_LANG = 'en';
  var SUPPORTED = ['en', 'zh-CN'];

  /* ============================================================
   * English dictionary (default — wording matches the original UI)
   * ============================================================ */
  var EN = {
    /* ---- Document / shared ---- */
    'meta.homeTitle': 'Memento — A cozy home for your favorite memories',
    'meta.homeDescription': 'Memento is a personal digital scrapbook. Collect photos, little notes and stickers into beautiful albums you can flip through like a real photo book.',
    'meta.editorTitle': 'Album Editor · Memento',
    'meta.readerTitle': 'Read · Memento',
    'meta.readerDescription': 'Read your finished Memento scrapbook as a beautiful memory book.',

    'common.untitledAlbum': 'Untitled album',
    'common.cancel': 'Cancel',
    'common.close': 'Close',
    'common.confirm': 'Confirm',
    'common.areYouSure': 'Are you sure?',
    'common.language': 'Language',
    'common.backToAlbums': 'Back to My Albums',
    'common.justNow': 'just now',

    /* ---- Home: header / nav ---- */
    'nav.mementoHome': 'Memento home',
    'nav.mainNav': 'Main navigation',
    'nav.myAlbums': 'My Albums',
    'nav.newAlbum': 'New Album',

    /* ---- Home: hero ---- */
    'home.eyebrow': 'Your personal digital scrapbook',
    'home.heroTitleHtml': 'Collect the moments<br />that <em>feel like home.</em>',
    'home.heroSub': 'Memento is a warm little place for your photos, tiny notes and favorite treasures. Arrange them into handmade-style albums you\u2019ll want to open again and again — no account needed, everything stays in your browser.',
    'home.heroCreate': 'Create your first album',
    'home.browseAlbums': 'Browse my albums',
    'home.perkPrivate': 'Private & local by design',
    'home.perkThemes': 'Three cozy themes',
    'home.perkKeep': 'Yours to keep',
    'home.altCamera': 'Vintage scrapbook flat lay with a film camera and dried flowers',
    'home.altPicnic': 'Friends laughing at a summer picnic',
    'home.altCoffee': 'Coffee, a postcard and dried daisies on a table',
    'home.polaroidCaption': 'our favorite days',

    /* ---- Home: album list ---- */
    'home.countLoading': 'Loading your little collection…',
    'home.emptyTitle': 'Your first album is waiting',
    'home.emptyDescHtml': 'Turn a handful of favorite photos into a little world of your own —<br class="br-wide" /> give it a name, pick a mood, and start placing memories.',
    'home.emptyCreate': '✦ Create a New Album',
    'home.footerText': 'Made with care for your memories · Your albums are stored privately in this browser.',

    /* ---- Home: create modal ---- */
    'home.createTitle': 'Create a new album',
    'home.createSub': 'Every collection starts with a title, a feeling, and a few favorite photos.',
    'home.fieldTitle': 'Album title',
    'home.titlePlaceholder': 'e.g. Summer in Lisbon',
    'home.fieldDesc': 'Short description',
    'home.optional': 'optional',
    'home.descPlaceholder': 'What will this album hold?',
    'home.chooseTheme': 'Choose a theme',
    'home.themeAria': 'Album theme',
    'home.titleRequired': 'Please give your album a title first.',
    'home.createSubmit': 'Create album →',
    'home.creating': 'Creating…',
    'home.createError': 'Could not create the album. Browser storage may be unavailable.',
    'home.loadFailInline': 'Could not load albums.',
    'home.loadFailToast': 'Could not load your albums.',

    /* ---- Home: dynamic cards / counts / dialogs ---- */
    'home.countEmpty': 'No albums yet — let\u2019s create the first one.',
    'home.countOne': '{n} album in your collection',
    'home.countMany': '{n} albums in your collection',
    'home.cardReadAria': 'Read {title} as a finished book',
    'home.cardDeleteAria': 'Delete album {title}',
    'home.cardDeleteTitle': 'Delete album',
    'home.cardNoDesc': 'No description yet — it\u2019s yours to fill.',
    'home.pagesOne': '{n} page',
    'home.pagesMany': '{n} pages',
    'home.updated': 'Updated {date}',
    'home.readBook': 'Read book',
    'home.editAria': 'Edit album {title}',
    'home.editTitle': 'Continue editing',
    'home.edit': 'Edit',
    'home.deleteQuestion': 'Delete “{title}”?',
    'home.deleteMessage': 'This permanently removes the album, its pages and all photos stored for it in this browser. This cannot be undone.',
    'home.deleteConfirm': 'Yes, delete album',
    'home.keepIt': 'Keep it',
    'home.deletedToast': 'Album deleted.',
    'home.deleteFailToast': 'The album could not be deleted.',

    /* ---- Themes (shared display names only; ids stay stable) ---- */
    'theme.vintage.name': 'Vintage',
    'theme.vintage.tagline': 'Old paper & film',
    'theme.vintage.desc': 'Aged paper, typewriter titles and warm film tones.',
    'theme.minimal.name': 'Minimalist',
    'theme.minimal.tagline': 'Clean & modern',
    'theme.minimal.desc': 'White space, crisp lines and quiet neutral colors.',
    'theme.pastel.name': 'Pastel',
    'theme.pastel.tagline': 'Soft & dreamy',
    'theme.pastel.desc': 'Gentle pinks, blues and lilac with rounded edges.',

    /* ---- Editor: top bar ---- */
    'editor.backTitle': 'Back to all albums',
    'editor.backLabel': 'My Albums',
    'editor.saveSaved': 'All changes saved',
    'editor.saveSaving': 'Saving…',
    'editor.saveFailed': 'Save failed',
    'editor.saveErrorToast': 'Could not save your changes — please check browser storage.',
    'editor.toggleLeftTitle': 'Pages, text, photos & stickers',
    'editor.toggleLeftAria': 'Toggle tools panel',
    'editor.addPage': 'Add Page',
    'editor.addPageTitle': 'Add a new page',
    'editor.toggleRightTitle': 'Page & album settings',
    'editor.toggleRightAria': 'Toggle album settings panel',
    'editor.readBook': 'Read book',
    'editor.readTitle': 'Read the finished book',
    'editor.export': 'Export',
    'editor.exportTitle': 'Download as PDF or standalone HTML',

    /* ---- Editor: left panel / tabs ---- */
    'editor.leftPanelAria': 'Pages, text, photos and stickers',
    'editor.tabListAria': 'Editor panels',
    'tab.pages': 'Pages',
    'tab.text': 'Text',
    'tab.photos': 'Photos',
    'tab.stickers': 'Stickers',
    'editor.yourPages': 'Your pages',
    'editor.newShort': '＋ New',
    'editor.layersOnPage': 'Layers on this page',
    'editor.textHint': 'Choose a style to drop it on the page, then double-click the words (or use the text box in the right panel) to make them yours.',
    'editor.uploadPhotos': 'Upload photos',
    'editor.photosHint': 'Pick several at once. Then click any thumbnail to place it on the page — or drag photos straight onto the paper.',
    'editor.stickerCatsAria': 'Sticker categories',
    'editor.customStickerPlaceholder': 'Type an emoji or a short word…',
    'editor.add': 'Add',
    'editor.uploadStickerTitle': 'Upload your own picture sticker',
    'editor.uploadStickerAria': 'Upload your own picture sticker',

    /* ---- Editor: canvas ---- */
    'editor.paperAria': 'Current scrapbook page',
    'editor.blankTitle': 'This page is blank',
    'editor.blankHintHtml': 'Add photos, text and stickers from the left panel,<br />then arrange them just the way you like.',
    'editor.canvasTip': 'Drag to arrange · handles resize & rotate · double-click text to edit',

    /* ---- Editor: right panel ---- */
    'editor.rightPanelAria': 'Page and album settings',
    'editor.selectedItem': 'Selected Item',
    'editor.selectedEmpty': 'Click a photo, text or sticker on the page to move, resize, rotate or remove it.',
    'editor.itemPhotoBadge': 'Photo',
    'editor.lock': 'Lock',
    'editor.lockItemTitle': 'Lock this item',
    'editor.unlock': 'Unlock',
    'editor.unlockItemTitle': 'Unlock this item',
    'editor.textContent': 'Text',
    'editor.textPlaceholder': 'Write your memory…',
    'editor.fontFamily': 'Font family',
    'editor.fontSize': 'Font size',
    'editor.boldTitle': 'Bold',
    'editor.italicTitle': 'Italic',
    'editor.boldItalicAria': 'Bold and italic',
    'editor.alignGroupAria': 'Text alignment',
    'editor.alignLeftTitle': 'Align left',
    'editor.alignCenterTitle': 'Align center',
    'editor.alignRightTitle': 'Align right',
    'editor.textColor': 'Text color',
    'editor.textColorAria': 'Text color',
    'editor.customTextColor': 'Custom text color',
    'editor.width': 'Width',
    'editor.size': 'Size',
    'editor.rotation': 'Rotation',
    'editor.layerOrderAria': 'Layer ordering',
    'editor.bringFrontTitle': 'Bring to front',
    'editor.moveForwardTitle': 'Move forward',
    'editor.moveBackwardTitle': 'Move backward',
    'editor.sendBackTitle': 'Send to back',
    'editor.deleteItem': 'Delete this item',
    'editor.thisPageStyle': 'This Page Style',
    'editor.decorationPresets': 'Decoration presets',
    'editor.paperTexture': 'Paper texture',
    'editor.paperGroupAria': 'Page paper texture',
    'editor.borderStyle': 'Decorative border',
    'editor.borderAria': 'Page border style',
    'editor.borderColor': 'Border color',
    'editor.visualTheme': 'Visual Theme',
    'editor.themeAria': 'Album theme',
    'editor.albumCover': 'Album Cover',
    'editor.coverTitleField': 'Album title',
    'editor.coverImage': 'Cover image',
    'editor.removeImage': 'Remove image',
    'editor.coverColorsAria': 'Cover background color',
    'editor.customColor': 'Custom color',
    'editor.albumDetails': 'Album Details',
    'editor.detailTitle': 'Title',
    'editor.titlePlaceholderShort': 'Album title',
    'editor.detailDescription': 'Description',
    'editor.missingTitle': 'We can\u2019t find that album',
    'editor.missingP': 'It may have been deleted, or the link might be incomplete. Your other albums are safe at home.',

    /* ---- Editor: dynamic messages ---- */
    'editor.docNotFoundTitle': 'Album not found · Memento',
    'editor.pageN': 'Page {n}',
    'editor.pageOfN': 'Page {cur} of {total}',
    'editor.pageAria': 'Open page {n}',
    'editor.addStickerAria': 'Add {emoji} sticker',
    'editor.itemCountOne': '{n} item',
    'editor.itemCountMany': '{n} items',
    'editor.deletePageTitleAria': 'Delete page {n}',
    'editor.needPageToast': 'An album needs at least one page.',
    'editor.deletePageQuestion': 'Delete page {n}?',
    'editor.deletePageMessage': 'The {n} item(s) placed on this page will be removed. Photos kept in your Photos library stay safe.',
    'editor.deletePageConfirm': 'Delete page',
    'editor.keepPage': 'Keep page',
    'editor.pageDeletedToast': 'Page deleted.',
    'editor.libEmptyHtml': 'No photos yet.<br><strong>Upload photos</strong><br>to start your scrapbook.',
    'editor.thumbTitle': 'Click to place on the current page',
    'editor.uploadedPhotoAlt': 'Uploaded photo',
    'editor.addToPage': '+ Add to page',
    'editor.badImageTypeToast': 'Please choose image files (JPG, PNG, WebP…).',
    'editor.processing': 'Processing…',
    'editor.importFailToast': 'Could not import “{name}”.',
    'editor.photosReadyOne': '{n} photo is ready in your library — click a thumbnail to place it.',
    'editor.photosReadyMany': '{n} photos are ready in your library — click a thumbnail to place it.',
    'editor.savePhotosErrorToast': 'Something went wrong while saving photos.',
    'editor.textAddedToast': 'Text added — double-click it on the page to edit.',
    'editor.emojiRequiredToast': 'Type an emoji or a short word first.',
    'editor.customStickerAddedToast': 'Custom sticker added!',
    'editor.stickerImageInvalidToast': 'Please choose an image for your sticker.',
    'editor.pictureStickerAddedToast': 'Your picture sticker is on the page.',
    'editor.stickerImportFailToast': 'That sticker image could not be imported.',
    'editor.paperAppliedToast': '{name} applied to this page.',
    'editor.paperFallbackName': 'Paper',
    'editor.presetAppliedToast': '“{name}” style applied.',
    'editor.photoUnavailable': 'Photo unavailable',
    'editor.customStickerAlt': 'Custom sticker',
    'editor.resizeHandleAria': 'Resize {dir}',
    'editor.rotateHandleAria': 'Rotate',
    'dir.n': 'top',
    'dir.s': 'bottom',
    'dir.e': 'right',
    'dir.w': 'left',
    'dir.nw': 'top-left',
    'dir.ne': 'top-right',
    'dir.sw': 'bottom-left',
    'dir.se': 'bottom-right',
    'editor.typeText': 'Text',
    'editor.typeSticker': 'Sticker',
    'editor.typePhoto': 'Photo',
    'editor.layerPhotoName': 'Photo',
    'editor.layerEmptyText': 'Empty text',
    'editor.layerPictureSticker': 'Picture sticker',
    'editor.layerStickerName': 'Sticker {emoji}',
    'editor.layersCountOne': '{n} object',
    'editor.layersCountMany': '{n} objects',
    'editor.layersEmptyHtml': 'Nothing on this page yet.<br/>Add photos, text or stickers.',
    'editor.selectLayerAria': 'Select {name}',
    'editor.lockItemAria': 'Lock this item',
    'editor.unlockItemAria': 'Unlock this item',
    'editor.lockedToast': 'Item locked — unlock it to move or resize.',
    'editor.unlockedToast': 'Item unlocked.',
    'editor.coverColorAria': 'Cover color {hex}',
    'editor.coverImageInvalidToast': 'Please choose an image file for the cover.',
    'editor.coverUpdatedToast': 'Cover image updated.',
    'editor.coverProcessFailToast': 'The cover image could not be processed.',
    'editor.themeAppliedToast': '{name} theme applied to your album.',

    /* ---- Catalog display labels (stable ids untouched) ---- */
    'font.display': 'Fraunces · Elegant',
    'font.hand': 'Caveat · Handwritten',
    'font.type': 'Special Elite · Typewriter',
    'font.round': 'Quicksand · Soft round',
    'font.body': 'Nunito · Friendly',
    'font.min': 'Inter · Clean',

    'preset.title.label': 'Big title',
    'preset.title.hint': 'A page headline',
    'preset.title.text': 'Our Summer Story',
    'preset.heading.label': 'Heading',
    'preset.heading.hint': 'Section or place name',
    'preset.heading.text': 'Lisbon, together',
    'preset.caption.label': 'Caption',
    'preset.caption.hint': 'A short photo caption',
    'preset.caption.text': 'Golden evenings, salty air, the best company.',
    'preset.note.label': 'Memory note',
    'preset.note.hint': 'A little handwritten memory',
    'preset.note.text': 'I want to remember this feeling forever — the laughter, the light, and us.',
    'preset.date.label': 'Date / tiny text',
    'preset.date.hint': 'Dates & decorative labels',
    'preset.date.text': 'JULY 2026  ·  DAY 12',
    'preset.quote.label': 'Little quote',
    'preset.quote.hint': 'An italic line to treasure',
    'preset.quote.text': '“Collect moments, not things.”',

    'cat.all': 'All',
    'cat.travel': 'Travel',
    'cat.moments': 'Moments',
    'cat.nature': 'Nature',
    'cat.dates': 'Dates',
    'cat.hearts': 'Hearts',
    'cat.shapes': 'Frames',
    'cat.tape': 'Tape & paper',

    'deco.tapeBlush': 'Blush tape',
    'deco.tapeMint': 'Mint tape',
    'deco.tapeSky': 'Sky tape',
    'deco.tapeKraft': 'Kraft tape',
    'deco.tapeLilac': 'Lilac tape',
    'deco.labelCream': 'Cream label',
    'deco.labelKraft': 'Kraft label',
    'deco.badgeStar': 'Star badge',
    'deco.burstCoral': 'Yay burst',
    'deco.ribbonPink': 'Pink ribbon',
    'deco.frameDoodle': 'Doodle frame',
    'deco.frameScallop': 'Scallop frame',
    'deco.cornerFlourish': 'Flourish',
    'deco.paperClip': 'Paper clip',
    'deco.pinRed': 'Red pin',
    'deco.stampTravel': 'Travel stamp',

    'paper.theme': 'Theme paper',
    'paper.cream': 'Cream card',
    'paper.kraft': 'Kraft',
    'paper.linen': 'Linen',
    'paper.dots': 'Soft dots',
    'paper.grid': 'Grid notes',
    'paper.ruled': 'Ruled lines',
    'paper.blush': 'Blush wash',
    'paper.sky': 'Sky wash',
    'paper.mint': 'Mint wash',
    'paper.lavender': 'Lavender',
    'paper.charcoal': 'Charcoal',

    'border.none': 'None',
    'border.double': 'Classic double',
    'border.dashed': 'Craft dashed',
    'border.solid': 'Fine frame',
    'border.doodle': 'Doodle dots',
    'border.corners': 'Corner marks',
    'border.tape': 'Tape corners',

    'pagePreset.classic': 'Classic album',
    'pagePreset.journal': 'Travel journal',
    'pagePreset.soft': 'Soft memories',
    'pagePreset.minimal': 'Minimal frame',
    'pagePreset.notes': 'Grid notes',
    'pagePreset.dream': 'Pastel dream',

    /* ---- Reader: top bar / stages / static chrome ---- */
    'reader.homeAria': 'Back to all albums',
    'reader.homeLabel': 'My Albums',
    'reader.opening': 'Opening your book…',
    'reader.topSub': 'Memento · Memory Book',
    'reader.edit': 'Edit',
    'reader.export': 'Export',
    'reader.fsTitle': 'Fullscreen reading',
    'reader.fsAria': 'Toggle fullscreen',
    'reader.loading': 'Opening your memory book…',
    'reader.missingTitle': 'This book could not be found',
    'reader.missingP': 'It may have been deleted, or this browser\u2019s local storage is unavailable. Your albums live only on this device.',
    'reader.coverAria': 'Book cover',
    'reader.coverKicker': 'A Memory Book',
    'reader.coverTitleDefault': 'My Scrapbook',
    'reader.openBook': 'Open book',
    'reader.continueEditing': 'Continue editing',
    'reader.coverHintHtml': 'or press <kbd>→</kbd> to open',
    'reader.stageAria': 'Book pages',
    'reader.prevPage': 'Previous page',
    'reader.nextPage': 'Next page',
    'reader.backAria': 'Back cover',
    'reader.backKicker': 'The End',
    'reader.backTitleDefault': 'Thank you for the memories',
    'reader.backNote': 'Every memory, kept in one beautiful place.',
    'reader.readAgain': 'Read again',
    'reader.keyHint1Html': '<kbd>←</kbd><kbd>→</kbd> turn pages',
    'reader.keyHint2Html': '<kbd>Home</kbd><kbd>End</kbd> first / last',
    'reader.navAria': 'Page navigation',
    'reader.firstTitle': 'First page (Home)',
    'reader.firstAria': 'First page',
    'reader.prevTitle': 'Previous page (Left arrow)',
    'reader.nextTitle': 'Next page (Right arrow)',
    'reader.lastTitle': 'Last page (End)',
    'reader.lastAria': 'Last page',
    'reader.indicatorCover': 'Cover',
    'reader.indicatorSub': 'Memento',

    /* ---- Reader: dynamic ---- */
    'reader.pageN': 'Page {n}',
    'reader.ofN': 'of {n}',
    'reader.pagesRange': 'Pages {a}–{b}',
    'reader.frontCover': 'Front cover',
    'reader.backCover': 'Back cover',
    'reader.theEnd': 'The end',
    'reader.unavailable': 'Unavailable',
    'reader.bookNotFound': 'Book not found',
    'reader.docDynamic': '{title} · Read · Memento',
    'reader.docFallback': 'Memory Book',
    'reader.topMissingTitle': 'Book unavailable',
    'reader.docMissing': 'Book unavailable · Memento',
    'reader.untitled': 'Untitled album',
    'reader.pagesCountOne': '{n} page',
    'reader.pagesCountMany': '{n} pages',
    'reader.coverSubDate': 'Collected memories · {date}',
    'reader.coverSubFallback': 'Collected memories, kept with love.',
    'reader.backTitleFallback': 'Thank you for the memories',
    'reader.backSubDate': 'Created with Memento · {date}',
    'reader.backSubFallback': 'Created with Memento',
    'reader.exitFsTitle': 'Exit fullscreen',

    /* ---- Export dialog ---- */
    'exd.title': 'Export your memory book',
    'exd.subtitle': 'Download a portable copy to keep, print or share — everything stays on this device.',
    'exd.closeAria': 'Close export dialog',
    'exd.format': 'Format',
    'exd.pdfName': 'PDF document',
    'exd.pdfDesc': 'Print-ready pages with cover',
    'exd.htmlName': 'Interactive HTML',
    'exd.htmlDesc': 'One offline file with reader',
    'exd.pages': 'Pages to export',
    'exd.scopeAllOne': 'Entire book ({n} page)',
    'exd.scopeAllMany': 'Entire book ({n} pages)',
    'exd.range': 'Page range',
    'exd.rangePlaceholder': 'e.g. 1-3, 5',
    'exd.rangeAria': 'Page range',
    'exd.setup': 'Page setup',
    'exd.pdfSizeAria': 'PDF page size',
    'exd.sizeBook': 'Book pages · 3:2 (exact)',
    'exd.sizeA4': 'A4',
    'exd.sizeLetter': 'US Letter',
    'exd.orientationAria': 'PDF orientation',
    'exd.orientationAuto': 'Orientation · Automatic',
    'exd.orientationLandscape': 'Landscape',
    'exd.orientationPortrait': 'Portrait',
    'exd.quality': 'Image quality',
    'exd.qualityCompact': 'Compact',
    'exd.qualityStandard': 'Standard',
    'exd.qualityHigh': 'High detail',
    'exd.includeCover': 'Include front and back cover',
    'exd.includeCoverNote': 'Adds a designed cover and closing page around your pages.',
    'exd.pdfNote': 'The PDF is rendered from a clean, dedicated layout — never a screenshot of the editor — so no selection handles or guides appear.',
    'exd.working': 'Working…',
    'exd.preparingExport': 'Preparing export…',
    'exd.embeddingImagesFallback': 'Embedding images…',
    'exd.renderingPagesFallback': 'Rendering pages…',
    'exd.finishing': 'Finishing…',
    'exd.successTitle': 'Your book is exported',
    'exd.close': 'Close',
    'exd.exportPdf': 'Export PDF',
    'exd.exportHtml': 'Export HTML',
    'exd.exportAgain': 'Export again',
    'exd.htmlNote': 'The HTML file is completely self-contained (photos, styles and reader built in). It opens by double-clicking and works offline.',
    'exd.exporting': 'Exporting…',
    'exd.errorFallback': 'The export failed. Please try again.',
    'exd.notePrefix': 'Note:',
    'exd.warnOne': '{n} image was unavailable and replaced with a placeholder. Re-add those photos in the editor for a complete export.',
    'exd.warnMany': '{n} images were unavailable and replaced with a placeholder. Re-add those photos in the editor for a complete export.',
    'exd.successPagesOne': '{n} page',
    'exd.successPagesMany': '{n} pages',
    'exd.successPdf': 'Your PDF document should now be in your Downloads folder.',
    'exd.successHtml': 'Your interactive HTML book should now be in your Downloads folder.',
    'exd.exportedToast': 'Exported {name}',
    'exd.pdfModuleFail': 'The PDF module failed to load. Refresh the page and try again.',
    'exd.htmlModuleFail': 'The HTML module failed to load. Refresh the page and try again.',
    'exd.unknownError': 'Unknown error',
    'exd.failToast': 'Export failed — see details in the dialog.',
    'exd.albumLoadInline': 'This album could not be loaded from local storage.',
    'exd.albumLoadToast': 'Could not load this album for export.',

    /* ---- Export pipelines: progress & errors ---- */
    'exp.albumUnreadable': 'This album could not be read.',
    'exp.selectPage': 'Please choose at least one page to export.',
    'exp.loadingPdfEngine': 'Loading the PDF engine…',
    'exp.jspdfMissing': 'jsPDF failed to load from the vendor folder.',
    'exp.rendererMissing': 'The HTML renderer failed to load from the vendor folder.',
    'exp.preparingPhotos': 'Preparing photographs…',
    'exp.embeddingImage': 'Embedding image {done} of {total}…',
    'exp.renderingPage': 'Rendering page {n}…',
    'exp.renderingFront': 'Rendering front cover…',
    'exp.renderingBack': 'Rendering back cover…',
    'exp.pageMissing': 'Page {n} is missing from this album.',
    'exp.encodeFail': 'A page could not be encoded into the PDF ({msg}).',
    'exp.emptyRender': 'A rendered page was empty.',
    'exp.pageReady': 'Page {done} of {total} ready',
    'exp.noPages': 'No pages were exported.',
    'exp.countMismatch': 'PDF page count mismatch: expected {expected} but produced {actual}.',
    'exp.savingPdf': 'Saving PDF…',
    'exp.preparingFonts': 'Preparing offline fonts…',
    'exp.embeddingPhotos': 'Embedding photographs…',
    'exp.buildingPages': 'Building standalone pages…',
    'exp.buildingPage': 'Building page {n}…',
    'exp.wrappingFile': 'Wrapping into one portable file…',
    'exp.templateMissing': 'The standalone reader template is missing (js/export-template.js).',
    'exp.blobUrlAbort': 'A temporary browser URL (blob:) was found in the export; aborting to avoid a broken file.',
    'exp.externalRefs': 'An external network reference was found in the export; aborting to keep the book offline.',
    'exp.standaloneDocTitle': '{title} · Memento Book',

    /* ---- Shared book renderer / range parser ---- */
    'book.theEnd': 'The End',
    'book.memoryBook': 'A Memory Book',
    'book.untitled': 'Untitled album',
    'book.coverSubDate': 'Collected memories · {date}',
    'book.coverSubFallback': 'Collected memories, kept with love.',
    'book.pageAria': 'Scrapbook page',
    'book.photoUnavailable': 'Photo unavailable',
    'book.customStickerAlt': 'Custom sticker',
    'range.invalidToken': '“{token}” is not a valid page number or range. Use something like 1-3, 5.',
    'range.empty': 'Please enter at least one page number.',
    'range.outOfRange': 'Page {n} is outside this book (1–{max}).'
  };

  /* ============================================================
   * 简体中文字典（自然、专业的中文界面文案）
   * ============================================================ */
  var ZH = {
    /* ---- 文档 / 通用 ---- */
    'meta.homeTitle': 'Memento —— 收藏心动瞬间的温暖手账',
    'meta.homeDescription': 'Memento 是一本属于你的数字剪贴簿。把照片、小纸条和贴纸收进一本本精美的相册，像翻阅实体照片书一样回味美好时光。',
    'meta.editorTitle': '相册编辑器 · Memento',
    'meta.readerTitle': '翻阅相册 · Memento',
    'meta.readerDescription': '把你在 Memento 完成的剪贴簿当作一本精美的回忆之书来阅读。',

    'common.untitledAlbum': '未命名相册',
    'common.cancel': '取消',
    'common.close': '关闭',
    'common.confirm': '确认',
    'common.areYouSure': '确定要继续吗？',
    'common.language': '语言',
    'common.backToAlbums': '返回我的相册',
    'common.justNow': '刚刚',

    /* ---- 首页：导航 ---- */
    'nav.mementoHome': 'Memento 首页',
    'nav.mainNav': '主导航',
    'nav.myAlbums': '我的相册',
    'nav.newAlbum': '新建相册',

    /* ---- 首页：主视觉 ---- */
    'home.eyebrow': '属于你的私人数字剪贴簿',
    'home.heroTitleHtml': '把那些<br /><em>让你心安的瞬间</em><br />一一珍藏。',
    'home.heroSub': 'Memento 是一个温暖的小小角落，用来安放你的照片、细碎笔记和心爱好物。把它们排版成一本本手工质感的相册，让你忍不住反复翻开——无需注册账号，所有内容都保存在你的浏览器中。',
    'home.heroCreate': '创建第一本相册',
    'home.browseAlbums': '浏览我的相册',
    'home.perkPrivate': '隐私安全，数据仅存本地',
    'home.perkThemes': '三款温馨主题',
    'home.perkKeep': '完全属于你',
    'home.altCamera': '复古剪贴簿俯拍：胶片相机与干花',
    'home.altPicnic': '夏日野餐上开怀大笑的朋友们',
    'home.altCoffee': '木桌上的咖啡、明信片与干雏菊',
    'home.polaroidCaption': '我们最爱的日子',

    /* ---- 首页：相册列表 ---- */
    'home.countLoading': '正在翻开你的小小收藏…',
    'home.emptyTitle': '第一本相册正在等你',
    'home.emptyDescHtml': '把几张最喜欢的照片变成一个属于自己的小世界——<br class="br-wide" />为它起个名字、挑一种心情，开始安放回忆吧。',
    'home.emptyCreate': '✦ 创建新相册',
    'home.footerText': '用心珍藏你的回忆 · 所有相册均私密地保存在当前浏览器中。',

    /* ---- 首页：新建相册弹窗 ---- */
    'home.createTitle': '创建一本新相册',
    'home.createSub': '每一段收藏，都从一个标题、一种心情和几张喜欢的照片开始。',
    'home.fieldTitle': '相册标题',
    'home.titlePlaceholder': '例如：里斯本的夏天',
    'home.fieldDesc': '简短描述',
    'home.optional': '选填',
    'home.descPlaceholder': '这本相册会收藏些什么？',
    'home.chooseTheme': '选择主题',
    'home.themeAria': '相册主题',
    'home.titleRequired': '请先为相册起一个标题。',
    'home.createSubmit': '创建相册 →',
    'home.creating': '创建中…',
    'home.createError': '相册创建失败，浏览器存储可能不可用。',
    'home.loadFailInline': '相册加载失败。',
    'home.loadFailToast': '无法加载你的相册。',

    /* ---- 首页：动态卡片 / 计数 / 弹窗 ---- */
    'home.countEmpty': '还没有相册——来创建第一本吧。',
    'home.countOne': '你的收藏中有 {n} 本相册',
    'home.countMany': '你的收藏中有 {n} 本相册',
    'home.cardReadAria': '以成书形式阅读《{title}》',
    'home.cardDeleteAria': '删除相册《{title}》',
    'home.cardDeleteTitle': '删除相册',
    'home.cardNoDesc': '还没有描述——等你来填写。',
    'home.pagesOne': '{n} 页',
    'home.pagesMany': '{n} 页',
    'home.updated': '更新于 {date}',
    'home.readBook': '阅读',
    'home.editAria': '编辑相册《{title}》',
    'home.editTitle': '继续编辑',
    'home.edit': '编辑',
    'home.deleteQuestion': '删除“{title}”吗？',
    'home.deleteMessage': '这将永久删除该相册及其全部页面，以及保存在当前浏览器中的所有照片，操作无法撤销。',
    'home.deleteConfirm': '是的，删除相册',
    'home.keepIt': '保留相册',
    'home.deletedToast': '相册已删除。',
    'home.deleteFailToast': '相册删除失败。',

    /* ---- 主题（仅翻译显示名称，id 保持不变） ---- */
    'theme.vintage.name': '复古',
    'theme.vintage.tagline': '旧纸张与胶片',
    'theme.vintage.desc': '泛黄纸张、打字机标题与温暖的胶片色调。',
    'theme.minimal.name': '极简',
    'theme.minimal.tagline': '干净而现代',
    'theme.minimal.desc': '留白、利落线条与安静的中性配色。',
    'theme.pastel.name': '柔彩',
    'theme.pastel.tagline': '柔和而梦幻',
    'theme.pastel.desc': '温柔的粉、蓝与淡紫，搭配圆润边角。',

    /* ---- 编辑器：顶栏 ---- */
    'editor.backTitle': '返回全部相册',
    'editor.backLabel': '我的相册',
    'editor.saveSaved': '所有更改已保存',
    'editor.saveSaving': '保存中…',
    'editor.saveFailed': '保存失败',
    'editor.saveErrorToast': '更改无法保存，请检查浏览器存储空间。',
    'editor.toggleLeftTitle': '页面、文字、照片与贴纸',
    'editor.toggleLeftAria': '切换工具面板',
    'editor.addPage': '添加页面',
    'editor.addPageTitle': '添加一个新页面',
    'editor.toggleRightTitle': '页面与相册设置',
    'editor.toggleRightAria': '切换相册设置面板',
    'editor.readBook': '阅读',
    'editor.readTitle': '阅读完整成书',
    'editor.export': '导出',
    'editor.exportTitle': '导出为 PDF 或独立 HTML 文件',

    /* ---- 编辑器：左侧面板 / 选项卡 ---- */
    'editor.leftPanelAria': '页面、文字、照片和贴纸',
    'editor.tabListAria': '编辑器面板',
    'tab.pages': '页面',
    'tab.text': '文字',
    'tab.photos': '照片',
    'tab.stickers': '贴纸',
    'editor.yourPages': '我的页面',
    'editor.newShort': '＋ 新建',
    'editor.layersOnPage': '本页图层',
    'editor.textHint': '选择一种样式即可添加到页面，然后双击文字（或使用右侧面板的文本框）改成你自己的内容。',
    'editor.uploadPhotos': '上传照片',
    'editor.photosHint': '可以一次选择多张照片。点击任意缩略图即可放到当前页面——也可以直接把照片拖到画纸上。',
    'editor.stickerCatsAria': '贴纸分类',
    'editor.customStickerPlaceholder': '输入一个表情符号或短词…',
    'editor.add': '添加',
    'editor.uploadStickerTitle': '上传你自己的图片贴纸',
    'editor.uploadStickerAria': '上传你自己的图片贴纸',

    /* ---- 编辑器：画布 ---- */
    'editor.paperAria': '当前剪贴簿页面',
    'editor.blankTitle': '这一页还是空白',
    'editor.blankHintHtml': '从左侧面板添加照片、文字和贴纸，<br />然后随心所欲地摆放它们。',
    'editor.canvasTip': '拖动即可排版 · 手柄可调整大小与旋转 · 双击文字进行编辑',

    /* ---- 编辑器：右侧面板 ---- */
    'editor.rightPanelAria': '页面与相册设置',
    'editor.selectedItem': '已选中的元素',
    'editor.selectedEmpty': '点击页面上的照片、文字或贴纸，即可移动、缩放、旋转或将其删除。',
    'editor.itemPhotoBadge': '照片',
    'editor.lock': '锁定',
    'editor.lockItemTitle': '锁定此元素',
    'editor.unlock': '解锁',
    'editor.unlockItemTitle': '解锁此元素',
    'editor.textContent': '文字',
    'editor.textPlaceholder': '写下你的回忆…',
    'editor.fontFamily': '字体',
    'editor.fontSize': '字号',
    'editor.boldTitle': '粗体',
    'editor.italicTitle': '斜体',
    'editor.boldItalicAria': '粗体与斜体',
    'editor.alignGroupAria': '文字对齐',
    'editor.alignLeftTitle': '左对齐',
    'editor.alignCenterTitle': '居中对齐',
    'editor.alignRightTitle': '右对齐',
    'editor.textColor': '文字颜色',
    'editor.textColorAria': '文字颜色',
    'editor.customTextColor': '自定义文字颜色',
    'editor.width': '宽度',
    'editor.size': '大小',
    'editor.rotation': '旋转',
    'editor.layerOrderAria': '图层顺序',
    'editor.bringFrontTitle': '置于顶层',
    'editor.moveForwardTitle': '上移一层',
    'editor.moveBackwardTitle': '下移一层',
    'editor.sendBackTitle': '置于底层',
    'editor.deleteItem': '删除此元素',
    'editor.thisPageStyle': '本页样式',
    'editor.decorationPresets': '装饰预设',
    'editor.paperTexture': '纸张纹理',
    'editor.paperGroupAria': '页面纸张纹理',
    'editor.borderStyle': '装饰边框',
    'editor.borderAria': '页面边框样式',
    'editor.borderColor': '边框颜色',
    'editor.visualTheme': '整体主题',
    'editor.themeAria': '相册主题',
    'editor.albumCover': '相册封面',
    'editor.coverTitleField': '相册标题',
    'editor.coverImage': '封面图片',
    'editor.removeImage': '移除图片',
    'editor.coverColorsAria': '封面背景色',
    'editor.customColor': '自定义颜色',
    'editor.albumDetails': '相册信息',
    'editor.detailTitle': '标题',
    'editor.titlePlaceholderShort': '相册标题',
    'editor.detailDescription': '描述',
    'editor.missingTitle': '找不到这本相册',
    'editor.missingP': '它可能已被删除，或者链接不完整。你的其他相册都安然保存在首页。',

    /* ---- 编辑器：动态消息 ---- */
    'editor.docNotFoundTitle': '未找到相册 · Memento',
    'editor.pageN': '第 {n} 页',
    'editor.pageOfN': '第 {cur} 页，共 {total} 页',
    'editor.pageAria': '打开第 {n} 页',
    'editor.addStickerAria': '添加 {emoji} 贴纸',
    'editor.itemCountOne': '{n} 个元素',
    'editor.itemCountMany': '{n} 个元素',
    'editor.deletePageTitleAria': '删除第 {n} 页',
    'editor.needPageToast': '一本相册至少需要保留一个页面。',
    'editor.deletePageQuestion': '删除第 {n} 页吗？',
    'editor.deletePageMessage': '本页上放置的 {n} 个元素将被移除；保存在“照片”库中的照片不会受到影响。',
    'editor.deletePageConfirm': '删除页面',
    'editor.keepPage': '保留页面',
    'editor.pageDeletedToast': '页面已删除。',
    'editor.libEmptyHtml': '还没有照片。<br><strong>上传照片</strong><br>开始制作剪贴簿吧。',
    'editor.thumbTitle': '点击即可放到当前页面',
    'editor.uploadedPhotoAlt': '已上传的照片',
    'editor.addToPage': '＋ 添加到页面',
    'editor.badImageTypeToast': '请选择图片文件（JPG、PNG、WebP 等）。',
    'editor.processing': '处理中…',
    'editor.importFailToast': '无法导入“{name}”。',
    'editor.photosReadyOne': '已有 {n} 张照片存入照片库——点击缩略图即可放置。',
    'editor.photosReadyMany': '已有 {n} 张照片存入照片库——点击缩略图即可放置。',
    'editor.savePhotosErrorToast': '保存照片时出现问题。',
    'editor.textAddedToast': '文字已添加——在页面上双击即可编辑。',
    'editor.emojiRequiredToast': '请先输入一个表情符号或短词。',
    'editor.customStickerAddedToast': '自定义贴纸已添加！',
    'editor.stickerImageInvalidToast': '请为贴纸选择一张图片。',
    'editor.pictureStickerAddedToast': '你的图片贴纸已放到页面上。',
    'editor.stickerImportFailToast': '无法导入该贴纸图片。',
    'editor.paperAppliedToast': '已将“{name}”应用到本页。',
    'editor.paperFallbackName': '纸张',
    'editor.presetAppliedToast': '已应用“{name}”样式。',
    'editor.photoUnavailable': '照片不可用',
    'editor.customStickerAlt': '自定义贴纸',
    'editor.resizeHandleAria': '调整{dir}大小',
    'editor.rotateHandleAria': '旋转',
    'dir.n': '上方',
    'dir.s': '下方',
    'dir.e': '右侧',
    'dir.w': '左侧',
    'dir.nw': '左上方',
    'dir.ne': '右上方',
    'dir.sw': '左下方',
    'dir.se': '右下方',
    'editor.typeText': '文字',
    'editor.typeSticker': '贴纸',
    'editor.typePhoto': '照片',
    'editor.layerPhotoName': '照片',
    'editor.layerEmptyText': '空白文字',
    'editor.layerPictureSticker': '图片贴纸',
    'editor.layerStickerName': '贴纸 {emoji}',
    'editor.layersCountOne': '{n} 个对象',
    'editor.layersCountMany': '{n} 个对象',
    'editor.layersEmptyHtml': '本页还没有内容。<br/>添加照片、文字或贴纸吧。',
    'editor.selectLayerAria': '选中 {name}',
    'editor.lockItemAria': '锁定此元素',
    'editor.unlockItemAria': '解锁此元素',
    'editor.lockedToast': '元素已锁定——解锁后才能移动或缩放。',
    'editor.unlockedToast': '元素已解锁。',
    'editor.coverColorAria': '封面颜色 {hex}',
    'editor.coverImageInvalidToast': '请选择一张图片作为封面。',
    'editor.coverUpdatedToast': '封面图片已更新。',
    'editor.coverProcessFailToast': '封面图片处理失败。',
    'editor.themeAppliedToast': '已为相册应用“{name}”主题。',

    /* ---- 目录显示名称（稳定 id 不变） ---- */
    'font.display': 'Fraunces · 优雅衬线',
    'font.hand': 'Caveat · 手写体',
    'font.type': 'Special Elite · 打字机',
    'font.round': 'Quicksand · 柔和圆润',
    'font.body': 'Nunito · 亲和易读',
    'font.min': 'Inter · 简洁现代',

    'preset.title.label': '大标题',
    'preset.title.hint': '页面主标题',
    'preset.title.text': '我们的夏日故事',
    'preset.heading.label': '小标题',
    'preset.heading.hint': '章节或地点名称',
    'preset.heading.text': '里斯本，与你同行',
    'preset.caption.label': '图片说明',
    'preset.caption.hint': '简短的照片配文',
    'preset.caption.text': '金色的黄昏、咸咸的海风，还有最好的我们。',
    'preset.note.label': '回忆便签',
    'preset.note.hint': '一段手写的小小回忆',
    'preset.note.text': '我想永远记住这种感觉——笑声、光线，还有身边的你。',
    'preset.date.label': '日期 / 小字',
    'preset.date.hint': '日期与装饰性标签',
    'preset.date.text': '2026 年 7 月 · 第 12 天',
    'preset.quote.label': '小短句',
    'preset.quote.hint': '值得珍藏的斜体句子',
    'preset.quote.text': '“收集瞬间，而非物品。”',

    'cat.all': '全部',
    'cat.travel': '旅行',
    'cat.moments': '时刻',
    'cat.nature': '自然',
    'cat.dates': '日期',
    'cat.hearts': '爱心',
    'cat.shapes': '边框',
    'cat.tape': '胶带与纸张',

    'deco.tapeBlush': '粉色胶带',
    'deco.tapeMint': '薄荷胶带',
    'deco.tapeSky': '天蓝胶带',
    'deco.tapeKraft': '牛皮纸胶带',
    'deco.tapeLilac': '淡紫胶带',
    'deco.labelCream': '米色标签',
    'deco.labelKraft': '牛皮标签',
    'deco.badgeStar': '星星徽章',
    'deco.burstCoral': '喝彩爆炸贴',
    'deco.ribbonPink': '粉丝带',
    'deco.frameDoodle': '涂鸦边框',
    'deco.frameScallop': '扇贝边框',
    'deco.cornerFlourish': '花饰',
    'deco.paperClip': '回形针',
    'deco.pinRed': '红色图钉',
    'deco.stampTravel': '旅行印章',

    'paper.theme': '跟随主题',
    'paper.cream': '米色卡纸',
    'paper.kraft': '牛皮纸',
    'paper.linen': '亚麻布纹',
    'paper.dots': '柔和波点',
    'paper.grid': '方格笔记',
    'paper.ruled': '横线纸',
    'paper.blush': '淡粉水彩',
    'paper.sky': '天蓝水彩',
    'paper.mint': '薄荷水彩',
    'paper.lavender': '薰衣草紫',
    'paper.charcoal': '炭黑',

    'border.none': '无',
    'border.double': '经典双线',
    'border.dashed': '手工虚线',
    'border.solid': '精致细线',
    'border.doodle': '涂鸦点线',
    'border.corners': '四角标记',
    'border.tape': '胶带包角',

    'pagePreset.classic': '经典相册',
    'pagePreset.journal': '旅行手账',
    'pagePreset.soft': '柔软回忆',
    'pagePreset.minimal': '极简边框',
    'pagePreset.notes': '方格笔记',
    'pagePreset.dream': '柔彩梦境',

    /* ---- 阅读器：顶栏 / 书页 / 静态外壳 ---- */
    'reader.homeAria': '返回全部相册',
    'reader.homeLabel': '我的相册',
    'reader.opening': '正在打开你的书…',
    'reader.topSub': 'Memento · 回忆之书',
    'reader.edit': '编辑',
    'reader.export': '导出',
    'reader.fsTitle': '全屏阅读',
    'reader.fsAria': '切换全屏',
    'reader.loading': '正在翻开你的回忆之书…',
    'reader.missingTitle': '找不到这本书',
    'reader.missingP': '它可能已被删除，或者当前浏览器的本地存储不可用。你的相册只保存在这台设备上。',
    'reader.coverAria': '书籍封面',
    'reader.coverKicker': '回忆纪念册',
    'reader.coverTitleDefault': '我的剪贴簿',
    'reader.openBook': '打开书本',
    'reader.continueEditing': '继续编辑',
    'reader.coverHintHtml': '或按 <kbd>→</kbd> 键打开',
    'reader.stageAria': '书页区域',
    'reader.prevPage': '上一页',
    'reader.nextPage': '下一页',
    'reader.backAria': '封底',
    'reader.backKicker': '全书完',
    'reader.backTitleDefault': '谢谢你带来的所有回忆',
    'reader.backNote': '每一段回忆，都安放在这个美好的地方。',
    'reader.readAgain': '再读一次',
    'reader.keyHint1Html': '<kbd>←</kbd><kbd>→</kbd> 翻页',
    'reader.keyHint2Html': '<kbd>Home</kbd><kbd>End</kbd> 首页 / 末页',
    'reader.navAria': '页面导航',
    'reader.firstTitle': '第一页（Home）',
    'reader.firstAria': '第一页',
    'reader.prevTitle': '上一页（左方向键）',
    'reader.nextTitle': '下一页（右方向键）',
    'reader.lastTitle': '最后一页（End）',
    'reader.lastAria': '最后一页',
    'reader.indicatorCover': '封面',
    'reader.indicatorSub': 'Memento',

    /* ---- 阅读器：动态文案 ---- */
    'reader.pageN': '第 {n} 页',
    'reader.ofN': '共 {n} 页',
    'reader.pagesRange': '第 {a}–{b} 页',
    'reader.frontCover': '封面预览',
    'reader.backCover': '封底',
    'reader.theEnd': '读完啦',
    'reader.unavailable': '不可用',
    'reader.bookNotFound': '未找到书籍',
    'reader.docDynamic': '{title} · 翻阅相册 · Memento',
    'reader.docFallback': '回忆之书',
    'reader.topMissingTitle': '书籍暂不可用',
    'reader.docMissing': '书籍暂不可用 · Memento',
    'reader.untitled': '未命名相册',
    'reader.pagesCountOne': '{n} 页',
    'reader.pagesCountMany': '{n} 页',
    'reader.coverSubDate': '收藏的回忆 · {date}',
    'reader.coverSubFallback': '把收藏的回忆，用爱好好保存。',
    'reader.backTitleFallback': '谢谢你带来的所有回忆',
    'reader.backSubDate': '由 Memento 制作 · {date}',
    'reader.backSubFallback': '由 Memento 制作',
    'reader.exitFsTitle': '退出全屏',

    /* ---- 导出对话框 ---- */
    'exd.title': '导出你的回忆之书',
    'exd.subtitle': '下载一份可长期保存、打印或分享的副本——整个过程都在本机完成。',
    'exd.closeAria': '关闭导出对话框',
    'exd.format': '格式',
    'exd.pdfName': 'PDF 文档',
    'exd.pdfDesc': '适合打印的书页，含封面',
    'exd.htmlName': '交互式 HTML',
    'exd.htmlDesc': '单个离线文件，自带阅读器',
    'exd.pages': '导出页面',
    'exd.scopeAllOne': '整本书（{n} 页）',
    'exd.scopeAllMany': '整本书（{n} 页）',
    'exd.range': '指定页码范围',
    'exd.rangePlaceholder': '例如：1-3, 5',
    'exd.rangeAria': '页码范围',
    'exd.setup': '页面设置',
    'exd.pdfSizeAria': 'PDF 纸张尺寸',
    'exd.sizeBook': '书页原尺寸 · 3:2（精确）',
    'exd.sizeA4': 'A4',
    'exd.sizeLetter': 'US Letter',
    'exd.orientationAria': 'PDF 方向',
    'exd.orientationAuto': '方向 · 自动',
    'exd.orientationLandscape': '横向',
    'exd.orientationPortrait': '纵向',
    'exd.quality': '图片质量',
    'exd.qualityCompact': '紧凑',
    'exd.qualityStandard': '标准',
    'exd.qualityHigh': '高清细节',
    'exd.includeCover': '包含封面与封底',
    'exd.includeCoverNote': '在正文页面前后添加精心设计的封面与结束页。',
    'exd.pdfNote': 'PDF 由干净的独立排版渲染生成——绝不是编辑器的屏幕截图，因此不会出现选中框或辅助线。',
    'exd.working': '处理中…',
    'exd.preparingExport': '正在准备导出…',
    'exd.embeddingImagesFallback': '正在嵌入图片…',
    'exd.renderingPagesFallback': '正在渲染页面…',
    'exd.finishing': '正在完成…',
    'exd.successTitle': '你的书已导出',
    'exd.close': '关闭',
    'exd.exportPdf': '导出 PDF',
    'exd.exportHtml': '导出 HTML',
    'exd.exportAgain': '再次导出',
    'exd.htmlNote': 'HTML 文件完全自包含（照片、样式与阅读器均已内置），双击即可打开，也可离线使用。',
    'exd.exporting': '正在导出…',
    'exd.errorFallback': '导出失败，请重试。',
    'exd.notePrefix': '请注意：',
    'exd.warnOne': '有 {n} 张图片不可用，已用占位符替代。可在编辑器中重新添加这些照片，以获得完整导出。',
    'exd.warnMany': '有 {n} 张图片不可用，已用占位符替代。可在编辑器中重新添加这些照片，以获得完整导出。',
    'exd.successPagesOne': '{n} 个页面',
    'exd.successPagesMany': '{n} 个页面',
    'exd.successPdf': '你的 PDF 文档应已保存到“下载”文件夹。',
    'exd.successHtml': '你的交互式 HTML 书应已保存到“下载”文件夹。',
    'exd.exportedToast': '已导出 {name}',
    'exd.pdfModuleFail': 'PDF 模块加载失败，请刷新页面后重试。',
    'exd.htmlModuleFail': 'HTML 模块加载失败，请刷新页面后重试。',
    'exd.unknownError': '未知错误',
    'exd.failToast': '导出失败——详情请查看对话框。',
    'exd.albumLoadInline': '无法从本地存储加载该相册。',
    'exd.albumLoadToast': '无法加载此相册以进行导出。',

    /* ---- 导出流水线：进度与错误 ---- */
    'exp.albumUnreadable': '无法读取该相册。',
    'exp.selectPage': '请至少选择一个要导出的页面。',
    'exp.loadingPdfEngine': '正在加载 PDF 引擎…',
    'exp.jspdfMissing': '未能从 vendor 目录加载 jsPDF。',
    'exp.rendererMissing': '未能从 vendor 目录加载 HTML 渲染器。',
    'exp.preparingPhotos': '正在准备照片…',
    'exp.embeddingImage': '正在嵌入第 {done}/{total} 张图片…',
    'exp.renderingPage': '正在渲染第 {n} 页…',
    'exp.renderingFront': '正在渲染封面…',
    'exp.renderingBack': '正在渲染封底…',
    'exp.pageMissing': '相册中缺少第 {n} 页。',
    'exp.encodeFail': '有一个页面无法编码进 PDF（{msg}）。',
    'exp.emptyRender': '渲染出的页面为空。',
    'exp.pageReady': '第 {done}/{total} 页已完成',
    'exp.noPages': '没有导出任何页面。',
    'exp.countMismatch': 'PDF 页数不一致：预期 {expected} 页，实际生成 {actual} 页。',
    'exp.savingPdf': '正在保存 PDF…',
    'exp.preparingFonts': '正在准备离线字体…',
    'exp.embeddingPhotos': '正在嵌入照片…',
    'exp.buildingPages': '正在生成独立页面…',
    'exp.buildingPage': '正在生成第 {n} 页…',
    'exp.wrappingFile': '正在封装为单个可移植文件…',
    'exp.templateMissing': '缺少独立阅读器模板（js/export-template.js）。',
    'exp.blobUrlAbort': '导出内容中发现临时浏览器地址（blob:），为避免文件损坏已中止。',
    'exp.externalRefs': '导出内容中发现外部网络引用，为保证书本可离线使用已中止。',
    'exp.standaloneDocTitle': '{title} · Memento 纪念册',

    /* ---- 共享书籍渲染器 / 页码解析 ---- */
    'book.theEnd': '全书完',
    'book.memoryBook': '回忆纪念册',
    'book.untitled': '未命名相册',
    'book.coverSubDate': '收藏的回忆 · {date}',
    'book.coverSubFallback': '把收藏的回忆，用爱好好保存。',
    'book.pageAria': '剪贴簿页面',
    'book.photoUnavailable': '照片不可用',
    'book.customStickerAlt': '自定义贴纸',
    'range.invalidToken': '“{token}”不是有效的页码或范围，请使用类似 1-3, 5 的格式。',
    'range.empty': '请至少输入一个页码。',
    'range.outOfRange': '第 {n} 页超出本书范围（共 1–{max} 页）。'
  };


  var DICTIONARY = { en: EN, 'zh-CN': ZH };

  /* ============================================================
   * Core
   * ============================================================ */
  var currentLang = DEFAULT_LANG;

  function normalizeLang(code) {
    if (!code) return DEFAULT_LANG;
    code = String(code);
    if (SUPPORTED.indexOf(code) !== -1) return code;
    var base = code.toLowerCase().split(/[-_]/)[0];
    if (base === 'zh') return 'zh-CN';
    if (base === 'en') return 'en';
    return DEFAULT_LANG;
  }

  function readStoredLang() {
    try {
      return normalizeLang(window.localStorage.getItem(STORAGE_KEY));
    } catch (err) {
      return DEFAULT_LANG;
    }
  }

  function t(key, vars, fallback) {
    var value = DICTIONARY[currentLang] && DICTIONARY[currentLang][key];
    if (value == null) value = EN[key];
    if (value == null) value = (fallback != null ? fallback : key);
    if (vars) {
      value = String(value).replace(/\{(\w+)\}/g, function (match, name) {
        return vars[name] != null ? String(vars[name]) : match;
      });
    }
    return value;
  }

  function getLang() { return currentLang; }

  function locale() { return currentLang === 'zh-CN' ? 'zh-CN' : 'en-US'; }

  var ATTR_BINDINGS = [
    ['data-i18n-placeholder', 'placeholder'],
    ['data-i18n-title', 'title'],
    ['data-i18n-aria-label', 'aria-label'],
    ['data-i18n-alt', 'alt'],
    ['data-i18n-content', 'content']
  ];

  function applyTranslations(root) {
    if (!document) return;
    root = root || document;

    var textNodes = root.querySelectorAll('[data-i18n]');
    Array.prototype.forEach.call(textNodes, function (el) {
      el.textContent = t(el.getAttribute('data-i18n'));
    });

    var htmlNodes = root.querySelectorAll('[data-i18n-html]');
    Array.prototype.forEach.call(htmlNodes, function (el) {
      el.innerHTML = t(el.getAttribute('data-i18n-html'));
    });

    ATTR_BINDINGS.forEach(function (binding) {
      var attrName = binding[0], targetAttr = binding[1];
      var nodes = root.querySelectorAll('[' + attrName + ']');
      Array.prototype.forEach.call(nodes, function (el) {
        el.setAttribute(targetAttr, t(el.getAttribute(attrName)));
      });
    });
  }

  function syncSelectors() {
    var selects = document.querySelectorAll('[data-lang-select]');
    Array.prototype.forEach.call(selects, function (sel) {
      if (sel.value !== currentLang) sel.value = currentLang;
    });
  }

  function setLang(code) {
    var next = normalizeLang(code);
    if (next === currentLang) {
      syncSelectors();
      return currentLang;
    }
    currentLang = next;
    try { window.localStorage.setItem(STORAGE_KEY, next); } catch (err) { /* private mode etc. */ }
    if (document && document.documentElement) {
      document.documentElement.lang = next === 'zh-CN' ? 'zh-CN' : 'en';
    }
    applyTranslations(document);
    syncSelectors();
    window.dispatchEvent(new CustomEvent('memento:langchange', { detail: { lang: next } }));
    return currentLang;
  }

  function wireSelectors() {
    var selects = document.querySelectorAll('[data-lang-select]');
    Array.prototype.forEach.call(selects, function (sel) {
      if (sel.__i18nWired) return;
      sel.__i18nWired = true;
      sel.value = currentLang;
      sel.addEventListener('change', function () { setLang(sel.value); });
    });
  }

  function init() {
    currentLang = readStoredLang();
    if (document && document.documentElement) {
      document.documentElement.lang = currentLang === 'zh-CN' ? 'zh-CN' : 'en';
    }
    if (document && document.readyState !== 'loading') {
      applyTranslations(document);
      wireSelectors();
    } else if (document) {
      document.addEventListener('DOMContentLoaded', function () {
        applyTranslations(document);
        wireSelectors();
      });
    }
  }

  window.MementoI18n = {
    STORAGE_KEY: STORAGE_KEY,
    SUPPORTED: SUPPORTED,
    t: t,
    locale: locale,
    getLang: getLang,
    setLang: setLang,
    applyTranslations: applyTranslations,
    wireSelectors: wireSelectors,
    on: function (eventName, handler) {
      window.addEventListener(eventName === 'change' ? 'memento:langchange' : eventName, handler);
    }
  };

  init();
})(typeof window !== 'undefined' ? window : this, typeof document !== 'undefined' ? document : null);
