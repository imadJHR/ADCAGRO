# Arabic brand name update

The public Arabic name is now **التنمية الزراعية القابضة**, shared through `SITE_NAME_AR` in `lib/site.ts`. English copy remains unchanged.

The name is used by the translated interface, logo alternative text, contact inquiry subject, About page, page metadata, Open Graph, Twitter, web manifest, and Organization/WebSite JSON-LD.

## Logo assets

The built-in imagegen tool updated the Arabic lettering embedded in the original raster logos.

- `public/brand/logo-header-holding.png`: transparent green logo with the new name.
- `public/brand/logo-footer-holding.png`: the same transparent master, rendered white by the footer CSS filter.
- `public/brand/social-logo-holding.png`: ivory sharing card, 1731 × 909 pixels.
- `public/brand/logo.svg`, `logo-header.svg`, `logo-footer.svg`: synchronized SVG image wrappers. The footer wrapper applies the ivory color.

Versioned image filenames invalidate existing optimized-logo and sharing caches after the brand update.

Final image prompts:

1. Sharing card: Replace only the Arabic text “شركة التنمية الزراعية” with “التنمية الزراعية القابضة”, in one centered bold dark green line. Preserve the palm, green gradient, English “Agricultural Development Co.”, ivory background, margins and wide composition.
2. Transparent master, derived from the updated card: Crop empty margins to frame the palm and both text lines in a 640:468 aspect ratio. Remove only the ivory background to transparent alpha. Preserve the exact green palm and both text lines, with smooth crisp edges and no added elements.

Historical performance reports retain their original captured text.
