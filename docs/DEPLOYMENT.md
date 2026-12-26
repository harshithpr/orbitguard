# Deployment Guide

The easiest public website path is:

```text
GitHub repository -> Vercel deployment
```

Use this link when the repo is ready:

```text
https://vercel.com/new
```

Vercel is the best first choice because it can import a GitHub repository and create automatic deployments when changes are pushed. OrbitGuard uses one Vercel serverless API router under `api/v1/` so the public site can serve weather, encyclopedia, catalog, and simulation endpoints without hitting the Hobby plan function limit.

Official docs:

- Vercel Git deployments: https://vercel.com/docs/git
- Vercel deployment methods: https://vercel.com/docs/deployments/deployment-methods
- Node.js: https://nodejs.org/en
- GitHub Pages: https://docs.github.com/en/pages/getting-started-with-github-pages/creating-a-github-pages-site

## Deploy On Vercel

The public project is designed for:

```text
Build Command: npm run build
Output Directory: dist
Install Command: npm install
```

Weather Ops works without private keys because it can use NOAA SWPC and Open-Meteo public feeds. If you later want OpenWeatherMap current-weather data, add this environment variable in Vercel:

```text
OPENWEATHER_API_KEY=your_key_here
```

The encyclopedia also works without private keys because it has a local educational generator. If you want Anthropic/Claude article generation on Vercel, add:

```text
ANTHROPIC_API_KEY=your_key_here
ANTHROPIC_MODEL=claude-sonnet-4-20250514
```

## GitHub Pages Alternative

GitHub Pages is best for static sites. OrbitGuard has API endpoints, so GitHub Pages can host the frontend only, not the API. Use Vercel, Render, Railway, or Fly.io if you want the public API too.

## Production domain: orbitguard.space

The canonical production URL is `https://orbitguard.space`. Metadata, generated tool pages, social image URLs, robots.txt and sitemap.xml use this origin. Analytics supports the custom domain and Vercel deployment hosts.

Complete the domain connection before publishing this migration:

1. In the existing OrbitGuard Vercel project's Settings → Domains, attach `orbitguard.space` to Production.
2. Attach `www.orbitguard.space` and redirect it permanently to `orbitguard.space`.
3. Use the exact DNS records Vercel recommends for this project. Preserve unrelated DNS records. Verify DNS and the HTTPS certificate before deploying.
4. Deploy this source with `npm run build` and output directory `dist`.
5. Once the new site is healthy, redirect the old production host `orbitguard.vercel.app` to `orbitguard.space`, preserving paths and query strings. Keep preview deployment URLs available. Do not enable this redirect before the new domain works.
6. Verify the new property in Google Search Console and submit `https://orbitguard.space/sitemap.xml`. The existing HTML verification file is preserved; check whether the new property requires a different verification method. Complete Change of Address if available for the existing property.

Check the homepage, all three tool routes, guides, `/api/v1/health`, sitemap, robots.txt, social image, and a missing page after deployment. Confirm old bookmarks still resolve. See [Vercel's custom domain guide](https://vercel.com/docs/domains/working-with-domains/add-a-domain).
