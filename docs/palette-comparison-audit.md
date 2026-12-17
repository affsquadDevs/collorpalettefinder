# Palette comparison audit, 17 December 2026

Case 00511559. The supplied Google finding was “Low value content”. No URL, example or page-level cause was supplied. The following observations are our own. The hypothesis is that making the actual palette easier to evaluate gives visitors more practical value. This audit cannot predict a review outcome.

## Production sample after PR #9

The live sitemap listed 248 URLs (31 paths across eight locales). GETs returned 200 for [home](https://colorpalettefinder.com/), the [generator](https://colorpalettefinder.com/color-palette-generator), its [German version](https://colorpalettefinder.com/de/color-palette-generator), [instructions](https://colorpalettefinder.com/how-it-works), the [WCAG article](https://colorpalettefinder.com/blog/wcag-contrast-ratios-explained), [interior palettes](https://colorpalettefinder.com/interior-color-palettes) and [privacy](https://colorpalettefinder.com/privacy-policy). The English generator included the worked examples from PR #9. The German generator lacked that English-only section. This sample does not establish crawler access or quality across all URLs.

In Chromium, the home page promised HSL and RGB breakdowns. The generator showed hex codes beside the wheel and offered copy actions. With Complementary selected, entering FF0000 gave #F20D0D and #0BDADA. The checker still showed #5B5EA6 on white. The seed can differ from both swatches because the wheel constrains saturation and lightness. Neither generated color could be assigned directly to a checker role. The result badge computed to white text on a white background.

## Reproduction checks for the change

- Start from the same seed. Compare the seed and both generated colors against white. Red should show RGB 255, 0, 0 and HSL 0°, 100%, 50%, with 3.99:1 displayed and a cross. HSL components are rounded for display. Contrast uses the original RGB channels.
- Set #F20D0D as background and #0BDADA as text. Every row now compares against #F20D0D. Changing the palette should preserve the explicit checker choices. A curated palette should list each distinct color once.
- Paste #FFFFFF as background. Try #777777 (4.47:1, below AA for normal text), #757575 (4.60:1, passes), black (21:1) and white (1:1). Check that the status badge remains legible and the worked examples still load both fields.
- Verify each localized generator has its own canonical, eight language alternatives and x-default. Check desktop and mobile with all outbound traffic intercepted. At the production origin, expect no tag before a choice or after denial, one analytics loader on grant, ad consent denied throughout and GA cookie removal on revocation.
