// Kohaku menu: the pill toggles html.menu-open (the page folds into the centre and the menu comes forward,
// all in CSS); every menu link gets a copy of its text below it, letter by letter, so hovering rolls the
// letters up one after another (stagger spread over 0.2 s, left → right in, right → left out).
(() => {
  const root = document.documentElement;
  const btn = document.querySelector('.nav');
  const menu = document.getElementById('menu');
  const page = document.querySelector('.page');
  const STAGGER = 0.2;

  for (const a of menu.querySelectorAll('a')) {
    const text = a.textContent;
    const n = text.length;
    const chars = (cls) => `<span class="line ${cls}"${cls === 'clone' ? ' aria-hidden="true"' : ''}>${[...text].map((ch, i) => {
      const de = n > 1 ? (STAGGER * i) / (n - 1) : 0;
      const dl = n > 1 ? (STAGGER * (n - 1 - i)) / (n - 1) : 0;
      return `<span class="ch" style="--de:${de.toFixed(3)}s;--dl:${dl.toFixed(3)}s">${ch === ' ' ? '&nbsp;' : ch}</span>`;
    }).join('')}</span>`;
    a.setAttribute('aria-label', text);
    a.innerHTML = chars('original') + chars('clone');
  }

  const set = (open) => {
    root.classList.toggle('menu-open', open);
    btn.setAttribute('aria-expanded', String(open));
    menu.inert = !open; page.inert = open;
  };
  btn.addEventListener('click', () => set(!root.classList.contains('menu-open')));
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && root.classList.contains('menu-open')) { set(false); btn.focus(); } });
  menu.addEventListener('click', (e) => { if (e.target.closest('a')) set(false); });
})();
