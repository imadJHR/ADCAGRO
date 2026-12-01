# C1 — Page corporate « À propos » (`/about`, `/en/about`) — révision C1.1

Branche : `feature/corporate-pages`. Aucune modification de la homepage, aucune
autre page corporate, aucun merge dans `main`, aucun déploiement.

Cette révision répond aux trois demandes de la revue graphique : typographie
arabe, direction photographique exclusive, compositions et rythme.

## 1. Typographie arabe — diagnostic et corrections

### Ce qui a été mesuré

Un audit canvas est exécuté sur **chaque titre** (`h1` à `h4`) à chaque
résolution testée. Pour chaque titre il compare :

- la boîte d'encre réelle du texte (`actualBoundingBoxAscent/Descent`) ;
- la boîte d'encre du jeu de glyphes le plus haut de la police
  (`أ إ آ ء ؤ ئ`, hamza, madda, points) ;
- la hauteur de ligne déclarée, et la boîte de masque du hero.

### Constats avant correction

- titres arabes en `line-height` 1,22–1,24 pour une encre réelle de
  1,17–1,24 em : **demi-interligne négative** sur les `h3` (ratio 0,87 à 0,98) ;
- masques du hero (`overflow: hidden` + animation GSAP) à 1,22 em : l'encre
  dépassait la boîte de ligne, d'où les **lettres coupées verticalement**
  (points sous le `ب`, hamza sous le `إ`, descendantes du `ج`/`ع`) ;
- les tailles d'affichage arabes étaient identiques aux tailles latines, sans
  marge pour les signes diacritiques.

### Corrections

| Élément | Avant | Après |
|---|---|---|
| Titre hero AR | 38–96 px, `line-height` 1,22 | 34–86 px, `line-height` **1,45** |
| Titres de chapitre AR | `line-height` 1,24 | **1,42** |
| `h3` / `h4` AR | 1,08–1,22 | **1,45** |
| Citation AR | 1,25 | **1,45** |
| Panneau partenariat AR | 1,25 | **1,42** |
| Corps de texte AR | 1,9 | 1,85 (inchangé visuellement) |
| Titres EN | 0,96–1,1 | **1,03–1,26** (marge positive pour accents/descendantes) |

Aucun masque n'a été supprimé : la hauteur de ligne rend désormais l'encre
inférieure à la boîte de ligne, donc le masque ne coupe plus rien. L'animation
`yPercent` reste identique.

### Résultat après correction (20 profils)

- encre maximale mesurée : 41,5 px (320) à 100,2 px (1920) ;
- **ratio minimal `line-height` / encre réelle en AR : 1,14** (seuil de garde :
  1,12) ;
- **aucune boîte de ligne n'est plus petite que les glyphes les plus hauts de
  la police** ;
- masques du hero : l'encre reste **2,9 px à 7,7 px à l'intérieur** du masque à
  toutes les largeurs (320 → 1920) ;
- titres latins : marge minimale **4,2 px** (320) à 6,2 px (1920).

Les 26 titres sont mesurés à chaque profil (8 largeurs × 2 langues + 4 profils
reduced motion), pas seulement au niveau de la page.

## 2. Direction photographique exclusive

La page **n'utilise plus aucune photographie de la homepage**. Les six
emplacements sont devenus des **plaques éditoriales** : aplat de marque, trame
de sillons à angle droit, code d'emplacement (`A-01`…`E-01`) et ratio cible.
Elles maintiennent les compositions en attendant les prises définitives.

| Slot | Chapitre | Ratio cible | Fichier attendu |
|---|---|---|---|
| A-01 | Hero | 21:9 (4 800 × 2 057) | `about-hero-landscape.webp` |
| B-01 | Présentation | 5:4 (3 200 × 2 560) | `about-field-detail.webp` |
| B-02 | Expertises | 4:5 (2 400 × 3 000) | `about-operations.webp` |
| C-01 | Technologie | 3:1 (3 600 × 1 200) | `about-field-band.webp` |
| D-01 | International | 16:9 (3 600 × 2 025) | `about-conditioning.webp` |
| E-01 | Partenariat | 3:4 (2 400 × 3 200) | `about-harvest.webp` |

Direction, prompts complets, négatifs, livraison et intégration :
**[`C1-ABOUT-PHOTOGRAPHY.md`](C1-ABOUT-PHOTOGRAPHY.md)**.

Le composant serveur vérifie l'existence du fichier au build : dès qu'une image
est déposée dans `public/images/corporate/`, la plaque est remplacée sans
modification de code. Le test Playwright est déjà compatible (6 slots médias,
`alt` obligatoire, aucune image cassée).

## 3. Compositions, alignements et rythme

- **Présentation** reconstruite en grille explicite : titre (colonnes 1–7) et
  chapô (9–13) sur la même ligne, puis figure 5:4 (1–7) et colonne de lecture
  (9–13) qui répartit sommaire + triad sur la hauteur de la figure
  (`align-content: space-between`). Le trou de 308 px sous le sommaire a
  disparu.
- **Technologie** ne répète plus le schéma « figure sticky + liste » : texte
  d'introduction en colonne étroite, matrice de six capacités en deux blocs à
  droite, puis **bande panoramique 3:1** en pleine largeur. C'est le seul
  format 3:1 de la page.
- **Espacements** : padding de section réduit de `clamp(72, 8.5vw, 148)` à
  `clamp(60, 6.6vw, 112)` ; marges internes réduites d'environ 20 % ; la
  citation et le panneau final respirent sans trou.
- **Contrôle des vides** : aucun écart vertical > 100 px entre blocs d'une même
  section à 390, 1024 et 1366 px (mesuré sur les enfants directs de chaque
  conteneur).
- **Rythme mesuré à 1 366 px** : hero 665 · présentation 1 161 · mission 736 ·
  expertises 890 · technologie 1 098 · valeurs 497 · international 1 306 ·
  partenariat 563. L'alternance clair / sombre / olive / clair / sombre est
  conservée, sans section de même hauteur consécutive.

## 4. Légendes arabes

Toutes les légendes sont désormais intégralement arabes. Contrôle automatique :
la page AR ne contient plus aucune des chaînes latines de légende
(`CULTIVATED LAND`, `CROP FAMILIES`, `DIGITAL AGRICULTURE`, `FIELD → MARKET`,
`DATE PALMS`, `WHEAT`…). Seuls restent les éléments de marque (`ADC`,
`05.01`) et les codes d'emplacement des plaques, volontairement latins.

## 5. Architecture (inchangée dans ses principes)

```
app/(ar)/about/page.tsx, app/(en)/en/about/page.tsx
components/corporate/
  AboutPage.tsx          composition des 8 chapitres (serveur)
  PageHero.tsx           hero + slot média + masthead
  SectionHeader.tsx      en-tête de chapitre réutilisable
  EditorialFigure.tsx    figure + légende + slot
  MediaSurface.tsx       photo si présente, sinon plaque
  MediaPlate.tsx         plaque éditoriale (code, ratio, trame)
  media.ts               vérification serveur de l'asset
  CorporateHeader.tsx    header route-aware (seul îlot client avec la motion)
  CorporateFooter.tsx
  CorporateMotion.tsx    GSAP : hero, révélations, dérive photo
  metadata.ts
  corporate.css
lib/content/about.ts     contenu typé AR/EN, slots photo, helpers d'ancrage
```

Server Components par défaut ; aucune vidéo ; aucune image de la homepage.

## 6. Accessibilité

Inchangée et re-vérifiée sur les 20 profils : lien d'évitement, `h1` unique,
ordre des titres, `aria-current`, menu mobile (Échap + retour du focus),
cibles ≥ 44 px, contrastes mesurés (label 4,76:1 ; texte 12,68:1 ; valeurs
4,76:1 ; panneau final 12,68:1), `alt` sur chaque photo informative, plaque
décorative `aria-hidden`.

## 7. Validation — 20 profils, 696 contrôles, 0 échec

Largeurs **320, 360, 390, 430, 768, 1024, 1366, 1920** en AR et EN, plus
reduced motion 390 et 1920 dans les deux langues.

| Contrôle | Résultat |
|---|---|
| Statut, `lang`, `dir`, `h1` unique | 20/20 |
| Sept chapitres présents | 20/20 |
| Débordement horizontal | 0 px partout |
| Chevauchements titre/chapô, nav/logo | 0 |
| Ancres internes | toutes résolues |
| 6 emplacements médias (plaques ou photos) | 20/20 |
| Codes et ratios des plaques | valides |
| Typographie : encre vs boîte de ligne | 0 titre en défaut |
| Masques du hero | 0 rognage |
| Révélations après scroll | 100 % |
| Menu mobile, cibles tactiles | OK |
| Erreurs JS / console / réseau | 0 |
| Vidéo lourde | 0 requête |

Hauteurs rendues (AR / EN) : 8 732 / 8 976 (320) · 8 790 / 8 978 (390) ·
9 004 / 8 909 (768) · 6 607 / 6 622 (1024) · 7 552 / 7 515 (1366) ·
9 074 / 8 788 (1920).

## 8. Lighthouse — état sans photographie

Build final, Lighthouse 13.6.0 (mobile 412×823 DPR 1,75 ; desktop 1 350×940,
`simulate`), 3 runs par profil, hôte 13–21 % CPU (médiane 17 %).

| Profil | Score | FCP | LCP | TBT | CLS | Transfert |
|---|---:|---:|---:|---:|---:|---:|
| AR mobile | 98 | 912 ms | 912 ms | 157 ms | 0,0001 | 536 Ko |
| EN mobile | 97 | 910 ms | 915 ms | 201 ms | 0 | 341 Ko |
| AR desktop | 100 | 253 ms | 253 ms | 6 ms | 0,0001 | 520 Ko |
| EN desktop | 100 | 252 ms | 252 ms | 9 ms | 0 | 326 Ko |

**Ces chiffres décrivent la page avec ses plaques, pas la version finale.** Le
LCP est ici le titre (texte), et le transfert ne contient que HTML/CSS/JS et
les polices (194 Ko d'arabe en plus pour l'AR). Une fois les six photographies
intégrées, attendre +600 à +900 Ko et un LCP porté par le hero : il faudra
refaire la mesure, sans extrapoler ces scores à la version photographiée.

## 9. Preuves

- `docs/perf-evidence/c1/about/` — 40 captures (pleine page + haut de page)
  pour les 20 profils, et `validation.json` (696 contrôles, typographie
  détaillée par titre) ;
- `docs/perf-evidence/c1/lighthouse/` — 12 rapports JSON + `runs.json` ;
- `docs/C1-ABOUT-PHOTOGRAPHY.md` — brief, prompts, ratios, intégration.

## 10. Points ouverts

1. **Photographies non fournies** : la page affiche les plaques A-01 → E-01.
   Les compositions sont validables en l'état ; le rendu final dépend des six
   prises.
2. **Revue visuelle humaine** : l'agent ne peut pas lire les images. La
   vérification est métrologique (encre, masques, boîtes, contrastes,
   débordements, vides) et les 40 captures sont fournies.
3. **Lighthouse à refaire** après intégration des photos.
4. Aucun test sur appareil physique ni mesure terrain.

## 11. Commandes

```bash
npm run build
npm run lint
node scripts/validate-about-page.mjs        # 20 profils, captures + audit typo
node scripts/run-lighthouse-about.mjs       # 12 runs
```
