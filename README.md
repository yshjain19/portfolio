# Yash Jain — Personal Developer Portfolio

A clean, minimal developer portfolio inspired by [priyazsh.github.io](https://priyazsh.github.io/).  
Built with **React + Vite**, vanilla CSS, and Lucide icons.

## 🚀 Running Locally

```bash
# Install dependencies
npm install

# Start the dev server (opens at http://localhost:5173)
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

## Automatic project gallery

The first six entries in `CURATED` in `src/data/config.js` are always featured under **All**. **Show More** reveals new projects first, followed by the remaining curated cards.

[Sync GitHub projects](https://github.com/yshjain19/portfolio/actions/workflows/sync-projects.yml) checks public, non-fork repositories owned by `yshjain19` hourly at minute 23 UTC. Use **Run workflow** for an earlier check. Scheduled runs can be delayed.

- Add a description, topics and an HTTPS website to the repository’s **About** section. The workflow also recognises GitHub Pages.
- The browser captures the website or, if unavailable, the GitHub repository. A text preview appears if neither loads. Failed captures are retried on later runs.
- The workflow caches successful screenshots until the destination URL changes. It commits changes to `src/data/github.json` and `public/github/` on main, which triggers the portfolio deployment. Pull before editing locally.
- Automatically added cards disappear from the current gallery when the source repository becomes private or is removed. Earlier public commits retain the old data and images. Curated cards are maintained separately.
- To feature a discovered project, add its details to `CURATED` with its numeric `githubId` and a permanent thumbnail outside `public/github/`. The workflow skips curated repositories.

Run `node --test scripts/discover.test.mjs` to check filtering and ordering.

## Appearance

The default graphite theme includes an interactive wireframe and silver highlights. The theme button saves the visitor’s choice under `yj-graphite-theme`. Reduced motion disables the spinning canvas and card tilt.

## 📦 Deployment

### Vercel (Recommended — zero config)
1. Push the project to a GitHub repository
2. Go to [vercel.com](https://vercel.com) → Import project → Select repo
3. Vite is auto-detected. Click **Deploy**

### GitHub Pages
1. Add `base` to `vite.config.js`:
   ```js
   export default defineConfig({
     plugins: [react()],
     base: '/YOUR_REPO_NAME/',   // e.g. '/Yash_port/'
   })
   ```
2. Run `npm run build`
3. Deploy the `dist/` folder via GitHub Pages (branch: `gh-pages`)
   ```bash
   npm install -D gh-pages
   # Add to package.json scripts:
   # "deploy": "gh-pages -d dist"
   npm run build && npm run deploy
   ```

## ♿ Accessibility

- Semantic HTML structure with `<main>`, `<header>`, `<footer>`, `<nav>`, `<section>`, `<article>`
- All interactive elements have `aria-label` and keyboard focus states
- `prefers-reduced-motion` respected — animations disabled for users who prefer it
- All images have descriptive `alt` text

## Contact form and owner dashboard

The public form sends enquiries to a separate Neon Function. The portfolio and [owner inbox](https://yashjain.urbackend.in/admin/) are static pages deployed from this repository. Visitors need no account. Each new enquiry queues a private notification for the owner and a separate confirmation for the visitor. Personal replies open a Gmail draft for review.

The owner signs in with a high-entropy key. Keep it in a password manager. The browser keeps an eight-hour session in the current tab. Signing out revokes that session. The database stores enquiries until the owner deletes them.

- Run `node --test scripts/*.test.mjs` for project discovery and enquiry validation tests.
- To provision the backend, use a dedicated PostgreSQL database. Set `DATABASE_URL` in a private shell and run `node api/init.mjs` to apply the schema.
- Deploy `api/inbox.mjs` separately as the Neon Function named `inbox`. Set its secret `ADMIN_KEY_HASH` to the lowercase SHA-256 hex digest of a random 32-byte base64url owner key, hashing the exact key text without a newline. Never put a raw key or database URL in client code, Git or a Vite environment variable.
- To rotate a lost key, generate a new one and redeploy with its digest. Existing sessions then stop working. If the domain changes, update the permitted origin in the function. If the function URL changes, update `src/utils/inbox.js` and the admin page’s content security policy.


### Automatic mail

The database insert trigger queues the owner notification and visitor receipt in the same transaction as the enquiry. Existing enquiries are not emailed on deployment. The inbox function calls urBackend in the background. Set the private Neon Function secret `PORTFOLIO_MAIL_KEY` to the approved urBackend key and keep `ADMIN_KEY_HASH` in place. The shared urBackend project sets the sender address and monthly quota. Each new enquiry uses two sends. The API sets a different Reply-To address on each message. Never put the key in a Vite variable.

The Neon schedule `portfolio-mail` calls `/retry` at minute 17 of each hour. Rejected temporary requests can be attempted up to five times. Accepted means the provider acknowledged the request, not that the recipient opened it. If a response was lost, the inbox shows Unconfirmed to avoid blindly resending an email that may have arrived. Check the provider before resending manually.

Use the reference from the email to search the dashboard. Deleting an enquiry removes its queued jobs and status history. It cannot recall messages already in transit.
