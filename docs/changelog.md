# Changelog

All documented changes are based on repository history and the current implementation.

## Unreleased

- Added structured documentation website and repository documentation.
- Added a day and night theme that follows the time in Jhapa, with a remembered manual toggle (`theme.js`).
- Turned the skills list into a workbench with six small working demos (`workbench.js`).
- Rebuilt the journey, project gallery and viewer, service brief, testimonials and contact sections.
- Rebuilt Selected work as a pinned 3D stage (`showcase.js`) with phones and panels cut out of the project images in `assets/work/`; reduced-motion visitors get a plain grid.
- Removed the books from the homepage and the Projects page.
- Rebuilt the hero as a natural sky (`hero.css`, `hero.js`): a draggable sun sets the hour in Jhapa, and the sky and site theme follow it.
- The hero name rises once on load and then stays still.
- Rebuilt the loader as a shorter sequence with a progress line and a lifting curtain.
- Made the pointer trail and scrolling lighter: one canvas that sleeps, measured positions, and animations that pause out of view.
- Reworked the hero and work section for small phones and landscape screens.
- Rewrote `styles.css` as one token-based system and removed unused rules.
- Added compressed WebP versions of the large images; the originals are kept in `assets/`.
- Fixed links to homepage sections from other pages, and navigation contrast over dark sections.
- Labelled product screens as references.

## 1.0.0

- Published the portfolio homepage and shared visual system.
- Added `/about/`, `/projects/`, and `/songoli/` pages.
- Added GSAP, Lenis, intro, cursor trail, project filtering, and contact form behavior.
- Added structured SEO metadata, sitemap, robots configuration, and custom CNAME.
- Updated content for Krishna Bhattarai and Sovereign Krishna.
