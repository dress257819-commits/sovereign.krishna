# Features

Last updated: 17 December 2026

## Homepage

The homepage is the primary portfolio view. It contains:

- Cinematic portrait loader
- Living-sky hero with a draggable sun that switches day and night
- Kathmandu local time
- About and personal details
- Animated work-area marquee
- Skill progress summary
- Learning and career journey
- Pinned 3D project stage
- Services and testimonial sections
- Social links and contact form

## Navigation

Desktop navigation provides anchor links and a link to `/about/`. At 820px and below, the navigation links and CTA are replaced by a Menu button. Opening the menu reveals mobile links and social links.

## Project stage

Each project is a list item in `#show`:

```html
<li class="piece" data-kind="app" data-parts="wallet" style="--a:#6d2fb5;--b:#1c0b36">
```

`showcase.js` pins the section and moves through the projects as the page scrolls. `data-parts` names three layers in `assets/work/` (`wallet-1.webp` to `wallet-3.webp`), `data-kind` picks phones or dashboard panels, and `--a` / `--b` set the backdrop. With reduced motion, or without GSAP, the same list is shown as a plain grid.

The repository explicitly identifies supplied project entries as concepts or placeholders. No live project URL or completed commercial claim is implied.

## Intro

`intro.js` creates the portrait reveal, ash, ember, and bat dissolve sequence on the canvas. `sessionStorage` prevents the intro replaying on repeated navigation in the same browser session.

The sequence has a 12-second safety timeout and skips itself for bots or reduced/unsupported animation states.

## Contact

The form posts directly to FormSubmit:

```html
<form action="https://formsubmit.co/kb@krishnabhattarai.com.np" method="POST">
```

The first real submission requires email verification on the destination address. FormSubmit is a third-party service and may change its setup or availability independently of this repository.
