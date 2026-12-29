(() => {
  const root = document.documentElement;
  const picker = document.querySelector('.theme-picker');
  const summary = picker.querySelector('summary');
  const options = [...picker.querySelectorAll('input')];

  function syncPicker() {
    const theme = root.dataset.theme || 'dusk';
    const selected = options.find(option => option.value === theme);
    selected.checked = true;
    summary.setAttribute('aria-label', 'Theme, ' + selected.labels[0].textContent.trim());
    document.querySelector('meta[name="theme-color"]').content =
      getComputedStyle(root).getPropertyValue('--color-bg-primary').trim();
  }

  function closePicker() {
    picker.open = false;
    summary.focus({ preventScroll: true });
  }

  picker.addEventListener('change', event => {
    root.dataset.theme = event.target.value;
    syncPicker();
    try {
      localStorage.setItem('site-theme', root.dataset.theme);
    } catch {
      // Keep the selection for this page when storage is blocked.
    }
  });

  // Keep the list open while comparing themes with the arrow keys.
  picker.addEventListener('click', event => {
    if (event.target.closest('label') && !event.target.matches('input')) closePicker();
  });
  picker.addEventListener('keydown', event => {
    if (!picker.open) return;
    if (event.target === summary && event.key === 'ArrowDown') {
      event.preventDefault();
      picker.querySelector(':checked').focus();
    } else if (event.key === 'Escape' || (event.key === 'Enter' && event.target !== summary)) {
      event.preventDefault();
      closePicker();
    }
  });
  document.addEventListener('click', event => {
    if (!picker.contains(event.target)) picker.open = false;
  });
  picker.addEventListener('focusout', event => {
    if (event.relatedTarget && !picker.contains(event.relatedTarget)) picker.open = false;
  });

  // The back button can restore a page with a previous selection.
  window.addEventListener('pageshow', event => {
    if (!event.persisted) return;
    try {
      const saved = localStorage.getItem('site-theme');
      root.dataset.theme = options.some(option => option.value === saved) ? saved : 'dusk';
      syncPicker();
    } catch {}
  });

  syncPicker();
  picker.hidden = false;
})();
