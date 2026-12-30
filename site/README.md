# BranchArc website

Static site, no build step. Preview: `python3 -m http.server -d site` and open http://localhost:8000.

## Before going live
- Add the email and WhatsApp number in `assets/js/config.js`. Until the email is set, the enquiry form is off.
- Projects shown are concept studies generated from `assets/js/garden.js`. Replace them with real work as it becomes available.
- Merging to `main` publishes this folder to GitHub Pages.

After editing `home.js` or `garden.js`, rebuild: `npx esbuild site/assets/js/home.js --bundle --minify --format=iife --outfile=site/assets/js/home.bundle.js`
