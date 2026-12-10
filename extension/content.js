(() => {
  const pageDocument = document;
  const pageLocation = location;
  let counter;
  let lastPath = pageLocation.pathname;

  function isStartingPosition(list) {
    const boardId = list.getAttribute('board-id');
    const board = boardId && pageDocument.getElementById(boardId);
    if (!board || board.querySelectorAll('.piece').length !== 32) return false;

    const backRank = 'rnbqkbnr';
    for (let file = 1; file <= 8; file += 1) {
      const piece = backRank[file - 1];
      if (!board.querySelector(`.piece.w${piece}.square-${file}1`) ||
          !board.querySelector(`.piece.wp.square-${file}2`) ||
          !board.querySelector(`.piece.bp.square-${file}7`) ||
          !board.querySelector(`.piece.b${piece}.square-${file}8`)) {
        return false;
      }
    }
    return true;
  }

  function analysisMoveNumber(list) {
    const selected = list.querySelectorAll('.node .node-highlight-content.selected');
    if (selected.length !== 1) return '';
    const node = selected[0].closest('.node');
    const row = node?.closest('.main-line-row');
    let number = row?.getAttribute('data-whole-move-number');
    if (!row) {
      let move = node?.closest('.inline-move');
      while (move && move.classList.contains('inline-move')) {
        const label = move.querySelector(':scope > .move-number');
        if (label) {
          number = label.textContent.trim().match(/^([1-9]\d*)\.(?:\.\.)?$/)?.[1];
          break;
        }
        move = move.previousElementSibling;
      }
    }
    return number && /^[1-9]\d*$/.test(number) ? number : '';
  }

  function isAnalysisStart(list) {
    const view = list.closest('.analysis-view-component');
    const first = view?.querySelector('button[aria-label="First Move"]');
    const previous = view?.querySelector('button[aria-label="Previous Move"]');
    const boardId = list.getAttribute('board-id');
    const board = boardId && pageDocument.getElementById(boardId);
    return !list.querySelector('.node-highlight-content.selected') &&
      first?.hasAttribute('disabled') && previous?.hasAttribute('disabled') &&
      board?.querySelectorAll('.piece.wk').length === 1 &&
      board?.querySelectorAll('.piece.bk').length === 1;
  }

  function updateCounter() {
    const isLivePage = /^\/play\/online\/?$/.test(pageLocation.pathname) ||
      /^\/game\/(?:live\/)?\d+\/?$/.test(pageLocation.pathname);
    const isAnalysisPage = /^\/analysis(?:\/|$)/.test(pageLocation.pathname);
    const list = isLivePage ? pageDocument.querySelector('wc-simple-move-list') :
      isAnalysisPage ? pageDocument.querySelector('wc-move-list.analysis-view-movelist') : null;
    if (!list) {
      counter?.remove();
      counter = undefined;
      return;
    }

    if (!counter) {
      counter = pageDocument.createElement('div');
      counter.setAttribute('data-ez-move-counter', '');
      counter.hidden = true;
    }
    counter.setAttribute('aria-label', isLivePage ? 'Latest move number' : 'Viewed move number');
    const scrollId = list.getAttribute('scroll-container-id');
    const scrollArea = scrollId && pageDocument.getElementById(scrollId);
    if (!scrollArea || !scrollArea.contains(list)) {
      counter.remove();
      counter = undefined;
      return;
    }
    if (scrollArea.previousElementSibling !== counter) {
      scrollArea.before(counter);
    }

    const rows = list.querySelectorAll('.main-line-row');
    const lastRow = rows[rows.length - 1];
    const emptyList = list.querySelector('.toggle-timestamps, .timestamps-with-base-time');
    const moveNumber = lastRow?.getAttribute('data-whole-move-number');
    let value = '';
    if (isAnalysisPage) {
      value = analysisMoveNumber(list);
      if (!value && isAnalysisStart(list)) value = '—';
    } else if (isLivePage && lastRow && moveNumber && /^[1-9]\d*$/.test(moveNumber) &&
        lastRow.querySelector('.node.main-line-ply')) {
      value = moveNumber;
    } else if (isLivePage && !lastRow && emptyList && emptyList.children.length === 0 &&
               !emptyList.textContent.trim() && isStartingPosition(list)) {
      value = '—';
    }
    let visible = Boolean(value) && (!isLivePage || !list.querySelector('.game-result'));
    for (let element = list; element; element = element.parentElement) {
      const style = getComputedStyle(element);
      if (element.hasAttribute('hidden') || element.getAttribute('aria-hidden') === 'true' ||
          style.display === 'none' || style.visibility === 'hidden') {
        visible = false;
        break;
      }
    }
    if (counter.hidden !== !visible) {
      counter.hidden = !visible;
    }
    if (counter.textContent !== value) {
      counter.textContent = value;
    }
  }

  new MutationObserver(updateCounter).observe(pageDocument, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: [
      'class', 'style', 'hidden', 'aria-hidden', 'data-whole-move-number',
      'scroll-container-id', 'board-id', 'id', 'disabled',
    ],
  });
  window.addEventListener('popstate', updateCounter);
  window.setInterval(() => {
    if (lastPath !== pageLocation.pathname) {
      lastPath = pageLocation.pathname;
      updateCounter();
    }
  }, 250);
  updateCounter();
})();
