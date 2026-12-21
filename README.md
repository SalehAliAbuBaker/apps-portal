# apps-portal

الموقع الرسمي لتطبيقات Saleh A. Alkhateeb، بالعربية والإنجليزية، بهوية خضراء وبيضاء وخط Tajawal محلي.

- GitHub: https://github.com/SalehAliAbuBaker/apps-portal
- Support: saleho129@gmail.com
- Publishing branch: main
- GitHub Pages source: /docs
- Terms effective date: 2026-11-25. Privacy policy last updated: 2026-11-27.

## Build and validate

Requires Node.js. No npm dependencies are needed.

```sh
npm run build
npm run check
npm run preview
```

The static website is generated into docs/. Only docs/ is served by GitHub Pages. Local preview runs at http://127.0.0.1:4173/apps-portal/ar/.

## Languages and pages

| Page | Arabic | English |
| --- | --- | --- |
| Portal | /ar/ | /en/ |
| Mushaf information | /ar/mushaf/ | /en/mushaf/ |
| Privacy policy | /ar/mushaf/privacy/ | /en/mushaf/privacy/ |
| Terms of use | /ar/mushaf/terms/ | /en/mushaf/terms/ |
| Support | /ar/support/ | /en/support/ |

Base URL: https://salehaliabubaker.github.io/apps-portal

## Fonts and privacy

Tajawal is bundled as local WOFF2 Arabic and Latin subsets at weights 400, 500, and 700. The SIL Open Font License is included in fonts/OFL.txt and docs/assets/fonts/OFL.txt. Font provenance and hashes are recorded in fonts/sources.json. No Google Fonts request is made at runtime. The optional fetch-fonts.py script is a maintenance tool, not part of the site runtime.

The website uses the existing portal API to register app visit and download-click events. It does not use advertising or analytics cookies. The new shared download route sends app ID, version and event type to the existing API; it does not report completed installations. GitHub Pages and any external links remain subject to their providers’ privacy policies.

## Scope

This repository contains only the portal source, policies, original symbolic SVG artwork, and licensed website fonts. The Android APK is distributed as a GitHub Release asset, not committed to the website or stored in `docs/`. Signing keys are never uploaded.

The privacy policy describes app behavior rather than a fixed version number. Verify the policy whenever the app's data practices change. Content distribution rights and Google Play review are separate from this website deployment.

## Mushaf images

The app icon in `images/mushaf-icon.png` is copied unchanged from the approved app icon at `source/approved-app-icon/mushaf-abi-amr.png` in the local app project. The reading, settings, and recitation screenshots are copied unchanged from local app QA captures. `build.mjs` copies these four images into `docs/assets/images/`; both language versions show the same screenshots with translated captions. The screenshots do not contain account identifiers or bookmark lists. Replace screenshots when the corresponding app interface materially changes.

## Direct Android release

`release.mjs` is the single source for the displayed version, build, date, size, SHA-256, direct APK URL, and future Google Play link. The underlying APK URL is `https://github.com/SalehAliAbuBaker/apps-portal/releases/latest/download/Mushaf_Abi_Amer.apk`. Share `https://salehaliabubaker.github.io/apps-portal/download/?id=mushaf` instead so supported browsers can report download clicks to the existing API before redirecting.

For each future version, verify the release APK's package ID (`org.mushaf.duri.madinah`), increasing versionCode, and original app-signing certificate SHA-256 (`1bb24dfa7549bdd7c9515bf45df2d14ab18bde0343cbd626ff25a13a26956efe`). Upload the signed APK as the asset `Mushaf_Abi_Amer.apk` on a normal, non-prerelease GitHub Release. Recalculate file size and SHA-256, update `release.mjs`, then run `npm run build` and `npm run check` and publish the resulting source and `docs/` together. Test the public download and compare its SHA-256 to `release.mjs`.

Do not substitute a Play upload-key-signed APK; that certificate would prevent direct updates of existing APK installs. Set `release.playUrl` after the Google Play listing becomes publicly available to add a separate store button.

## GitHub Pages

In repository Settings → Pages, select Deploy from a branch, main, /docs, then Save. Verify the generated HTTPS website after the deployment succeeds.

## Tracked links (phase 1)

- Use `/download/?id=APP_ID` under the portal base for shared links. The route resolves visible apps using the existing /apps API. It attempts one /event download request per page before redirecting, even when arriving from WhatsApp or elsewhere. Raw file links bypass this route. No APKs or dashboard records are changed.
- Known bots and hidden/prerendered pages do not automatically initiate a download; no perfect bot filtering or confirmed completed-download count is possible client-side. Tracking can fail because of connectivity, browser restrictions or API errors. Download remains available if the tracking request fails.
- The Mushaf fallback uses the build's known release if the registry is unavailable; other apps require a working registry. Preserve /event's existing schema and keep the API's CORS configuration. No new backend deployment is included.
- Admin dashboard source is not in this repository. Dashboard-specific share buttons, source breakdown, upload/storage changes and authenticated administration require separate backend work.
- Before merging, test a shared link in Android/WhatsApp and verify one matching event in the dashboard; test registry error, hidden apps, direct download, Arabic/English, and copy buttons.

## Phase 2 — Store and compatible backend

The `backend/worker.js` candidate is based on the archived 2026-12-07 upload-capable Worker. It adds additive D1 tables, server-side `/go` counting, source breakdown, categories, version snapshots, release notes, and full JSON export (catalog + history + stats). Catalog/history restore merges only; counters are never overwritten or replayed. Deploy only after comparing the current production Worker and backing up D1. Keep existing DB, ADMIN_SECRET and GITHUB_TOKEN bindings; do not put secret values in GitHub. The existing upload limit is 90 MiB. GitHub Pages can be deployed independently and uses the old API if the new capabilities are absent. No live Worker deployment or end-to-end validation was performed. See `backend/DEPLOY.md`.

The enhanced dashboard can export `.xlsx` files without a third-party library, and offers a print layout for saving a PDF through the browser. Optional automatic refresh runs every 60 seconds while the dashboard is visible and authenticated. Reports include download clicks, not installations.
