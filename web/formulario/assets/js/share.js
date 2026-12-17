(function (root, factory) {
  'use strict';
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.FormularioShare = factory();
  }
}(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  function localDateISO(date) {
    const value = date || new Date();
    const month = String(value.getMonth() + 1).padStart(2, '0');
    const day = String(value.getDate()).padStart(2, '0');
    return `${value.getFullYear()}-${month}-${day}`;
  }

  function createFilename(pattern, date) {
    return (pattern || 'formulario-tasacion-YYYY-MM-DD.pdf')
      .replace('YYYY-MM-DD', localDateISO(date));
  }

  function createDelivery(options) {
    const win = options.window;
    const doc = options.document;
    if (!win || !doc || !win.URL || typeof win.URL.createObjectURL !== 'function') {
      throw new TypeError('El navegador no admite la creación local de documentos descargables.');
    }

    let currentBlob = null;
    let currentUrl = null;

    function revokeCurrent() {
      if (currentUrl) win.URL.revokeObjectURL(currentUrl);
      currentUrl = null;
      currentBlob = null;
    }

    function createFile(bytes) {
      if (!(bytes instanceof Uint8Array) && !ArrayBuffer.isView(bytes)) {
        throw new TypeError('El PDF generado debe ser una secuencia de bytes.');
      }
      const blob = new win.Blob([bytes], { type: 'application/pdf' });
      const filename = createFilename(options.filenamePattern, options.now ? options.now() : new Date());
      revokeCurrent();
      currentBlob = blob;
      currentUrl = win.URL.createObjectURL(blob);
      if (typeof win.File === 'function') {
        return new win.File([blob], filename, {
          type: 'application/pdf',
          lastModified: Date.now()
        });
      }
      blob.name = filename;
      blob.lastModified = Date.now();
      return blob;
    }

    function assertReady() {
      if (!currentBlob || !currentUrl) throw new Error('Genere el documento antes de realizar esta acción.');
    }

    function open() {
      assertReady();
      const opened = win.open(currentUrl, '_blank');
      if (!opened) return false;
      try {
        opened.opener = null;
      } catch (error) {
        // Algunos visores restringen esta propiedad; el enlace sigue siendo local y seguro.
      }
      return true;
    }

    function download(filename) {
      assertReady();
      const link = doc.createElement('a');
      link.href = currentUrl;
      link.download = filename || currentBlob.name || createFilename(options.filenamePattern);
      link.hidden = true;
      const parent = doc.body || doc.documentElement;
      parent.appendChild(link);
      link.click();
      link.remove();
      return link.download;
    }

    async function share(file) {
      assertReady();
      const navigatorObject = win.navigator;
      const shareData = { files: [file] };
      const supported = navigatorObject &&
        typeof navigatorObject.share === 'function' &&
        typeof navigatorObject.canShare === 'function' &&
        navigatorObject.canShare(shareData);

      if (supported) {
        try {
          await navigatorObject.share(shareData);
          return { status: 'shared' };
        } catch (error) {
          if (error && error.name === 'AbortError') return { status: 'cancelled' };
          download(file.name);
          return { status: 'download-fallback', reason: 'share-error', error };
        }
      }

      download(file.name);
      return { status: 'download-fallback', reason: 'unsupported' };
    }

    function dispose() {
      revokeCurrent();
      if (typeof win.removeEventListener === 'function') {
        win.removeEventListener('beforeunload', dispose);
      }
    }

    function clear() {
      revokeCurrent();
    }

    if (typeof win.addEventListener === 'function') {
      win.addEventListener('beforeunload', dispose);
    }

    return Object.freeze({ createFile, open, download, share, clear, dispose });
  }

  return Object.freeze({ createDelivery, createFilename, localDateISO });
}));
