# Arabic primary homepage

Arabic is served at /, English at /en, both with static locale-specific root layouts and shared homepage components. Arabic uses formal Arabic, Noto Sans Arabic, document RTL and a physically unchanged cinematic stage. Language links use real routes. Titles and share metadata are localized, alternate URLs point to both pages. Reload reset applies to both routes. No new dependencies or videos. Existing contact form still prepares drafts only.

QA: stop dev server, pull, npx tsc --noEmit, npm run lint, npm run build, npm run dev. Confirm / and /en, html lang/dir, language links and direct anchors. Check text wrapping and geometry at 320/390/440/768/1024/1366/1920px, particularly hero and Agritech, both directions, reduced motion and scroll refresh. Arabic wording is a proposed translation for client review. No runtime testing or deployment has been performed here.
