const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { JSDOM } = require('jsdom');

test('the toolbar switch defaults to Number only and saves each format', (t) => {
  const values = {};
  const dom = new JSDOM(readFileSync('extension/popup.html', 'utf8'), {
    url: 'https://extension.invalid/popup.html', runScripts: 'outside-only',
  });
  t.after(() => dom.window.close());
  dom.window.chrome = { storage: { local: {
    get: (_key, callback) => callback({ ...values }),
    set: (changes) => Object.assign(values, changes),
  } } };
  dom.window.eval(readFileSync('extension/popup.js', 'utf8'));
  const toggle = dom.window.document.querySelector('input[role="switch"]');
  assert.equal(toggle.checked, false);
  toggle.click();
  assert.equal(values.displayFormat, 'moves');
  toggle.click();
  assert.equal(values.displayFormat, 'number');
});

test('the toolbar restores a saved format when reopened', (t) => {
  const dom = new JSDOM(readFileSync('extension/popup.html', 'utf8'), {
    url: 'https://extension.invalid/popup.html', runScripts: 'outside-only',
  });
  t.after(() => dom.window.close());
  dom.window.chrome = { storage: { local: {
    get: (_key, callback) => callback({ displayFormat: 'moves' }),
    set: () => {},
  } } };
  dom.window.eval(readFileSync('extension/popup.js', 'utf8'));
  assert.equal(dom.window.document.querySelector('input[role="switch"]').checked, true);
});
