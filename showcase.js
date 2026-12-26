/*
  Selected work: a pinned 3D stage. Scrolling moves through the projects;
  phones fan out and can be brought forward, and dashboards come apart into
  floating panels. Without GSAP or with reduced motion the same markup stays a
  plain grid. The full-size viewer is shared by both.
  Needs window.CRSite (script.js) for scrolling and the contact subject.
*/
(() => {
  const show = document.getElementById('show');
  if (!show) return;
  const $ = (selector, root = document) => root.querySelector(selector);
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const pieces = [...show.querySelectorAll('.piece')];
  const site = window.CRSite;
  const make = (tag, className, parent) => {
    const element = document.createElement(tag);
    element.className = className;
    if (parent) parent.append(element);
    return element;
  };
  const clamp = (value, min = 0, max = 1) => Math.min(max, Math.max(min, value));

  /* ---------- Full-size viewer ---------- */
  const viewer = $('#viewer');
  const viewerImg = $('#viewerImg');
  let current = 0;
  const paintViewer = (index) => {
    current = (index + pieces.length) % pieces.length;
    const piece = pieces[current];
    const image = $('.piece__flat', piece);
    viewerImg.src = image.src;
    viewerImg.alt = image.alt;
    viewerImg.classList.remove('is-swapping');
    void viewerImg.offsetWidth;
    viewerImg.classList.add('is-swapping');
    $('#viewerTitle').textContent = $('h3', piece).textContent;
    $('#viewerKind').textContent = $('.piece__kind', piece).textContent;
    $('#viewerAbout').textContent = $('.piece__about', piece).textContent;
    $('#viewerCount').textContent = `${current + 1} of ${pieces.length}`;
  };
  const openViewer = (index) => {
    paintViewer(index);
    viewer.showModal();
    if (window.__lenis) window.__lenis.stop();
  };
  const talkAbout = (index) => {
    site.suggestSubject(`Something like the ${$('h3', pieces[index]).textContent.toLowerCase()}`);
    site.scrollToTarget($('#contact'));
  };
  $('#viewerPrev').addEventListener('click', () => paintViewer(current - 1));
  $('#viewerNext').addEventListener('click', () => paintViewer(current + 1));
  $('#viewerClose').addEventListener('click', () => viewer.close());
  viewer.addEventListener('close', () => { if (window.__lenis) window.__lenis.start(); });
  viewer.addEventListener('click', (event) => { if (event.target === viewer) viewer.close(); });
  viewer.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft') paintViewer(current - 1);
    if (event.key === 'ArrowRight') paintViewer(current + 1);
  });
  let swipeX = 0;
  const viewerArt = $('.viewer__art');
  viewerArt.addEventListener('touchstart', (event) => { swipeX = event.touches[0].clientX; }, { passive: true });
  viewerArt.addEventListener('touchend', (event) => {
    const distance = event.changedTouches[0].clientX - swipeX;
    if (Math.abs(distance) > 50) paintViewer(current + (distance < 0 ? 1 : -1));
  });
  $('#viewerCta').addEventListener('click', (event) => {
    event.preventDefault();
    viewer.close();
    talkAbout(current);
  });

  pieces.forEach((piece, index) => {
    const actions = make('div', 'piece__actions', $('.piece__text', piece));
    const view = make('button', 'piece__view', actions);
    view.type = 'button';
    view.textContent = 'View full size';
    view.setAttribute('aria-label', `View ${$('h3', piece).textContent} full size`);
    view.addEventListener('click', () => openViewer(index));
    const talk = make('button', 'piece__talk', actions);
    talk.type = 'button';
    talk.textContent = 'Start one like this';
    talk.addEventListener('click', () => talkAbout(index));
  });

  if (reduceMotion || !window.gsap) return;

  /* ---------- Build the stage ---------- */
  // Panels sit around the slab: x and y are fractions of its size from the centre.
  const PANELS = {
    commerce: [
      { x: 0.36, y: -0.4, w: 0.27, z: 130 },
      { x: 0.47, y: 0.2, w: 0.25, z: 210 },
      { x: -0.33, y: 0.47, w: 0.24, z: 170 },
    ],
    template: [
      { x: 0.3, y: 0.42, w: 0.4, z: 120 },
      { x: 0.5, y: -0.22, w: 0.17, z: 220 },
      { x: -0.02, y: -0.36, w: 0.15, z: 160 },
    ],
    analytics: [
      { x: -0.2, y: 0.44, w: 0.46, z: 130 },
      { x: 0.4, y: 0.3, w: 0.32, z: 210 },
      { x: 0.34, y: -0.45, w: 0.28, z: 160 },
    ],
  };
  const stage = $('#showStage');
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const backdrop = document.createElement('div');
  backdrop.className = 'show__backdrop';
  backdrop.setAttribute('aria-hidden', 'true');
  stage.prepend(backdrop);
  show.style.setProperty('--count', pieces.length);
  show.classList.add('is-live');

  const scenes = pieces.map((piece, index) => {
    const name = piece.dataset.parts;
    const isApp = piece.dataset.kind === 'app';
    const light = make('div', 'show__light', backdrop);
    light.style.cssText = piece.style.cssText;
    const scene = make('div', `piece__scene piece__scene--${isApp ? 'app' : 'product'}`);
    scene.setAttribute('aria-hidden', 'true');
    piece.prepend(scene);
    const rig = make('div', 'piece__rig', scene);
    const parts = [];
    const add = (src, className) => {
      const image = make('img', `part ${className}`, rig);
      image.alt = '';
      image.draggable = false;
      image.decoding = 'async';
      image.dataset.src = src;
      return image;
    };
    if (!isApp) parts.push({ element: add($('.piece__flat', piece).getAttribute('src'), 'part--slab'), slab: true });
    [1, 2, 3].forEach((number, order) => {
      const element = add(`assets/work/${name}-${number}.webp`, isApp ? 'part--phone' : 'part--panel');
      const part = { element, order, x: order - 1, ...(isApp ? {} : PANELS[name][order]) };
      if (!isApp) element.style.width = `calc(var(--slab) * ${part.w})`;
      parts.push(part);
    });
    const state = { piece, light, rig, parts, isApp, front: 1, near: null };
    const labels = () => parts.forEach((part) => {
      part.element.dataset.cursor = isApp && part.order !== state.front ? 'Forward' : 'Open';
    });
    labels();
    parts.forEach((part) => part.element.addEventListener('click', () => {
      if (!isApp || part.order === state.front) { openViewer(index); return; }
      state.front = part.order;
      labels();
      wake();
    }));
    return state;
  });

  /* Progress bar with one button per project */
  const nav = $('#showNav');
  const tabs = pieces.map((piece, index) => {
    const button = make('button', 'show__tab', nav);
    button.type = 'button';
    const bar = make('span', 'show__bar', button);
    const fill = make('i', '', bar);
    make('span', 'show__name', button).textContent = $('h3', piece).textContent;
    button.setAttribute('aria-label', $('h3', piece).textContent);
    button.addEventListener('click', () => {
      const top = box.top + index * box.step;
      if (window.__lenis) window.__lenis.scrollTo(top, { duration: 1.2 });
      else window.scrollTo({ top, behavior: 'smooth' });
    });
    return { button, fill };
  });

  /* ---------- Paint ---------- */
  let box = { top: 0, step: 1, height: 1, tight: 1, slab: 1, phone: 1 };
  const measure = () => {
    const height = stage.offsetHeight;
    const app = scenes.find((scene) => scene.isApp);
    const product = scenes.find((scene) => !scene.isApp);
    box = {
      top: show.getBoundingClientRect().top + window.scrollY,
      step: (show.offsetHeight - height) / (pieces.length - 1),
      height,
      tight: window.innerWidth < 700 ? 0.82 : 1,
      phone: app.parts[0].element.offsetWidth,
      slab: product.parts[0].element.offsetWidth,
    };
  };

  const tilt = { x: 0, y: 0, toX: 0, toY: 0 };
  let active = -1;
  let frame = 0;
  let visible = false;
  const paint = () => {
    frame = 0;
    const last = pieces.length - 1;
    const raw = clamp((window.scrollY - box.top) / box.step, 0, last);
    // Hold each project still for a while, then travel to the next.
    const base = Math.floor(raw);
    const travel = clamp((raw - base - 0.22) / 0.56);
    const position = base + travel * travel * (3 - 2 * travel);
    let moving = false;

    ['X', 'Y'].forEach((axis) => {
      const key = axis.toLowerCase();
      const gap = tilt[`to${axis}`] - tilt[key];
      if (Math.abs(gap) > 0.002) { tilt[key] += gap * 0.09; moving = true; }
    });

    scenes.forEach((scene, index) => {
      const away = index - position;
      const near = Math.abs(away) < 0.999;
      if (near !== scene.near) {
        scene.near = near;
        scene.piece.classList.toggle('is-near', near);
        scene.light.style.visibility = near ? 'visible' : 'hidden';
      }
      if (!near) return;
      scene.light.style.opacity = away <= 0 ? 1 : (1 - away).toFixed(3);
      const turn = scene.isApp ? 0 : -15;
      scene.rig.style.transform = `rotateX(${((scene.isApp ? 0 : 7) - tilt.y * 7).toFixed(2)}deg) rotateY(${(turn + tilt.x * 11).toFixed(2)}deg)`;
      const settled = 1 - Math.abs(away);
      scene.parts.forEach((part) => {
        if (scene.isApp) {
          // Slot -1, 0 or 1 around the phone that is in front.
          const slot = ((part.order - scene.front + 4) % 3) - 1;
          const gap = slot - part.x;
          if (Math.abs(gap) > 0.002) { part.x += gap * 0.13; moving = true; }
          const side = Math.min(1, Math.abs(part.x));
          const x = part.x * box.phone * (0.62 + 0.24 * settled);
          const y = away * box.height * (1 + part.order * 0.16) + side * box.phone * 0.1;
          part.element.style.transform = `translate(-50%, -50%) translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, ${(110 - side * 230).toFixed(1)}px) rotateY(${(part.x * -20).toFixed(2)}deg) rotateZ(${(part.x * 3 + away * 9).toFixed(2)}deg)`;
        } else if (part.slab) {
          part.element.style.transform = `translate(-50%, -50%) translate3d(0, ${(away * box.height).toFixed(1)}px, 0)`;
        } else {
          const spread = (0.75 + 0.25 * settled) * box.tight;
          const y = part.y * box.slab * 0.521 * spread + away * box.height * (1.12 + part.order * 0.16);
          part.element.style.transform = `translate(-50%, -50%) translate3d(${(part.x * box.slab * spread).toFixed(1)}px, ${y.toFixed(1)}px, ${(part.z * settled).toFixed(1)}px)`;
        }
      });
    });

    const share = (raw / last) * pieces.length;
    tabs.forEach(({ fill }, index) => { fill.style.transform = `scaleX(${clamp(share - index).toFixed(3)})`; });
    const next = Math.round(position);
    if (next !== active) {
      active = next;
      pieces.forEach((piece, index) => {
        piece.classList.toggle('is-active', index === active);
        $('.piece__text', piece).inert = index !== active;
      });
      tabs.forEach(({ button }, index) => button.setAttribute('aria-current', String(index === active)));
    }
    if (moving && visible) wake();
  };
  function wake() { if (!frame) frame = requestAnimationFrame(paint); }

  window.addEventListener('scroll', () => { if (visible) wake(); }, { passive: true });
  new ResizeObserver(() => { measure(); wake(); }).observe(document.body);
  window.addEventListener('resize', () => { measure(); wake(); });
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; wake(); }).observe(show);
  // Fetch the layers shortly before they are needed.
  new IntersectionObserver(([entry], observer) => {
    if (!entry.isIntersecting) return;
    observer.disconnect();
    scenes.forEach((scene) => scene.parts.forEach(({ element }) => { element.src = element.dataset.src; }));
  }, { rootMargin: '150% 0px' }).observe(show);
  if (finePointer) {
    stage.addEventListener('pointermove', (event) => {
      tilt.toX = event.clientX / window.innerWidth - 0.5;
      tilt.toY = event.clientY / box.height - 0.5;
      wake();
    });
    stage.addEventListener('pointerleave', () => { tilt.toX = 0; tilt.toY = 0; wake(); });
  }
  measure();
  paint();
  if (window.ScrollTrigger) window.ScrollTrigger.refresh();
})();
