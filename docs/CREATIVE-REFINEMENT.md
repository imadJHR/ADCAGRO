# ADCAGRO · Refonte de l’expérience

Branche `feature/corporate-pages`. Référence avant travaux `3b30684`.

Les sept destinations sont disponibles en arabe à la racine et en anglais sous `/en`. Les liens d’activités, la structure institutionnelle et les métadonnées des routes existantes ont servi de base à la refonte.

## Audit avant modification

| Constat dans le navigateur | Correction |
| --- | --- |
| Sur l’accueil anglais à 1 440 × 900, le parcours animé ajoutait environ 25 469 px de défilement au-delà de la fenêtre. About et Gestion agricole occupaient la même position pendant l’épinglage. | Une séquence de germination utilise un élément CSS sticky uniquement sur les grands écrans équipés d’un pointeur précis. Les autres chapitres suivent le flux du document. |
| Des titres internes étaient encore invisibles à la capture initiale, et les zones de coupe dépendaient des boîtes de ligne. | Les titres sont affichés dès le premier rendu. Les images intérieures bénéficient d’un mouvement léger sur les navigateurs compatibles. |
| Sur le premier écran mobile, le texte et les espacements repoussaient la graine. | Le premier écran rapproche le texte, les deux accès et l’image. Les compositions internes empilent la copie puis la photographie. |
| Les affiches vidéo étaient pilotées selon des mécanismes différents et des médias pouvaient se charger avant le premier défilement. | Le premier écran repose sur une image réactive. Les autres affiches d’attente restent en place pendant la préparation de leur vidéo. Les fichiers vidéo se chargent en fonction du défilement si le mouvement est activé. |
| Les visuels de Vision, Cultures et Export étaient réutilisés dans À propos et les dossiers d’activités. Certains dossiers reprenaient aussi les affiches vidéo de l’accueil. | Les pages internes utilisent leurs propres photographies. L’index des activités dispose de quatre vignettes de reportage distinctes des images des dossiers. |
| Plusieurs numéros, flèches et légendes pouvaient être interprétés comme des commandes ou des données. | Les flèches renvoient à des destinations réelles. Les étapes ordonnées, les intitulés d’offre et les détails utiles restent identifiables. |

## Médias et provenance

Les **19 photographies illustratives** ci-dessous ont été produites avec OpenAI Image Generation pour cette refonte. Elles représentent des scènes fictives. Les pages les présentent comme des illustrations générées. Les originaux ont été contrôlés visuellement et exportés en WebP sRGB. Next.js fournit les tailles adaptées au viewport.

| Emplacement | Fichiers sous `public/images/corporate` | Direction photographique |
| --- | --- | --- |
| À propos | `about-hero-landscape.webp`, `about-field-detail.webp`, `about-operations.webp`, `about-field-band.webp`, `about-conditioning.webp`, `about-harvest.webp` | Rangées à hauteur de sol, semis, irrigation, observation du champ, tri des dattes et moisson. |
| Index des activités | `activities-hero.webp`, `overview-farm.webp`, `overview-drones.webp`, `overview-agritech.webp`, `overview-export.webp` | Parcelles à l’échelle du paysage, puis quatre scènes de terrain resserrées. |
| Gestion agricole | `farm-management-hero.webp`, `farm-management-detail.webp` | Oliveraie et contrôle de l’humidité au niveau de la ligne de plantation. |
| Drones | `agricultural-drones-hero.webp`, `agricultural-drones-detail.webp` | Appareil en contexte, puis lecture aérienne de bandes cultivées. |
| Agritech | `agritech-hero.webp`, `agritech-detail.webp` | Observation humaine, puis capteur au niveau de la parcelle. |
| Export | `export-supply-hero.webp`, `export-supply-detail.webp` | Manutention des récoltes et agrumes en préparation. |

`public/brand/field-atlas.svg` adapte le dessin original ADC G1.1 « Topographic atlas » fourni dans le dossier local de créations. Les textes cartographiques fictifs ont été retirés pour son usage en illustration de contact. Les diagrammes de culture, filière et vision déjà présents dans le code sont rendus sans animation liée au défilement. Le logo ADC et les vidéos H.264 du site restent les médias de la marque présents dans le dépôt. Le réencodage testé a augmenté le poids des cinq vidéos et n’a pas été retenu.

La police variable Noto Sans Arabic a été réduite aux plages arabes utilisées par le site et aux graisses 400–700, avec conservation des tables de mise en forme. Le WOFF2 est préchargé sur l’accueil arabe et utilisé lorsqu’un texte arabe est rendu. Le dépôt inclut la licence SIL OFL 1.1. [Source Noto Sans Arabic et licence](https://github.com/google/fonts/blob/main/ofl/notosansarabic/OFL.txt)

## Vérifications reproductibles

```powershell
npm run build
npx --no-install tsc --noEmit
npm run lint
npm run start -- --hostname 127.0.0.1 --port 3000
```

Dans une seconde console, `node scripts/validate-refinement.mjs` vérifie les 14 routes, les 12 largeurs demandées, deux profils paysage et les interactions. Chrome, Edge, Firefox et WebKit sont utilisés lorsqu’ils sont installés. Le rapport JSON est enregistré sous `out/creative-qa/after`. Les captures et les vidéos ont été générées dans ce même dossier de travail ignoré par Git.

La recette consolidée a validé 287 cas Playwright. La matrice complète a été suivie d’une reprise des interactions sur le dernier build. Les quatre scénarios d’affiches et les six profils d’accueil passent. Aucun des six profils ne demande de fichier vidéo au repos. Le build, TypeScript et ESLint passent.

Le dossier de preuves s’ouvre avec `out/creative-qa/index.html`. Il contient les captures avant/après, quatre enregistrements du défilement et les rapports Lighthouse et Playwright détaillés.

La validation navigateur est réalisée sur Windows. Les tests de contact préparent un brouillon local. L’ouverture d’un message préadressé dépend de la configuration de `NEXT_PUBLIC_ADC_CONTACT_EMAIL`.

## Lighthouse avant et après

Lighthouse 13.6.0 sur les builds de production locaux, avec les profils mobiles et ordinateur par défaut. La référence provient d’une deuxième passe isolée. Pour le mobile arabe après refonte, les scores ont été 62, 85 et 87. Le tableau reprend le passage au score médian et ses mesures correspondantes.

| Profil | Performance | LCP | TBT | CLS | Transfert |
| --- | ---: | ---: | ---: | ---: | ---: |
| Arabe mobile | 76 → 85 | 4,53 → 3,45 s | 337 → 274 ms | 0 → 0 | 617 → 495 Kio |
| Arabe ordinateur | 99 → 98 | 0,89 → 0,81 s | 32 → 107 ms | 0,001 → 0 | 1 919 → 429 Kio |
| Anglais mobile | 90 → 95 | 3,13 → 2,96 s | 221 → 56 ms | 0 → 0 | 423 → 412 Kio |
| Anglais ordinateur | 100 → 100 | 0,67 → 0,76 s | 37 → 4 ms | 0 → 0 | 1 724 → 346 Kio |

L’objectif de 90 pour le mobile arabe reste à atteindre. Les trois autres profils atteignent leur objectif. Les mesures rendues par Lighthouse dépendent de la charge de la machine et du profil simulé. Elles seront à compléter sur des téléphones réels et avec les mesures de production.

## Défilement enregistré

Le scénario Chrome rejoue un aller et un retour en 11,5 s. Les deux enregistrements sont effectués avec un rendu logiciel. Les intervalles entre frames incluent le coût de la capture. La mémoire ci-dessous est celle du tas JavaScript après défilement.

| Profil | Distance au-delà de la fenêtre | Intervalle au 95e centile | Intervalles de plus de 32 ms | Tas JS après défilement |
| --- | ---: | ---: | ---: | ---: |
| Arabe mobile | 13 180 → 12 300 px | 16,8 → 16,8 ms | 13 → 3 | 4,9 Mio |
| Anglais ordinateur | 25 469 → 12 421 px | 50,1 → 50,0 ms | 276 → 251 | 6,0 Mio |

Le défilement ordinateur demande environ 51 % de distance en moins. La capture logicielle conserve un intervalle élevé sur le grand écran. Une mesure sans capture n’a pas produit assez de frames dans cet environnement pour conclure sur la cadence matérielle.
