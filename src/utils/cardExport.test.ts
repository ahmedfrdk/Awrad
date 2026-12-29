import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { sanitizeCardFileName, stripDataUrlPrefix } from './cardExport';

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
});
