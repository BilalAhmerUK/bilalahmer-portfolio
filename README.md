# bilalahmer.com — portfolio of Bilal Ahmer

Static site (HTML + CSS + vanilla JS, no build step). Deploys to Vercel as-is.

## Deploy to Vercel
1. Push this folder to a GitHub repo (e.g. `BilalAhmerCS/portfolio`).
2. Vercel → your existing project **bilalahmer-iota** → Settings → Git → connect that repo
   (or Add New → Project → import the repo). Framework preset: **Other**. No build command, output dir = root.
3. Every push to `main` redeploys.

No GitHub? Install the CLI and run from this folder: `npm i -g vercel` then `vercel --prod`.

## Connect bilalahmer.com
1. Vercel project → Settings → Domains → add `bilalahmer.com` and `www.bilalahmer.com`.
2. At your domain registrar, set the DNS records Vercel shows (usually `A @ 76.76.21.21` and `CNAME www cname.vercel-dns.com`).
3. Set `bilalahmer.com` as primary and let `www` + the `.vercel.app` URL redirect to it.
4. Switch the SEO URLs to the new domain, then push:
   `bash scripts/set-domain.sh https://bilalahmer.com`

## Get on Google
1. https://search.google.com/search-console → Add property → Domain → `bilalahmer.com` → add the TXT record it gives you at your registrar.
2. Sitemaps → submit `https://bilalahmer.com/sitemap.xml`.
3. URL Inspection → paste `https://bilalahmer.com/` → Request indexing.
4. Put `bilalahmer.com` on LinkedIn (Contact info + Featured), GitHub profile, Topmate and Upwork. These backlinks are what makes a name search rank fast.
5. Optional: Bing Webmaster Tools → import from Search Console.

## Edit content
- Text lives in `index.html` (pre-rendered for SEO). Demos, terminal, game, map pins and secrets live in `app.js`.
- Service prices: search `from $` in `index.html` and `app.js`.
- Replace `assets/Bilal_Ahmer_Resume.pdf` to update the resume.
