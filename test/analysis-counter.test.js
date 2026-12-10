const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { JSDOM } = require('jsdom');

function openAnalysis(moves) {
  const dom = new JSDOM(`
    <wc-chess-board id="board-analysis-board"><div class="piece wk square-51"></div><div class="piece bk square-58"></div></wc-chess-board>
    <div class="analysis-view-component">
      <div id="analysis-hml-scroll-container" class="analysis-view-scrollable">
        <wc-move-list class="analysis-view-movelist" board-id="board-analysis-board" scroll-container-id="analysis-hml-scroll-container">
          <div>${moves}</div>
        </wc-move-list>
      </div>
      <button aria-label="First Move"></button>
      <button aria-label="Previous Move"></button>
    </div>
  `, { url: 'https://www.chess.com/analysis', runScripts: 'outside-only', pretendToBeVisual: true });
  dom.window.eval(readFileSync('extension/content.js', 'utf8'));
  return dom;
}

test('shows the selected move number above the analysis move list', () => {
  const dom = openAnalysis(`
    <div class="main-line-row" data-whole-move-number="1">
      <div class="node white-move main-line-ply"><span class="node-highlight-content selected">e4</span></div>
      <div class="node black-move main-line-ply"><span class="node-highlight-content">e5</span></div>
    </div>
    <div class="main-line-row" data-whole-move-number="2">
      <div class="node white-move main-line-ply"><span class="node-highlight-content">Nf3</span></div>
    </div>
  `);
  const counter = dom.window.document.querySelector('[data-ez-move-counter]');
  assert.equal(counter?.textContent, '1');
  assert.equal(counter?.nextElementSibling.id, 'analysis-hml-scroll-container');
  dom.window.close();
});

test('shows a dash before the first move of an imported Black-to-move position', async (t) => {
  const dom = openAnalysis(`
    <div class="main-line-row" data-whole-move-number="24">24. ...
      <div class="node black-move main-line-ply"><span class="node-highlight-content">e5</span></div>
    </div>
  `);
  t.after(() => dom.window.close());
  const document = dom.window.document;
  const first = document.querySelector('[aria-label="First Move"]');
  const previous = document.querySelector('[aria-label="Previous Move"]');
  first.disabled = true;
  previous.disabled = true;
  await new Promise(resolve => setImmediate(resolve));
  const counter = document.querySelector('[data-ez-move-counter]');
  assert.equal(counter.textContent, '—');
  assert.equal(counter.hidden, false);
  first.disabled = false;
  previous.disabled = false;
  document.querySelector('.node-highlight-content').classList.add('selected');
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(counter.textContent, '24');
});

test('follows moves in an analysis variation', async (t) => {
  const dom = openAnalysis(`
    <div class="variation-row"><div class="variation-content"><span class="variation-line">
      <span class="inline-move"><span class="move-number start">24.</span><div class="node white-move"><span class="node-highlight-content selected">Bc4</span></div></span>
      <span class="inline-move"><div class="node black-move"><span class="node-highlight-content">Nf6</span></div></span>
      <span class="inline-move"><span class="move-number">25.</span><div class="node white-move"><span class="node-highlight-content">d3</span></div></span>
    </span></div></div>
  `);
  t.after(() => dom.window.close());
  const document = dom.window.document;
  const counter = document.querySelector('[data-ez-move-counter]');
  assert.equal(counter.textContent, '24');
  const moves = document.querySelectorAll('.node-highlight-content');
  moves[0].classList.remove('selected');
  moves[1].classList.add('selected');
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(counter.textContent, '24');
  moves[1].classList.remove('selected');
  moves[2].classList.add('selected');
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(counter.textContent, '25');
});

test('tracks stepping forward and backward through the main line', async (t) => {
  const dom = openAnalysis(`
    <div class="main-line-row" data-whole-move-number="1">
      <div class="node white-move main-line-ply"><span class="node-highlight-content selected">e4</span></div>
      <div class="node black-move main-line-ply"><span class="node-highlight-content">e5</span></div>
    </div>
    <div class="main-line-row" data-whole-move-number="2">
      <div class="node white-move main-line-ply"><span class="node-highlight-content">Nf3</span></div>
    </div>
  `);
  t.after(() => dom.window.close());
  const document = dom.window.document;
  const moves = document.querySelectorAll('.node-highlight-content');
  const counter = document.querySelector('[data-ez-move-counter]');
  for (const [from, to, expected] of [[0, 1, '1'], [1, 2, '2'], [2, 1, '1']]) {
    moves[from].classList.remove('selected');
    moves[to].classList.add('selected');
    await new Promise(resolve => setImmediate(resolve));
    assert.equal(counter.textContent, expected);
  }
});

test('hides when the analysis selection is missing, ambiguous, or the list is hidden', async (t) => {
  const dom = openAnalysis(`
    <div class="main-line-row" data-whole-move-number="24">
      <div class="node white-move main-line-ply"><span class="node-highlight-content selected">e4</span></div>
      <div class="node black-move main-line-ply"><span class="node-highlight-content">e5</span></div>
    </div>
  `);
  t.after(() => dom.window.close());
  const document = dom.window.document;
  const moves = document.querySelectorAll('.node-highlight-content');
  const counter = document.querySelector('[data-ez-move-counter]');
  moves[1].classList.add('selected');
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(counter.hidden, true);
  moves[0].classList.remove('selected');
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(counter.hidden, false);
  document.querySelector('#analysis-hml-scroll-container').hidden = true;
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(counter.hidden, true);
  document.querySelector('#analysis-hml-scroll-container').hidden = false;
  moves[1].classList.remove('selected');
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(counter.hidden, true);
});
