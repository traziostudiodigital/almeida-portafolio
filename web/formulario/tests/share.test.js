'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const sharing = require('../assets/js/share.js');

function environment(navigatorOverrides) {
  const calls = { created: [], revoked: [], clicks: 0, appends: 0, shares: 0 };
  class MockFile {
    constructor(parts, name, options) {
      this.parts = parts;
      this.name = name;
      this.type = options.type;
      this.lastModified = options.lastModified;
    }
  }
  const win = {
    Blob,
    File: MockFile,
    URL: {
      createObjectURL(blob) {
        const url = `blob:local-${calls.created.length + 1}`;
        calls.created.push({ url, blob });
        return url;
      },
      revokeObjectURL(url) {
        calls.revoked.push(url);
      }
    },
    navigator: Object.assign({
      canShare: () => false,
      share: async () => { throw new Error('No admitido'); }
    }, navigatorOverrides || {}),
    open(url) {
      calls.opened = url;
      return { opener: win };
    },
    addEventListener(type, listener) {
      calls.beforeunload = listener;
    },
    removeEventListener(type, listener) {
      if (calls.beforeunload === listener) calls.removedBeforeunload = true;
    }
  };
  const doc = {
    body: {
      appendChild(link) {
        calls.appends += 1;
        calls.link = link;
      }
    },
    createElement(tagName) {
      assert.equal(tagName, 'a');
      return {
        click() { calls.clicks += 1; },
        remove() { calls.removed = true; }
      };
    }
  };
  return { win, doc, calls };
}

test('el nombre del archivo usa la fecha local y el patrón canónico', () => {
  const date = new Date(2026, 11, 16, 23, 59);
  assert.equal(sharing.localDateISO(date), '2026-12-16');
  assert.equal(sharing.createFilename('formulario-tasacion-YYYY-MM-DD.pdf', date), 'formulario-tasacion-2026-12-16.pdf');
});

test('crear, abrir y descargar usa únicamente blobs y URLs locales revocables', () => {
  const { win, doc, calls } = environment();
  const delivery = sharing.createDelivery({
    window: win,
    document: doc,
    filenamePattern: 'formulario-tasacion-YYYY-MM-DD.pdf',
    now: () => new Date(2026, 11, 16)
  });
  const file = delivery.createFile(new Uint8Array([1, 2, 3]));
  assert.equal(file.name, 'formulario-tasacion-2026-12-16.pdf');
  assert.equal(file.type, 'application/pdf');
  assert.equal(calls.created.length, 1);
  assert.throws(() => delivery.createFile('no es un PDF'), /secuencia de bytes/);

  assert.equal(delivery.open(), true);
  assert.equal(calls.opened, 'blob:local-1');
  assert.equal(delivery.download(file.name), file.name);
  assert.equal(calls.clicks, 1);
  assert.equal(calls.link.href, 'blob:local-1');
  assert.equal(calls.link.download, file.name);
  assert.equal(calls.removed, true);

  delivery.createFile(new Uint8Array([4, 5]));
  assert.deepEqual(calls.revoked, ['blob:local-1']);
  delivery.clear();
  assert.deepEqual(calls.revoked, ['blob:local-1', 'blob:local-2']);
  assert.throws(() => delivery.open(), /Genere el documento/);
  delivery.dispose();
  assert.equal(calls.removedBeforeunload, true);
});

test('Web Share comparte el archivo cuando el navegador lo admite', async () => {
  let sharedData;
  const { win, doc, calls } = environment({
    canShare: (data) => data.files.length === 1,
    share: async (data) => {
      calls.shares += 1;
      sharedData = data;
    }
  });
  const delivery = sharing.createDelivery({ window: win, document: doc });
  const file = delivery.createFile(new Uint8Array([1]));
  assert.deepEqual(await delivery.share(file), { status: 'shared' });
  assert.equal(calls.shares, 1);
  assert.equal(sharedData.files[0], file);
  assert.equal(calls.clicks, 0);
});

test('cancelar Web Share no provoca una descarga duplicada', async () => {
  const { win, doc, calls } = environment({
    canShare: () => true,
    share: async () => {
      const error = new Error('Cancelado');
      error.name = 'AbortError';
      throw error;
    }
  });
  const delivery = sharing.createDelivery({ window: win, document: doc });
  const file = delivery.createFile(new Uint8Array([1]));
  assert.deepEqual(await delivery.share(file), { status: 'cancelled' });
  assert.equal(calls.clicks, 0);
});

test('sin Web Share o tras un error se descarga el mismo archivo como alternativa', async () => {
  const unsupported = environment();
  const first = sharing.createDelivery({ window: unsupported.win, document: unsupported.doc });
  const firstFile = first.createFile(new Uint8Array([1]));
  const unsupportedResult = await first.share(firstFile);
  assert.equal(unsupportedResult.status, 'download-fallback');
  assert.equal(unsupportedResult.reason, 'unsupported');
  assert.equal(unsupported.calls.clicks, 1);
  assert.equal(unsupported.calls.link.download, firstFile.name);

  const failed = environment({
    canShare: () => true,
    share: async () => { throw new Error('Fallo del sistema'); }
  });
  const second = sharing.createDelivery({ window: failed.win, document: failed.doc });
  const secondFile = second.createFile(new Uint8Array([2]));
  const failedResult = await second.share(secondFile);
  assert.equal(failedResult.status, 'download-fallback');
  assert.equal(failedResult.reason, 'share-error');
  assert.equal(failed.calls.clicks, 1);
});
