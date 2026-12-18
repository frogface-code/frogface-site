# FROGFACE site

Static portfolio site. No framework, no dependencies.

- `src/projects.mjs`: site settings, nav and the TACTIKEA page
- `src/pages/*.json`: the other project pages (generated from the old Figma site by `tools/gen.py`)
- `src/shop.mjs`: shop products and settings (`open: false` keeps the shop hidden)
- `public/`: the built site and all assets (CSS, JS, images, videos)

Build: `node build.mjs` (rewrites the HTML in `public/`).
Deploy: Cloudflare builds from this repo using `wrangler.jsonc`, which serves `public/`.
