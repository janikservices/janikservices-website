# Janik Services Ltd. — janikservices.com

Static marketing website for **Janik Services Ltd.** Pure HTML, CSS and vanilla JavaScript. There is **no build step**: the repository root is the website.

```
janik-website/
├── index.html              Single-page site: Hero, Services, Fleet & Safety, Service Area, About, Quote/Contact
├── 404.html                Not-found page
├── robots.txt              Points to https://janikservices.com/sitemap.xml
├── sitemap.xml
├── favicon.ico
├── _headers                Cache & security headers (Cloudflare Pages)
├── vercel.json             Clean URLs & headers (Vercel)
└── assets/
    ├── favicon-32.png, apple-touch-icon.png   (yellow smiley face)
    ├── css/styles.css
    ├── js/main.js          Mobile nav, active-section highlight, quote form handling
    ├── fonts/              Self-hosted Inter + Barlow Condensed (SIL Open Font License)
    └── images/             Photos from the existing janikservices.ca site, resized and compressed (WebP + JPG)
```

## Preview locally

```bash
cd janik-website
python3 -m http.server 8080
# open http://localhost:8080
```

## Push to GitHub

```bash
cd janik-website
git init
git add .
git commit -m "Janik Services Ltd. website"
git branch -M main
git remote add origin https://github.com/<your-account>/<repo-name>.git
git push -u origin main
```

## Deploy to Cloudflare Pages

1. Cloudflare dashboard → **Workers & Pages** → **Create** → **Pages** → **Connect to Git** and pick the repo.
2. Build settings:
   - Framework preset: **None**
   - Build command: *(leave empty)*
   - Build output directory: `/` (or leave empty if the site is at the repo root; if this folder lives in a subfolder of the repo, set the root directory to that folder)
3. **Save and Deploy**. You'll get a `<project>.pages.dev` URL.
4. Custom domain: Pages project → **Custom domains** → **Set up a custom domain** → enter `janikservices.ca`, then add `www.janikservices.ca`.
   - If the domain's DNS is already on Cloudflare, the records are added automatically.
   - If DNS is elsewhere (e.g. the current registrar), either move the domain's nameservers to Cloudflare, or add a CNAME for `www` pointing to `<project>.pages.dev`. For the bare `janikservices.ca`, use the registrar's ALIAS/ANAME support or move DNS to Cloudflare.
   - Only switch DNS after the new site has been reviewed on the `pages.dev` URL, and don't touch email (MX) records.

## Deploy to Vercel

1. vercel.com → **Add New… → Project** → import the GitHub repo.
2. Framework preset: **Other**. Build command: *(empty)*. Output directory: *(empty / root)*.
3. **Deploy**.
4. Project → **Settings → Domains** → add `janikservices.ca` and `www.janikservices.ca`, then create the DNS records Vercel shows (usually an `A` record `@` → `76.76.21.21` and a `CNAME` `www` → `cname.vercel-dns.com`; use whatever Vercel displays).

## Quote form wiring

The form (`#quote` in `index.html`) currently has **no backend**. On submit, `assets/js/main.js` checks the required fields (name, phone, address/site location) and opens the visitor's email app with a pre-filled message to **Janikservices@gmail.com** (a `mailto:` fallback). Visitors without a mail app can still call 1-250-699-1847 or use the email link.

To send submissions straight to an inbox instead:

**Formspree**
1. Create a form at formspree.io that delivers to the Janik inbox and copy its form ID.
2. In `index.html`, change the form tag to:
   ```html
   <form class="form" id="quote" action="https://formspree.io/f/YOUR_FORM_ID" method="POST" data-endpoint="formspree" novalidate>
   ```

**Cloudflare Pages Function / Worker** (or any JSON endpoint)
1. Add an endpoint such as `/api/quote` that accepts a JSON POST (`name, company, phone, email, service, location, details`) and emails it (e.g. via an email API).
2. Set `action="/api/quote" method="POST" data-endpoint="ajax"`.

A hidden honeypot field (`_gotcha`) is included to discourage bots.

## Tracking (assets/js/tracking.js)

Inactive until IDs are filled in at the top of `assets/js/tracking.js` (`CONFIG`): GA4 `gaMeasurementId` (G-…), Google Ads `adsId` (AW-…) and optional per-conversion `adsLabels`. Load any page with `?jtdebug=1` to see events in the browser console.

Events sent: `click_to_call` (params `phone_line` = industrial | septic, `link_location`), `generate_lead` (quote form accepted by the form backend), `quote_form_mailto_open` (mailto fallback only, not a conversion), `septic_popup_view`, `septic_popup_yes`, `septic_popup_no`, `septic_popup_dismiss`, `septic_popup_form_click`, `septic_email_click` (taps on the "Email About Septic Pumping" mailto buttons in the Residential Septic card and popup; optional Ads label `septic_email`), `click_to_email` (other mailto links). Septic popup call taps are `click_to_call` with `link_location: septic_popup`.

## Content notes

- Contact details, services and service areas come from the previous Wix site janikservices.ca (phone 1-250-699-1847, email Janikservices@gmail.com; Vanderhoof, Fraser Lake, Fort St. James, Burns Lake, Houston, Smithers, Dease Lake, Prince George).
- The potable truck-and-trailer capacity (24–28 m³) and the safety program terms (Safe Work Procedures, JHA, FLHA) come from the business owner, not the old website.
- Photos of trucks that carry older company lettering were intentionally left out and removed from `assets/images/`.
- The logo in the header and footer, and the favicon, is the yellow smiley face from the Janik Services quote templates (assets/images/janik-logo-smiley.png / .webp, transparent background).

## Brand colours

The palette follows the Janik Services quote templates: **red `#B42C1A`** (the "Janik Services" wordmark colour in the Nov 2026 Word quote template) with white, plus white and light neutral gray (`#F5F5F4`) surfaces and true neutral charcoal (`#171717`) for the top bar and footer. Hover/dark red is `#8E2214`. Asset paths are relative so the site works both at a domain root and on a GitHub Pages project URL.
