/*
  Opening sequence and bats.
  The portrait rises while the counter runs to 100, bats scatter, and the dark
  curtain lifts off the page. Only transforms and opacity are animated, so it
  stays smooth on modest hardware.
  Exposes window.CRIntro: run({ onReveal }), flock({ ... }).
*/
(() => {
  const TAU = Math.PI * 2;
  const rand = (a, b) => a + Math.random() * (b - a);
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // One bat outline per wing position, built once and reused by every bat.
  const FRAMES = Array.from({ length: 9 }, (_, i) => {
    const w = Math.cos((i / 8) * Math.PI);
    const tip = -6 - 9 * w;
    const mid = -2 - 4 * w;
    const path = new Path2D();
    path.moveTo(0, -3);
    path.quadraticCurveTo(-5, mid - 3, -15, tip);
    path.quadraticCurveTo(-12.5, tip + 5, -10, mid + 4);
    path.quadraticCurveTo(-7.5, mid + 2.5, -5, mid + 6);
    path.quadraticCurveTo(-3, 2, 0, 4);
    path.quadraticCurveTo(3, 2, 5, mid + 6);
    path.quadraticCurveTo(7.5, mid + 2.5, 10, mid + 4);
    path.quadraticCurveTo(12.5, tip + 5, 15, tip);
    path.quadraticCurveTo(5, mid - 3, 0, -3);
    path.moveTo(2.3, 0.5);
    path.ellipse(0, 0.5, 2.3, 4.2, 0, 0, TAU);
    path.moveTo(-1.8, -2.8);
    path.lineTo(-1.4, -6.4);
    path.lineTo(0, -3.6);
    path.lineTo(1.4, -6.4);
    path.lineTo(1.8, -2.8);
    return path;
  });

  const themeColor = () => (document.documentElement.dataset.theme === 'night' ? '#f2532d' : '#121212');

  // Release bats from random points inside `box` ({ x, y, w, h } in viewport pixels).
  function flock({ box, count = 24, color = themeColor(), push = 200, side = 0 }) {
    if (reduceMotion) return;
    const W = window.innerWidth;
    const H = window.innerHeight;
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    canvas.className = 'flock';
    canvas.setAttribute('aria-hidden', 'true');
    canvas.width = W;
    canvas.height = H;
    document.body.appendChild(canvas);
    ctx.fillStyle = color;

    let bats = Array.from({ length: count }, () => {
      const angle = rand(0, TAU);
      return {
        x: box.x + box.w * rand(0.2, 0.8),
        y: box.y + box.h * rand(0.15, 0.7),
        vx: Math.cos(angle) * push * rand(0.5, 1.4) + side * rand(0.3, 1.3),
        vy: Math.sin(angle) * push * 0.5 + rand(-60, 40),
        scale: 0.1,
        max: rand(0.5, 1.5),
        flap: rand(0, TAU),
        beat: rand(15, 23),
        seed: rand(0, 100),
        delay: rand(0, 0.45),
      };
    });
    let last = performance.now();
    const frame = (now) => {
      const dt = Math.min(Math.max(now - last, 0) / 1000, 0.05);
      last = now;
      ctx.clearRect(0, 0, W, H);
      bats = bats.filter((bat) => bat.y > -40 && bat.x > -40 && bat.x < W + 40);
      bats.forEach((bat) => {
        bat.delay -= dt;
        if (bat.delay > 0) return;
        bat.vx += Math.sin(now / 380 + bat.seed) * 150 * dt;
        bat.vy -= 260 * dt;
        bat.x += bat.vx * dt;
        bat.y += bat.vy * dt;
        bat.scale = Math.min(bat.max, bat.scale + dt * 1.8);
        bat.flap += bat.beat * dt;
        const tilt = Math.max(-0.5, Math.min(0.5, bat.vx * 0.001));
        const cos = Math.cos(tilt) * bat.scale;
        const sin = Math.sin(tilt) * bat.scale;
        ctx.setTransform(cos, sin, -sin, cos, bat.x, bat.y);
        ctx.fill(FRAMES[Math.round((Math.sin(bat.flap) + 1) * 4)]);
      });
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      if (bats.length) requestAnimationFrame(frame);
      else canvas.remove();
    };
    requestAnimationFrame(frame);
  }

  const boxOf = (element) => {
    const rect = element.getBoundingClientRect();
    return { x: rect.left, y: rect.top, w: rect.width, h: rect.height };
  };

  function run({ onReveal }) {
    const { gsap } = window;
    const loader = document.getElementById('loader');
    const stage = document.getElementById('loaderStage');
    const photo = document.getElementById('loaderPhoto');
    const glow = document.getElementById('loaderGlow');
    const count = document.getElementById('loaderCount');
    const bar = document.getElementById('loaderBar');
    const meta = loader.querySelectorAll('.loader__inner > *');

    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      onReveal();
    };
    // Safety net: never trap anyone behind the intro.
    const safety = setTimeout(() => { finish(); loader.remove(); }, 7000);

    const ready = Promise.race([
      Promise.all([photo.decode ? photo.decode().catch(() => {}) : null, document.fonts ? document.fonts.ready : null]),
      new Promise((resolve) => setTimeout(resolve, 1800)),
    ]);
    ready.then(() => {
      const counter = { value: 0 };
      let shown = 0;
      gsap.timeline({ onComplete: () => { clearTimeout(safety); loader.remove(); } })
        .fromTo(photo, { opacity: 0, y: 70 }, { opacity: 1, y: 0, duration: 1.2, ease: 'expo.out' }, 0)
        .fromTo(glow, { opacity: 0, scale: 0.75 }, { opacity: 1, scale: 1, duration: 1.7, ease: 'power2.out' }, 0.1)
        .fromTo(meta, { opacity: 0 }, { opacity: 1, duration: 0.4 }, 0)
        .fromTo(bar, { scaleX: 0 }, { scaleX: 1, duration: 1.7, ease: 'power2.inOut' }, 0)
        .to(counter, {
          value: 100, duration: 1.7, ease: 'power2.inOut',
          onUpdate: () => {
            const next = Math.round(counter.value);
            if (next !== shown) { shown = next; count.textContent = next; }
          },
        }, 0)
        .add(() => flock({ box: boxOf(stage), count: 34, color: '#f2532d', push: 280 }), 1.7)
        .to(bar, { scaleX: 0, transformOrigin: '100% 50%', duration: 0.45, ease: 'power3.inOut' }, 1.72)
        .to(meta, { y: -30, opacity: 0, duration: 0.4, ease: 'power2.in' }, 1.8)
        // The curtain lifts; the portrait lags behind it for depth.
        .to(loader, { yPercent: -118, duration: 1.15, ease: 'expo.inOut' }, 1.85)
        .to(stage, { y: () => window.innerHeight * 0.32, duration: 1.15, ease: 'expo.inOut' }, 1.85)
        .add(finish, 2.3);
    });
  }

  window.CRIntro = { run, flock };
})();
