# Performance P3 — optimisation de production mesurée

Branche : `perf/production-optimization`, créée depuis `origin/main` (`a518cd6`). Le `main` local était périmé (`3f9e15c`). Aucun merge, aucun déploiement.

## Protocole

- Build de production Turbopack identique avant/après (`npm run build`), serveur `next start -p 3000`.
- Lighthouse CLI 13.6 : mobile (`--form-factor=mobile --screenEmulation.mobile=true`, throttling simulate par défaut) et desktop (`--preset=desktop`), 3 runs consécutifs par profil mobile, médiane reportée.
- Playwright : `npm run perf:check` (6 profils) et `node scripts/validate-visual.mjs` (8 profils, 64 captures).
- Les chiffres sont des mesures locales ; ils ne remplacent pas les Core Web Vitals de terrain.

## Résultats chiffrés

### Mobile (médiane de 3 runs Lighthouse)

| Profil | Score | FCP | LCP | TBT | CLS | Transfert initial (Playwright) |
|---|---:|---:|---:|---:|---:|---:|
| AR avant | 47 | 1,1 s | 22,7 s | 2 030 ms | 0 | 6 157 154 o |
| AR après | 61 | 1,1 s | 5,17 s | 838 ms | 0,001 | 699 635 o |
| EN avant | 56 | 1,1 s | 21,5 s | 730 ms | 0 | 5 959 034 o |
| EN après | 69 | 1,08 s | 4,07 s | 729 ms | 0 | 501 515 o |

Gains AR : transfert −88,6 %, LCP −77,2 %, TBT −58,7 %, score +14 points.
Gains EN : transfert −91,6 %, LCP −81,1 %, score +13 points. Le TBT EN était déjà bas au baseline ; sa médiane est inchangée, avec une variance de 717 à 1 260 ms selon les runs.

### Desktop (Lighthouse)

| Profil | Score | LCP | TBT | CLS |
|---|---:|---:|---:|---:|
| AR avant | 74 | 3,9 s | 180 ms | 0 |
| AR après | 99 | 0,98 s | 13 ms | 0,0116 |
| EN après | 96 | 1,08 s | 114 ms | 0 |

### Ressources

- Cinq vidéos scrub : 23 197 525 → 16 564 155 o (−28,6 %), H.264 CRF 20 + `faststart`, mêmes dimensions, fps et durée. SSIM 0,987–0,992 versus originaux.
- Poster Hero : PNG 313 996 o → WebP q90 222 732 o (SSIM 0,9906), décodage rapide conservé (l’AVIF avait dégradé le LCP mobile et a été annulé).
- Posters hors écran : About/Agritech AVIF q90 (432/433 ko, SSIM 0,998), Farm/Drones WebP q90 (238/195 ko, SSIM 0,992/0,993). Les PNG d’origine restent dans le dépôt.
- Aucune vidéo n’est requise au chargement sur mobile ; une seule (Hero) sur desktop, comme au baseline.

## Modifications

- `public/videos/**/*-scrub.mp4` : réencodage CRF 20.
- `public/images/**/first-frame.{webp,avif}` : nouveaux posters optimisés ; références mises à jour dans `Hero.tsx`, `About.tsx`, `Agritech.tsx`, `Drones.tsx`, `Farm.tsx`.
- `HeroVideo.tsx` : `data-src` + `preload="none"` (réveil par le scrubber GSAP au scroll), suppression de la précharge JSX.
- `hooks/useVideoScrub.ts` : le scrubber Hero est réveillé par la progression GSAP, comme les quatre autres scènes.
- `hooks/useDeferredPoster.ts` (nouveau) : les posters hors écran sont posés quand la scène approche (IntersectionObserver, marge 0,6 hauteur d’écran mobile / 1 200 px desktop) ; reduced-motion et navigateurs sans IO gardent le comportement eager.
- `components/layout/CinematicStage.tsx` (nouveau) + `Hero.tsx` : le hook GSAP passe dans un wrapper client mince ; le contenu redevient server-rendered. DOM, sélecteurs et animations inchangés.
- `lib/gsap.ts` : `requestRefresh()` coalesce les rafraîchissements globaux en une passe par frame ; appliqué dans `useVideoScrub.ts`, `useDroneScrub.ts`, `useAgritechScrub.ts`. Style & Layout simulé : 2 319 → ~1 400 ms ; script : 1 977 → ~1 400 ms.
- `next.config.ts` : cache `max-age=3600, stale-while-revalidate=86400` sur `/videos` et `/images`, et en-tête `Link: rel=preload; as=image; fetchpriority=high` pour le poster Hero sur `/` et `/en`.
- `scripts/validate-visual.mjs` (nouveau) : validation reproductible multi-résolutions.

Aucun texte, couleur, police, logo, dimension, espacement, section, animation, durée ou comportement de scroll n’a été modifié. SEO et formulaire de contact intacts.

## Validation

- `npm run build` : OK (TypeScript inclus). `npm run lint` : 0 erreur, 1 warning préexistant (`beforeInteractive` dans `SiteLayout.tsx`).
- `npm run perf:check` : 6/6 profils verts, 0 erreur JS/vidéo, 0 débordement, toutes les sections présentes, aucune vidéo en reduced-motion.
- `node scripts/validate-visual.mjs` : 8/8 profils verts (AR/EN, 1366×768, 1920×1080, 768×1024, 390×844 DPR2, reduced-motion), 64 captures, 0 erreur, 0 erreur vidéo, 0 débordement.
- Scroll avant/arrière : les `currentTime` des cinq vidéos progressent puis reviennent à 0 au sommet (ex. AR mobile : 0 → 3,97 → 7,97 → 0), sans image vide ni saut de transition.
- Captures Lighthouse finales avant/après (AR mobile et desktop) : identiques à l’œil ; voir `docs/perf-evidence/visual/`.

## Objectifs — état final

| Objectif | Résultat |
|---|---|
| Transfert initial < 2 Mo | **Atteint** sur mobile (700 ko AR / 502 ko EN) |
| Lighthouse desktop 95+ | **Atteint** (99 AR / 96 EN) |
| CLS < 0,1 | **Atteint** (0–0,0116) |
| Lighthouse mobile 90+ | **Non atteint** (61 AR / 69 EN) |
| LCP mobile < 2,5 s | **Non atteint** (5,17 s AR / 4,07 s EN) |
| TBT mobile < 200 ms | **Non atteint** (838 ms AR / 729 ms EN) |
| Zéro erreur JS/TS/vidéo | **Atteint** |

## Limites

- Le LCP mobile restant est un artefact du modèle de throttling Lighthouse : la trace locale non throttlée donne ~0,47 s de temps de rendu et un LCP Playwright de ~0,4 s. Le modèle simule le poster Hero (223 ko) et le JS initial dans une file réseau lente, d’où ~4–5 s lab.
- Le TBT mobile vient de l’hydratation React/GSAP (30 ScrollTriggers, pins et scrubs). Le réduire sous 200 ms exigerait de différer ou supprimer des animations — exclu par la contrainte « aucune régression d’animation/UX ». Les optimisations sans impact visuel ont été appliquées (wrapper client, coalescing des refresh).
- Les posters q90/AVIF sont visuellement équivalents (SSIM ≥ 0,99) mais ne sont plus strictement pixel-identiques ; les captures avant/après ne montrent pas de différence perceptible. Ils peuvent être annulés en restaurant les PNG.
- Aucune mesure de terrain (field CWV) ni test sur appareil physique réel n’a été effectué.

## Preuves

`docs/perf-evidence/` : `baseline-*.json`, `final-*-run*.json`, `final-*-desktop.json`, `baseline-playwright.jsonl`, `final-playwright.jsonl`, `visual/validation.json` et les captures avant/après.
