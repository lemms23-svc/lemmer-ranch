# Lemmer Ranch Website

Official website for **Lemmer Ranch** (Edgar, WI) — featuring our foundation Texas Longhorn breeding program launching Summer 2027.

**Live Site:** https://lemms23-svc.github.io/lemmer-ranch/

## Brand Colors
- **Primary Forest Green:** `#1f4d36`
- **Dark Forest Green:** `#143524`
- **Accent Green:** `#2d6a4f`
- **Tan Band:** `#b5a389`
- **Cream Background:** `#f7f3ed`

## Key Files
- `index.html` — Page shell, navigation structure, and favicon links (`images/Lemmer%20Ranch%20Favicon.png`).
- `styles.css` — Forest-green theme, hero banner overlay, card grid, pedigree table, and responsive layout.
- `app.js` — Hash-based page routing, `heroSlides` banner images, contact form, and safely rendered cattle data.
- `cattle.json` — Herd data and pedigrees displayed across the site.
- `images/` — Logos, favicon, hero pasture photos, and cattle photography.

## Common Updates
- **Swap Hero Banner Photo:** Place the new photo in `images/` (no spaces in filename recommended) and update the `heroSlides` array near the top of `app.js`.
- **Update Cattle Listings:** Edit `cattle.json` and push to GitHub. The public Cattle Data Helper can format a JSON snippet, but does not save or publish it.
- **Contact Form:** Currently uses FormSubmit (`lemmerranch@gmail.com`). Can be swapped to Formspree if needed.
- **Contact Confirmation:** FormSubmit redirects to the Contact Us page with a one-time success message after submission.
- **Email Forwarding:** `lemmerranch@gmail.com` forwards incoming mail to `lemms23@gmail.com`.

## Notes
- Currently using a temporary placeholder pasture hero image until Spring 2027 photography is available.
- After pushing changes to GitHub Pages, wait ~30–60 seconds and hard-refresh (`Ctrl + Shift + R`) to clear browser cache.
