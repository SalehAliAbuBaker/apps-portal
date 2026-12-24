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

The Arabic landing page is maintained in `docs/ar/index.html` and `docs/assets/portfolio/`. The builder preserves it. The other generated pages are written to docs/. Only docs/ is served by GitHub Pages. Local preview runs at http://127.0.0.1:4173/apps-portal/ar/.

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

The Arabic homepage reads the public profile and application list from https://saleh-al-khateeb.warmpelican128.chatgpt.site/api/portal. Publish profile and catalogue edits via the owner-only dashboard at https://saleh-al-khateeb.warmpelican128.chatgpt.site/admin. The original public catalogue remains the upstream source for app releases. The landing page includes a lightweight initial snapshot. Keep it aligned with the publicly available apps when maintaining static content. Test the public portal by opening /ar/#app/calc, checking the details, download and return navigation on a phone.

The homepage saves the selected display theme in local storage. Detail views and download requests are reported to the app service as aggregate counts by application and version. GitHub Pages and external links remain subject to their providers’ privacy policies.

## Scope

This repository contains the portal source, policies, artwork, licensed website fonts and published release assets. Keep signing keys and administrator credentials private.

The privacy policy describes app behavior rather than a fixed version number. Verify the policy whenever the app's data practices change. Content distribution rights and Google Play review are separate from this website deployment.

## Mushaf images

The app icon in `images/mushaf-icon.png` is copied unchanged from the approved app icon at `source/approved-app-icon/mushaf-abi-amr.png` in the local app project. The reading, settings, and recitation screenshots are copied unchanged from local app QA captures. `build.mjs` copies these four images into `docs/assets/images/`; both language versions show the same screenshots with translated captions. The screenshots do not contain account identifiers or bookmark lists. Replace screenshots when the corresponding app interface materially changes.

## Direct Android release

`release.mjs` is the single source for the displayed version, build, date, size, SHA-256, direct APK URL, and future Google Play link. The shared URL is `https://github.com/SalehAliAbuBaker/apps-portal/releases/latest/download/Mushaf_Abi_Amer.apk`.

For each future version, verify the release APK's package ID (`org.mushaf.duri.madinah`), increasing versionCode, and original app-signing certificate SHA-256 (`1bb24dfa7549bdd7c9515bf45df2d14ab18bde0343cbd626ff25a13a26956efe`). Upload the signed APK as the asset `Mushaf_Abi_Amer.apk` on a normal, non-prerelease GitHub Release. Recalculate file size and SHA-256, update `release.mjs`, then run `npm run build` and `npm run check` and publish the resulting source and `docs/` together. Test the public download and compare its SHA-256 to `release.mjs`.

Do not substitute a Play upload-key-signed APK; that certificate would prevent direct updates of existing APK installs. Set `release.playUrl` after the Google Play listing becomes publicly available to add a separate store button.

## GitHub Pages

In repository Settings → Pages, select Deploy from a branch, main, /docs, then Save. Verify the generated HTTPS website after the deployment succeeds.
