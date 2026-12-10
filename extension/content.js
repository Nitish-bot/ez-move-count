(() => {
  const pageDocument = document;
  const pageLocation = location;
  let counter;
  let counterText;
  let lastPath = pageLocation.pathname;
  let displayFormat = 'number';

  function moveText(node) {
    const content = node?.querySelector('.node-highlight-content');
    if (!content) return '';
    function read(element) {
      if (element.nodeType === Node.TEXT_NODE) return element.textContent;
      if (element.nodeType !== Node.ELEMENT_NODE) return '';
      if (element.classList.contains('icon-font-chess')) {
        const piece = element.getAttribute('data-figurine');
        return /^[KQRBN]$/.test(piece || '') ? piece : '?';
      }
      return Array.from(element.childNodes, read).join('');
    }
    const text = read(content).replace(/\s/g, '');
    return /^(?:O-O(?:-O)?|[KQRBN]?[a-h]?[1-8]?x?[a-h][1-8](?:=[QRBN])?)[+#]?$/.test(text) ? text : '';
  }

  function liveMoveRow(row, number) {
    const white = row.querySelector('.node.white-move.main-line-ply');
    const black = row.querySelector('.node.black-move.main-line-ply');
    const whiteText = moveText(white);
    const blackText = moveText(black);
    if ((white && !whiteText) || (black && !blackText) || (!whiteText && !blackText)) return '';
    return whiteText ? `${number}. ${whiteText}${blackText ? ` ${blackText}` : ''}` : `${number}... ${blackText}`;
  }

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

  function analysisMoveRow(list, number) {
    const selected = list.querySelector('.node .node-highlight-content.selected');
    const node = selected?.closest('.node');
    const text = moveText(node);
    if (!node || !text) return '';
    if (node.classList.contains('white-move')) return `${number}. ${text}`;
    if (!node.classList.contains('black-move')) return '';

    const row = node.closest('.main-line-row');
    const inlineMove = node.closest('.inline-move');
    let white = row?.querySelector('.node.white-move.main-line-ply');
    if (!row && inlineMove?.previousElementSibling?.classList.contains('inline-move')) {
      white = inlineMove.previousElementSibling.querySelector('.node.white-move');
    }
    let previousRow = row || node.closest('.variation-row');
    if (!white && previousRow) {
      previousRow = previousRow.previousElementSibling;
      while (previousRow?.classList.contains('variation-row')) {
        previousRow = previousRow.previousElementSibling;
      }
      if (previousRow?.classList.contains('main-line-row') &&
          previousRow.getAttribute('data-whole-move-number') === number) {
        white = previousRow.querySelector('.node.white-move.main-line-ply');
      }
    }
    const whiteText = moveText(white);
    if (white && !whiteText) return '';
    return whiteText ? `${number}. ${whiteText} ${text}` : `${number}... ${text}`;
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
    const isGamePage = /^\/game\/(?:live\/)?\d+\/?$/.test(pageLocation.pathname);
    const isAnalysisPage = /^\/analysis(?:\/|$)/.test(pageLocation.pathname);
    const list = isLivePage ? pageDocument.querySelector('wc-simple-move-list') :
      isAnalysisPage ? pageDocument.querySelector('wc-move-list.analysis-view-movelist') : null;
    if (!list) {
      counter?.remove();
      counter = undefined;
      counterText = undefined;
      return;
    }
    const isReplay = isGamePage && Boolean(list.querySelector('.game-result'));

    if (!counter) {
      counter = pageDocument.createElement('div');
      counter.setAttribute('data-ez-move-counter', '');
      counter.hidden = true;
      counterText = pageDocument.createElement('span');
      counter.append(counterText);
    }
    counter.setAttribute('aria-label', isLivePage && !isReplay ? 'Latest move number' : 'Viewed move number');
    counter.setAttribute('data-format', displayFormat);
    const scrollId = list.getAttribute('scroll-container-id');
    const scrollArea = scrollId && pageDocument.getElementById(scrollId);
    if (!scrollArea || !scrollArea.contains(list)) {
      counter.remove();
      counter = undefined;
      counterText = undefined;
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
    if (isAnalysisPage || isReplay) {
      value = analysisMoveNumber(list);
      if (value && displayFormat === 'moves') value = analysisMoveRow(list, value);
      if (!value && (isAnalysisStart(list) ||
          (isReplay && !list.querySelector('.node-highlight-content.selected') && isStartingPosition(list)))) {
        value = '—';
      }
    } else if (isLivePage && lastRow && moveNumber && /^[1-9]\d*$/.test(moveNumber) &&
        lastRow.querySelector('.node.main-line-ply')) {
      value = displayFormat === 'moves' ? liveMoveRow(lastRow, moveNumber) : moveNumber;
    } else if (isLivePage && !lastRow && emptyList && emptyList.children.length === 0 &&
               !emptyList.textContent.trim() && isStartingPosition(list)) {
      value = '—';
    }
    let visible = Boolean(value) && (!isLivePage || isReplay || !list.querySelector('.game-result'));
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
    if (counterText.textContent !== value) {
      counterText.textContent = value;
    }
  }

  new MutationObserver(updateCounter).observe(pageDocument, {
    childList: true,
    characterData: true,
    subtree: true,
    attributes: true,
    attributeFilter: [
      'class', 'style', 'hidden', 'aria-hidden', 'data-whole-move-number',
      'scroll-container-id', 'board-id', 'id', 'disabled', 'data-figurine',
    ],
  });
  window.addEventListener('popstate', updateCounter);
  const storage = globalThis['chrome']?.storage;
  if (storage) {
    let changed = false;
    storage.onChanged.addListener((changes, area) => {
      if (area !== 'local' || !changes.displayFormat) return;
      changed = true;
      displayFormat = changes.displayFormat.newValue === 'moves' ? 'moves' : 'number';
      updateCounter();
    });
    storage.local.get('displayFormat', (settings) => {
      if (changed) return;
      displayFormat = settings.displayFormat === 'moves' ? 'moves' : 'number';
      updateCounter();
    });
  }
  window.setInterval(() => {
    if (lastPath !== pageLocation.pathname) {
      lastPath = pageLocation.pathname;
      updateCounter();
    }
  }, 250);
  updateCounter();
})();
