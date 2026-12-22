# AI-Slop

A personal hub for small AI-assisted web apps, hosted on **Cloudflare Workers Static Assets** and designed to work smoothly on any phone, tablet, or computer.

**Live site:** https://ai-slop.erikslee.workers.dev/

## Project Structure

```text
AI-Slop/
├── wrangler.jsonc             # Cloudflare Workers Static Assets config
└── public/
    ├── index.html             # App launcher hub
    ├── styles.css             # Responsive styles (light & dark mode)
    ├── app.js                 # Search, tag filters, favorites
    ├── apps.json              # App registry (add new apps here)
    ├── manifest.webmanifest   # PWA manifest for "Add to Home Screen"
    ├── icon.svg               # App icon
    └── apps/
        └── scratchpad/        # Example starter mini-app
            └── index.html
```

## Adding a New Mini-App

1. Create a folder under `public/apps/<your-app-slug>/` with an `index.html` (and any CSS/JS it needs).
2. Add an entry to `public/apps.json`:

```json
{
  "id": "my-tool",
  "name": "My Tool",
  "description": "Short description of what this mini-app does.",
  "path": "./apps/my-tool/",
  "icon": "🛠️",
  "tags": ["utility"]
}
```

3. Commit and push to `main` — Cloudflare Workers Builds will automatically deploy the update.

## Local Preview

No build step or Node.js required:

```bash
python3 -m http.server -d public 8000
```

Then open `http://localhost:8000`.
