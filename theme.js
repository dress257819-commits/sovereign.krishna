/*
  Day and night. The site follows the sky over Jhapa, Nepal: paper by day,
  ember-lit after 18:00 NPT. A small inline script in each page's <head> picks
  the starting theme; this file handles the toggle and remembers the choice.
*/
(() => {
  const root = document.documentElement;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const buttons = document.querySelectorAll('[data-theme-toggle]');

  const apply = (theme) => {
    root.dataset.theme = theme;
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = theme === 'night' ? '#0f0e0d' : '#f2f0eb';
    buttons.forEach((button) => {
      button.setAttribute('aria-label', theme === 'night' ? 'Switch to day' : 'Switch to night');
    });
  };
  apply(root.dataset.theme || 'day');

  // Lets the sun in the hero change the theme as it is dragged.
  window.CRTheme = {
    set(theme) {
      try { localStorage.setItem('sovereign-krishna-theme', theme); } catch (error) { /* private mode */ }
      apply(theme);
    },
  };

  buttons.forEach((button) => {
    button.addEventListener('click', () => {
      const next = root.dataset.theme === 'night' ? 'day' : 'night';
      try { localStorage.setItem('sovereign-krishna-theme', next); } catch (error) { /* private mode */ }

      const rect = button.getBoundingClientRect();
      const x = rect.left + rect.width / 2;
      const y = rect.top + rect.height / 2;
      const flock = () => {
        if (next === 'night' && window.CRIntro) window.CRIntro.flock({ box: { x: x - 20, y: y - 10, w: 40, h: 60 }, count: 26, push: 120, side: -420 });
      };

      if (!document.startViewTransition || reduceMotion) {
        apply(next);
        flock();
        return;
      }

      // The new sky opens outward from the button.
      root.classList.add('sky-change');
      const transition = document.startViewTransition(() => apply(next));
      transition.ready.then(() => {
        const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
        root.animate(
          { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
          { duration: 850, easing: 'cubic-bezier(.65, 0, .2, 1)', pseudoElement: '::view-transition-new(root)' },
        );
      }).catch(() => {});
      transition.finished.finally(() => {
        root.classList.remove('sky-change');
        flock();
      });
    });
  });
})();
