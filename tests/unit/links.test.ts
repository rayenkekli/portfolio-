import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { httpsUrl } from '../../lib/links.ts';

describe('httpsUrl', () => {
  test('keeps a complete https address exactly as written', () => {
    assert.equal(httpsUrl('https://jade-mobilier.vercel.app/shop'), 'https://jade-mobilier.vercel.app/shop');
    assert.equal(httpsUrl('https://www.linkedin.com/in/someone'), 'https://www.linkedin.com/in/someone');
  });

  test('trims spaces pasted around an address', () => {
    assert.equal(httpsUrl('  https://loyaltix.dev  '), 'https://loyaltix.dev');
  });

  test('drops anything that would make a broken or unsafe link', () => {
    for (const value of [undefined, '', '   ', 'http://jade.tn', 'jade.tn', 'https://', 'https://localhost:3000', 'javascript:alert(1)', 'not a url']) {
      assert.equal(httpsUrl(value), null, `rejects ${JSON.stringify(value)}`);
    }
  });
});
