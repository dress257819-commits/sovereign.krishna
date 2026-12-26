/*
  Cursor trail: ember ribbons that follow the mouse and shed a few sparks.
  Drawn on one canvas that only repaints the area it touched, and sleeps
  completely while the mouse is still.
  Mouse and trackpad only; skipped on touch screens and with reduced motion.
*/
(() => {
  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const COLORS = ['#e2401c', '#ff8a5c', '#ffc08a'];
  const LIFE = 260; // ms before the tail is gone
  const SPARK_LIFE = 480;
  const QUIET = '.sun, .bench, .deck, .contact-form, .show, .nav, dialog';

  const canvas = document.createElement('canvas');
  canvas.className = 'trail';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.appendChild(canvas);
  const ctx = canvas.getContext('2d');
  const resize = () => { canvas.width = window.innerWidth; canvas.height = window.innerHeight; };
  resize();
  window.addEventListener('resize', resize);

  let points = [];
  let sparks = [];
  let raf = 0;
  let last = 0;
  let dirty = null;

  const touch = (box, x, y, pad) => {
    box[0] = Math.min(box[0], x - pad);
    box[1] = Math.min(box[1], y - pad);
    box[2] = Math.max(box[2], x + pad);
    box[3] = Math.max(box[3], y + pad);
  };

  const frame = (now) => {
    const dt = Math.min(Math.max(now - last, 0) / 1000, 0.05);
    last = now;
    if (dirty) ctx.clearRect(dirty[0], dirty[1], dirty[2] - dirty[0], dirty[3] - dirty[1]);
    points = points.filter((point) => now - point.time < LIFE);
    sparks = sparks.filter((spark) => now - spark.time < SPARK_LIFE);
    const box = [Infinity, Infinity, -Infinity, -Infinity];

    if (points.length > 2) {
      COLORS.forEach((color, ribbon) => {
        const left = [];
        const right = [];
        points.forEach((point, index) => {
          const next = points[Math.min(index + 1, points.length - 1)];
          const previous = points[Math.max(index - 1, 0)];
          const dx = next.x - previous.x;
          const dy = next.y - previous.y;
          const length = Math.hypot(dx, dy) || 1;
          const age = Math.max(0, now - point.time) / LIFE;
          const width = (1 - age) * Math.min(4.5, 1 + point.speed * 0.09);
          // Ribbons spread apart as they get older.
          const drift = (ribbon - 1) * age * 13;
          const x = point.x - (dy / length) * drift;
          const y = point.y + (dx / length) * drift;
          left.push([x - (dy / length) * width, y + (dx / length) * width]);
          right.push([x + (dy / length) * width, y - (dx / length) * width]);
          touch(box, x, y, 8);
        });
        ctx.fillStyle = color;
        ctx.beginPath();
        left.forEach(([x, y], index) => (index ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
        right.reverse().forEach(([x, y]) => ctx.lineTo(x, y));
        ctx.fill();
      });
    }

    sparks.forEach((spark) => {
      spark.x += spark.vx * dt;
      spark.y += spark.vy * dt;
      const half = Math.max(0, spark.size * (1 - (now - spark.time) / SPARK_LIFE)) / 2;
      ctx.fillStyle = spark.color;
      ctx.beginPath();
      if (spark.shape === 0) ctx.arc(spark.x, spark.y, half, 0, 7);
      else if (spark.shape === 1) ctx.rect(spark.x - half, spark.y - half, half * 2, half * 2);
      else { ctx.moveTo(spark.x, spark.y - half); ctx.lineTo(spark.x + half, spark.y + half); ctx.lineTo(spark.x - half, spark.y + half); }
      ctx.fill();
      touch(box, spark.x, spark.y, 14);
    });

    dirty = box[0] === Infinity ? null : box;
    raf = points.length || sparks.length ? requestAnimationFrame(frame) : 0;
  };

  window.addEventListener('pointermove', (event) => {
    if (event.buttons || event.pointerType === 'touch' || (event.target.closest && event.target.closest(QUIET))) return;
    const now = performance.now();
    const previous = points[points.length - 1];
    const dx = previous ? event.clientX - previous.x : 0;
    const dy = previous ? event.clientY - previous.y : 0;
    const speed = Math.hypot(dx, dy);
    points.push({ x: event.clientX, y: event.clientY, speed, time: now });
    if (speed > 6 && sparks.length < 24 && Math.random() < 0.35) {
      sparks.push({
        x: event.clientX,
        y: event.clientY,
        vx: dx * 5 + (Math.random() - 0.5) * 90,
        vy: dy * 5 + (Math.random() - 0.5) * 90,
        size: 5 + Math.random() * 7,
        shape: Math.floor(Math.random() * 3),
        color: COLORS[Math.floor(Math.random() * 3)],
        time: now,
      });
    }
    if (!raf) { last = now; raf = requestAnimationFrame(frame); }
  }, { passive: true });
})();
