# C2 — Corporate activities

Five new static routes per locale (ten total). Overview and four activities use the C1.1 editorial components, image fallback system and shared lightweight motion. Each detail layout varies: farm stages, drone panoramic band, agritech split, export sequence. All media use existing assets temporarily; the homepage and its shared assets are untouched.

Factual text: existing FarmContent, DronesContent, AgritechContent, ExportSupply, section leads and existing translations; only editorial headings/navigation are newly authored. No new company facts.

## Navigation
Corporate header uses a typed route prop for language alternates. About expertise links and corporate footer point at activity pages; product/contact links retain homepage anchors until those routes exist. Homepage navigation intentionally remains unchanged.

## Future assets
Under public/images/corporate: activities-hero.webp; farm-management-hero.webp / farm-management-detail.webp; agricultural-drones-hero.webp / agricultural-drones-detail.webp; agritech-hero.webp / agritech-detail.webp; export-supply-hero.webp / export-supply-detail.webp. New files take precedence at next build. Hero portrait art direction remains a later task.

## Validation status
Source implementation reviewed via GitHub; local build, lint, Playwright, Lighthouse and visual inspection not executed in this editing environment. Run npm run build, npm run lint, npm run start, then node scripts/validate-activities.mjs. The script captures static reduced-motion layouts at six widths for the twelve corporate routes; test normal/dynamic motion and Lighthouse separately before acceptance. No merge into main.
