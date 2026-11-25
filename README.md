# apps-portal

الموقع الرسمي لتطبيقات Saleh A. Alkhateeb، بالعربية والإنجليزية، بهوية خضراء وبيضاء وخط Tajawal محلي.

- GitHub: https://github.com/SalehAliAbuBaker/apps-portal
- Support: saleho129@gmail.com
- Publishing branch: main
- GitHub Pages source: /docs
- Approved policy effective date for this release: 2026-11-25. Confirm the actual publication date when deploying; update it if deployment occurs on a different date.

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

The website includes no advertising, analytics, tracking scripts, forms, cookies, or local storage in its own code. GitHub Pages and any external links remain subject to their providers’ privacy policies.

## Scope

This repository contains only the portal source, approved policies, original symbolic SVG artwork, and licensed website fonts. It does not include Mushaf pages or text datasets, application APK/AAB packages, private application source archives, or signing keys.

The policies describe app version 2.19.0, build 22. Network review has included read-only package inspection and direct HTTPS endpoint probes; it has not captured every Android runtime request. Actual app traffic review, Google Play Data safety declarations, target-age/Families review, verification of Mushaf distribution rights, and adding the policy link inside the app remain separate app-release work. Publishing this website does not publish or certify the app.

## GitHub Pages

In repository Settings → Pages, select Deploy from a branch, main, /docs, then Save. Verify the generated HTTPS website after the deployment succeeds.
