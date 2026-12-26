/* Light/dark theme. Loaded in <head> (not deferred) so the page never flashes the wrong theme. */
(() => {
  const root = document.documentElement;
  const system = matchMedia('(prefers-color-scheme: dark)');
  const saved = () => { try { return localStorage.getItem('theme'); } catch { return null; } };
  let choice = saved();
  let button;

  function apply() {
    const theme = choice || (system.matches ? 'dark' : 'light');
    root.dataset.theme = theme;
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#0f1126' : '#f4f6fb');
    if (!button) return;
    const next = theme === 'dark' ? 'light' : 'dark';
    button.textContent = next === 'light' ? '☀' : '☾';
    button.setAttribute('aria-label', `Switch to ${next} mode`);
    button.title = `Switch to ${next} mode`;
  }

  apply();
  system.addEventListener('change', apply); // follows the device until the visitor chooses

  document.addEventListener('DOMContentLoaded', () => {
    button = document.createElement('button');
    button.type = 'button';
    button.className = 'theme-toggle';
    button.addEventListener('click', () => {
      choice = root.dataset.theme === 'dark' ? 'light' : 'dark';
      try { localStorage.setItem('theme', choice); } catch { /* storage blocked: lasts for this page */ }
      apply();
    });
    document.querySelector('.nav')?.append(button);
    apply();
  });
})();
