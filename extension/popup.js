(() => {
  const select = /** @type {HTMLSelectElement} */ (document.querySelector('#display-format'));
  const storage = globalThis['chrome'].storage.local;
  storage.get('displayFormat', (settings) => {
    select.value = settings.displayFormat === 'moves' ? 'moves' : 'number';
    select.disabled = false;
  });
  select.addEventListener('change', () => {
    storage.set({ displayFormat: select.value });
  });
})();
