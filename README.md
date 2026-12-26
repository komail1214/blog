# CleanSonicz — Next.js static site (GitHub + Vercel)

Static-export Next.js replica of cleansonicz.com, migrated off WordPress
(owner order 25 Dec 2026), modelled on the Outbaro setup
(`komail1214/subaru-blogs` → Vercel). All URLs, tool behaviour, design and
SEO data match the WordPress site; content lives in `lib/content.json`,
tool engine in `public/app.js` / `public/speaker-test.js`, design in
`app/globals.css`.

## Local development

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # static export into out/
```

## Deploy checklist (owner accounts — do not skip steps)

1. **GitHub**: create a new private repo (e.g. `komail1214/cleansonicz`),
   then push this folder:
   ```bash
   git init && git add -A && git commit -m "CleanSonicz static site"
   git branch -M main
   git remote add origin https://github.com/komail1214/cleansonicz.git
   git push -u origin main
   ```
2. **Vercel**: Import the repo (framework preset: Next.js, defaults are
   fine — `output: "export"` + `trailingSlash: true` are already set).
   Deploy and check the `*.vercel.app` preview URL thoroughly:
   tool sound on a real phone, every page, article images, FAQ accordions.
3. **Domain**: in Vercel → Project → Settings → Domains, add
   `cleansonicz.com` and `www.cleansonicz.com` (www redirects to apex via
   `vercel.json`). Vercel will show the DNS records it needs.
4. **DNS switch** (Hostinger hPanel → Domains → cleansonicz.com → DNS):
   - Point the apex `A` record and `www` `CNAME` to the values Vercel shows.
   - **KEEP the Google Search Console TXT record** — deleting it unverifies
     the GSC Domain property.
   - Keep MX/email records untouched if any exist.
   - Lower TTL to 300 a day before switching if possible.
5. **After propagation**: verify https://cleansonicz.com/ serves the new
   site, old guide URLs 301 to tool pages, `/sitemap.xml` loads; resubmit
   sitemap in GSC and request indexing for `/`, `/water-eject/`,
   `/speaker-test/`, `/iphone-speaker-cleaner/`.
6. **WordPress/Hostinger**: keep the old WordPress install untouched for at
   least 2–4 weeks as rollback. Only cancel/ignore hosting after rankings
   and traffic look stable on Vercel. Domain registration stays at
   Hostinger (expires 2027-12-12, auto-renew on) — only DNS records change.

## Publishing new articles

Add the post object to `posts` in `lib/content.json` (slug, title, date,
category, excerpt, featured image in `public/images/`, HTML body), create
`app/<slug>/page.tsx` by copying an existing article route, add the URL to
`app/sitemap.ts`, commit and push — Vercel deploys automatically.
