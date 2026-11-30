# Performance P1 — safe media optimization

Baseline Git tree: 57cc00d04ca97f31ad2fb0af9d73f914f2713ac8. Five scrub video files: 23,197,525 bytes. Five initial PNG posters: 3,824,187 bytes. These are repository sizes, not measured transfers. No video re-encoding or GSAP modifications.

Header and footer now reference the exact PNGs instead of SVG wrappers embedding base64 PNGs. Next Image can deliver responsive, optimized raster variants. Intrinsic dimensions match the files (640x468), and CSS dimensions are unchanged. Removed unused eager Geist Mono preload. Logo appearance and initial transfer size must be measured locally.

Poster preparation is deliberately local to preserve quality:
- npm run perf:posters (dry run)
- npm run perf:posters -- --apply (only smaller, decoded pixel-identical lossless WebP candidates, preserves PNG originals)
- review git diff and generated files before committing.

Production QA:
- npx tsc --noEmit
- npm run lint
- npm run build
- npm run start
- in another terminal: npx playwright install chromium (once if needed), npm run perf:check

The smoke script checks both locales in desktop/mobile/reduced-motion profiles and reports approximate initial LCP, resource transfers, initial media requests, overflow, JS and media errors. It is not Lighthouse or field Core Web Vitals; load timing and bytes vary with server/caching. Fast scroll samples do not establish actual video frame fidelity. Compare slow/reverse scrubbing and real device rendering manually. No performance results measured remotely. Do not merge until tests pass.
