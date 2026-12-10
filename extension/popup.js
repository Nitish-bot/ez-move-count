(() => {
  const toggle = /** @type {HTMLInputElement} */ (document.querySelector('#display-format'));
  const storage = globalThis['chrome'].storage.local;
  storage.get('displayFormat', (settings) => {
    toggle.checked = settings.displayFormat === 'moves';
    toggle.disabled = false;
  });
  toggle.addEventListener('change', () => {
    storage.set({ displayFormat: toggle.checked ? 'moves' : 'number' });
  });
})();
