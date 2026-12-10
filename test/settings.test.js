const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { JSDOM } = require('jsdom');

test('the toolbar dropdown defaults to Number only and saves the selected format', async (t) => {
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
  const select = dom.window.document.querySelector('select');
  assert.deepEqual(Array.from(select.options, option => option.textContent), ['Number only', 'Number and moves']);
  assert.equal(select.value, 'number');
  select.value = 'moves';
  select.dispatchEvent(new dom.window.Event('change'));
  assert.equal(values.displayFormat, 'moves');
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
  assert.equal(dom.window.document.querySelector('select').value, 'moves');
});
