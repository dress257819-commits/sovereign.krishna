# Troubleshooting

Last updated: 17 December 2026

## The local site does not load

- Confirm the server is running.
- Open `http://localhost:8000/`, not a file URL.
- Verify that the server started in the repository root.
- Try another static server if Python is unavailable.

## Animation or smooth scrolling is missing

GSAP, ScrollTrigger, and Lenis load from CDNs. If a CDN is unavailable, enhanced behavior may stop. Core HTML and CSS should remain usable.

Check browser network errors and confirm no privacy extension blocks external scripts.

## The intro does not play

The intro is stored in `sessionStorage` under `sovereign-krishna-intro-played`. Clear session storage or open a fresh private browser session to test it.

Reduced-motion users and crawlers receive the no-intro path.

## The project filter is not working

Confirm that JavaScript loaded and that category names match `data-category` and `data-filter` values exactly. Clear browser cache if a stale `script.js` is running.

## Contact submissions fail

The form requires FormSubmit. Verify the first-submission confirmation email and check spam/junk. FormSubmit and destination configuration are external to GitHub Pages.

## GitHub Pages returns 404

- Confirm Pages is enabled.
- Confirm `main / (root)` is selected.
- Wait for deployment completion.
- Check for a branch or repository rename mismatch.

## Custom domain or HTTPS fails

Verify `CNAME`, DNS propagation, and GitHub's custom-domain settings. Never place credentials or secrets in DNS documentation or source files.
