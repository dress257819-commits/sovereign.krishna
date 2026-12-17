# Features

Last updated: 17 December 2026

## Homepage

The homepage is the primary portfolio view. It contains:

- Cinematic portrait loader
- Editorial name hero
- Kathmandu local time
- About and personal details
- Animated work-area marquee
- Skill progress summary
- Learning and career journey
- Project gallery with category filters
- Services and testimonial sections
- Social links and contact form

## Navigation

Desktop navigation provides anchor links and a link to `/about/`. At 820px and below, the navigation links and CTA are replaced by a Menu button. Opening the menu reveals mobile links and social links.

## Project gallery

The project section uses data attributes:

```html
<article class="project-tile" data-category="App">
```

Buttons use `data-filter="All"`, `App`, `Product`, or `Books`. The script toggles the `hidden` attribute and reapplies ScrollTrigger where needed.

The repository explicitly identifies supplied project entries as concepts or placeholders. No live project URL or completed commercial claim is implied.

## Intro

`intro.js` creates the portrait reveal, ash, ember, and bat dissolve sequence on the canvas. `sessionStorage` prevents the intro replaying on repeated navigation in the same browser session.

The sequence has a 12-second safety timeout and skips itself for bots or reduced/unsupported animation states.

## Contact

The form posts directly to FormSubmit:

```html
<form action="https://formsubmit.co/sovereignkrishna111@gmail.com" method="POST">
```

The first real submission requires email verification on the destination address. FormSubmit is a third-party service and may change its setup or availability independently of this repository.
