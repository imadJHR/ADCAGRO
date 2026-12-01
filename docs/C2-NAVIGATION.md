# C2 — Shared navigation

One shared header for home and corporate pages; existing logo, colors and layout preserved. Persistent header, direct About and Activities links, desktop activity disclosure, mobile activity submenu, current-page states, locale-preserving links, Escape/outside dismissal, and no decorative numbers. Footer and homepage expertise links now point to real corporate pages. Products and Contact still resolve to the homepage sections until dedicated routes exist. Existing GSAP hooks, timeline, video assets and section dimensions are unchanged; fixed header overlays content rather than changing document geometry, and non-pinned anchors have scroll clearance.

Validation: source review only in remote GitHub editing environment. Run npm run build, npm run lint, npm run start and node scripts/validate-navigation.mjs; also visually verify pinned homepage and navigation on touch, keyboard and narrow screens. No merge into main.
