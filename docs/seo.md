# SEO infrastructure

Last updated: 26 December 2026

## Implemented metadata

The homepage and supporting pages contain canonical URLs, descriptions, robots directives, Open Graph metadata, and Twitter Card metadata.

```html
<link rel="canonical" href="https://krishnabhattarai.name.np/">
<meta name="description" content="Official website of Krishna Bhattarai (Sovereign Krishna)...">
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

## Google Search Console setup

Complete these steps in the Google account that should own the site:

1. Open [Google Search Console](https://search.google.com/search-console/) and choose **Add property**.
2. Add a **Domain** property for `krishnabhattarai.name.np`. Copy Google's TXT verification value and add it to the domain's DNS records with the DNS provider. Leave the record in place after verification. If DNS access is unavailable, add a **URL-prefix** property for `https://krishnabhattarai.name.np/` and use one of Google's offered verification methods instead.
3. After verification, open **Sitemaps**, submit `https://krishnabhattarai.name.np/sitemap.xml`, and check that its status becomes **Success**.
4. Use **URL Inspection** on the homepage and `/about/`. Check the live test for crawl/indexing blocks, then select **Request indexing** for the homepage and important pages.
5. Check **Pages** for indexing exclusions and **Performance** after data starts appearing. Recheck `site:krishnabhattarai.name.np` in Google after a few weeks.

Verification, sitemap submission, and indexing requests do not guarantee indexing or a particular ranking. Search engines choose whether and when to index pages; ranking depends on many factors and may take weeks or months to change.

## Build identity and authority

- Keep the same public name, `Krishna Bhattarai`, and brand name, `Sovereign Krishna`, on the site and profiles you control.
- Add the website URL to your GitHub profile and other genuine public profiles; link those profiles back to this site. The homepage and biography structured data identify the matching GitHub profile as `sameAs`.
- Make your GitHub profile useful to visitors: add a short bio, website link, profile README, and public repositories with clear descriptions and project documentation. Only publish work and claims that are accurate.
- Replace project placeholders with real project names, your role, tools, screenshots, and a short explanation of the problem and outcome. Publish original, useful articles or case studies when you have expertise to share.
- Earn relevant mentions and links naturally through real projects, communities, collaborators, and professional profiles. Do not buy links or stuff pages with repeated search terms.

## Maintenance checklist

- Preserve the production canonical host.
- Match page titles and descriptions to visible content.
- Keep JSON-LD entities and URLs synchronized.
- Update `sitemap.xml` when public pages are added or removed.
- Replace placeholder project copy only when verified.
- Keep your public profile links accurate and reciprocal.
- Check social previews after changing metadata or the portrait.
- Review Core Web Vitals in Search Console after CDN or asset changes.
