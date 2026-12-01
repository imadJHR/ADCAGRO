# C1 — Page corporate « À propos » (`/about`, `/en/about`)

Branche : `feature/corporate-pages`, créée depuis `origin/main` à jour
(`9a23d9e` — « Merge ADCAGRO production optimizations P3–P4.1 »).
Aucune modification de la homepage ni de ses animations ; aucun merge dans
`main`, aucun déploiement.

## 1. Ce qui a été livré

| Route | Locale | Rendu |
|---|---|---|
| `/about` | arabe, `dir="rtl"` | statique |
| `/en/about` | anglais, `dir="ltr"` | statique |

Huit chapitres, dans l'ordre demandé : hero photographique, présentation,
mission et vision, expertises, technologie et innovation, valeurs,
ambition internationale, invitation au partenariat.

## 2. Direction artistique

Corporate Editorial Premium, construit uniquement avec l'identité existante :

- palette `#f4f0e5` / `#252c1b` / `#636f3d` / `#b4c778`, logo et polices
  actuels (`SiteLayout` inchangé) ;
- grille 12 colonnes, compositions asymétriques (7/5, 8/4, 1,35/1) ;
- filets 1 px, micro-labels en capitales espacées, numérotation `01 → 08`,
  légendes photo en deux parties, aucun arrondi, aucune ombre ;
- grandes photographies plein cadre ou en colonne, avec dégradés de
  lisibilité contrôlés (pas de voile uniforme) ;
- un seul bandeau sombre, un bandeau olive, un panneau final sombre : le
  rythme alterne clair / sombre sans effet « carte » ;
- aucune vidéo, aucun slider, aucune bibliothèque d'animation ajoutée.

Animations GSAP légères (`components/corporate/CorporateMotion.tsx`) :

- hero : les deux lignes du titre montent une fois au chargement (masque
  `overflow: hidden`, 0,9 s, `power3.out`), puis le chapô apparaît ;
- chaque bloc marqué `data-corp-reveal` apparaît au scroll (opacité + 26 px,
  une seule fois) ;
- les photographies dérivent de `scale(1.05)` à `scale(1)` en scrub ;
- `prefers-reduced-motion` coupe tout, y compris en changement dynamique
  (`gsap.matchMedia`), et les contenus restent visibles sans JS.

## 3. Architecture

```
app/(ar)/about/page.tsx          route AR + metadata
app/(en)/en/about/page.tsx       route EN + metadata
components/corporate/
  AboutPage.tsx                  composition serveur des 8 chapitres
  PageHero.tsx                   hero photographique + masthead
  SectionHeader.tsx              en-tête de chapitre réutilisable
  EditorialFigure.tsx            figure + légende, image optimisée
  CorporateHeader.tsx            header route-aware (menu client)
  CorporateFooter.tsx            footer réutilisable
  CorporateMotion.tsx            unique îlot client GSAP
  metadata.ts                    canonical + hreflang + OG par locale
  corporate.css                  système éditorial `adc-corp-*`
lib/content/about.ts             contenu typé AR/EN + helpers d'ancrage
```

- **Server Components par défaut** : seuls le menu du header et l'îlot de
  motion hydratent.
- Le header et le footer réutilisent les classes existantes (`adc-header`,
  `adc-footer`) : même logo, mêmes cibles tactiles, même menu mobile, mais
  liens résolus depuis une route corporate (`/#farm-management`,
  `/en/#contact`, bascule AR ↔ EN sur `/about` ↔ `/en/about`).
- Images : `next/image`, `fill` + `sizes` par contexte ; le hero utilise
  `preload` (Next 16, `priority` étant déprécié), tout le reste est `lazy`.
- Metadata par locale : titre, description, canonical `/about` ou
  `/en/about`, alternates `ar` / `en` / `x-default`, Open Graph et Twitter.

## 4. Contenu — aucune invention

Chaque phrase factuelle de la page est reprise **verbatim** de l'existant
(`lib/i18n-core.ts`, `lib/i18n-rest.ts`, composants de la homepage). Aucun
chiffre, date, certification, partenaire, pays ou engagement n'a été ajouté.

| Chapitre | Contenu | Source |
|---|---|---|
| 01 Hero | « From the first stage of growth… », « Rooted in nature. / Driven by expertise. », tagline « From seed to world. » | hero + footer existants |
| 02 Présentation | « We connect agricultural production… » + « From land preparation to harvest… » | section About + Farm |
| 03 Mission / vision | mission « We develop integrated agricultural solutions… » ; vision « Our vision is to connect… » | About + Vision |
| 04 Expertises | 4 domaines + sous-listes (Land Preparation, Aerial Monitoring, Connected Agriculture, Harvest & sourcing…) | Farm, Drones, Agritech, Export |
| 05 Technologie | 6 capacités avec leurs descriptions | Drones + Agritech |
| 06 Valeurs | Respect for the land / Progress through innovation / Long-term value | Vision |
| 07 International | « From harvest to global markets. » + 4 étapes de la chaîne | Export & Supply Chain |
| 08 Partenariat | « Let's grow together. », texte de contact, « Start a conversation. » | Contact |

Seuls les libellés structurels sont nouveaux : numéros de chapitre, titres de
rubriques (« Presentation », « Mission & Vision », « Partnership »…), libellé
« On this page » / « محتويات الصفحة », boutons, légendes photo. Ils ne
portent aucune affirmation factuelle.

## 5. Accessibilité (WCAG AA)

- lien d'évitement « Aller au contenu » en début de page ;
- un seul `h1`, ordre des titres contrôlé (`h2` par chapitre, `h3`/`h4` pour
  les sous-listes) — aucun saut de niveau détecté ;
- header : `aria-current="page"` sur « À propos », bascule de langue
  étiquetée `AR — العربية` / `EN — English`, menu mobile avec
  `aria-expanded`, `aria-controls`, fermeture par `Échap` et retour du focus ;
- contrastes mesurés : label olive/ivoire **4,76:1**, texte courant
  **12,68:1**, valeurs ivoire/olive **4,76:1**, panneau final **12,68:1** ;
- cibles tactiles ≥ 44 px (menu, langues, boutons) ;
- toutes les images informatives ont un `alt` ; la seule image décorative
  (frame Agritech) porte `alt=""` + `aria-hidden="true"` ;
- `scroll-margin` sur les chapitres, focus visible adapté aux fonds sombres.

## 6. Validation

- `npm run build` : **OK**, `/about` et `/en/about` générées en statique.
- `npm run lint` : **0 erreur**, 1 avertissement préexistant
  (`beforeInteractive` dans `SiteLayout.tsx`, homepage inchangée).
- `node scripts/validate-about-page.mjs` : **6 profils, 173 contrôles,
  0 échec** (AR/EN × mobile 390 ; AR/EN × desktop 1366 ; AR 1920 ;
  AR reduced motion 390).

| Contrôle | Résultat |
|---|---|
| Statut 200, `lang`/`dir` corrects | 6/6 |
| Un seul `h1`, ordre des titres | OK |
| Débordement horizontal | 0 px sur les 6 profils |
| Chevauchement titre/chapô et nav/logo | 0 |
| Ancres internes résolues | toutes |
| Images chargées après scroll | toutes |
| Erreurs JS / console / requêtes | 0 |
| Révélations visibles après scroll | 100 % |
| Menu mobile (5 liens, `aria-expanded`, `Échap`, focus) | OK |
| Reduced motion (transform none, contenus visibles) | OK |
| Vidéo lourde chargée | 0 requête |

## 7. Lighthouse (build final, hôte 7–19 % CPU, médiane 16 %, 1,5–1,7 Go libres)

3 runs par profil, réglages identiques aux preuves du dépôt (Lighthouse
13.6.0 : mobile 412×823 DPR 1,75 / desktop 1 350×940 DPR 1, `simulate`).

| Profil | Score | FCP | LCP | TBT | CLS | Transfert |
|---|---:|---:|---:|---:|---:|---:|
| AR mobile | **83** (83) | 1 063 ms | 4 453 ms | 126 ms | 0,0003 | 777 Ko |
| EN mobile | **94** | 911 ms | 2 954 ms | 123 ms | 0 | 582 Ko |
| AR desktop | **99** | 293 ms | 920 ms | 1 ms | 0,0001 | 1 014 Ko |
| EN desktop | **100** | 251 ms | 604 ms | 4 ms | 0 | 820 Ko |

Lecture honnête :

- desktop est excellent et stable (99–100, LCP < 1 s) ;
- EN mobile est bon (94, LCP 2,95 s) ;
- **AR mobile reste à 4,45 s de LCP**, comme la homepage (4,22 s) : c'est le
  même artefact de simulation. Le LCP observé non throttlé est de ~230 ms ;
  l'écart AR/EN vient des **194 Ko de polices arabes** que seule la page AR
  charge. Aucune correction n'a été tentée ici : cela toucherait le layout
  partagé avec la homepage, hors périmètre C1.
- Le transfert mobile (777 Ko AR / 582 Ko EN) est supérieur à la homepage
  (614 / 420 Ko) parce que la page charge en plus la photographie de
  présentation (123 Ko) et celle des expertises (98 Ko), proches du viewport
  et donc chargées tôt malgré `loading="lazy"`.
- Aucun chiffre de terrain : pas de test sur appareil physique, pas de CWV
  réels.

## 8. Captures complètes

`docs/perf-evidence/c1/about/` — JPEG pleine page + haut de page :

| Profil | Hauteur rendue | Fichiers |
|---|---:|---|
| AR mobile 390 | 9 249 px | `ar-mobile-full.jpg`, `ar-mobile-top.jpg` |
| EN mobile 390 | 9 586 px | `en-mobile-full.jpg`, `en-mobile-top.jpg` |
| AR desktop 1 366 | 8 160 px | `ar-desktop-full.jpg`, `ar-desktop-top.jpg` |
| EN desktop 1 366 | 8 134 px | `en-desktop-full.jpg`, `en-desktop-top.jpg` |
| AR wide 1 920 | 9 970 px | `ar-wide-full.jpg`, `ar-wide-top.jpg` |
| AR reduced motion 390 | 9 249 px | `ar-reduced-full.jpg`, `ar-reduced-top.jpg` |

Plus `validation.json` (données détaillées des 173 contrôles).

## 9. Photographies

### Réutilisées telles quelles

| Chapitre | Fichier | Dimensions | Statut |
|---|---|---|---|
| 01 Hero | `images/vision/land.jpg` | 3136×1344 | paysage cultivé, recadré en 16:9 desktop |
| 02 Présentation | `images/crops/olives.webp` | 2048×2048 | oliveraie, recadrée 4:3 |
| 04 Expertises | `images/crops/dates.webp` | 2464×1760 | palmiers-dattiers |
| 05 Technologie | `images/agritech/first-frame.avif` | 1584×2816 | portrait, traité en décoratif |
| 07 International | `images/export/packing.jpg` | 2320×1856 | recadrée 16:9 |
| 08 Partenariat | `images/crops/wheat.jpg` | 1856×2320 | blé, plein cadre |

### Assets à créer (recommandés, non bloquants)

La page fonctionne avec l'existant. Pour lever les deux limites visibles
(recadrage mobile du hero, répétition avec la homepage), cinq prises sont
recommandées :

| Fichier cible | Format | Sujet | Usage |
|---|---|---|---|
| `images/corporate/hero-field-portrait.jpg` | 3:4, ≥ 2400 px de haut | rangées de culture, lumière rasante, profondeur | hero mobile (évite le recadrage d'un paysage) |
| `images/corporate/hero-landscape.jpg` | 21:9, ≥ 4000 px | vue large de parcelles exploitées | hero desktop (remplace `vision/land.jpg`) |
| `images/corporate/operations-portrait.jpg` | 4:5, ≥ 2400 px | irrigation ou travail du sol, sans visage identifiable | chapitre 02 |
| `images/corporate/packing-wide.jpg` | 16:9, ≥ 3200 px | chaîne de conditionnement, gestes et matière | chapitre 07 |
| `images/corporate/detail-texture.jpg` | 4:3, ≥ 2000 px | matière végétale (feuille, grain, sol) | respiration entre chapitres |

Contraintes : originaux non retouchés en sRGB, pas de texte incrusté, pas
d'image générée par IA, droits d'usage documentés, `alt` fourni avec le
fichier. Les variantes WebP/AVIF et `sizes` seront générées à l'intégration.

## 10. Limites et points ouverts

1. **Revue visuelle humaine requise.** L'agent ne peut pas lire les images :
   la vérification est programmatique (boîtes, opacités, contrastes,
   débordements, chevauchements, ordre des titres) et les 12 captures sont
   fournies pour la validation graphique du client.
2. **LCP AR mobile 4,45 s** (labo simulé) : artefact polices arabes partagé
   avec la homepage, non traité ici.
3. **Recadrage mobile du hero** depuis un paysage : à remplacer par la prise
   portrait listée ci-dessus.
4. Aucun test sur appareil physique ni mesure terrain.
5. **Validation client et revue indépendante ChatGPT attendues** avant toute
   suite (autres pages corporate, merge, déploiement).

## 11. Commandes

```bash
npm run build
npm run lint
node scripts/validate-about-page.mjs      # 6 profils, captures + validation.json
node scripts/run-lighthouse-about.mjs     # 12 runs Lighthouse
```
