/*
  The workbench in "How I build": one small working demo per skill.
  Every demo is plain DOM, works with mouse, touch and keyboard, and is only
  built the first time its tab is opened.
*/
(() => {
  const bench = document.getElementById('bench');
  if (!bench) return;

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
  const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

  // Small element builder: el('p.note', { title: 'x' }, child, 'text')
  const el = (spec, props = {}, ...children) => {
    const [tag, ...classes] = spec.split('.');
    const node = document.createElement(tag || 'div');
    if (classes.length) node.className = classes.join(' ');
    Object.entries(props).forEach(([key, value]) => {
      if (key.startsWith('on')) node.addEventListener(key.slice(2), value);
      else if (key in node && key !== 'style') node[key] = value;
      else node.setAttribute(key, value);
    });
    node.append(...children);
    return node;
  };

  // Pointer drag that works the same for mouse, pen and touch.
  const drag = (handle, { start, move, end }) => {
    handle.addEventListener('pointerdown', (event) => {
      if (event.button) return;
      event.preventDefault();
      handle.focus({ preventScroll: true, focusVisible: false });
      handle.setPointerCapture(event.pointerId);
      handle.classList.add('is-dragging');
      if (start) start(event);
      const onMove = (e) => move(e);
      const onEnd = (e) => {
        handle.removeEventListener('pointermove', onMove);
        handle.removeEventListener('pointerup', onEnd);
        handle.removeEventListener('pointercancel', onEnd);
        handle.classList.remove('is-dragging');
        if (end) end(e);
      };
      handle.addEventListener('pointermove', onMove);
      handle.addEventListener('pointerup', onEnd);
      handle.addEventListener('pointercancel', onEnd);
    });
  };

  const choice = (label, options, value, onChange) => {
    const buttons = options.map((option) => el('button', {
      type: 'button',
      onclick: () => { select(option); onChange(option); },
    }, option));
    const select = (option) => buttons.forEach((button) => {
      button.setAttribute('aria-pressed', String(button.textContent === option));
    });
    select(value);
    return el('div.choice', { role: 'group', 'aria-label': label }, el('span', {}, label), ...buttons);
  };

  /* ---------- Web foundations: a page you can resize ---------- */
  const web = (root) => {
    const readout = el('output.demo__readout');
    const page = el('div.mini', {},
      el('div.mini__nav', {}, el('b', {}, 'Your business'), el('i'), el('i'), el('i')),
      el('div.mini__hero', {}, el('strong', {}, 'One page, every screen.'), el('span.mini__btn', {}, 'Say hello')),
      el('div.mini__cards', {}, el('div'), el('div'), el('div')));
    const grip = el('button.frame__grip', { type: 'button', role: 'slider', 'aria-label': 'Page width', 'aria-valuemin': '30', 'aria-valuemax': '100' });
    const frame = el('div.frame', {}, page, grip);
    const track = el('div.demo__stage.demo__stage--frame', {}, frame);
    let percent = 100;
    const set = (next) => {
      percent = clamp(next, 30, 100);
      frame.style.width = `${percent}%`;
      grip.setAttribute('aria-valuenow', Math.round(percent));
    };
    // Same breakpoints as the container queries in styles.css.
    new ResizeObserver(() => {
      const px = page.clientWidth;
      if (!px) return;
      const inner = px - 28;
      readout.textContent = `${px}px, ${inner <= 320 ? 'phone' : inner <= 520 ? 'tablet' : 'desktop'} layout`;
      grip.setAttribute('aria-valuetext', readout.textContent);
    }).observe(page);
    drag(grip, {
      move: (event) => {
        const rect = track.getBoundingClientRect();
        const pad = parseFloat(getComputedStyle(track).paddingLeft);
        frame.classList.add('is-live');
        set(((event.clientX - rect.left - pad) / (rect.width - pad * 2)) * 100);
      },
      end: () => frame.classList.remove('is-live'),
    });
    grip.addEventListener('keydown', (event) => {
      const step = { ArrowLeft: -4, ArrowRight: 4 }[event.key];
      if (step) { event.preventDefault(); set(percent + step); }
    });
    root.append(el('div.demo__bar', {}, el('span', {}, 'Drag the edge to resize the page'), readout), track);
    set(100);
    if (!reduceMotion) setTimeout(() => { if (percent === 100) set(70); }, 700);
  };

  /* ---------- Modern frontend: a component and its props ---------- */
  const ui = (root) => {
    const state = { variant: 'solid', size: 'medium', shape: 'pill', label: "Let's talk" };
    const sample = el('button.sample', { type: 'button' });
    const code = el('pre.code');
    const render = () => {
      sample.textContent = state.label || ' ';
      sample.dataset.variant = state.variant;
      sample.dataset.size = state.size;
      sample.dataset.shape = state.shape;
      code.textContent = `<Button\n  variant="${state.variant}"\n  size="${state.size}"\n  shape="${state.shape}"\n>\n  ${state.label}\n</Button>`;
    };
    const setter = (key) => (value) => { state[key] = value; render(); };
    const input = el('input', { type: 'text', value: state.label, maxLength: 22, oninput: (event) => setter('label')(event.target.value) });
    root.append(
      el('div.demo__bar', {}, el('span', {}, 'Change the props, watch the component')),
      el('div.demo__stage.demo__stage--split', {}, el('div.demo__sample', {}, sample), code),
      el('div.demo__controls', {},
        choice('Variant', ['solid', 'outline', 'soft'], state.variant, setter('variant')),
        choice('Size', ['small', 'medium', 'large'], state.size, setter('size')),
        choice('Shape', ['pill', 'round', 'square'], state.shape, setter('shape')),
        el('label.choice', {}, el('span', {}, 'Label'), input)));
    render();
  };

  /* ---------- AI & automation: a workflow you can run ---------- */
  const ai = (root) => {
    const steps = [
      { name: 'New enquiry', log: 'A customer asks about a website.', fixed: true },
      { name: 'Summarise', log: 'AI condenses the request into three points.', off: 'Someone reads the full thread.' },
      { name: 'Draft reply', log: 'AI prepares a first draft.', off: 'Someone writes the reply from scratch.' },
      { name: 'Human check', log: 'A person reviews and edits.', off: 'Skipped. Nobody has read this draft.' },
      { name: 'Send', log: 'The reply goes out.', fixed: true },
    ];
    const log = el('ol.flow__log', { 'aria-live': 'polite' });
    const nodes = steps.map((step) => {
      step.on = true;
      if (step.fixed) return el('div.flow__node', {}, el('b', {}, step.name));
      const node = el('button.flow__node', { type: 'button', 'aria-pressed': 'true' }, el('b', {}, step.name), el('small', {}, 'on'));
      node.addEventListener('click', () => {
        step.on = !step.on;
        node.setAttribute('aria-pressed', String(step.on));
        node.lastChild.textContent = step.on ? 'on' : 'off';
      });
      return node;
    });
    let busy = false;
    const run = el('button.demo__action', { type: 'button' }, 'Run the workflow');
    run.addEventListener('click', async () => {
      if (busy) return;
      busy = true;
      run.disabled = true;
      log.replaceChildren();
      for (let i = 0; i < steps.length; i += 1) {
        nodes[i].classList.add('is-running');
        log.append(el(steps[i].on ? 'li' : 'li.is-off', {}, steps[i].on ? steps[i].log : steps[i].off));
        await wait(reduceMotion ? 60 : 720);
        nodes[i].classList.remove('is-running');
      }
      run.disabled = false;
      busy = false;
    });
    root.append(
      el('div.demo__bar', {}, el('span', {}, 'Switch steps on or off, then run it (a simulation)'), run),
      el('div.demo__stage.demo__stage--flow', {}, el('div.flow', {}, ...nodes), log));
    log.append(el('li.is-off', {}, 'Waiting for a run.'));
  };

  /* ---------- Digital platforms: a page made of blocks ---------- */
  const cms = (root) => {
    const kinds = {
      Heading: () => el('strong', {}, 'Ideas into reality'),
      Text: () => el('span', {}, 'Websites built around your goals and your audience.'),
      Image: () => el('i.block__image'),
      Button: () => el('span.mini__btn', {}, 'Get in touch'),
    };
    const list = el('ul.blocks');
    const move = (item, direction) => {
      const other = direction < 0 ? item.previousElementSibling : item.nextElementSibling;
      if (!other) return;
      // Move the neighbour, not the held block: re-inserting it would drop the drag.
      if (direction < 0) item.after(other); else item.before(other);
    };
    const add = (kind) => {
      if (list.children.length >= 6) return;
      const grip = el('button.block__grip', { type: 'button', 'aria-label': `Move ${kind.toLowerCase()} block. Use the up and down arrow keys.` });
      const item = el('li.block', { 'data-kind': kind }, grip, kinds[kind](),
        el('button.block__remove', { type: 'button', 'aria-label': `Remove ${kind.toLowerCase()} block`, onclick: () => item.remove() }, '×'));
      grip.addEventListener('keydown', (event) => {
        const direction = { ArrowUp: -1, ArrowDown: 1 }[event.key];
        if (!direction) return;
        event.preventDefault();
        move(item, direction);
        grip.focus();
      });
      let originY = 0;
      drag(grip, {
        start: (event) => { originY = event.clientY; item.classList.add('is-lifted'); },
        move: (event) => {
          // Swap with a neighbour once the pointer crosses its middle.
          const swap = (other, direction) => {
            const before = item.offsetTop;
            move(item, direction);
            originY += item.offsetTop - before;
            return other;
          };
          const prev = item.previousElementSibling;
          const next = item.nextElementSibling;
          const middle = (node) => { const r = node.getBoundingClientRect(); return r.top + r.height / 2; };
          if (prev && event.clientY < middle(prev)) swap(prev, -1);
          else if (next && event.clientY > middle(next)) swap(next, 1);
          item.style.transform = `translateY(${event.clientY - originY}px)`;
        },
        end: () => { item.style.transform = ''; item.classList.remove('is-lifted'); },
      });
      list.append(item);
    };
    ['Heading', 'Image', 'Text', 'Button'].forEach(add);
    root.append(
      el('div.demo__bar', {}, el('span', {}, 'Drag the dots to rearrange the page')),
      el('div.demo__stage', {}, list),
      el('div.demo__controls', {}, el('div.choice', { role: 'group', 'aria-label': 'Add a block' }, el('span', {}, 'Add'),
        ...Object.keys(kinds).map((kind) => el('button', { type: 'button', onclick: () => add(kind) }, kind)))));
  };

  /* ---------- Product thinking: effort against impact ---------- */
  const product = (root) => {
    const ideas = [
      { name: 'Contact form', x: 0.2, y: 0.2 },
      { name: 'Online orders', x: 0.74, y: 0.24 },
      { name: 'Photo gallery', x: 0.24, y: 0.7 },
      { name: 'Custom app', x: 0.78, y: 0.72 },
    ];
    const verdict = el('output.demo__readout');
    const board = el('div.board', {},
      el('span.board__zone', {}, 'Build first'), el('span.board__zone', {}, 'Plan it'),
      el('span.board__zone', {}, 'Nice extra'), el('span.board__zone', {}, 'Not yet'));
    const update = () => {
      const first = ideas.filter((idea) => idea.x < 0.5 && idea.y < 0.5).map((idea) => idea.name);
      verdict.textContent = first.length ? `Build first: ${first.join(', ')}` : 'Nothing to build first yet';
    };
    ideas.forEach((idea) => {
      const chip = el('button.board__chip', { type: 'button', 'aria-label': `${idea.name}. Use the arrow keys to move.` }, idea.name);
      const place = () => {
        idea.x = clamp(idea.x, 0.12, 0.88);
        idea.y = clamp(idea.y, 0.08, 0.92);
        chip.style.left = `${idea.x * 100}%`;
        chip.style.top = `${idea.y * 100}%`;
        update();
      };
      drag(chip, {
        move: (event) => {
          const rect = board.getBoundingClientRect();
          idea.x = (event.clientX - rect.left) / rect.width;
          idea.y = (event.clientY - rect.top) / rect.height;
          place();
        },
      });
      chip.addEventListener('keydown', (event) => {
        const step = { ArrowLeft: [-0.05, 0], ArrowRight: [0.05, 0], ArrowUp: [0, -0.05], ArrowDown: [0, 0.05] }[event.key];
        if (!step) return;
        event.preventDefault();
        idea.x += step[0];
        idea.y += step[1];
        place();
      });
      board.append(chip);
      place();
    });
    root.append(
      el('div.demo__bar', {}, el('span', {}, 'Drag each idea to where it belongs'), verdict),
      el('div.demo__stage.demo__stage--board', {}, el('span.axis.axis--y', {}, 'Impact'), board, el('span.axis.axis--x', {}, 'Effort')));
  };

  /* ---------- Programming fundamentals: sorting, one swap at a time ---------- */
  const code = (root) => {
    const size = 28;
    const snippets = {
      Bubble: 'if (a[j] > a[j + 1])\n  swap(a[j], a[j + 1]);',
      Insertion: 'while (j > 0 && a[j - 1] > a[j])\n  swap(a[j], a[--j]);',
      Quick: 'if (a[j] < pivot)\n  swap(a[i++], a[j]);',
    };
    const algorithms = {
      * Bubble(a) {
        for (let i = 0; i < a.length; i += 1) {
          for (let j = 0; j < a.length - i - 1; j += 1) {
            if (a[j] > a[j + 1]) [a[j], a[j + 1]] = [a[j + 1], a[j]];
            yield [j, j + 1];
          }
        }
      },
      * Insertion(a) {
        for (let i = 1; i < a.length; i += 1) {
          for (let j = i; j > 0; j -= 1) {
            yield [j, j - 1];
            if (a[j - 1] <= a[j]) break;
            [a[j], a[j - 1]] = [a[j - 1], a[j]];
          }
        }
      },
      * Quick(a, low = 0, high = a.length - 1) {
        if (low >= high) return;
        const pivot = a[high];
        let i = low;
        for (let j = low; j < high; j += 1) {
          if (a[j] < pivot) { [a[i], a[j]] = [a[j], a[i]]; i += 1; }
          yield [j, high];
        }
        [a[i], a[high]] = [a[high], a[i]];
        yield [i, high];
        yield* algorithms.Quick(a, low, i - 1);
        yield* algorithms.Quick(a, i + 1, high);
      },
    };
    let values = [];
    let name = 'Quick';
    let session = 0;
    const bars = Array.from({ length: size }, () => el('i'));
    const count = el('output.demo__readout');
    const snippet = el('pre.code');
    const draw = (active = []) => bars.forEach((bar, index) => {
      bar.style.setProperty('--h', values[index] / size);
      bar.classList.toggle('is-active', active.includes(index));
    });
    const shuffle = () => {
      session += 1;
      values = Array.from({ length: size }, (_, i) => i + 1);
      for (let i = size - 1; i > 0; i -= 1) {
        const j = Math.floor(Math.random() * (i + 1));
        [values[i], values[j]] = [values[j], values[i]];
      }
      count.textContent = 'Shuffled';
      draw();
    };
    const sort = async () => {
      session += 1;
      const mine = session;
      let comparisons = 0;
      for (const active of algorithms[name](values)) {
        if (mine !== session) return;
        comparisons += 1;
        count.textContent = `${comparisons} steps`;
        if (!reduceMotion) { draw(active); await wait(16); }
      }
      draw();
      count.textContent = `Sorted in ${comparisons} steps`;
    };
    const pick = (next) => { name = next; snippet.textContent = snippets[next]; shuffle(); sort(); };
    root.append(
      el('div.demo__bar', {}, el('span', {}, 'Same problem, three approaches'), count),
      el('div.demo__stage.demo__stage--sort', {}, el('div.bars', { 'aria-hidden': 'true' }, ...bars), snippet),
      el('div.demo__controls', {}, choice('Algorithm', Object.keys(algorithms), name, pick),
        el('button.demo__action', { type: 'button', onclick: () => { shuffle(); sort(); } }, 'Shuffle and sort')));
    snippet.textContent = snippets[name];
    shuffle();
    if (!reduceMotion) setTimeout(sort, 500);
  };

  /* ---------- Tabs ---------- */
  const demos = { web, ui, ai, cms, product, code };
  const tabs = [...bench.querySelectorAll('[role="tab"]')];
  const panels = tabs.map((tab) => document.getElementById(tab.getAttribute('aria-controls')));
  bench.classList.add('is-ready');

  const open = (index, focus = false) => {
    tabs.forEach((tab, i) => {
      const active = i === index;
      tab.setAttribute('aria-selected', String(active));
      tab.tabIndex = active ? 0 : -1;
      panels[i].hidden = !active;
    });
    const demo = panels[index].querySelector('[data-demo]');
    if (!demo.dataset.built) {
      demo.dataset.built = 'true';
      demos[demo.dataset.demo](demo);
    }
    const list = tabs[0].parentElement;
    list.scrollTo({ left: tabs[index].offsetLeft - list.offsetLeft - 16, behavior: reduceMotion ? 'auto' : 'smooth' });
    if (focus) tabs[index].focus({ preventScroll: true });
  };
  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => open(index));
    tab.addEventListener('keydown', (event) => {
      const next = {
        ArrowDown: index + 1, ArrowRight: index + 1, ArrowUp: index - 1, ArrowLeft: index - 1, Home: 0, End: tabs.length - 1,
      }[event.key];
      if (next === undefined) return;
      event.preventDefault();
      open((next + tabs.length) % tabs.length, true);
    });
  });

  // Build the first demo when it is about to be seen, so its opening move is not missed.
  tabs.forEach((tab, i) => { panels[i].hidden = i !== 0; tab.setAttribute('aria-selected', String(i === 0)); tab.tabIndex = i ? -1 : 0; });
  const seen = new IntersectionObserver((entries) => {
    if (!entries[0].isIntersecting) return;
    seen.disconnect();
    const current = tabs.findIndex((tab) => tab.getAttribute('aria-selected') === 'true');
    open(current);
  }, { rootMargin: '0px 0px -15% 0px' });
  seen.observe(bench);
})();
