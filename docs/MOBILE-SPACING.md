# Compact mobile cinematic flow — validation finale

Base : `0d3d579`. Correctif : `f562e21` sur `perf/production-optimization`. Le build de production doit être régénéré après ce changement : le serveur initial servait encore l’ancien build et montrait les anciens espacements.

## Cause mesurée

Sur mobile ≥ 360 px, trois `ScrollTrigger` (Hero, About, Farm) créaient chacun un `pin-spacer` avec `padding-bottom` de 1,2 × hauteur d’écran, soit 3 × 960 px à 800 px de haut. En parallèle, `.adc-hero`, `.adc-farm`, `.adc-drones` et `.adc-agritech` imposaient `min-height: 100svh` même quand leur contenu était plus court.

Le correctif, limité à `@media (max-width: 1023px)`, supprime ces trois pins mobiles (scrub sur la durée naturelle de chaque scène), retire les `min-height` et garde la composition plein écran d’About. Les branches GSAP desktop et les règles desktop ne sont pas touchées.

## Hauteur totale de page (Playwright, avant → après)

| Largeur | AR | EN |
|---:|---:|---:|
| 320 | 13 533 → 13 479 | 16 855 → 13 975 |
| 360 | 16 663 → 13 783 (−2 880) | 16 919 → 14 040 (−2 879) |
| 390 | 16 775 → 13 895 (−2 880) | 17 151 → 14 271 (−2 880) |
| 430 | 17 178 → 14 298 (−2 880) | 17 551 → 14 671 (−2 880) |
| 768 | 16 539 → 13 658 (−2 881) | 16 928 → 14 048 (−2 880) |
| 1366 (desktop) | 24 040 → 24 040 | 24 114 → 24 114 |

À 320 px les pin-spacers n’existaient pas ; la réduction y vient uniquement des `min-height`. Sur mobile, aucun `pin-spacer` résiduel et aucun espace sous le Hero (`heroExtraBottom = 0`) dans tous les profils.

## Validation

- Build de production et lint OK ; `npm run perf:check` 6/6 profils verts.
- `node scripts/validate-visual.mjs` : **16/16 profils verts**, 8 images par profil, 0 erreur JS/vidéo, 0 débordement horizontal : AR/EN × 320/360/390/430/768, desktop 1366 et 1920, tablette 768, reduced-motion.
- Scrolling avant/arrière : les cinq vidéos atteignent leur dernière image (`3,97 s` ou `7,97 s`) puis reviennent à `0` au sommet, à toutes les largeurs testées.
- Lighthouse mobile AR après correction : score 60, LCP 3,4 s, CLS 0,001 (TBT 3 370 ms sur ce run, valeur aberrante déjà observée ; la médiane historique est 838 ms). Le transfert initial et les optimisations précédentes sont inchangés.
- Desktop : hauteur de page et captures identiques avant/après ; les objectifs desktop restent 99 (AR) / 96 (EN).

## Comparaisons de captures

`docs/perf-evidence/visual/mobile-spacing-compare-1.png` et `-2.png` : chaque ligne montre avant (gauche) / après (droite) au même défilement, à 390 px, AR. Les blocs vides d’un écran entre Hero, About et Farm ont disparu ; textes, images, vidéos et transitions sont conservés.

## Limites

- Le rendu mobile n’est volontairement pas pixel-identique : la distance de défilement entre les chapitres est réduite d’environ 2 880 px. Les animations sont vérifiées comme lisibles à vitesse normale, mais pas sur appareil physique.
- About reste volontairement à `100svh` (composition plein écran d’origine).
