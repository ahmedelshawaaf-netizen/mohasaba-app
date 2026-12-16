# Cloudflare Pages — mohasabak

- Project: `mohasabak` (https://mohasabak.pages.dev)
- Repository: `ahmedelshawaaf-netizen/mohasaba-app`, production branch `main`
- Build command: `npm run build:pages`
- Build output directory: `ci-out`
- Root directory: `/`
- Preview deployments: none. Production deployments: automatic on push to `main`.

Every push to `main` deploys automatically. No manual bundle upload, no chunked
uploads. The single-file bundle version is read from `APP_VERSION` in `App.js`
by `scripts/build-singlefile.mjs`.
