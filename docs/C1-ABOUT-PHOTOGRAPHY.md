# C1 — Direction photographique exclusive de la page « À propos »

Cette page **n'utilisera plus aucune photographie de la homepage** dans son état
final. En attendant la livraison de cette série, les six emplacements affichent
les **anciennes photographies de la page About** (commit `ff0ade8`), branchées
comme médias temporaires (`temp`) derrière `MediaSurface`. Dès qu'un fichier de
la série ci-dessous est déposé avec le bon nom dans `public/images/corporate/`,
il prend automatiquement la place de l'ancien, sans modification de code.

## 1. Intention

**« Le travail de la terre »** — une série documentaire, pas une campagne
cinématographique. On montre le sol, l'eau, les gestes, la matière et la
logistique réelle. Cette série est volontairement distincte de l'univers de la
homepage (macros cinématiques, drones, lumière contrastée) : ici, la lumière
est celle du matin, la palette est neutre et chaude, le cadre est bas et
horizontal, et l'échelle est humaine.

Règles de série :

- lumière naturelle de début de matinée (≈ 5 600 K) ou temps couvert ;
- palette neutre : verts désaturés, ocres, terre, crème ; pas de teal/orange ;
- objectifs 35 mm et 50 mm, hauteur d'œil ou légèrement plus bas ;
- matière réelle : terre grumeleuse, poussière, eau, fibres, carton ;
- grain fin accepté, pas de HDR, hautes lumières non écrasées ;
- êtres humains : mains, avant-bras, dos, épaules — **aucun visage
  identifiable**, aucune mise en scène de sourire ;
- aucun logo, texte, filigrane, panneau lisible, véhicule de marque ;
- pas de vue aérienne (réservée aux autres pages corporate), pas de flare,
  pas de vignettage marqué, pas de fruits « plastiques ».

## 2. Emplacements et prompts

Chaque prompt est rédigé pour une génération texte → image. Utiliser un modèle
photographique réaliste, format paysage ou portrait selon le ratio, puis
recadrer sur le ratio cible.

### A-01 — Hero

- **Fichier** : `public/images/corporate/about-hero-landscape.webp`
- **Ratio** : 21:9 — **minimum 4 800 × 2 057 px**
- **Cadrage** : lignes de culture partant du bas du cadre vers un horizon doux ;
  point de fuite légèrement décentré à droite (`object-position: center 58%`).
- **Prompt** : *Documentary photograph of cultivated rows at first light, low
  camera angle just above the soil, long parallel furrows leading to a soft
  horizon, young green seedlings, muted ochre earth, thin morning haze, 35 mm
  lens at f/5.6, no people, no text, realistic fine grain, neutral warm colour
  grade, editorial agriculture photography, wide 21:9 composition.*
- **Négatif** : text, logo, watermark, CGI, HDR, teal and orange, lens flare,
  drone view, oversaturated green, plastic plants.
- **Note mobile** : le hero est recadré en portrait sur mobile. Fournir en plus
  `about-hero-portrait.webp` (4:5, 2 400 × 3 000 px) : *vertical crop of the
  same field, three furrows leading upward, low angle, same light*.

### B-01 — Présentation

- **Fichier** : `public/images/corporate/about-field-detail.webp`
- **Ratio** : 5:4 — **minimum 3 200 × 2 560 px**
- **Sujet** : détail honnête du sol et d'un jeune plant.
- **Prompt** : *Close documentary detail of clumped dark cultivated soil with a
  single young seedling, a few water droplets, side morning light, shallow
  depth of field, 50 mm macro, neutral earth tones, no hands, no text, fine
  grain, editorial agriculture photography, 5:4.*

### B-02 — Expertises

- **Fichier** : `public/images/corporate/about-operations.webp`
- **Ratio** : 4:5 — **minimum 2 400 × 3 000 px**
- **Sujet** : irrigation ou préparation du sol, gestes de travail.
- **Prompt** : *Documentary photograph of a drip irrigation line being
  adjusted by a worker's hands, torso and hands only, no face, work clothing,
  cultivated rows behind, morning side light, 35 mm at f/4, muted greens and
  ochre, realistic texture, no logo, no text, vertical 4:5.*

### C-01 — Technologie et innovation

- **Fichier** : `public/images/corporate/about-field-band.webp`
- **Ratio** : 3:1 — **minimum 3 600 × 1 200 px**
- **Sujet** : bande large d'une parcelle suivie, sans cliché technologique.
- **Prompt** : *Ultra-wide documentary band of a monitored crop field, neat
  rows receding, a small weather and soil sensor stake slightly out of focus in
  the foreground, overcast diffuse light, desaturated greens and earth, no
  drone view, no people, no text, 35 mm, 3:1 panoramic crop.*

### D-01 — Ambition internationale

- **Fichier** : `public/images/corporate/about-conditioning.webp`
- **Ratio** : 16:9 — **minimum 3 600 × 2 025 px**
- **Sujet** : conditionnement et manutention.
- **Prompt** : *Documentary photograph inside an agricultural produce
  conditioning space, wooden crates of dates and citrus, hands sorting fruit,
  clean working facility with window light, neutral palette, 35 mm at f/4, no
  branding, no readable text, no faces, realistic detail, 16:9.*

### E-01 — Partenariat

- **Fichier** : `public/images/corporate/about-harvest.webp`
- **Ratio** : 3:4 — **minimum 2 400 × 3 200 px**
- **Sujet** : récolte, matière et geste.
- **Prompt** : *Vertical documentary photograph of hands holding freshly
  harvested produce against a cultivated field, warm neutral morning light,
  light dust, shallow focus, no face, no logo, no text, fine grain, 3:4.*

## 3. Livraison technique

| Point | Exigence |
|---|---|
| Format | WebP qualité 80 (master TIFF 16 bits conservé hors dépôt) |
| Profil | sRGB, pas de conversion CMJN |
| Poids | ≤ 350 Ko par image après export WebP (les variantes responsives sont générées par Next) |
| Recadrage | ratio exact ci-dessus, aucun redimensionnement non proportionnel |
| Netteté | pas d'accentuation agressive (halos), pas de réduction de bruit plastique |
| Droits | usage web mondial, pas de personne identifiable sans autorisation |
| Interdits | texte incrusté, logo, IA visible (mains, fibres, feuilles fondues), collage |

## 4. Intégration

1. Déposer les fichiers avec **exactement** les noms ci-dessus dans
   `public/images/corporate/`.
2. Rebuilder (`npm run build`) ou relancer `next dev`.
3. La page bascule automatiquement plaque → photographie (le serveur vérifie
   l'existence du fichier au rendu). Aucun code à modifier.
4. Contrôler avec `node scripts/validate-about-page.mjs` : 6 emplacements
   médias, aucun `alt` manquant, aucune image cassée, typographie inchangée.
5. Refaire le Lighthouse : les chiffres actuels (sans photo) vont évoluer
   d'environ +600 à +900 Ko et le LCP sera porté par le hero.
