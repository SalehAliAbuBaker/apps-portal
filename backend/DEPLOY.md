# Safe deployment checklist

1. In the existing Cloudflare Worker `apps-portal-api`, export current code and D1 database before replacement; compare production with `backend/worker.js` (archive dated 2026-12-07). Do not create another DB or change DB/ADMIN_SECRET/GITHUB_TOKEN bindings.
2. Validate in a staging Worker with copied/test DB and restricted GitHub token; run node --check backend/worker.js (ES module) and node verify-download.mjs. Check the new tables are additive and historical daily_stats remains intact.
3. Test login, existing catalog, old /event, uploads (90 MiB cap), /apps capabilities, /releases, /go for visible and hidden apps, HEAD/prefetch and click counts, backup and catalog/history restore. Verify one real click increments both daily_stats and source totals. Source parameters are attribution hints, not verified referrers. Stats export is archival, not automatically restored. Never test by deleting production data.
4. Deploy Worker first, then review and merge website PR. Static shared URL remains compatible with old Worker. Rollback by restoring previous Worker deployment and reverting website commit; keep additive tables.
5. Large APKs use manually uploaded GitHub Releases URLs. Push notifications, real Excel/PDF reports and verified completed installs are not provided by this version.
