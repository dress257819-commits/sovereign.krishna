# Design system

Last updated: 17 December 2026

## Visual direction

The portfolio uses an editorial, high-contrast art direction: warm paper, near-black surfaces, red-orange accents, oversized typography, thin rules, and generous whitespace.

## Core CSS variables

The primary tokens are declared at the top of `styles.css`:

```css
:root {
  --paper: #f2f0eb;
  --paper-2: #e8e5de;
  --card: #fbfaf7;
  --ink: #121212;
  --ink-2: #3d3b38;
  --muted: #6d6963;
  --accent: #e2401c;
  --dark: #111110;
  --font: "Schibsted Grotesk", system-ui, sans-serif;
  --gutter: clamp(16px, 3.2vw, 48px);
}
```

## Day, night and dark sections

`<html data-theme="day|night">` swaps the tokens. An inline script in each page head picks night between 18:00 and 06:00 Nepal time unless the visitor has used the toggle. Sections with the `.dark` class re-map the same tokens, so components only use `--paper`, `--ink`, `--muted`, `--line` and `--accent`.

## Typography

Schibsted Grotesk is loaded from Google Fonts. The fallback stack is `system-ui`, `-apple-system`, and `Segoe UI`.

Headings use a strong weight, negative letter spacing, and compressed line height. Body copy uses 17px base text with 1.55 line height.

## Layout

- `--gutter` provides consistent responsive page spacing.
- Fixed navigation is 76px high.
- Most content sections use a `.wrap` container with side padding.
- Knowledge pages use dedicated `.knowledge-*` classes.
- The mobile layout switches navigation at approximately 820px.

## Components

Reusable classes include:

- `.pill` and `.roll` — rounded calls to action
- `.u-link` — animated underline links
- `.section-head` — section title and side description
- `.project-grid` — filterable project cards
- `.bench` and `.demo` — skills workbench
- `.path` and `.step` — journey entries and counter
- `.viewer` — project dialog
- `.service-card` and `.tray` — service brief
- `.deck` and `.testimonial-card` — testimonial cards
- `.contact-form` — FormSubmit fields

## Motion

Motion is intentionally optional. `script.js` detects `prefers-reduced-motion` and the presence of GSAP and ScrollTrigger. The cursor trail also checks fine-pointer capability and is skipped on touch and for reduced-motion users.
