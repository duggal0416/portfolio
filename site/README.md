# BranchArc website

Static site, no build step. Preview: `python3 -m http.server -d site` and open http://localhost:8000.

## Before going live
- Check the email and WhatsApp number in `assets/js/config.js`. These are set to the live business contacts.
- Projects shown are concept studies; their images are AI-generated (Canva). The 3D walkthrough comes from `assets/js/garden.js`. Replace them with real work as it becomes available.
- Merging to `main` publishes this folder to GitHub Pages.

After editing `home.js` or `garden.js`, rebuild: `npx esbuild site/assets/js/home.js --bundle --minify --format=iife --outfile=site/assets/js/home.bundle.js`
