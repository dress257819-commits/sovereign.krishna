# SEO infrastructure

Last updated: 17 December 2026

## Implemented metadata

The homepage and supporting pages contain canonical URLs, descriptions, robots directives, Open Graph metadata, and Twitter Card metadata.

```html
<link rel="canonical" href="https://krishnabhattarai.name.np/">
<meta name="description" content="Discover the official website of Sovereign Krishna...">
<meta name="robots" content="index, follow, max-image-preview:large">
```

## Structured data

The homepage JSON-LD graph connects:

- A `Person` entity for Krishna Bhattarai
- An `Organization` entity for SONGOLI
- A `WebSite` entity
- A `ProfilePage` entity

The `/about/` page adds a `WebPage` and `BreadcrumbList`. `/projects/` uses `CollectionPage` and `/songoli/` uses `Organization` and `WebPage`.

## Sitemap and robots

`robots.txt` permits crawling and declares:

```text
Sitemap: https://krishnabhattarai.name.np/sitemap.xml
```

`sitemap.xml` lists `/`, `/about/`, `/projects/`, and `/songoli/` with the last-modified date.

## Search Console

Add both the domain and URL-prefix properties if needed, verify ownership, submit the sitemap, and inspect public URLs after deployment.

Do not interpret sitemap submission or URL Inspection as a guarantee of crawling or ranking.

## Maintenance checklist

- Preserve the production canonical host.
- Match page titles and descriptions to visible content.
- Keep JSON-LD entities and URLs synchronized.
- Update `sitemap.xml` when public pages are added or removed.
- Replace placeholder project copy only when verified.
- Check social previews after changing metadata or the portrait.
- Review Core Web Vitals in Search Console after CDN or asset changes.
