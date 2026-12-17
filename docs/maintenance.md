# Maintenance

Last updated: 17 December 2026

## Update guide

Review content, behavior, design, SEO, and deployment together whenever a public change is made.

### Content

Update visible text directly in the relevant HTML file. Update matching metadata and JSON-LD when identity or page descriptions change.

### Images

- Keep original assets in `assets/`
- Use descriptive filenames
- Set dimensions when known
- Use `loading="lazy"` for below-the-fold images
- Keep the homepage portrait optimized and version-consistent
- Replace documentation screenshots after major visual changes

### Scripts

Check `script.js`, `intro.js`, and `cursor-trail.js` after animation changes. Preserve reduced-motion and no-CDN fallbacks.

### SEO

Update canonical URLs, social metadata, JSON-LD, `robots.txt`, and `sitemap.xml` only after verifying the final public URLs.

## Documentation checklist

Before merging documentation updates:

- Confirm every claimed feature exists
- Replace outdated commands and versions
- Verify relative links
- Verify screenshot paths
- Verify Mermaid syntax
- Test desktop and mobile layouts
- Check Search Console facts without inventing live metrics
- Check for secrets or private credentials

## Screenshots

Real screenshots live in `docs/assets/screenshots/`. Capture with a clean session, no browser chrome, and a stable viewport.

Recommended names:

- `homepage-desktop.png`
- `homepage-mobile.png`
- `navigation-mobile.png`
- `projects-desktop.png`
- `about-desktop.png`
- `songoli-desktop.png`
