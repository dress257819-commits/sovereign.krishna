# Deployment

Last updated: 17 December 2026

## Hosting model

The site is deployed directly from the repository root by GitHub Pages. There is no static-site build output or package script.

## GitHub Pages setup

1. Push the repository to `main`.
2. Open **Settings → Pages**.
3. Choose **Deploy from a branch**.
4. Select `main` and `/(root)`.
5. Save and wait for GitHub to publish.

The repository's project URL may be `https://<owner>.github.io/<repository>/`, while the custom domain should use `https://krishnabhattarai.name.np/`.

## Custom domain

`CNAME` contains:

```text
krishnabhattarai.name.np
```

Configure the custom domain in GitHub Pages and point DNS to GitHub Pages according to GitHub's current instructions. GitHub recommends HTTPS after DNS validation.

Do not expose private DNS credentials or account secrets in the repository.

## Release process

```bash
git pull --rebase
# edit and test locally
git add .
git commit -m "Update portfolio"
git push origin main
```

## Rollback

Use GitHub's deployment history or revert a commit. Avoid destructive reset commands on a shared worktree.

```bash
git revert <commit-sha>
git push origin main
```

## Troubleshooting

- `404`: verify that Pages is enabled from `main / (root)`.
- Custom-domain error: verify `CNAME` and DNS records.
- HTTPS unavailable: wait for DNS/HTTPS provisioning.
- Relative assets fail: inspect the path relative to the page.
- CDN enhancement missing: check network availability; core HTML/CSS should remain usable.
