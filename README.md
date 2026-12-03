# VOMEDA local preview

Static HTML, CSS and JavaScript with self-hosted Manrope. No browser-side packages.

Gallery maintenance: edit `content/gallery.json`, then run `npm run build`. Each photo's country, order, source filename and LT/EN alternative text live there. `assets/images/manifest.json` supplies responsive image variants. See `assets/PHOTO-GUIDE.md` for the photo-addition workflow. `npm run test:build` checks the generator in isolated temporary directories. `npm run build:languages` also refreshes gallery markup first, preventing an outdated English gallery.

Commands:
- npm start: preview at http://127.0.0.1:5173 using Python launcher.
- npm test: VOMEDA journeys in Chromium, Firefox and WebKit.
- npm run test:ui: interactive runner.
- npm run audit: Lighthouse CLI mobile/desktop reports; preview must be running. Uses Playwright Chromium.
- npm run images: Sharp pipeline for owner-approved photographs in assets/originals. Approved gallery originals are stored locally; optimized WebP/AVIF versions are used on the site.

Photography: the country gallery contains 16 supplied photos (Lithuania 7, Germany 3, France 6). Sharp prepares 480/960/1600/2400px WebP/AVIF variants, auto-oriented without enlargement. Gallery images use responsive sources, intrinsic dimensions and lazy loading. No factory photo placeholders remain. Rerun performance measurements when assets change.

Form: both language versions now submit to the owner-supplied https://formspree.io/f/xlgkbprz action using POST JSON and Accept: application/json. Fields: name, contact, message, consent, plus email only when contact is an email address (for Reply-To). Phone-only enquiries omit email. Submission uses no API key. Loading disables submission, duplicate submits are ignored, a 15-second timeout/network failure preserves input, and HTTP 429 has a localized retry message. The form resets only after an accepted 2xx response. An explicit window.VOMEDA_FORM_ENDPOINT override remains for local tests; an empty string disables delivery. All automated submissions are intercepted and never reach Formspree. Actual provider activation, dashboard validation/spam settings, recipient routing and inbox delivery require an owner-run end-to-end test. See docs/formspree.md.

Results: reports/QUALITY.md. Latest test evidence is in reports/tests-firefox-fix-final.txt. The earlier Firefox scan/label-selector crash is mitigated in tests using textbox role and accessible name; see reports/FIREFOX-DIAGNOSIS.md. Application code is unchanged. WebKit skip-link test explicitly focuses the link because default Tab behavior differs. Owner review of Lithuanian copy and actual screen-reader testing pending.

Before publication: confirm identity/contact/address, supply real project/photo assets, approve final privacy text and verify Formspree delivery, configure HTTPS/cache/compression/security headers, approved public canonical and sitemap. Keep noindex until launch approval. No public deployment performed.

## Lithuanian / English
Lithuanian is index.html; English is en.html. Shared assets and app.js. Text dictionary: translations/en.json. After editing Lithuanian source or translations, run npm run build:languages to regenerate en.html and translations.js. The generator stops if a visible source string lacks a translation. HTML language/title/description, gallery alternatives, labels and runtime messages are localized. Header switch retains section hash and selected country; an unfinished enquiry transfers through same-tab session storage and is removed on arrival. An untouched project message translates; visitor edits are preserved verbatim. When storage is blocked, visitors can cancel the switch. The first-visit chooser appears at the neutral directory entrance; explicit LT and EN pages open directly. Staging noindex remains on both pages.

A verified pre-change snapshot (including original photos) is in backups/VOMEDA-before-English-20261110-124902.zip. Extract into a separate folder to restore the previous version; keep it out of public hosting.

Latest full suite: 39 passed (2026-11-10). See reports/FIREFOX-DIAGNOSIS.md for the scan/selector mitigation and regression evidence. Pre-fix backup: backups/VOMEDA-before-Firefox-fix-20261110-221638.zip.

Latest usability pass (2026-11-11): 45 tests passed across all three browsers. Landscape menu scrolling and WebKit link activation fixed; gallery has localized loading and failure recovery. Evidence: reports/tests-usability-final.txt and reports/QUALITY.md. Hosting and form delivery are deferred; photographs remain managed in project files.

Section refinement (2026-11-11): gallery precedes materials, navigation matches, supporting copy is larger and shorter. Hero/logo unchanged. Latest verification: 45 tests passed; reports/tests-layout-refinement.txt.

Navigation pass (2026-11-11): gallery country is saved in the URL and restored by refresh/Back/Forward. Mobile toggle changes to Close; current reading section is indicated. Useful supporting copy is 14px. Latest full suite: 57 passed; reports/tests-navigation-final.txt.

Responsive viewer/CSS maintenance (2026-11-11): viewer reuses responsive WebP sources with viewport and density-aware sizes; stylesheet has obsolete placeholder rules removed and readable formatting. Latest full suite: 63 passed; gallery build tests: 2 passed. CSS before/after verification: 20 states. See reports/QUALITY.md.

## Hero photograph preview — 2026-11-13
The introduction uses a generic wood texture by Zoshua Colah, sourced from Unsplash with a visible credit. This is material imagery, not a VOMEDA completed project. Source and licence record: assets/licenses/hero-unsplash-UhSCrH3p4Go.md. The country gallery remains limited to the 16 supplied project photographs.
Responsive AVIF/WebP derivatives are served locally. The hero places the portrait beside the text above 800px and uses a shallow crop below the text on smaller screens. Headline and CTA wording are unchanged. Image failure preserves the contact invitation and displays a localized fallback. Both language versions preload the two self-hosted Manrope subsets used on the page to avoid font-swap layout shift.


### Page refinement (13 November 2026)

The production introduction is now a single section, bringing the gallery forward. Gallery rows adapt to the catalog photo count without cropping images or changing their order: a desktop lone remainder becomes a four-photo final row, and an odd tablet remainder becomes a three-photo row. `scripts/build_gallery.py` emits matching responsive image sizes. Phones keep a single column.

The materials section explains what information to include in an enquiry. Mobile body text is at least 16px. Contact phone/email links have explicit labels and larger targets. The unconnected form and privacy information remain honest about delivery; no hosting or form service has been configured. Lithuanian/English copy is ready for owner review.

Requirements and the saved Git baseline: `docs/page-refinement-20261113.md`. Backup: `backups/VOMEDA-before-page-refinement-20261113.zip`. The refreshed `VOMEDA-website.zip` contains the portable website and relevant source files; originals remain separate.


### Formspree integration (18 November 2026)

The earlier non-delivery preview notice has been replaced with a truthful Formspree processing notice in both languages. The privacy dialog identifies UAB VOMEDA and the provider, links the provider policy, and no longer claims submissions are never sent or stored. This is operational disclosure ready for owner review, not a certification that the privacy policy is complete. Confirm retention periods, data-processing arrangements and the remaining publication requirements before launch. Hosting and noindex remain unchanged. A backup was saved to backups/VOMEDA-before-formspree-20261118.zip.


## Combined editorial design — 23 November 2026

The LT source homepage and all six project pages now share `home.css`: warm editorial colours, Cormorant Garamond headings, real project photography, and Manrope body text. The homepage features three projects, followed by the original country gallery, production, materials, company history, and contact. Navigation follows that section order. The country gallery uses each photo’s proportions to align uncropped images in rows on larger screens and displays full-width photos on phones.

Supporting text and form guidance are larger, the landscape mobile menu scrolls within the viewport, and the hero retains a localized image-error fallback. Content is visible without JavaScript; no scroll-reveal script is required. Existing application behaviour and Formspree processing remain in `app.js`. English pages still regenerate from Lithuanian source and `translations/en.json` with `npm run build`.

The pre-merge source state is preserved in `backups/VOMEDA-before-combined-20261123.zip`. The original supplied editorial ZIP is untouched. `VOMEDA-combined-site.zip` contains the portable site; no public deployment was performed.
