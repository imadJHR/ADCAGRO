# Hero — responsive verification

Scope: Hero, its header, and the Hero-specific mobile ScrollTrigger. Desktop
master progress, About/Farm triggers, Drones, Agritech and media are unchanged.

The stacked layout is used below 1024px or below 650px high. On narrow displays
at least 600px high only the video scene and indicator pin; the copy stays in
normal flow. Short landscape screens use an unpinned video scrub.
Navigation collapses below 1200px to avoid overcrowding.

## Browser checks (pending)

- 320×568, 375×667, 390×844, 430×932
- 667×375, 844×390 (landscape)
- 768×1024, 820×1180, 1024×768
- 1280×600, 1366×768, 1920×1080, 2560×1440
- Test 1023/1024px and 649/650px transitions; resize while scrolling.
- Inspect title, menu, action wrapping, video crop, forward/reverse scrub,
  indicator, transition into About and keyboard navigation.
- Confirm no horizontal overflow, no hidden text, no console errors.
- Reduced motion: poster only, no pin, no inactive progress indicator.
- Test real iOS Safari and Android Chrome before release.

Run npx tsc --noEmit, npm run lint, npm run build. Static source review only;
visual and runtime validation are still required.
