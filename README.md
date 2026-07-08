# DEASA — Financing Guide

Internal reference site for the DEASA Auto Sales team: a searchable lender roster with filters, detailed profiles, and a glossary of terms.

This is a 100% static site (plain HTML/CSS/JS, no build step), so it can be published as-is on GitHub Pages, Vercel, Netlify, or any static host.

## ⚠️ Important note about the password

This site uses a **client-side** password lock (JavaScript in the browser). This is meant to keep casual visitors who stumble onto the URL out — **it is not real security**. Anyone with basic technical knowledge could view the content by inspecting the page source. Do not add customer information here (names, SSNs, addresses, real deal amounts) — only lender guidelines and operational notes, which is what it already contains.

**Default password:** `deasa2026`

### How to change the password

1. Open any browser and go to the developer console (F12 → "Console" tab).
2. Paste this, replacing `your-new-password` with the one you want:
   ```js
   crypto.subtle.digest('SHA-256', new TextEncoder().encode('your-new-password'))
     .then(b => console.log(Array.from(new Uint8Array(b)).map(x => x.toString(16).padStart(2,'0')).join('')))
   ```
3. Copy the result (a long string of letters and numbers).
4. Open `assets/app.js` and replace the value of `PASSWORD_HASH` with that result.
5. Save, push the change (`git add`, `git commit`, `git push`), and the site updates automatically.

## Publishing on GitHub Pages

1. Create a new GitHub repository (can be private).
2. Push these files:
   ```bash
   cd deasa-financing-guide
   git init
   git add .
   git commit -m "Initial financing guide site"
   git branch -M main
   git remote add origin https://github.com/YOUR-USERNAME/YOUR-REPO.git
   git push -u origin main
   ```
3. On GitHub: go to **Settings → Pages**.
4. Under "Source", select the `main` branch and the `/ (root)` folder.
5. Save. Within a couple minutes, your site will be live at `https://YOUR-USERNAME.github.io/YOUR-REPO/`.

Note: if the repository is private, free GitHub Pages won't work (requires a paid plan for Pages on private repos). If you need real privacy, use Vercel (below) with project-level access protection, or keep the repo public and rely only on the site's password lock for casual internal use.

## Publishing on Vercel

1. Go to [vercel.com](https://vercel.com) and sign in (you can use your GitHub account).
2. Click **Add New → Project**.
3. Import the same GitHub repository you just created.
4. Vercel auto-detects it's a static site — no configuration needed (the "Other" framework preset is fine).
5. Click **Deploy**. In under a minute you'll have a URL like `your-repo.vercel.app`.

### Extra protection on Vercel (optional, more secure)

If you have a paid Vercel plan (Pro), you can enable **Password Protection** from the project dashboard (Settings → Deployment Protection) — this is real server-side protection, unlike this site's JavaScript lock. Recommended if you plan to include more sensitive information in the future.

## Project structure

```
deasa-financing-guide/
├── index.html          → page structure and the login gate
├── assets/
│   ├── style.css         → all styling
│   ├── app.js              → logic: login, routing, filters, rendering
│   └── data.js              → the 12 lenders' data and the glossary
└── README.md
```

## How to add a new lender

Open `assets/data.js` and add a new object to the `LENDERS` array, following the same format as the others (copy an existing one as a template). You don't need to touch `app.js` or `index.html` — the site updates automatically from the data.

## How to add a glossary term

Same as above, but in the `GLOSSARY` array inside `assets/data.js`.
