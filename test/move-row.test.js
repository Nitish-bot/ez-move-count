const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { JSDOM } = require('jsdom');

function storage(initial = {}) {
  const values = { ...initial };
  const listeners = [];
  return {
    local: {
      get: (_key, callback) => callback({ ...values }),
      set: changes => {
        for (const [key, value] of Object.entries(changes)) {
          const oldValue = values[key];
          values[key] = value;
          for (const listener of listeners) listener({ [key]: { oldValue, newValue: value } }, 'local');
        }
      },
    },
    onChanged: { addListener: listener => listeners.push(listener) },
  };
}

function openPage(markup, url, sharedStorage) {
  const dom = new JSDOM(markup, { url, runScripts: 'outside-only', pretendToBeVisual: true });
  dom.window.chrome = { storage: sharedStorage };
  dom.window.eval(readFileSync('extension/content.js', 'utf8'));
  return dom;
}

test('changing the saved format updates open live tabs and follows the latest move', async (t) => {
  const sharedStorage = storage();
  const markup = `<div id="scroll"><wc-simple-move-list scroll-container-id="scroll">
    <div class="main-line-row" data-whole-move-number="24">
      <div class="node white-move main-line-ply"><span class="node-highlight-content selected">Bb5</span></div>
      <div class="node black-move main-line-ply"><span class="node-highlight-content">h4</span></div>
    </div>
  </wc-simple-move-list></div>`;
  const tabs = [openPage(markup, 'https://www.chess.com/play/online', sharedStorage),
    openPage(markup, 'https://www.chess.com/play/online', sharedStorage)];
  t.after(() => tabs.forEach(dom => dom.window.close()));
  const counters = tabs.map(dom => dom.window.document.querySelector('[data-ez-move-counter]'));
  assert.deepEqual(counters.map(counter => counter.textContent), ['24', '24']);
  sharedStorage.local.set({ displayFormat: 'moves' });
  await new Promise(resolve => setImmediate(resolve));
  assert.deepEqual(counters.map(counter => counter.textContent), ['24. Bb5 h4', '24. Bb5 h4']);
  sharedStorage.local.set({ displayFormat: 'number' });
  assert.deepEqual(counters.map(counter => counter.textContent), ['24', '24']);
});

test('analysis shows only moves through the viewed position, including a variation', async (t) => {
  const sharedStorage = storage({ displayFormat: 'moves' });
  const dom = openPage(`<div class="analysis-view-component"><div id="scroll">
    <wc-move-list class="analysis-view-movelist" scroll-container-id="scroll"><div>
      <div class="main-line-row" data-whole-move-number="24">
        <div class="node white-move main-line-ply"><span class="node-highlight-content selected">Bb5</span></div>
      </div>
      <div class="variation-row"><div class="variation-content"><span class="variation-line">
        <span class="inline-move"><span class="move-number start">24...</span><div class="node black-move"><span class="node-highlight-content">Nf6</span></div></span>
      </span></div></div>
      <div class="main-line-row" data-whole-move-number="24">
        <div class="node black-move main-line-ply"><span class="node-highlight-content">h4</span></div>
      </div>
    </div></wc-move-list></div></div>`, 'https://www.chess.com/analysis', sharedStorage);
  t.after(() => dom.window.close());
  const document = dom.window.document;
  const moves = document.querySelectorAll('.node-highlight-content');
  const counter = document.querySelector('[data-ez-move-counter]');
  assert.equal(counter.textContent, '24. Bb5');
  moves[0].classList.remove('selected');
  moves[1].classList.add('selected');
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(counter.textContent, '24. Bb5 Nf6');
  moves[1].classList.remove('selected');
  moves[2].classList.add('selected');
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(counter.textContent, '24. Bb5 h4');
});

test('renders figurines, captures, checks, and promotions as text', (t) => {
  const dom = openPage(`<div id="scroll"><wc-simple-move-list scroll-container-id="scroll">
    <div class="main-line-row" data-whole-move-number="48">
      <div class="node white-move main-line-ply"><span class="node-highlight-content"><span class="icon-font-chess" data-figurine="N"></span>exf7+</span></div>
      <div class="node black-move main-line-ply"><span class="node-highlight-content">g1=<span class="icon-font-chess" data-figurine="Q"></span>#</span></div>
    </div>
  </wc-simple-move-list></div>`, 'https://www.chess.com/play/online', storage({ displayFormat: 'moves' }));
  t.after(() => dom.window.close());
  assert.equal(dom.window.document.querySelector('[data-ez-move-counter]').textContent, '48. Nexf7+ g1=Q#');
});

test('shows a partial row before a reply and a Black-only imported move', async (t) => {
  const dom = openPage(`<div class="analysis-view-component"><div id="scroll">
    <wc-move-list class="analysis-view-movelist" scroll-container-id="scroll"><div>
      <div class="main-line-row" data-whole-move-number="24">
        <div class="node black-move main-line-ply"><span class="node-highlight-content selected">h4</span></div>
      </div>
      <div class="variation-row"><div class="variation-content"><span class="variation-line">
        <span class="inline-move"><span class="move-number">25.</span><div class="node white-move"><span class="node-highlight-content">Bc4</span></div></span>
        <span class="inline-move"><div class="node black-move"><span class="node-highlight-content">Nf6</span></div></span>
      </span></div></div>
    </div></wc-move-list></div></div>`, 'https://www.chess.com/analysis', storage({ displayFormat: 'moves' }));
  t.after(() => dom.window.close());
  const document = dom.window.document;
  const moves = document.querySelectorAll('.node-highlight-content');
  const counter = document.querySelector('[data-ez-move-counter]');
  assert.equal(counter.textContent, '24... h4');
  moves[0].classList.remove('selected');
  moves[1].classList.add('selected');
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(counter.textContent, '25. Bc4');
  moves[1].classList.remove('selected');
  moves[2].classList.add('selected');
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(counter.textContent, '25. Bc4 Nf6');
});

test('hides a move row if a figurine cannot be read', (t) => {
  const dom = openPage(`<div id="scroll"><wc-simple-move-list scroll-container-id="scroll">
    <div class="main-line-row" data-whole-move-number="1"><div class="node white-move main-line-ply">
      <span class="node-highlight-content"><span class="icon-font-chess"></span>f3</span>
    </div></div>
  </wc-simple-move-list></div>`, 'https://www.chess.com/play/online', storage({ displayFormat: 'moves' }));
  t.after(() => dom.window.close());
  assert.equal(dom.window.document.querySelector('[data-ez-move-counter]').hidden, true);
});

test('a completed game shows the viewed row without later moves', async (t) => {
  const dom = openPage(`<div id="scroll"><wc-simple-move-list scroll-container-id="scroll">
    <div class="main-line-row" data-whole-move-number="18">
      <div class="node white-move main-line-ply"><span class="node-highlight-content selected"><span class="icon-font-chess queen-white" data-figurine="Q"></span>c2</span></div>
      <div class="node black-move main-line-ply"><span class="node-highlight-content">h5</span></div>
    </div>
    <div class="main-line-row result-row"><span class="game-result">1-0</span></div>
  </wc-simple-move-list></div>`, 'https://www.chess.com/game/live/185063969350?move=31', storage({ displayFormat: 'moves' }));
  t.after(() => dom.window.close());
  const document = dom.window.document;
  const moves = document.querySelectorAll('.node-highlight-content');
  const counter = document.querySelector('[data-ez-move-counter]');
  assert.equal(counter.textContent, '18. Qc2');
  moves[0].classList.remove('selected');
  moves[1].classList.add('selected');
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(counter.textContent, '18. Qc2 h5');
  moves[1].classList.remove('selected');
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(counter.hidden, true);
});
