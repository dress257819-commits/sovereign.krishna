(() => {
  window.__siteReady = true;
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const hasGsap = Boolean(window.gsap && window.ScrollTrigger);

  /* ---------- Small facts that keep themselves current ---------- */
  const now = new Date();
  $('#year').textContent = now.getFullYear();
  const birthday = new Date(2008, 4, 7);
  const hadBirthday = now >= new Date(now.getFullYear(), birthday.getMonth(), birthday.getDate());
  $('#age').textContent = now.getFullYear() - birthday.getFullYear() - (hadBirthday ? 0 : 1);

  const timeFormatter = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Kathmandu' });
  const timeEl = $('#localTime');
  const updateTime = () => { timeEl.textContent = `${timeFormatter.format(new Date())} NPT`; };
  updateTime();
  window.setInterval(updateTime, 15000);

  /* ---------- Sections out of view stop their small animations ---------- */
  const hero = $('.hero');
  const awayObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => entry.target.classList.toggle('is-away', !entry.isIntersecting));
  });
  [hero, ...$$('main > section').filter((section) => $('.live', section))].forEach((section) => awayObserver.observe(section));

  /* ---------- Typed role ---------- */
  const roleElement = $('#heroRole');
  const roles = ['Developer', 'Designer', 'Entrepreneur', 'Speaker'];
  if (!reduceMotion) {
    let role = 0;
    let length = roles[0].length;
    let step = -1;
    const type = () => {
      if (hero.classList.contains('is-away')) { window.setTimeout(type, 600); return; }
      length += step;
      roleElement.textContent = roles[role].slice(0, length);
      let delay = step < 0 ? 38 : 72;
      if (length === 0) {
        step = 1;
        role = (role + 1) % roles.length;
        delay = 220;
        $('#heroArticle').textContent = /^[AEIOU]/.test(roles[role]) ? 'an' : 'a';
      }
      else if (step > 0 && length === roles[role].length) { step = -1; delay = 1550; }
      window.setTimeout(type, delay);
    };
    window.setTimeout(type, 1550);
  }

  /* ---------- Text splitting ---------- */
  const splitIntoCharacters = (element) => {
    [...element.childNodes].forEach((node) => {
      if (node.nodeType === Node.TEXT_NODE) {
        const fragment = document.createDocumentFragment();
        [...node.textContent].forEach((character) => {
          const span = document.createElement('span');
          span.className = 'char';
          span.textContent = character === ' ' ? '\u00a0' : character;
          fragment.appendChild(span);
        });
        node.replaceWith(fragment);
      } else if (node.nodeType === Node.ELEMENT_NODE && !node.classList.contains('hl__bg')) {
        splitIntoCharacters(node);
      }
    });
  };
  $$('[data-split]').forEach(splitIntoCharacters);
  $$('[data-split-lines]').forEach((element) => {
    const text = element.textContent.trim();
    element.setAttribute('aria-label', text);
    element.innerHTML = text.split(/\s+/).map((word) => `<span class="line" aria-hidden="true"><span class="char">${word}</span></span>`).join(' ');
  });
  $$('[data-words]').forEach((element) => {
    element.innerHTML = element.textContent.trim().split(/\s+/).map((word) => `<span class="word">${word}</span>`).join(' ');
  });

  /* ---------- Menu and in-page links ---------- */
  const nav = $('#nav');
  const menu = $('#menu');
  const menuButton = $('#menuBtn');
  const scrollToTarget = (target) => {
    if (window.__lenis) window.__lenis.scrollTo(target, { duration: 1.4 });
    else target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' });
  };
  const setMenu = (open) => {
    menu.classList.toggle('is-open', open);
    menu.setAttribute('aria-hidden', String(!open));
    menuButton.setAttribute('aria-expanded', String(open));
    $('.nav__menu-label').textContent = open ? 'Close' : 'Menu';
    if (window.__lenis) window.__lenis[open ? 'stop' : 'start']();
    paintNav();
  };
  menuButton.addEventListener('click', () => setMenu(!menu.classList.contains('is-open')));
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && menu.classList.contains('is-open')) { setMenu(false); menuButton.focus(); }
  });
  $$('[data-scroll]').forEach((link) => {
    link.addEventListener('click', (event) => {
      const target = $(link.getAttribute('href'));
      if (!target) return;
      event.preventDefault();
      if (menu.classList.contains('is-open')) setMenu(false);
      scrollToTarget(target);
    });
  });

  /* ---------- One scroll handler, using positions measured ahead of time ---------- */
  const sectionLinks = $$('.nav__links a[href^="#"]');
  const steps = $$('.step');
  const pathSteps = $('#pathSteps');
  const pathReel = $('#pathReel');
  let marks = [];
  let path = { top: 0, height: 1, steps: [] };
  let viewport = window.innerHeight;
  let lastY = window.scrollY;
  let activeStep = -1;
  let activeSection = null;
  const measure = () => {
    const y = window.scrollY;
    const topOf = (element) => element.getBoundingClientRect().top + y;
    viewport = window.innerHeight;
    // The work stage sits inside its section but needs its own navigation colours.
    marks = $$('main > section, #show.is-live').map((block) => {
      const stage = block.id === 'show';
      return { id: stage ? 'work' : block.id, stage, dark: stage || block.classList.contains('dark'), top: topOf(block) };
    });
    path = { top: topOf(pathSteps), height: pathSteps.offsetHeight, steps: steps.map(topOf) };
  };
  const markAt = (y) => {
    let found = marks[0];
    marks.forEach((mark) => { if (mark.top <= y) found = mark; });
    return found;
  };
  function paintNav() {
    const y = window.scrollY;
    const open = menu.classList.contains('is-open');
    const under = markAt(y + 38);
    nav.classList.toggle('dark', open || under.dark);
    nav.classList.toggle('is-clear', Boolean(under.stage));
    nav.classList.toggle('is-scrolled', y > 40 && !open);
    if (Math.abs(y - lastY) > 4) {
      nav.classList.toggle('is-hidden', y > lastY && y > 240 && !open);
      lastY = y;
    }
    const here = markAt(y + viewport * .45).id;
    if (here !== activeSection) {
      activeSection = here;
      sectionLinks.forEach((link) => link.classList.toggle('is-here', link.hash === `#${here}`));
    }
  }
  // The journey counter follows the step being read.
  const paintPath = () => {
    const line = window.scrollY + viewport * .55;
    if (activeStep >= 0 && (line < path.top - viewport || line > path.top + path.height + viewport)) return;
    pathSteps.style.setProperty('--drawn', Math.min(1, Math.max(0, (line - path.top) / path.height)).toFixed(3));
    let active = 0;
    path.steps.forEach((top, index) => { if (top < line) active = index; });
    if (active === activeStep) return;
    activeStep = active;
    steps.forEach((step, index) => step.classList.toggle('is-active', index === active));
    pathReel.style.transform = `translateY(${-active * 25}%)`;
  };
  let scrollFrame = 0;
  const paintScroll = () => { scrollFrame = 0; paintNav(); paintPath(); };
  window.addEventListener('scroll', () => { if (!scrollFrame) scrollFrame = requestAnimationFrame(paintScroll); }, { passive: true });
  new ResizeObserver(() => { measure(); paintScroll(); }).observe(document.body);
  window.addEventListener('resize', measure);
  pathSteps.classList.add('has-active');
  measure();
  paintScroll();

  /* ---------- Services: build a brief that fills in the form ---------- */
  const picked = new Set();
  const tray = $('#tray');
  const subject = $('#contactSubject');
  let suggested = '';
  function suggestSubject(text) {
    // Never overwrite something the visitor typed.
    if (subject.value && subject.value !== suggested) return;
    suggested = text;
    subject.value = text;
  }
  let contactVisible = false;
  window.CRSite = { suggestSubject, scrollToTarget };
  const paintTray = () => tray.classList.toggle('is-open', picked.size > 0 && !contactVisible);
  new IntersectionObserver(([entry]) => { contactVisible = entry.isIntersecting; paintTray(); }).observe($('#contact'));

  const cards = $$('.service-card');
  const paintBrief = () => {
    cards.forEach((card) => {
      const on = picked.has(card.dataset.service);
      card.classList.toggle('is-picked', on);
      const button = $('button', card);
      button.setAttribute('aria-pressed', String(on));
      button.lastChild.textContent = on ? 'In your brief' : 'Add to brief';
    });
    const names = [...picked];
    $('#trayText').textContent = names.length === 1 ? names[0] : `${names.length} services picked`;
    $('#briefField').hidden = !names.length;
    $('#briefInput').value = names.join(', ');
    $('#briefChips').replaceChildren(...names.map((name) => {
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.textContent = name;
      chip.setAttribute('aria-label', `Remove ${name} from the brief`);
      chip.addEventListener('click', () => { picked.delete(name); paintBrief(); });
      return chip;
    }));
    suggestSubject(names.join(' + '));
    paintTray();
  };
  cards.forEach((card) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.setAttribute('aria-label', `${card.dataset.service}: add to brief`);
    button.append(document.createElement('i'), document.createElement('span'));
    card.append(button);
    button.addEventListener('click', (event) => {
      const rect = card.getBoundingClientRect();
      if (event.clientX) {
        card.style.setProperty('--x', `${event.clientX - rect.left}px`);
        card.style.setProperty('--y', `${event.clientY - rect.top}px`);
      }
      const name = card.dataset.service;
      if (!picked.delete(name)) picked.add(name);
      paintBrief();
    });
  });
  paintBrief();

  /* ---------- Kind words: a deck to flick through ---------- */
  const deck = $('#deck');
  const quotes = $$('.testimonial-card', deck);
  let order = [...quotes];
  const deckButtons = quotes.map((quote) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = $('strong', quote).textContent;
    button.addEventListener('click', () => {
      if (quote === order[0]) return;
      const index = order.indexOf(quote);
      throwCards(index, -1);
    });
    $('#deckNav').append(button);
    return button;
  });
  const paintDeck = () => {
    order.forEach((quote, depth) => {
      quote.style.setProperty('--d', depth);
      quote.dataset.depth = depth;
      quote.setAttribute('aria-hidden', String(depth !== 0));
    });
    deckButtons.forEach((button, index) => button.setAttribute('aria-current', String(quotes[index] === order[0])));
  };
  let throwing = false;
  function throwCards(count, direction) {
    if (throwing) return;
    throwing = true;
    const leaving = order.slice(0, count);
    leaving.forEach((quote, index) => {
      window.setTimeout(() => { quote.style.transform = `translate(${direction * 125}%, -6%) rotate(${direction * 16}deg)`; }, index * 70);
    });
    window.setTimeout(() => {
      order = [...order.slice(count), ...leaving];
      paintDeck();
      leaving.forEach((quote) => { quote.style.transform = ''; });
      throwing = false;
    }, reduceMotion ? 0 : 260 + count * 70);
  }
  deck.classList.add('is-ready');
  paintDeck();
  quotes.forEach((quote) => {
    let startX = 0;
    let offset = 0;
    let held = false;
    quote.addEventListener('pointerdown', (event) => {
      if (quote !== order[0] || throwing || event.button) return;
      held = true;
      startX = event.clientX;
      offset = 0;
      quote.setPointerCapture(event.pointerId);
      quote.classList.add('is-held');
    });
    quote.addEventListener('pointermove', (event) => {
      if (!held) return;
      offset = event.clientX - startX;
      quote.style.transform = `translate(${offset}px, ${Math.abs(offset) * -.04}px) rotate(${offset * .03}deg)`;
    });
    const release = () => {
      if (!held) return;
      held = false;
      quote.classList.remove('is-held');
      if (Math.abs(offset) > 90) throwCards(1, Math.sign(offset));
      else quote.style.transform = '';
    };
    quote.addEventListener('pointerup', release);
    quote.addEventListener('pointercancel', release);
  });

  /* ---------- Copy email ---------- */
  const toast = $('#toast');
  let toastTimer = 0;
  const notify = (message) => {
    toast.textContent = message;
    toast.classList.add('is-open');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove('is-open'), 2200);
  };
  $$('[data-copy]').forEach((button) => {
    button.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(button.dataset.copy);
        notify('Email address copied');
      } catch (error) {
        notify(button.dataset.copy);
      }
    });
  });

  /* ---------- Marquee: drifts, follows the scroll, can be thrown ---------- */
  const marquee = $('.marquee');
  const track = $('#marquee');
  if (!reduceMotion) {
    let x = 0;
    let speed = -1;
    let direction = -1;
    let dragX = null;
    let previousY = window.scrollY;
    let visible = false;
    let half = track.scrollWidth / 2;
    window.addEventListener('resize', () => { half = track.scrollWidth / 2; });
    window.addEventListener('scroll', () => {
      const delta = window.scrollY - previousY;
      previousY = window.scrollY;
      if (!visible || !delta) return;
      direction = delta > 0 ? -1 : 1;
      speed = Math.max(-22, Math.min(22, speed - delta * .12));
    }, { passive: true });
    marquee.addEventListener('pointerdown', (event) => {
      dragX = event.clientX;
      marquee.setPointerCapture(event.pointerId);
      marquee.classList.add('is-dragging');
    });
    marquee.addEventListener('pointermove', (event) => {
      if (dragX === null) return;
      speed = event.clientX - dragX;
      x += speed;
      dragX = event.clientX;
    });
    const letGo = () => {
      if (dragX === null) return;
      dragX = null;
      marquee.classList.remove('is-dragging');
      direction = speed > 0 ? 1 : -1;
    };
    marquee.addEventListener('pointerup', letGo);
    marquee.addEventListener('pointercancel', letGo);
    const drift = () => {
      if (dragX === null) {
        speed += (direction * 1.1 - speed) * .045;
        x += speed;
      }
      if (half) x = ((x % half) - half) % half;
      track.style.transform = `translate3d(${x}px, 0, 0)`;
      if (visible) requestAnimationFrame(drift);
    };
    new IntersectionObserver(([entry]) => {
      const was = visible;
      visible = entry.isIntersecting;
      half = track.scrollWidth / 2;
      if (visible && !was) requestAnimationFrame(drift);
    }).observe(marquee);
  }

  /* ---------- Everything below needs GSAP and permission to move ---------- */
  const loader = $('#loader');
  const arriveAtHash = () => {
    const target = window.location.hash.length > 1 && document.getElementById(window.location.hash.slice(1));
    if (!target) return;
    if (window.__lenis) window.__lenis.resize(); // the work stage makes the page taller after start-up
    if (window.__lenis) window.__lenis.scrollTo(target, { immediate: true, force: true });
    else target.scrollIntoView();
  };
  if (!hasGsap || reduceMotion) {
    loader.remove();
    document.documentElement.classList.add('intro-complete');
    arriveAtHash();
    return;
  }

  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.clearScrollMemory('manual');
  window.scrollTo(0, 0);

  let lenis = null;
  if (window.Lenis) {
    lenis = new Lenis({ lerp: 0.14, wheelMultiplier: 1 });
    window.__lenis = lenis;
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((time) => lenis.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);
  }

  // The sun rises, then the portrait and the name. After that the name stays still.
  const heroLines = $$('.hero__name .line__in');
  const heroFades = $$('.hero__top > *, .hero .fade-up, .hero__social-link');
  const figure = $('.hero__portrait-figure');
  gsap.set(heroLines, { yPercent: 118 });
  gsap.set(heroFades, { opacity: 0, y: 20 });
  gsap.set(figure, { autoAlpha: 0, y: 70 });
  const intro = gsap.timeline({ paused: true })
    .add(() => { if (window.CRSky) window.CRSky.rise(); }, 0)
    .to(figure, { autoAlpha: 1, y: 0, duration: 1.3, ease: 'expo.out', clearProps: 'transform' }, 0)
    .to(heroLines, { yPercent: 0, duration: 1.4, ease: 'expo.out', stagger: { each: 0.12, from: 'start' }, clearProps: 'transform' }, 0.25)
    .to(heroFades, { opacity: 1, y: 0, duration: 1, ease: 'expo.out', stagger: 0.05, clearProps: 'transform' }, 0.6);
  const isCrawler = /bot|crawl|spider|slurp|facebookexternalhit|embedly|preview/i.test(navigator.userAgent);
  if (window.__playIntro === true && !isCrawler && window.CRIntro) {
    if (lenis) lenis.stop();
    window.CRIntro.run({
      onReveal: () => {
        document.documentElement.classList.add('intro-complete');
        loader.style.pointerEvents = 'none';
        intro.play();
        if (lenis) lenis.start();
      },
    });
  } else {
    loader.remove();
    document.documentElement.classList.add('intro-complete');
    intro.play();
  }

  $$('[data-words]').forEach((element) => {
    // Words light up as they are read; only the ones that change are touched.
    const words = $$('.word', element);
    let lit = 0;
    element.classList.add('is-reading');
    ScrollTrigger.create({
      trigger: element, start: 'top 78%', end: 'bottom 55%',
      onUpdate: ({ progress }) => {
        const goal = Math.round(progress * words.length);
        while (lit < goal) words[lit++].classList.add('is-lit');
        while (lit > goal) words[--lit].classList.remove('is-lit');
      },
    });
  });

  $$('[data-count]').forEach((element) => {
    const counter = { value: 0 };
    element.textContent = '0';
    ScrollTrigger.create({
      trigger: element, start: 'top 90%', once: true,
      onEnter: () => gsap.to(counter, {
        value: Number(element.dataset.count), duration: 1.8, ease: 'expo.out',
        onUpdate: () => { element.textContent = Math.round(counter.value); },
      }),
    });
  });

  $$('[data-split-lines]').forEach((element) => {
    gsap.from($$('.char', element), { yPercent: 118, duration: 1.3, ease: 'expo.out', stagger: 0.07, scrollTrigger: { trigger: element, start: 'top 90%' } });
  });
  $$('.contact__big .line').forEach((line, index) => {
    gsap.from($$('.char', line), { yPercent: 118, duration: 1.4, ease: 'expo.out', stagger: 0.025, delay: index * 0.1, scrollTrigger: { trigger: '.contact__big', start: 'top 85%' } });
  });

  if (finePointer) {
    $$('[data-magnetic]').forEach((element) => {
      const xTo = gsap.quickTo(element, 'x', { duration: 0.6, ease: 'power3.out' });
      const yTo = gsap.quickTo(element, 'y', { duration: 0.6, ease: 'power3.out' });
      element.addEventListener('mousemove', (event) => {
        const rect = element.getBoundingClientRect();
        xTo((event.clientX - rect.left - rect.width / 2) * 0.35);
        yTo((event.clientY - rect.top - rect.height / 2) * 0.35);
      });
      element.addEventListener('mouseleave', () => { xTo(0); yTo(0); });
    });

    const cursor = $('#cursor');
    const cursorLabel = $('#cursorLabel');
    cursor.classList.add('is-hidden'); // until the mouse has actually moved
    const xTo = gsap.quickTo(cursor, 'x', { duration: 0.45, ease: 'power3.out' });
    const yTo = gsap.quickTo(cursor, 'y', { duration: 0.45, ease: 'power3.out' });
    window.addEventListener('pointermove', (event) => { // mouse events pause while the sun is held
      xTo(event.clientX);
      yTo(event.clientY);
      cursor.classList.remove('is-hidden');
    });
    document.addEventListener('mouseleave', () => cursor.classList.add('is-hidden'));
    document.addEventListener('mouseover', (event) => {
      const target = event.target.closest('[data-cursor]');
      if (target) cursorLabel.textContent = target.dataset.cursor;
      cursor.classList.toggle('is-label', Boolean(target));
    });
  }

  arriveAtHash();
  window.addEventListener('load', () => { ScrollTrigger.refresh(); arriveAtHash(); }, { once: true });
})();
