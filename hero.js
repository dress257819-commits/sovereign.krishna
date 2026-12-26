/*
  The sky in the hero. The sun is a slider for the hour in Jhapa: drag it and
  the sky and the site theme follow, from sunrise to a moon, stars and bats.
  Only transforms and opacity change, and nothing runs while the sun is still.
  Exposes window.CRSky: rise() plays the opening glide.
*/
(() => {
  const hero = document.getElementById('top');
  const handle = document.getElementById('sun');
  if (!hero || !handle) return;
  const $ = (selector) => hero.querySelector(selector);
  const root = document.documentElement;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const upright = window.matchMedia('(max-width: 1000px) and (min-height: 521px)');
  const clamp = (value, min = 0, max = 1) => Math.min(max, Math.max(min, value));
  const FIRST = 5;
  const LAST = 23;
  const DUSK = 18; // the site turns to night here

  const dawn = $('.air__dawn');
  const dusk = $('.air__dusk');
  const night = $('.air__night');
  const sun = $('.air__sun');
  const red = $('.air__red');
  const noon = $('.air__noon');
  const moon = $('.air__moon');
  const glows = { noon: $('.air__glow--noon'), dusk: $('.air__glow--dusk'), moon: $('.air__glow--moon') };
  const label = $('#sunLabel');
  const figure = $('.hero__portrait-figure');

  const isNight = () => root.dataset.theme === 'night';
  // Resting hours put the sun or moon in open sky beside the portrait.
  const restingHour = () => {
    if (isNight()) return upright.matches ? 20.9 : 21.3;
    return upright.matches ? 7.9 : 15.2;
  };

  let box = null;
  const measure = () => {
    const h = hero.clientHeight;
    const w = hero.clientWidth;
    box = {
      w,
      size: sun.offsetWidth,
      glow: glows.noon.offsetWidth,
      // Beside the name on wide screens, level with his face on upright ones.
      peak: upright.matches ? figure.offsetTop + figure.offsetHeight * (w > 700 ? 0.08 : 0.25) : h * 0.25,
      low: h * 0.84,
    };
  };
  const place = (t) => ({
    x: box.w * (0.06 + 0.9 * t),
    y: box.peak + (2 * t - 1) ** 6 * (box.low - box.peak),
  });
  const toT = (hour) => (hour - FIRST) / (LAST - FIRST);
  // Rises from a to b, holds, falls from c to d.
  const span = (hour, a, b, c, d) => Math.min(clamp((hour - a) / (b - a)), clamp((d - hour) / (d - c)));

  let hour = restingHour();
  let goal = hour;
  let frame = 0;
  let glide = null;
  const move = (element, x, y) => { element.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`; };
  const fade = (element, value) => {
    element.style.opacity = value.toFixed(3);
    element.style.visibility = value > 0 ? 'visible' : 'hidden';
  };
  const clock = (value) => {
    const minutes = Math.round((value * 60) / 5) * 5;
    return `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;
  };

  const paint = () => {
    const { x, y } = place(toT(hour));
    const half = box.size / 2;
    const dark = clamp((hour - 18) / 1.3);
    const gold = span(hour, 15.6, 17.6, 18.8, 20);
    const early = span(hour, 0, 1, 5.8, 8);
    const low = Math.max(gold, early * 0.75); // the sun reddens near the horizon
    const lit = 1 - clamp((hour - 18.3) / 0.8);
    fade(dawn, early);
    fade(dusk, gold);
    fade(night, dark);
    move(sun, x - half, y - half);
    move(handle, x - half, y - half);
    fade(noon, lit);
    fade(red, low * lit);
    fade(moon, clamp((hour - 18.7) / 0.8));
    Object.values(glows).forEach((glow) => move(glow, x - box.glow / 2, y - box.glow / 2));
    fade(glows.noon, lit * (1 - low * 0.8));
    fade(glows.dusk, low * (1 - dark * 0.8));
    fade(glows.moon, dark);
    // On phones the label leans to the edge, clear of his hair.
    const lean = upright.matches && box.w <= 700 ? (x - box.w / 2) * 0.3 : 0;
    const edge = lean ? 50 : 60;
    move(label, clamp(x + lean, edge, box.w - edge), upright.matches ? y - half - 28 : y + half + 10);
    handle.setAttribute('aria-valuenow', hour.toFixed(1));
    handle.setAttribute('aria-valuetext', `${clock(hour)} in Jhapa`);
  };

  /* ---------- Moving the sun ---------- */
  let ours = false; // true while we change the theme ourselves
  const followTheme = () => {
    const next = hour >= DUSK ? 'night' : 'day';
    if (next === root.dataset.theme) return;
    ours = true;
    window.CRTheme.set(next);
    if (next === 'night' && window.CRIntro) {
      const top = hero.getBoundingClientRect().top;
      window.CRIntro.flock({ box: { x: 0, y: top + hero.clientHeight * 0.6, w: box.w, h: hero.clientHeight * 0.2 }, count: 22, push: 220 });
    }
  };
  const tick = () => {
    hour += (goal - hour) * 0.16;
    if (Math.abs(goal - hour) < 0.004) hour = goal;
    followTheme();
    paint();
    if (label.classList.contains('is-time')) label.textContent = clock(hour);
    frame = hour === goal ? 0 : requestAnimationFrame(tick);
  };
  const aim = (next) => {
    if (glide) { glide.kill(); glide = null; }
    goal = clamp(next, FIRST, LAST);
    if (reduceMotion) hour = goal;
    if (!frame) frame = requestAnimationFrame(tick);
  };
  const glideTo = (from, to, duration) => {
    if (glide) glide.kill();
    cancelAnimationFrame(frame);
    frame = 0;
    goal = to;
    if (reduceMotion || !window.gsap) { hour = to; paint(); return; }
    const state = { value: from };
    hour = from;
    paint();
    glide = window.gsap.to(state, {
      value: to, duration, ease: 'power3.out',
      onUpdate: () => { hour = state.value; paint(); },
      onComplete: () => { glide = null; },
    });
  };

  let labelTimer = 0;
  const showTime = () => {
    window.clearTimeout(labelTimer);
    label.classList.add('is-on', 'is-time');
    label.textContent = clock(hour);
  };
  const hideTime = () => {
    window.clearTimeout(labelTimer);
    labelTimer = window.setTimeout(() => label.classList.remove('is-on'), 1400);
  };
  const hourAt = (clientX) => FIRST + (((clientX - hero.getBoundingClientRect().left) / box.w - 0.06) / 0.9) * (LAST - FIRST);

  let grip = null;
  handle.addEventListener('pointerdown', (event) => {
    if (event.button) return;
    event.preventDefault();
    handle.setPointerCapture(event.pointerId);
    grip = event.clientX - (hero.getBoundingClientRect().left + place(toT(hour)).x);
    hero.classList.add('is-holding');
    showTime();
  });
  handle.addEventListener('pointermove', (event) => { if (grip !== null) aim(hourAt(event.clientX - grip)); });
  const release = () => {
    if (grip === null) return;
    grip = null;
    hero.classList.remove('is-holding');
    hideTime();
  };
  handle.addEventListener('pointerup', release);
  handle.addEventListener('pointercancel', release);
  handle.addEventListener('keydown', (event) => {
    const step = { ArrowRight: 0.5, ArrowUp: 0.5, ArrowLeft: -0.5, ArrowDown: -0.5 }[event.key];
    const end = { Home: FIRST, End: LAST }[event.key];
    if (step === undefined && end === undefined) return;
    event.preventDefault();
    aim(end === undefined ? goal + step : end);
    showTime();
    hideTime();
  });
  if (finePointer) {
    // Clicking open sky sends the sun there.
    hero.addEventListener('click', (event) => {
      if (event.target.closest('a, button, p, .sun')) return;
      aim(hourAt(event.clientX));
      showTime();
      hideTime();
    });
    const tint = (on) => () => root.classList.toggle('on-sun', on);
    handle.addEventListener('pointerenter', tint(true));
    handle.addEventListener('pointerleave', tint(false));
  }

  // The toggle in the navigation moves the sun too.
  new MutationObserver(() => {
    if (ours) { ours = false; return; }
    const dark = isNight();
    if (dark === (hour >= DUSK)) return;
    glideTo(dark ? 18.6 : 13, restingHour(), 1.8);
  }).observe(root, { attributes: true, attributeFilter: ['data-theme'] });

  const refresh = () => { measure(); paint(); };
  refresh();
  new ResizeObserver(refresh).observe(hero);
  upright.addEventListener('change', () => { goal = hour = restingHour(); refresh(); });

  window.CRSky = {
    rise() {
      glideTo(isNight() ? 18.6 : FIRST + 0.6, restingHour(), 2.8);
      window.setTimeout(() => {
        if (label.classList.contains('is-time')) return;
        label.textContent = isNight() ? 'Drag the moon' : 'Drag the sun';
        label.classList.add('is-on');
        labelTimer = window.setTimeout(() => label.classList.remove('is-on'), 6000);
      }, 2500);
    },
  };
})();
