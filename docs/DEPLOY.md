# Deploying to GitHub Pages

The workflow is already in `.github/workflows/deploy.yml`: every push to `main` builds and publishes `dist/`.

## One-time setup (repo owner, in the browser)
1. Open the repo on GitHub → **Settings** (top tab).
2. Left menu → **Pages**.
3. Under **Build and deployment → Source**, choose **GitHub Actions**.
4. Go to the **Actions** tab and confirm that the "Deploy to GitHub Pages" run is green. The site URL appears in the run summary and in Settings → Pages:
   `https://<org-or-user>.github.io/<repo>/`

## Requirements in the code
- `vite.config.ts`: `base: './'`. Hash routing, so deep links never 404.
- `vite-plugin-pwa`: `scope: './'` and `start_url: './'` so the installed app works under the repo sub-path.
- The `package.json` scripts include `build` (`tsc -b && vite build`); the workflow uses `npm ci`, so commit `package-lock.json`.

## Updating program content
Edit `content/program.json` (e.g. set session 2 `"status": "open"`, or paste the real heat map URL), commit to `main`, and wait about 1 minute for the Action to finish. Installed PWAs pick up the new version on their next launch (use `registerType: 'autoUpdate'`).
