# AdSense inventory audit

Production baseline captured 2026-12-04 UTC using GET requests with `User-Agent: Googlebot` and `Accept-Language: de`. Inspect the response HTML with JavaScript disabled or use View Source. The German preference did not redirect the sampled English URLs. This continues [merged PR #1](https://github.com/affsquadDevs/collorpalettefinder/pull/1) (merge commit `f3f0728`), using its publisher guides and existing site navigation.

| Production URL | Baseline | Candidate |
| --- | --- | --- |
| [Home](https://colorpalettefinder.com/) | 200. One H1, feature copy, FAQs and tool CTA in HTML. Contrast is described in the features, with no direct checker or worked-example link. The blog is available in navigation. | Server-rendered paths to the worked examples, checker, status case study and palette guide. |
| [Palette generator](https://colorpalettefinder.com/color-palette-generator) | 200. HTML has the default colors, contrast result, harmony and curated palette lists, and tool instructions. The interactive wheel requires JavaScript. No H1 or checker anchor. | One H1, a linkable checker heading, six color pairs with visible roles and ratios, and links to the in-depth guides. |
| [Embedded checker](https://colorpalettefinder.com/color-palette-generator#contrast-checker) and [standalone path](https://colorpalettefinder.com/contrast-checker) | The checker lives inside the generator. The fragment had no matching ID. The standalone path returned 404. See the threshold reproduction below. | The fragment lands on the embedded checker. The checker uses unrounded ratios for decisions and displays separate text and graphics results. |
| [Color-blind-friendly palettes](https://colorpalettefinder.com/blog/color-blind-friendly-palettes) | 200. Article, palette advice, workflow and FAQ are readable in HTML. There is no rendered status card with exact text/background checks. | A labeled, symbol-coded service status card with contrast results, a grayscale exercise and a direct link back to the checker. |
| [Palette selection guide](https://colorpalettefinder.com/blog/how-to-choose-a-color-palette), [contrast guide](https://colorpalettefinder.com/blog/wcag-contrast-ratios-explained), [blog index](https://colorpalettefinder.com/blog), [About](https://colorpalettefinder.com/about), [How It Works](https://colorpalettefinder.com/how-it-works), [interior palettes](https://colorpalettefinder.com/interior-color-palettes) | 200. These have visible editorial content or navigable publisher collections. | Reuses the existing guides and their canonical URLs. |
| [Contact](https://colorpalettefinder.com/contact), [Privacy](https://colorpalettefinder.com/privacy-policy), [Terms](https://colorpalettefinder.com/terms-of-service) | 200. Contact is a short support surface. Privacy and Terms are administrative. All three contained the shared AdSense loader and GTM. | Ad-free utility and administrative screens. Privacy copy reflects the removal of both loaders. |
| [Missing article](https://colorpalettefinder.com/blog/inventory-audit-missing), [missing room](https://colorpalettefinder.com/interior-color-palettes/inventory-audit-missing) | 404 with shared AdSense and GTM loader strings in the response. | 404 without ad delivery code. |
| [German generator](https://colorpalettefinder.com/de/color-palette-generator), [German article](https://colorpalettefinder.com/de/blog/color-blind-friendly-palettes) | 200 with German canonical URLs; ad loader shared with English. | Checker fixes and ad removal apply across locales. New editorial examples are English. |
| [robots.txt](https://colorpalettefinder.com/robots.txt), [sitemap.xml](https://colorpalettefinder.com/sitemap.xml), [ads.txt](https://colorpalettefinder.com/ads.txt) | 200. Robots permits crawling, sitemap exposes canonical routes, and ads.txt declares seller authorization. | Retains crawl discovery and the seller declaration. |

## Inventory decision

Google’s [Publisher Policies, Inventory value](https://support.google.com/adsense/answer/10502938#inventory-value) prohibit ads on pages with low-value or absent publisher content, navigation or behavioral screens, and replicated content without added value. They also restrict ad placement that interferes with actions and inventory with more advertising or paid promotion than publisher content. The shared layout previously exposed ad code even on localized contact, legal and dynamic 404 routes. Treat tool controls, navigation-heavy collection views, support, legal and error routes as excluded inventory. Guides with substantive original publisher content can be evaluated individually later.

This change disables all ad delivery. It removes both the layout-wide AdSense loader and GTM, which could load tags outside application route controls. That also pauses GTM analytics. The `ads.txt` declaration does not load ads. Any later ad reintroduction requires both the exact browser hostname `colorpalettefinder.com` and Vercel’s production environment, an explicit allowlist of reviewed editorial routes, and consent verification. Keep the loader out of the shared layout and test client navigation away from eligible pages, including Auto Ads behavior.

## Reproduce the checks

1. Build with `npm ci`, `npm run lint`, `npx tsc --noEmit` and `npm run build`. Run `npm start -- --hostname localhost --port 3976` for the HTTP and browser checks. Run GETs against the production URLs above and the same paths on `http://localhost:3976`. For example, `curl -sS -A Googlebot -H 'Accept-Language: de' -w '\n%{http_code}\n' http://localhost:3976/color-palette-generator`. Check the status, canonical URL, HTML heading, section IDs and ordinary link destinations. The fragment is checked in the browser or by inspecting the target ID.
2. Enter `757779` on white in the baseline checker. The unrounded ratio is about 4.495626:1. The baseline rounds to 4.50:1, passes normal text AA, and reports UI and graphics as AAA. In the candidate, expect 4.49:1 and normal text Fail, with AA for large text and UI graphics. [WCAG contrast minimum](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html) and [non-text contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html) use unrounded comparisons. The 3:1 UI and graphics check is Level AA.
3. Select each preset and verify both input values, the displayed ratio and the text badges.

   | Preset | Foreground / background | Display | Normal text |
   | --- | --- | --- | --- |
   | Muted text before repair | `#777777` / `#FFFFFF` | 4.47:1 | Fail |
   | Muted text after repair | `#757575` / `#FFFFFF` | 4.60:1 | AA |
   | Primary button label | `#FFFFFF` / `#1D4ED8` | 6.70:1 | AA |
   | Dashboard text on canvas | `#172554` / `#F8FAFC` | 14.04:1 | AAA |
   | Operational status | `#166534` / `#F0FDF4` | 6.81:1 | AA |
   | Outage status | `#9F1239` / `#FFF1F2` | 7.29:1 | AAA |

4. At 390px viewport width, follow Home → checker → status card → checker. Apply `html { filter: grayscale(1); }` in DevTools and confirm that the status text and distinct symbols still identify both states. This illustrates [WCAG Use of Color](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html).
5. Inspect page source and the Network tab during both direct visits and internal navigation. On the candidate, there should be no `adsbygoogle-loader`, AdSense loader request, GTM container request or GTM iframe on the sampled routes. Use a fresh browser context with extensions disabled.
6. On local or preview only, GET `/api/indexnow` and expect 404. Never use the production endpoint as a smoke test, since production GET invokes IndexNow. Preview/local requests are denied before the outbound call. The API requires both `VERCEL_ENV=production` and the canonical hostname.

## Test evidence

- The HTTP comparison covered 20 routes. The candidate kept the sampled 200 and 404 statuses and canonicals, added the generator H1 and checker anchor in English and German, and removed the shared Google loader strings from every sampled route. The existing dynamic 404s still emit the inherited home canonical alongside `noindex`.
- Headless Chromium against the local production build verified all six presets, the near-threshold failure, the UI and graphics AA badge, the 390px link round trip, both status labels in grayscale, and zero ad or analytics network requests on sampled pages.
- A later live Chromium request received HTTP 403 with a Vercel Security Checkpoint. The raw HTML baseline above was captured before that challenge. Confirm live crawler access through Search Console and Vercel before resubmission.
- Local IndexNow and the preview-environment process returned 404, including a preview request with the production Host header. No outbound submission was exercised.

## Deployment and post-deploy verification

The default branch is `main`. GitHub deployment history records the previous PR branch SHA `b1f9fba` as Vercel Preview and the corresponding `main` merge `22029bb` as Vercel Production. The checked-in IndexNow push trigger is restricted to `main`. Both IndexNow and Daily Blog jobs also require the `main` ref, including manual dispatch. The Vercel project settings and AdSense dashboard are outside the repository. No production deployment, manual IndexNow workflow, ad test or AdSense resubmission is required to validate this PR.

Once an authorized deploy is live, verify that its production commit contains this PR. Repeat the raw HTML and browser checks above against the exact production URLs, including German, contact, legal, missing routes and both directions of the checker/status navigation. Verify that robots and sitemap still respond with 200 and that the sitemap lists canonical pages without fragments or fake routes. In Search Console, inspect the live home, generator and color-blindness guide for rendered headings, examples and navigation. Confirm zero Google ad or GTM requests on production and preview. Review the AdSense site status separately before any authorized resubmission or ad configuration change.
