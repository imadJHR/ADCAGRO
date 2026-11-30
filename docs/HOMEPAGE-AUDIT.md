# ADC homepage — technical audit, 2026-11-30

Reviewed branch fix/cinematic-stability at 268eb963fa930bcfb1d99b5e5e8c9eedee043d5a. Static source and Git tree
review only. No browser runtime, build or Lighthouse run was performed remotely.

## Verified from source

- All nine homepage sections and footer are integrated; referenced video paths,
  image paths (including the five dynamic crop filenames) and brand SVGs exist.
- Five scrub encodes total 23,197,525 bytes. Five original videos total
  30,782,489 bytes and are not referenced by the reviewed homepage components.
  These are repository sizes, not measured visitor transfers.
- Hero/video source attachment is deferred for downstream scenes and
  reduced-motion branches skip cinematic scrubbing. Runtime confirmation needed.
- Crops, Export, Vision and Contact use no additional video or pinning.
- Header's Our Activities link had no matching DOM ID; changed to the existing
  #farm-management target (desktop master hook already handles it).
- Removed leftover Agritech console.table diagnostic; no animation change.
- Contact is a local draft/copy flow, not an actual online submission.
  Approved email recipient and an agreed delivery mechanism are launch blockers.
- Metadata is basic; favicon and Arabic localization require separate review.
  SEO work deliberately postponed.

## Local gate — Windows PowerShell

```powershell
git pull --ff-only origin fix/cinematic-stability
npx tsc --noEmit
npm run lint
npm run build
npm run start
```

Run the checks sequentially and stop on errors. If dependencies are missing,
run npm ci first. Stop the development server before the production build.
Test localhost:3000 in the production server; use npm run start -- --port 3001
if the default port is occupied.

## Browser acceptance

320x568, 390x844, 440x956, 768x1024, 1024x768, 1366x768, 1920x1080.
Check no horizontal overflow, all nine chapters, links and mobile menu,
video forward/reverse scrubbing and first/last frames, resize across pin
breakpoints, deep anchors and reduced motion. Test Safari/iOS and Chrome/Android.
Measure network with cache disabled and Lighthouse on a production build.
Confirm contact behavior and approved business details before public merge.
Original unreferenced video files are retained pending a separate cleanup decision.
Three large crop assets were not decoded in the remote connector; verify actual
image format locally. No release or main merge was made.
