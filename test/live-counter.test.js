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
      <wc-simple-move-list>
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
  assert.equal(list.previousElementSibling, counter(dom.window.document));
  dom.window.close();
});

test('follows new moves even while an earlier move is selected', async () => {
  const dom = openGame(`
    <div id="scroll-container"><wc-simple-move-list>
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
    <div id="scroll-container"><wc-simple-move-list>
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

test('shows a dash for an empty initialized move list', () => {
  const dom = openGame(`
    <div id="scroll-container">
      <wc-simple-move-list><div class="toggle-timestamps"></div></wc-simple-move-list>
    </div>
  `);
  assert.equal(counter(dom.window.document).textContent, '—');
  dom.window.close();
});

test('hides the counter when the move list becomes unavailable', async () => {
  const dom = openGame(`
    <div id="scroll-container"><wc-simple-move-list>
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
    <div id="scroll-container"><wc-simple-move-list>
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
    <main><wc-simple-move-list>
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
    <main style="display: none"><wc-simple-move-list>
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
    <main><wc-simple-move-list>
      <div class="main-line-row" data-whole-move-number="15">
        <div class="node main-line-ply">Nf3</div>
      </div>
    </wc-simple-move-list></main>
  `);
  await new Promise((resolve) => setImmediate(resolve));
  dom.window.history.pushState({}, '', '/analysis');
  dom.window.dispatchEvent(new dom.window.PopStateEvent('popstate'));
  await new Promise((resolve) => setImmediate(resolve));
  assert.equal(counter(dom.window.document), null);
  dom.window.close();
});
