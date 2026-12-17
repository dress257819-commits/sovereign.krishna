# Sovereign Krishna

Official personal portfolio of **Krishna Bhattarai**, a Nepal-based developer, designer, writer, and founder of SONGOLI.

**Live website:** https://krishnabhattarai.name.np

![Sovereign Krishna homepage](docs/assets/screenshots/homepage-desktop.png)

## Overview

This repository contains a dependency-free static portfolio. It uses semantic HTML, CSS, and vanilla JavaScript, with optional enhancement from GSAP, ScrollTrigger, Lenis, and a custom cinematic intro.

The site includes an editorial homepage, about and journey sections, learning and service summaries, filterable concept projects, testimonials, and a FormSubmit contact form. It also includes dedicated `/about/`, `/projects/`, and `/songoli/` pages.

## Features

- Responsive editorial layout and mobile navigation
- Session-controlled portrait intro
- GSAP and Lenis animations with reduced-motion support
- Custom cursor and cursor trail on fine-pointer devices
- Category filters for the project gallery
- Local-time display for Asia/Kathmandu
- Person, Organization, WebSite, ProfilePage, and Breadcrumb structured data
- Open Graph, Twitter Card, canonical, sitemap, and robots metadata
- FormSubmit contact submission
- Direct GitHub Pages deployment from the repository root

## Technology

| Technology | Use |
| --- | --- |
| HTML5 | Page structure and metadata |
| CSS | Visual system, layout, and responsive behavior |
| JavaScript | Interaction and optional animation orchestration |
| GSAP + ScrollTrigger | Scroll and reveal effects |
| Lenis | Smooth scrolling |
| FormSubmit | Contact form delivery |
| GitHub Pages | Static hosting |

## Repository structure

```text
.
├── index.html        # Homepage
├── styles.css        # Shared visual system
├── script.js         # Homepage interactions
├── intro.js          # Cinematic portrait intro
├── cursor-trail.js   # Fine-pointer cursor effect
├── about/            # Biography page
├── projects/         # Project index
├── songoli/          # SONGOLI page
├── assets/           # Images and icons
├── docs/             # Documentation website and source
├── CNAME             # Custom domain
├── robots.txt
└── sitemap.xml
```

## Run locally

No install step or build is required.

```bash
cd sovereign.krishna
python -m http.server 8000
```

Open `http://localhost:8000/`.

## Deploy

The repository is configured for direct GitHub Pages deployment from `main`:

1. Commit and push changes to `main`.
2. In **Settings → Pages**, select **Deploy from a branch**.
3. Choose `main` and `/(root)`.
4. Keep `CNAME` unchanged unless the custom domain is intentionally changed.

The custom domain is `krishnabhattarai.name.np`.

## SEO

The homepage and supporting pages contain canonical URLs, social metadata, semantic HTML, and JSON-LD. `sitemap.xml` lists the four public pages and `robots.txt` permits crawling and identifies the sitemap.

After deployment, verify indexing and external status in Google Search Console. This repository does not store Search Console credentials or validate live indexing history.

## Documentation

Visit the [documentation website](docs/index.html) for:

- [Getting started](docs/getting-started.md)
- [Architecture](docs/architecture.md)
- [Features](docs/features.md)
- [Design system](docs/design-system.md)
- [SEO](docs/seo.md)
- [Deployment](docs/deployment.md)
- [Maintenance](docs/maintenance.md)
- [Troubleshooting](docs/troubleshooting.md)
- [Changelog](docs/changelog.md)

## Contact

- Website: https://krishnabhattarai.name.np
- Email: sovereignkrishna111@gmail.com
- Location: Surunga, Jhapa, Nepal

Form submissions use FormSubmit. The destination email requires first-submission verification.
