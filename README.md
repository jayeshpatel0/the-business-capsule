# The Business Capsule

A responsive, English-language business news and editorial website built with React + Vite and a Netlify serverless RSS aggregator.

## Features
- Responsive editorial homepage using the supplied brand logo.
- Live news endpoint aggregates RSS feeds for Indian business, startups, technology, markets, marketing and public policy.
- Automatic refresh every five minutes, manual refresh, category filters, and keyword search.
- Story cards link to the original publisher; source attribution is displayed.
- Netlify-ready build and function configuration.

## Run locally

```bash
npm install
npm run dev
```

The Vite preview does not execute Netlify Functions. To test live RSS locally, use:

```bash
npx netlify-cli dev
```

Then open the local URL printed by Netlify CLI. The news endpoint is `/.netlify/functions/news`.

## Deploy to Netlify

1. Upload this project to a GitHub repository.
2. In Netlify, choose **Add new site → Import an existing project** and connect the repository.
3. Build command: `npm run build`
4. Publish directory: `dist`
5. Functions directory: `netlify/functions` (already configured in `netlify.toml`).
6. Deploy. No API key or environment variable is required for the included public RSS feeds.

## News and attribution
The function reads public RSS feeds, displays short summaries and links readers to the original publisher. Headlines, reporting and publisher content remain the property of their respective publishers. RSS availability and terms can change; check each publisher's current feed terms before commercial reuse. The site is not affiliated with Google News or the publishers listed in the news feed.

## Customize
- Brand image: `public/logo.webp`
- Main UI: `src/main.jsx`
- Styling: `src/styles.css`
- News feeds and category mapping: `netlify/functions/news.mjs`
- Site metadata: `index.html`
