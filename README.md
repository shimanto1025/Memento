# Memento

**A cozy digital scrapbook for the moments that feel like home.**

Memento is a personal, local-first scrapbook studio that runs entirely in your
browser. Collect photos, little notes and stickers, arrange them into
handmade-style albums, and flip through the finished books like a real photo
album. There are no accounts, no uploads and no backend server — your memories
stay on your own device.

The interface is fully bilingual in **English** and **简体中文**. Switch
languages at any time from the language menu in the header; your choice is
remembered on this device.


## Screenshots

![Screenshot 1](screenshots/screenshot%201.png)

![Screenshot 2](screenshots/screenshot%202.png)

![Screenshot 3](screenshots/screenshot%203.png)

![Screenshot 4](screenshots/screenshot%204.png)

## Features

- **Albums and themes** — create albums and choose between three visual
  themes: **Vintage** (old paper and film), **Minimalist** (clean and modern)
  and **Pastel** (soft and dreamy).
- **Multi-page editor** — add and design as many pages as you like.
- **Photos, text and stickers** — upload your own photos, write notes with
  styled text, and decorate with built-in emoji stickers or your own uploaded
  picture stickers.
- **Free arrangement** — move, resize and rotate every item, reorder layers,
  and give each page its own background color plus one of six decorative
  border styles (with a no-border option).
- **Autosave** — every change is saved automatically to your browser.
- **Book reader** — read albums in a flip-book view with arrow-key and
  on-screen navigation, touch swipe on mobile and a fullscreen mode.
- **Export** — download a print-ready **PDF** (page size and orientation are
  selectable, and pages are rendered from a dedicated clean layout rather than
  a screenshot of the editor) or a **self-contained interactive HTML book**
  that can be opened and shared as a single file.
- **Bilingual UI** — complete English and Simplified Chinese interface.
- **Private by design** — no account, no analytics, no server-side storage.
  All data is kept locally in the browser (IndexedDB, with an automatic
  localStorage fallback).

## Getting started

Memento is a plain static website — **there is nothing to install and no build
step**. You only need a modern web browser and, recommended, a simple local
web server.

### 1. Get the code

Clone the repository (replace the example URL with your own GitHub repository
URL):

```bash
git clone https://github.com/your-username/memento.git
cd memento
```

Alternatively, click **Code → Download ZIP** on the GitHub repository page and
unzip the folder.

### 2. Start a local static server

From the project folder, use any static file server you already have.

With Python 3 (pre-installed on most macOS/Linux systems; Windows users can
download it from <https://www.python.org/downloads/>):

```bash
python3 -m http.server 8000
```

Then open <http://localhost:8000> in Chrome, Edge, Firefox or Safari.

If you have Node.js, you can use:

```bash
npx serve .
```

> Why a server? The app saves albums in browser storage (IndexedDB), which
> some browsers restrict for pages opened directly via `file://`. Serving the
> folder over `http://localhost` is the reliable option.

### 3. Create your first album

1. Click **New Album**, give it a title and description, and pick a theme.
2. In the editor, use the left panel to add pages, photos, text and stickers.
3. Click any item to move, resize or rotate it, and use the layer panel to
   change its stacking order. Background colors and borders are in the page
   settings. Your changes are saved automatically.
4. Open the album in the **Reader** to flip through it (use the left/right
   arrow keys, swipe on a touch screen, or the on-screen controls).
5. Use **Export** to save a PDF or a standalone interactive HTML copy.


## Where is my data stored?

Albums and uploaded images live **only in the local storage of the browser**
used to create them. They are not tied to an account and do not sync between
devices or browsers.

- Clearing your browser's site data permanently deletes your albums.
- Private/incognito windows may also discard stored albums when the window is
  closed.
- To preserve or share your work outside this browser, use **Export → PDF** or
  **Export → HTML**. Exported files are output copies for reading and sharing;
  the editable album itself remains in the browser where it was created.

## Project structure

```text
memento/
├── index.html      # Home page: hero, album gallery, create/open albums
├── editor.html     # Scrapbook editor (pages, canvas, editing panels)
├── reader.html     # Flip-book reader
├── css/            # Stylesheets: base, themes, home, editor, reader, export, i18n
├── js/             # Application logic in vanilla JavaScript (no framework)
├── vendor/         # Bundled libraries: jsPDF and html2canvas
└── assets/         # Favicon and other static assets
```

The only external network dependency is the Google Fonts stylesheet linked in
the HTML files. The app remains usable offline with system fallback fonts, and
the PDF/HTML export libraries are bundled locally in `vendor/`.

## Browser support

Current desktop and mobile versions of **Chrome, Edge, Firefox and Safari**.
