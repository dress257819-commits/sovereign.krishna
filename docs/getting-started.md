# Getting started

Last updated: 17 December 2026

This repository is a static website. It has no package manifest, build step, or framework-generated output.

## Prerequisites

- Git
- A browser
- Python 3 or another static file server
- Optional: VS Code Live Server

## Clone and run

```bash
git clone https://github.com/dress257819-commits/sovereign.krishna.git
cd sovereign.krishna
python -m http.server 8000
```

Open `http://localhost:8000/`.

To stop the server, press `Ctrl+C`.

## Repository entry points

| Path | Purpose |
| --- | --- |
| `/index.html` | Main portfolio homepage |
| `/styles.css` | Shared visual styles |
| `/script.js` | Homepage interactions and animations |
| `/hero.css`, `/hero.js` | Homepage hero: sky, sun slider, name and portrait |
| `/showcase.js` | Selected work stage and project viewer |
| `/intro.js` | Cinematic loader and reveal sequence |
| `/cursor-trail.js` | Fine-pointer cursor trail |
| `/about/` | Public biography |
| `/projects/` | Project index |
| `/songoli/` | SONGOLI organization page |
| `/assets/` | Images and icons |

## Editing workflow

1. Start the local server.
2. Edit HTML, CSS, or JavaScript.
3. Refresh the browser.
4. Test desktop and mobile widths.
5. Verify the updated URLs and screenshot paths.
6. Commit and push to `main`.

There is no generated cache or build directory. Change the relevant file directly.
