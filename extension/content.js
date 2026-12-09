(() => {
  const pageDocument = document;
  const pageLocation = location;
  let counter;

  function updateCounter() {
    const isLivePage = /^\/play\/online\/?$/.test(pageLocation.pathname) ||
      /^\/game\/(?:live\/)?\d+\/?$/.test(pageLocation.pathname);
    const list = isLivePage ? pageDocument.querySelector('wc-simple-move-list') : null;
    if (!list) {
      counter?.remove();
      counter = undefined;
      return;
    }

    if (!counter) {
      counter = pageDocument.createElement('div');
      counter.setAttribute('data-ez-move-counter', '');
      counter.setAttribute('aria-label', 'Latest move number');
    }
    const scrollId = list.getAttribute('scroll-container-id');
    const scrollArea = scrollId && pageDocument.getElementById(scrollId);
    const anchor = scrollArea?.contains(list) ? scrollArea : list;
    if (anchor.previousElementSibling !== counter) {
      anchor.before(counter);
    }

    const rows = list.querySelectorAll('.main-line-row');
    const lastRow = rows[rows.length - 1];
    const emptyList = list.querySelector('.toggle-timestamps, .timestamps-with-base-time');
    const moveNumber = lastRow?.getAttribute('data-whole-move-number');
    let value = '';
    if (lastRow && moveNumber && /^[1-9]\d*$/.test(moveNumber) &&
        lastRow.querySelector('.node.main-line-ply')) {
      value = moveNumber;
    } else if (!lastRow && emptyList && emptyList.children.length === 0 &&
               !emptyList.textContent.trim()) {
      value = '—';
    }
    let visible = Boolean(value);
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
    attributeFilter: ['class', 'style', 'hidden', 'aria-hidden', 'data-whole-move-number'],
  });
  window.addEventListener('popstate', updateCounter);
  updateCounter();
})();
