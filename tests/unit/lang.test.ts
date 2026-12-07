import { test } from 'node:test';
import assert from 'node:assert/strict';
import { isLang } from '../../lib/lang.ts';

test('only en and fr are languages', () => {
  for (const value of ['en', 'fr']) assert.equal(isLang(value), true, value);
  for (const value of ['de', '', 'EN', 'fr-FR', undefined, null, 1]) assert.equal(isLang(value), false, String(value));
});
