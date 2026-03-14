# Konbini — Found Things Journal

A PWA journal for things you notice. Built with Vite + React + TypeScript.

---

## Project Structure

```
konbini-app/
├── public/
│   └── icons/          # App icons (192px, 512px)
├── src/
│   ├── components/
│   │   ├── Barcode.tsx     # SVG barcode generator
│   │   ├── EntryCard.tsx   # Single journal entry
│   │   ├── Feed.tsx        # Scrollable entry list + footer tally
│   │   └── Header.tsx      # Store header + input + search
│   ├── hooks/
│   │   └── useEntries.ts   # IndexedDB persistence (via idb)
│   ├── types/
│   │   └── entry.ts        # TypeScript types + constants
│   ├── App.tsx             # Root component, state lives here
│   └── main.tsx            # Entry point
├── index.html
├── vite.config.ts          # Vite + PWA plugin (Workbox)
├── tsconfig.json
└── package.json
```

---

## Step 1 — Install dependencies

```bash
npm install
```

## Step 2 — Run locally

```bash
npm run dev
```

Open http://localhost:5173 in your browser.

---

## Step 3 — Push to GitHub

```bash
git init
git add .
git commit -m "init: konbini journal"
```

Go to github.com → New repository → name it `konbini-journal` → create it (no README).

Then run the commands GitHub shows you, which will look like:

```bash
git remote add origin https://github.com/YOUR_USERNAME/konbini-journal.git
git branch -M main
git push -u origin main
```

---

## Step 4 — Deploy to Cloudflare Pages

1. Go to **cloudflare.com** → sign up for free
2. Go to **Workers & Pages** → **Create** → **Pages** → **Connect to Git**
3. Authorise GitHub and select your `konbini-journal` repo
4. Set build settings:
   - **Framework preset**: None
   - **Build command**: `npm run build`
   - **Build output directory**: `dist`
5. Click **Save and Deploy**

Cloudflare builds and deploys automatically. You get a URL like:
`https://konbini-journal.pages.dev`

Every time you push to `main`, it redeploys automatically.

---

## Step 5 — Add to iPhone home screen

1. Open your Cloudflare URL in **Safari** on iPhone
2. Tap the **Share** button (box with arrow)
3. Tap **Add to Home Screen**
4. Name it **Konbini** → tap **Add**

It will appear as an icon on your home screen, open fullscreen with no browser chrome, and work offline.

---

## Notes

- **Storage**: Uses IndexedDB via the `idb` library. Much more robust than localStorage — no 5MB limit, fully async, survives PWA restarts.
- **Offline**: Workbox precaches all assets at build time. The app works with no internet after first load.
- **Updates**: `registerType: 'autoUpdate'` means when you deploy a new version, the service worker updates silently in the background.
- **Icons**: Replace `public/icons/icon-192.png` and `public/icons/icon-512.png` with your own artwork if you want a custom home screen icon.
