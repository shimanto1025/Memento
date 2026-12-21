/* ============================================================
 * Memento — persistence & image processing layer
 *
 * Albums (JSON documents) and uploaded image blobs live in
 * IndexedDB. If IndexedDB is unavailable (e.g. some file://
 * contexts), a localStorage fallback with downscaled data-URLs
 * keeps the app fully usable.
 * ============================================================ */
(function () {
  'use strict';

  var DB_NAME = 'memento-db';
  var DB_VERSION = 1;
  var ALBUMS_FALLBACK_KEY = 'memento.albums.v1';
  var IMAGES_FALLBACK_KEY = 'memento.images.v1';

  function uid(prefix) {
    return (prefix || 'id') + '_' + Date.now().toString(36) +
      Math.random().toString(36).slice(2, 9);
  }

  /* ----------------------------------------------------------
   * Image processing: downscale uploads so the scrapbook stays
   * fast and storage stays small. Returns a JPEG blob + dimensions.
   * ---------------------------------------------------------- */
  function processImageFile(file, maxEdge, quality) {
    maxEdge = maxEdge || 1600;
    quality = quality || 0.85;
    return new Promise(function (resolve, reject) {
      var sourceUrl = URL.createObjectURL(file);
      var img = new Image();
      img.onload = function () {
        var w = img.naturalWidth || img.width;
        var h = img.naturalHeight || img.height;
        var scale = Math.min(1, maxEdge / Math.max(w, h));
        var tw = Math.max(1, Math.round(w * scale));
        var th = Math.max(1, Math.round(h * scale));

        var canvas = document.createElement('canvas');
        canvas.width = tw;
        canvas.height = th;
        var ctx = canvas.getContext('2d');
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, tw, th);
        ctx.drawImage(img, 0, 0, tw, th);
        URL.revokeObjectURL(sourceUrl);

        canvas.toBlob(function (blob) {
          if (blob) {
            resolve({ blob: blob, width: tw, height: th });
          } else {
            reject(new Error('Could not process "' + file.name + '"'));
          }
        }, 'image/jpeg', quality);
      };
      img.onerror = function () {
        URL.revokeObjectURL(sourceUrl);
        reject(new Error('Could not read "' + file.name + '" as an image'));
      };
      img.src = sourceUrl;
    });
  }

  /* ----------------------------------------------------------
   * Sticker image processing: smaller canvas that KEEPS the
   * alpha channel so uploaded PNG/WebP stickers stay cut-out.
   * ---------------------------------------------------------- */
  function processStickerFile(file, maxEdge) {
    maxEdge = maxEdge || 640;
    return new Promise(function (resolve, reject) {
      var sourceUrl = URL.createObjectURL(file);
      var img = new Image();
      img.onload = function () {
        var w = img.naturalWidth || img.width;
        var h = img.naturalHeight || img.height;
        var scale = Math.min(1, maxEdge / Math.max(w, h));
        var tw = Math.max(1, Math.round(w * scale));
        var th = Math.max(1, Math.round(h * scale));

        var canvas = document.createElement('canvas');
        canvas.width = tw;
        canvas.height = th;
        var ctx = canvas.getContext('2d');
        ctx.clearRect(0, 0, tw, th);
        ctx.drawImage(img, 0, 0, tw, th);
        URL.revokeObjectURL(sourceUrl);

        var hasAlpha = /image\/(png|webp|gif)/i.test(file.type || '');
        var outType = hasAlpha ? 'image/png' : 'image/jpeg';
        canvas.toBlob(function (blob) {
          if (blob) resolve({ blob: blob, width: tw, height: th });
          else reject(new Error('Could not process sticker "' + file.name + '"'));
        }, outType, 0.92);
      };
      img.onerror = function () {
        URL.revokeObjectURL(sourceUrl);
        reject(new Error('Could not read "' + file.name + '" as an image'));
      };
      img.src = sourceUrl;
    });
  }

  function blobToDataURL(blob) {
    return new Promise(function (resolve, reject) {
      var reader = new FileReader();
      reader.onload = function () { resolve(reader.result); };
      reader.onerror = function () { reject(reader.error); };
      reader.readAsDataURL(blob);
    });
  }

  /* ============================================================
   * IndexedDB implementation
   * ============================================================ */
  var dbPromise = null;

  function openDB() {
    if (dbPromise) return dbPromise;
    dbPromise = new Promise(function (resolve, reject) {
      if (!window.indexedDB) {
        reject(new Error('IndexedDB is not available'));
        return;
      }
      var req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = function () {
        var db = req.result;
        if (!db.objectStoreNames.contains('albums')) {
          db.createObjectStore('albums', { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains('images')) {
          db.createObjectStore('images', { keyPath: 'id' });
        }
      };
      req.onsuccess = function () { resolve(req.result); };
      req.onerror = function () { reject(req.error || new Error('IndexedDB open failed')); };
      req.onblocked = function () { reject(new Error('IndexedDB open was blocked')); };
    });
    return dbPromise;
  }

  function requestToPromise(request) {
    return new Promise(function (resolve, reject) {
      request.onsuccess = function () { resolve(request.result); };
      request.onerror = function () { reject(request.error); };
    });
  }

  var IDBStore = {
    init: function () {
      return openDB().then(function () { return true; });
    },

    listAlbums: function () {
      return openDB().then(function (db) {
        return requestToPromise(
          db.transaction('albums', 'readonly').objectStore('albums').getAll()
        ).then(function (albums) {
          return (albums || []).sort(function (a, b) {
            return (b.updatedAt || 0) - (a.updatedAt || 0);
          });
        });
      });
    },

    getAlbum: function (id) {
      return openDB().then(function (db) {
        return requestToPromise(
          db.transaction('albums', 'readonly').objectStore('albums').get(id)
        );
      });
    },

    putAlbum: function (album) {
      return openDB().then(function (db) {
        return requestToPromise(
          db.transaction('albums', 'readwrite').objectStore('albums').put(album)
        );
      });
    },

    deleteAlbum: function (id) {
      return openDB().then(function (db) {
        return requestToPromise(
          db.transaction('albums', 'readwrite').objectStore('albums').delete(id)
        );
      });
    },

    putImage: function (record) {
      return openDB().then(function (db) {
        return requestToPromise(
          db.transaction('images', 'readwrite').objectStore('images').put(record)
        );
      });
    },

    getImage: function (id) {
      return openDB().then(function (db) {
        return requestToPromise(
          db.transaction('images', 'readonly').objectStore('images').get(id)
        );
      });
    },

    deleteImage: function (id) {
      return openDB().then(function (db) {
        return requestToPromise(
          db.transaction('images', 'readwrite').objectStore('images').delete(id)
        );
      });
    }
  };

  /* ============================================================
   * localStorage fallback implementation
   * ============================================================ */
  function readJSON(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (err) {
      console.warn('[Memento] Could not read', key, err);
      return fallback;
    }
  }

  function writeJSON(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  }

  var LocalStore = {
    init: function () { return true; },

    listAlbums: function () {
      var albums = readJSON(ALBUMS_FALLBACK_KEY, []);
      return albums.sort(function (a, b) {
        return (b.updatedAt || 0) - (a.updatedAt || 0);
      });
    },

    getAlbum: function (id) {
      var albums = readJSON(ALBUMS_FALLBACK_KEY, []);
      return albums.filter(function (a) { return a.id === id; })[0] || null;
    },

    putAlbum: function (album) {
      var albums = readJSON(ALBUMS_FALLBACK_KEY, []);
      var idx = -1;
      for (var i = 0; i < albums.length; i++) {
        if (albums[i].id === album.id) { idx = i; break; }
      }
      if (idx >= 0) albums[idx] = album;
      else albums.push(album);
      writeJSON(ALBUMS_FALLBACK_KEY, albums);
      return album.id;
    },

    deleteAlbum: function (id) {
      var albums = readJSON(ALBUMS_FALLBACK_KEY, []).filter(function (a) {
        return a.id !== id;
      });
      writeJSON(ALBUMS_FALLBACK_KEY, albums);
    },

    putImage: function (record) {
      var images = readJSON(IMAGES_FALLBACK_KEY, {});
      images[record.id] = record;
      writeJSON(IMAGES_FALLBACK_KEY, images);
      return record.id;
    },

    getImage: function (id) {
      var images = readJSON(IMAGES_FALLBACK_KEY, {});
      return images[id] || null;
    },

    deleteImage: function (id) {
      var images = readJSON(IMAGES_FALLBACK_KEY, {});
      delete images[id];
      writeJSON(IMAGES_FALLBACK_KEY, images);
    }
  };

  /* ============================================================
   * Unified store used by the app
   * ============================================================ */
  var Store = {
    mode: 'idb',

    init: function () {
      var self = this;
      return IDBStore.init().then(function () {
        self.mode = 'idb';
      }).catch(function (err) {
        console.warn('[Memento] IndexedDB unavailable, using localStorage fallback:', err);
        self.mode = 'local';
        LocalStore.init();
      });
    },

    listAlbums: function () {
      return this.mode === 'idb' ? IDBStore.listAlbums() : Promise.resolve(LocalStore.listAlbums());
    },
    getAlbum: function (id) {
      return this.mode === 'idb' ? IDBStore.getAlbum(id) : Promise.resolve(LocalStore.getAlbum(id));
    },
    putAlbum: function (album) {
      return this.mode === 'idb' ? IDBStore.putAlbum(album) : Promise.resolve(LocalStore.putAlbum(album));
    },
    deleteAlbum: function (id) {
      return this.mode === 'idb' ? IDBStore.deleteAlbum(id) : Promise.resolve(LocalStore.deleteAlbum(id));
    },

    /** Process + persist an uploaded image File. Resolves { id, width, height }. */
    saveImageFile: function (file) {
      var self = this;
      return processImageFile(file).then(function (processed) {
        var id = uid('img');
        var record = {
          id: id,
          name: file.name || 'photo',
          width: processed.width,
          height: processed.height
        };
        if (self.mode === 'idb') {
          record.blob = processed.blob;
          return IDBStore.putImage(record).then(function () {
            return { id: id, width: record.width, height: record.height };
          });
        }
        return blobToDataURL(processed.blob).then(function (dataUrl) {
          record.dataUrl = dataUrl;
          return LocalStore.putImage(record);
        }).then(function () {
          return { id: id, width: record.width, height: record.height };
        });
      });
    },

    /** Process + persist an uploaded sticker image (alpha preserved). */
    saveStickerFile: function (file) {
      var self = this;
      return processStickerFile(file).then(function (processed) {
        var id = uid('img');
        var record = {
          id: id,
          name: file.name || 'sticker',
          width: processed.width,
          height: processed.height,
          sticker: true
        };
        if (self.mode === 'idb') {
          record.blob = processed.blob;
          return IDBStore.putImage(record).then(function () {
            return { id: id, width: record.width, height: record.height };
          });
        }
        return blobToDataURL(processed.blob).then(function (dataUrl) {
          record.dataUrl = dataUrl;
          return LocalStore.putImage(record);
        }).then(function () {
          return { id: id, width: record.width, height: record.height };
        });
      });
    },

    getImageRecord: function (id) {
      return this.mode === 'idb' ? IDBStore.getImage(id) : Promise.resolve(LocalStore.getImage(id));
    },

    deleteImage: function (id) {
      return this.mode === 'idb' ? IDBStore.deleteImage(id) : Promise.resolve(LocalStore.deleteImage(id));
    },

    deleteImages: function (ids) {
      var self = this;
      return ids.reduce(function (chain, id) {
        return chain.then(function () { return self.deleteImage(id).catch(function () {}); });
      }, Promise.resolve());
    }
  };

  /* In-memory object-URL / data-URL cache for rendered images. */
  var urlCache = new Map();

  function imageURL(id) {
    if (!id) return Promise.resolve(null);
    if (urlCache.has(id)) return Promise.resolve(urlCache.get(id));
    return Store.getImageRecord(id).then(function (record) {
      if (!record) return null;
      var url;
      if (record.blob) url = URL.createObjectURL(record.blob);
      else if (record.dataUrl) url = record.dataUrl;
      else return null;
      urlCache.set(id, url);
      return url;
    }).catch(function () { return null; });
  }

  window.MementoStore = Store;
  window.MementoImages = { url: imageURL };
  window.MementoUID = uid;
})();
