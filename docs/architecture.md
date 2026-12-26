# Architecture

Last updated: 17 December 2026

## System overview

The project is a static multi-page website hosted by GitHub Pages. No application server or database is required.

```mermaid
flowchart TD
    A[Browser] --> B[GitHub Pages]
    B --> C[Homepage index.html]
    B --> D[About page]
    B --> E[Projects page]
    B --> F[SONGOLI page]
    C --> G[styles.css]
    C --> H[script.js]
    C --> I[intro.js]
    C --> J[cursor-trail.js]
    C --> K[assets]
    C --> L[GSAP CDN]
    C --> M[Lenis CDN]
    C --> N[FormSubmit]
```

## Repository layout

```text
.
├── index.html
├── styles.css
├── script.js
├── intro.js
├── cursor-trail.js
├── CNAME
├── robots.txt
├── sitemap.xml
├── assets/
├── about/index.html
├── projects/index.html
├── songoli/index.html
└── docs/
```

## Page hierarchy

- `/` — long-form homepage
- `/about/` — biography and experience
- `/projects/` — concept and portfolio index
- `/songoli/` — organization relationship and direction
- `/docs/` — this documentation website

Supporting pages use `../styles.css` because they live in subdirectories. The homepage uses root-relative and relative assets depending on the section.

## Runtime flow

1. The browser loads the HTML document.
2. Shared CSS establishes layout, colors, typography, and responsive rules.
3. Optional GSAP, ScrollTrigger, and Lenis scripts load from CDNs.
4. `script.js` initializes navigation, scroll effects, counters, and motion.
5. `intro.js` renders the optional portrait transition.
6. `theme.js` handles day and night, and `workbench.js` builds the skill demos, `hero.js` runs the sky in the hero (styles in `hero.css`), and `showcase.js` runs the project stage.
7. `cursor-trail.js` adds the pointer trail only for fine-pointer, non-reduced-motion devices.
8. The contact form submits to FormSubmit outside the repository.

If GSAP or Lenis is unavailable, the page removes the enhanced loader behavior and remains readable.
