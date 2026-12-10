const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { JSDOM } = require('jsdom');

function openGame(markup, url = 'https://www.chess.com/play/online') {
  const dom = new JSDOM(markup, {
    url,
    runScripts: 'outside-only',
    pretendToBeVisual: true,
  });
  dom.window.eval(readFileSync('extension/content.js', 'utf8'));
  return dom;
}

function counter(document) {
  return document.querySelector('[data-ez-move-counter]');
}

test('shows the latest move number above the live move list', () => {
  const dom = openGame(`
    <div id="scroll-container">
      <wc-simple-move-list scroll-container-id="scroll-container">
        <div class="main-line-row" data-whole-move-number="1">
          <div class="node main-line-ply">e4</div>
          <div class="node main-line-ply">e5</div>
        </div>
        <div class="main-line-row" data-whole-move-number="2">
          <div class="node main-line-ply">Nf3</div>
        </div>
      </wc-simple-move-list>
    </div>
  `);
  const list = dom.window.document.querySelector('wc-simple-move-list');
  assert.equal(counter(dom.window.document).textContent, '2');
  assert.equal(list.parentElement.previousElementSibling, counter(dom.window.document));
  dom.window.close();
});

test('follows new moves even while an earlier move is selected', async () => {
  const dom = openGame(`
    <div id="scroll-container"><wc-simple-move-list scroll-container-id="scroll-container">
      <div class="main-line-row" data-whole-move-number="1">
        <div class="node main-line-ply"><span class="selected">e4</span></div>
        <div class="node main-line-ply">e5</div>
      </div>
    </wc-simple-move-list></div>
  `);
  const list = dom.window.document.querySelector('wc-simple-move-list');
  list.insertAdjacentHTML('beforeend', `
    <div class="main-line-row" data-whole-move-number="2">
      <div class="node main-line-ply">Nf3</div>
    </div>
  `);
  await new Promise((resolve) => setImmediate(resolve));
  assert.equal(counter(dom.window.document).textContent, '2');
  dom.window.close();
});

test('appears when a live game loads after the page', async () => {
  const dom = openGame('<main></main>');
  dom.window.document.querySelector('main').innerHTML = `
    <div id="scroll-container"><wc-simple-move-list scroll-container-id="scroll-container">
      <div class="main-line-row" data-whole-move-number="9">
        <div class="node main-line-ply">d4</div>
      </div>
    </wc-simple-move-list></div>
  `;
  await new Promise((resolve) => setImmediate(resolve));
  assert.equal(counter(dom.window.document).textContent, '9');
  dom.window.close();
});

test('keeps the counter outside the scrolling move list', () => {
  const dom = openGame(`
    <div class="sidebar-content">
      <div id="live-game-tab-scroll-container">
        <wc-mode-swap-move-list>
          <wc-simple-move-list scroll-container-id="live-game-tab-scroll-container">
            <div class="main-line-row" data-whole-move-number="18">
              <div class="node main-line-ply">Qxd6</div>
            </div>
          </wc-simple-move-list>
        </wc-mode-swap-move-list>
      </div>
    </div>
  `);
  const scrollArea = dom.window.document.getElementById('live-game-tab-scroll-container');
  assert.equal(scrollArea.previousElementSibling, counter(dom.window.document));
  dom.window.close();
});

test('shows a dash for a recognized starting position', () => {
  const pieces = [
    'wr11', 'wn21', 'wb31', 'wq41', 'wk51', 'wb61', 'wn71', 'wr81',
    'wp12', 'wp22', 'wp32', 'wp42', 'wp52', 'wp62', 'wp72', 'wp82',
    'bp17', 'bp27', 'bp37', 'bp47', 'bp57', 'bp67', 'bp77', 'bp87',
    'br18', 'bn28', 'bb38', 'bq48', 'bk58', 'bb68', 'bn78', 'br88',
  ].map(piece => `<div class="piece ${piece.slice(0, 2)} square-${piece.slice(2)}"></div>`).join('');
  const dom = openGame(`
    <wc-chess-board id="board-single">${pieces}</wc-chess-board>
    <div id="scroll-container">
      <wc-simple-move-list scroll-container-id="scroll-container" board-id="board-single"><div class="toggle-timestamps"></div></wc-simple-move-list>
    </div>
  `);
  assert.equal(counter(dom.window.document).textContent, '—');
  dom.window.close();
});

test('hides the counter when the move list becomes unavailable', async () => {
  const dom = openGame(`
    <div id="scroll-container"><wc-simple-move-list scroll-container-id="scroll-container">
      <div class="main-line-row" data-whole-move-number="15">
        <div class="node main-line-ply">Nf3</div>
      </div>
    </wc-simple-move-list></div>
  `);
  const list = dom.window.document.querySelector('wc-simple-move-list');
  list.style.display = 'none';
  await new Promise((resolve) => setImmediate(resolve));
  assert.ok(!counter(dom.window.document) || counter(dom.window.document).hidden);
  dom.window.close();
});

test('hides instead of showing a stale value when move information is incomplete', async () => {
  const dom = openGame(`
    <div id="scroll-container"><wc-simple-move-list scroll-container-id="scroll-container">
      <div class="main-line-row" data-whole-move-number="15">
        <div class="node main-line-ply">Nf3</div>
      </div>
    </wc-simple-move-list></div>
  `);
  const row = dom.window.document.querySelector('.main-line-row');
  row.setAttribute('data-whole-move-number', 'unknown');
  await new Promise((resolve) => setImmediate(resolve));
  assert.ok(!counter(dom.window.document) || counter(dom.window.document).hidden);
  dom.window.close();
});


test('does not display on the Analysis Board', () => {
  const dom = openGame(`
    <wc-simple-move-list>
      <div class="main-line-row" data-whole-move-number="15">
        <div class="node main-line-ply">Nf3</div>
      </div>
    </wc-simple-move-list>
  `, 'https://www.chess.com/analysis');
  assert.equal(counter(dom.window.document), null);
  dom.window.close();
});

test('removes the counter when the live move list is removed', async () => {
  const dom = openGame(`
    <main id="scroll-container"><wc-simple-move-list scroll-container-id="scroll-container">
      <div class="main-line-row" data-whole-move-number="15">
        <div class="node main-line-ply">Nf3</div>
      </div>
    </wc-simple-move-list></main>
  `);
  dom.window.document.querySelector('wc-simple-move-list').remove();
  await new Promise((resolve) => setImmediate(resolve));
  assert.equal(counter(dom.window.document), null);
  dom.window.close();
});

test('restores the counter when the move list becomes visible again', async () => {
  const dom = openGame(`
    <main id="scroll-container" style="display: none"><wc-simple-move-list scroll-container-id="scroll-container">
      <div class="main-line-row" data-whole-move-number="15">
        <div class="node main-line-ply">Nf3</div>
      </div>
    </wc-simple-move-list></main>
  `);
  assert.equal(counter(dom.window.document).hidden, true);
  dom.window.document.querySelector('main').style.display = 'block';
  await new Promise((resolve) => setImmediate(resolve));
  assert.equal(counter(dom.window.document).hidden, false);
  assert.equal(counter(dom.window.document).textContent, '15');
  dom.window.close();
});

test('hides the live counter after navigating to a different page', async () => {
  const dom = openGame(`
    <main id="scroll-container"><wc-simple-move-list scroll-container-id="scroll-container">
      <div class="main-line-row" data-whole-move-number="15">
        <div class="node main-line-ply">Nf3</div>
      </div>
    </wc-simple-move-list></main>
  `);
  await new Promise((resolve) => setImmediate(resolve));
  dom.window.history.pushState({}, '', '/analysis');
  await new Promise((resolve) => setTimeout(resolve, 650));
  assert.equal(counter(dom.window.document), null);
  dom.window.close();
});

test('does not put a counter inside an unknown scroll area', () => {
  const dom = openGame(`
    <div style="overflow: auto"><wc-simple-move-list>
      <div class="main-line-row" data-whole-move-number="15">
        <div class="node main-line-ply">Nf3</div>
      </div>
    </wc-simple-move-list></div>
  `);
  assert.ok(!counter(dom.window.document) || counter(dom.window.document).hidden);
  dom.window.close();
});

test('hides the counter for completed games', () => {
  const dom = openGame(`
    <div id="scroll-container"><wc-simple-move-list scroll-container-id="scroll-container">
      <div class="main-line-row" data-whole-move-number="15">
        <div class="node main-line-ply">Nf3</div>
      </div>
      <div class="game-result">1-0</div>
    </wc-simple-move-list></div>
  `, 'https://www.chess.com/play/online');
  assert.ok(!counter(dom.window.document) || counter(dom.window.document).hidden);
  dom.window.close();
});

test('shows the viewed move when replaying a completed game', async (t) => {
  const dom = openGame(`
    <div id="live-game-tab-scroll-container">
      <wc-simple-move-list scroll-container-id="live-game-tab-scroll-container" board-id="board-single">
        <div class="main-line-row" data-whole-move-number="18">
          <div data-node="0-34" class="node white-move main-line-ply"><span class="node-highlight-content selected"><span class="icon-font-chess queen-white" data-figurine="Q"></span> c2</span></div>
          <div class="node black-move main-line-ply"><span class="node-highlight-content">h5</span></div>
        </div>
        <div class="main-line-row" data-whole-move-number="19">
          <div class="node white-move main-line-ply"><span class="node-highlight-content">a4</span></div>
        </div>
        <div class="main-line-row move-list-row result-row"><span class="game-result">1-0</span></div>
      </wc-simple-move-list>
    </div>
  `, 'https://www.chess.com/game/live/185063969350?move=31');
  t.after(() => dom.window.close());
  const document = dom.window.document;
  assert.equal(counter(document).hidden, false);
  assert.equal(counter(document).textContent, '18');
  const moves = document.querySelectorAll('.node-highlight-content');
  moves[0].classList.remove('selected');
  moves[2].classList.add('selected');
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(counter(document).textContent, '19');
});

test('hides an empty list until a starting board is recognized', () => {
  const dom = openGame(`
    <div id="scroll-container"><wc-simple-move-list scroll-container-id="scroll-container" board-id="board-single">
      <div class="toggle-timestamps"></div>
    </wc-simple-move-list></div>
  `);
  assert.ok(!counter(dom.window.document) || counter(dom.window.document).hidden);
  dom.window.close();
});

test('appears after Chess.com connects the list to its scroll area', async () => {
  const dom = openGame(`
    <div id="scroll-container"><wc-simple-move-list>
      <div class="main-line-row" data-whole-move-number="15">
        <div class="node main-line-ply">Nf3</div>
      </div>
    </wc-simple-move-list></div>
  `);
  assert.equal(counter(dom.window.document), null);
  dom.window.document.querySelector('wc-simple-move-list')
    .setAttribute('scroll-container-id', 'scroll-container');
  await new Promise((resolve) => setImmediate(resolve));
  assert.equal(counter(dom.window.document).textContent, '15');
  dom.window.close();
});
