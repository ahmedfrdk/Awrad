import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { sanitizeCardFileName, shareCardImage, stripDataUrlPrefix } from './cardExport';

describe('cardExport helpers', () => {
  it('strips data URL header cleanly', () => {
    assert.equal(stripDataUrlPrefix('data:image/png;base64,iVBORw0KGgo='), 'iVBORw0KGgo=');
    assert.equal(stripDataUrlPrefix('  iVBORw0KGgo=  '), 'iVBORw0KGgo=');
  });

  it('sanitizes filenames and enforces .png extension', () => {
    assert.equal(sanitizeCardFileName('awrad dhikr/1'), 'awrad_dhikr_1.png');
    assert.equal(sanitizeCardFileName('awrad-hadith.png'), 'awrad-hadith.png');
    assert.equal(sanitizeCardFileName('..hidden'), 'hidden.png');
    assert.equal(sanitizeCardFileName('   '), 'awrad-card.png');
  });

  it('shares only the image without text on Android native bridge', async () => {
    const origWindow = (globalThis as { window?: unknown }).window;
    let captured: { filename: string; base64: string; title: string; text: string } | null = null;
    (globalThis as { window?: unknown }).window = {
      AwradNative: {
        shareImage: (filename: string, base64: string, title: string, text: string) => {
          captured = { filename, base64, title, text };
          return true;
        },
        saveImage: () => true,
      },
    };
    const fakeCanvas = {
      toDataURL: () => 'data:image/png;base64,iVBORw0KGgo=',
    } as unknown as HTMLCanvasElement;
    try {
      await shareCardImage(fakeCanvas, 'card.png', 'مشاركة بطاقة', 'نص لا يجب إرساله', 'ok', () => {});
      assert.deepEqual(captured, {
        filename: 'card.png',
        base64: 'iVBORw0KGgo=',
        title: 'مشاركة بطاقة',
        text: '',
      });
    } finally {
      (globalThis as { window?: unknown }).window = origWindow;
    }
  });
});
