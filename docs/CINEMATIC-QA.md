# ADC — Cinematic stability review

Base: 3f9e15c2309be23e8afed8fdd428789ba3993338

Existing artwork, copy, video encodes and cinematic progress ranges remain.
Hero attaches immediately when motion is allowed. About and Farm warm at
cinematic progress 0.16 and 0.48 on desktop; independent scenes load when
nearby or on actual progress. Reduced-motion visitors should see posters.

## Local verification before merge

```powershell
npm ci
npx tsc --noEmit
npm run lint
npm run build
npm run dev
```

- Desktop 1920×1080 and 1366×768: scroll slowly and rapidly 0→100→0 through
  all five chapters; check crossfades, Farm docking, Drone and Agritech pins.
- Test Home, About, Our Activities, Discover ADC, direct #about and #activities
  URLs, browser back/forward. Products/contact are not implemented yet.
- Resize across 1024px and height 650px while Farm is active. Check for stale
  inline geometry, overlapping pins, cut-off content. Resize Agritech within desktop.
- Tablet 768×1024, phone 375×667 and real mobile Safari/Chrome: all videos and
  text, forward/reverse. No horizontal overflow.
- Enable reduced motion initially and at runtime: no pinning, no MP4 source,
  all static content visible. Disable and retest.
- Network throttling and disabled cache: initially only Hero should request an
  MP4 (deep links or nearby scenes can warm sooner). Other scenes should load
  before/when reached. Check actually decoded frames, fast scrolling, initial
  bytes, delays, console errors and Lighthouse.

Static changes only; the above tests must be executed before merge.
No video assets were re-encoded.
