# P4 — Posters, chargement progressif et accessibilité

Base : `6a63f44` sur `perf/production-optimization`. Audit initial : `f562e21` déjà présent.

Cette intervention applique uniquement P4-A, P4-B et P4-C. Aucun espacement mobile, aucune hauteur de section, aucun `start`/`end`/`pin` GSAP, aucun texte, logo, couleur de marque, police, formulaire ou SEO n’a été modifié. Aucun merge ni déploiement.

## P4-A — Posters responsives

Les originaux restent inchangés :

- `public/images/hero/first-frame.webp` — 2 816 × 1 584, 222 732 o, SHA-256 inchangé ;
- `public/images/about/first-frame.avif` — 2 816 × 1 584, 432 386 o, SHA-256 inchangé.

Variantes WebP générées (q85, méthode 6), avec PSNR mesuré contre un redimensionnement Lanczos de l’original :

| Variante | Hero | About | PSNR Hero / About |
|---|---:|---:|---:|
| 960 × 540 | 37 882 o | 76 130 o | 40,55 / 37,60 dB |
| 1 440 × 810 | 63 068 o | 136 938 o | 41,84 / 39,01 dB |
| 1 920 × 1 080 | 91 766 o | 199 654 o | 42,86 / 39,96 dB |
| 2 560 × 1 440 | 130 752 o | 290 420 o | 43,80 / 41,02 dB |

`ResponsiveVideoPoster` sert un `srcset` de 960 à 2 560 px. Le navigateur choisit :

- 390 px mobile : 960 px ;
- 1 366 px desktop : 1 440 px ;
- 1 920 px DPR 2 : 2 560 px.

Le poster natif de `<video>` est remplacé par cette image, puis masqué après le premier `seeked` avec une frame décodée (`readyState >= 2`). Le poster reste affiché en `prefers-reduced-motion`, sans JS ou si la vidéo échoue. Le cadrage reprend `object-position` de la vidéo (65 % desktop / 60 % mobile pour Hero, centre pour About). L’en-tête HTTP `Link` utilise désormais `imagesrcset`/`imagesizes` sur les mêmes variantes, sans double téléchargement constaté.

Comparaison visuelle automatisée : **SSIM 0,962** entre l’ancien rendu Hero et le nouveau poster (zone image 390 × 350) ; About est **identique** (SSIM 1,0). Aucune frame noire sur les captures avant/après.

## P4-B — Chargement progressif

- About mobile : le warm-up ne démarre plus à `progress > 0` mais à **`progress > 0,20`** (threshold paramétré dans `createVideoScrubber`).
- Drones/Agritech : l’observateur cible désormais **le média lui-même** (`.adc-drones-visual` / `.adc-agritech-visual`) avec une marge de **0,6 × hauteur de viewport**, au lieu de la section entière avec la marge par défaut de 150 %.
- Les `start`, `end`, `pin`, `pinSpacing` et les distances GSAP sont inchangés.

Chargement observé à 390 px, page neuve, pas de cache :

| Vidéo | Avant — 1er chargement | Après — 1er chargement |
|---|---:|---:|
| Hero | y ≈ 300 | y ≈ 300 |
| About | y ≈ 300 | y ≈ 600 |
| Drones | y ≈ 1 200 | y ≈ 2 100–2 400 |
| Farm | y ≈ 1 500 | y ≈ 1 500 |
| Agritech | y ≈ 2 400 | y ≈ 3 900–4 200 |

Toutes les vidéos atteignent 3,97 s (Hero/About) ou 7,97 s (Farm/Drones/Agritech) et reviennent à 0 sur les 14 profils testés. Aucune erreur média. Aucun écran noir visible : le poster couvre le chargement et n’est retiré qu’après une frame décodée.

## P4-C — Accessibilité

Constats axe-core corrigés :

- **Cible tactile AR/EN** : passage de 15 × 16,5 px à **44 × 44 px** sous 1 200 px ; le desktop ≥ 1 200 px conserve 15 × 17 px.
- **Contraste langue inactive** : opacité 0,55 → **0,75** ; ratio 3,35:1 → **5,95:1**.
- **Nom accessible** : `aria-label="AR — العربية"` et `"EN — English"` ; le texte visible est inclus. Le conteneur devient `role="group"`.
- **Total de progression Hero** « 09 » : opacité 0,4 → **0,72** ; ratio 2,27:1 → **5,43:1**.
- **Note/statut Contact** : `#636f3d` → `#556036` sur `#e8e9d9` ; ratio 4,41:1 → **5,49:1**.

Axe-core après correction : **0 violation** à 390 AR, 390 EN et 1 366 AR/EN (top). À 390, le scan Contact avec formulaire rempli donne aussi **0 violation**. À 1 366, le scan Contact ne remonte que `page-has-heading-one` (best practice lié au H1 Hero masqué dans la vue Contact) ; ce n’est pas une violation WCAG AA, mais ce point reste à vérifier lors de la revue finale.

## P4-D — Cycle de vie du poster

Le masquage du poster était dupliqué dans `HeroVideo` et `AboutVideo` et ne réagissait qu’à `seeked` : une erreur média, une source vidée ou un démontage de breakpoint laissaient la vidéo exposée sur une surface noire. La logique est désormais centralisée dans `hooks/useVideoPoster.ts`.

Invariant : le poster n’est masqué que si `currentSrc` existe, `video.error` est nul et `readyState >= 2` ; toute transition qui invalide ces conditions (`error`, `emptied`, `loadstart`, redimensionnement ou changement d’orientation) le réaffiche. Le découpage Hero/About, le `srcset` responsive et les styles sont inchangés.

- Au repos, aucun seek n’a lieu : le poster reste donc affiché au-dessus de la première frame. C’est le comportement P4 d’origine (la frame 0 est visuellement identique) ; il s’efface au premier seek réel, c’est-à-dire au premier défilement.
- `scripts/validate-poster-lifecycle.mjs` (nouveau, `npm run perf:posters-lifecycle`) couvre 4 scénarios et 22 assertions.

| Scénario | Assertions | Résultat |
|---|---:|---|
| Desktop 1 366 AR (repos, premier seek, erreur, seeked, source vidée) | 8 | OK |
| Breakpoint 1 366 ↔ 1 023 ↔ 390 (invariant « aucune surface noire », échantillonné toutes les 25 ms) | 2 | OK |
| Mobile 390 AR (Hero scrubbé puis About au warm-up) | 6 | OK |
| Reduced motion 390 EN (posters visibles, 0 requête `.mp4`) | 6 | OK |

Les frames sont contrôlées par luminance moyenne (`drawImage` + `getImageData`) : **68,34** pour la première frame Hero desktop, **> 12** pour les frames mobile. L’erreur média est simulée par un événement `error` synthétique ; aucune panne de décodage réelle n’a été reproduite.

Preuves : `docs/perf-evidence/poster-lifecycle/poster-lifecycle.json`, `desktop-1366-at-rest.png`, `desktop-1366-emptied.png`, `mobile-390-about.png`.

## Validation Playwright

14 profils : AR/EN × 320, 360, 390, 430, 768, 1 366, 1 920 ; plus reduced motion 390 AR/EN.

| Contrôle | Résultat |
|---|---|
| Débordement horizontal | 0 sur les 14 profils |
| Écart de hauteur de section vs baseline | **0** sur tous les profils mobiles comparables |
| `pin-spacer` / pins mobiles | 0 |
| Erreurs JS / réseau | 0 |
| Vidéos en erreur | 0 |
| Dernière image + retour à 0 | 5/5 sur les 14 profils |
| Images chargées / alt manquant | toutes / 0 |
| Cibles langue mobile | 44 × 44 |
| Cibles langue desktop ≥ 1 200 | 15 × 17 (inchangées) |
| Reduced motion | 0 vidéo avec `src`, 0 requête `.mp4`, posters visibles, progression masquée |
| WebKit iPhone simulé | posters et vidéos OK, 0 erreur |
| Firefox | posters et vidéos OK, 0 erreur |

Build : OK (`next build`, TypeScript inclus). Lint : **0 erreur**, 1 warning préexistant (`beforeInteractive` dans `SiteLayout.tsx`).

## Lighthouse — résultat honnête

Protocole identique : Lighthouse 13.6.0, mobile, 390 × 844 DPR 2, simulate, 4× CPU, RTT 562,5 ms, 1 474,56 kbps descendant, 675 kbps montant.

| médiane | Avant AR | Après AR (6 runs) | Avant EN | Après EN (3 runs) |
|---|---:|---:|---:|---:|
| Performance | 87 | **82** | 87 | **94** |
| FCP | 1 065 ms | 1 075 ms | 1 064 ms | 1 064 ms |
| LCP | 3 843 ms | **4 221 ms** | 3 839 ms | **2 963 ms** |
| TBT | 128 ms | 224 ms | 140 ms | 81 ms |
| CLS | 0 | 0,0007 | 0 | 0 |
| Poids initial | 1 141 Ko | **614 Ko** | 947 Ko | **419 Ko** |

**Limite de mesure importante :** les runs AR finaux sont très dispersés (score 78–92, LCP 2,98–4,23 s, TBT 166–388 ms) alors que la charge CPU de l’hôte était de **59 %** (Chrome utilisateur ouvert, 33 processus). Les trois premiers runs AR après modification donnaient 92/91/82, LCP 2,99/2,98/4,23, TBT 166/213/211. La médiane AR n’est donc pas décisionnelle dans cet environnement. EN est stable (92–94) et montre un gain net. Aucune affirmation de gain AR n’est faite.

Les mesures **déterministes** sont les plus solides : poids initial **−46 % AR / −56 % EN**, poster Hero **−83 %** en mobile, About **−82 %** en mobile, et aucun double téléchargement.

## Preuves

- `docs/perf-evidence/p4/before-ar-390-top.png`
- `docs/perf-evidence/p4/after-ar-390-top.png`
- `docs/perf-evidence/p4/after-en-390-top.png`
- `docs/perf-evidence/p4/after-ar-1366-top.png`
- `docs/perf-evidence/p4/after-ar-390-about.png`
- `docs/perf-evidence/p4/after-ar-390-reduced.png`
- `docs/perf-evidence/p4/lighthouse-summary.json`
- `docs/perf-evidence/p4/validation-summary.json`

## Points ouverts

- LCP AR reste supérieur à 2,5 s dans plusieurs runs ; la variance hôte empêche de conclure. À refaire sur machine au repos avant revue finale.
- TBT AR monte dans plusieurs runs ; même limite de charge hôte. Aucune conclusion de régression n’est tirée.
- Pas de test sur appareil physique ni de Core Web Vitals de terrain.
- Aucun merge dans `main`, aucun déploiement. Revue indépendante ChatGPT avant production.
