# GitHub Pages

The [Portfolio workflow](../.github/workflows/portfolio.yml) runs the dependency audit, site checks, and Chromium tests on pushes and pull requests. Publication requires a manual run on `main`.

## Configure the site URL

The build reads `GITHUB_REPOSITORY` in GitHub Actions. A user site uses the domain root. A project site uses the repository name as its path.

For a custom domain, set the repository variable `SITE_URL` to the full public URL, including the path. To check a local build with the same settings, run the following command.

```sh
SITE_URL=https://example.org/portfolio/ npm run check
```

The build adds the canonical URL and Open Graph URL to `dist/index.html`. Use `BASE_PATH=/portfolio/ npm run build` to set only the path locally.

## Publish

1. Select **GitHub Actions** as the source in **Settings → Pages**.
2. Open **Actions → Portfolio → Run workflow**.
3. Select `main`, enable **Publish to GitHub Pages after checks**, and run the workflow.

After deployment, open a missing nested path such as `missing/page` under the site URL. Check that the server returns HTTP 404 and the Home link opens the portfolio. Opening `dist/404.html` directly only checks the page layout.
