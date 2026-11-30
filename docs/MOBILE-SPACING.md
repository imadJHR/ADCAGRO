# Compact mobile cinematic flow

Base: 0d3d579864d9c75413b185acf0bdaeb145be79ff. User approved desktop and reported large empty mobile spaces.

Source findings: the Hero forced a 100svh minimum even when its content was shorter; the mobile Hero, About and Farm pins each reserved up to 1.2 viewport heights. Drones and Agritech already used natural scroll on mobile. No content or media encodes changed.

Candidate: below 1024px, remove the three mobile pins, scrub videos over their natural scene intervals, remove full-viewport minimum heights on Hero/Farm/Drones/Agritech. Preserve the full-bleed About composition and all existing internal typography, imagery and margins. Clamp initial mobile scrub starts to avoid negative progress ranges. About/Farm warm when actual scrub progress starts, rather than via a large early observer margin. Desktop cinematic branch and desktop short viewport behavior unchanged. Mobile scroll distances deliberately shorter; verify fast and slow motion on a real device. No claim of pixel-identical mobile layout: spacing is intentionally changed.

Validation: rebuild locally, run perf:check and node scripts/validate-visual.mjs. Expanded visual profiles for 320/360/390/430/768 px in both languages, with checks for mobile pin spacers and Hero bottom gap. Verify all five videos reach their final frames and rewind, check first-screen requests and buffering. Compare against Hermes baseline and desktop screenshots. Runtime tests and actual visual review of this candidate remain pending. Do not merge until approved.
