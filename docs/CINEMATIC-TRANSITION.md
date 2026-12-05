# ADCAGRO · Transition Hero → About

Référence `03fc358` sur `feature/corporate-pages`. Le périmètre couvre le défilement de l’accueil, les affiches vidéo et le raccord entre la germination et About. Une référence a été rejouée à partir du build avant correction.

## Causes et corrections

| Observation | Cause technique | Correction |
| --- | --- | --- |
| Le bas du Hero et le haut d’About coïncidaient à la sortie du sticky. L’image changeait sur une ligne franche pendant que le texte de la germination restait visible. | Le CSS basculait directement entre deux surfaces avec des images et des contrastes distincts. | Sur les écrans où le Hero est sticky, la surface d’About recouvre les premiers 18 % de hauteur de fenêtre du raccord. Le masque de cette surface s’ouvre progressivement dans cette zone. Le contenu reste dans le flux natif et le départ du Hero ne change pas de géométrie pendant le mouvement. |
| Le premier essai de raccord montrait brièvement deux plantules. | La première image d’About reprend la plantule du Hero. Quand les sections se déplacent, les deux cadres peuvent montrer ce sujet à des hauteurs différentes. | Les deux cadres sont compensés par translation pendant le passage. Ils partagent les coordonnées de la fenêtre au moment du raccord, tandis que les sections suivent leur défilement natif. Les offsets sont calculés par ScrollTrigger et se rejouent en sens inverse. |
| Des images d’attente réapparaissaient au milieu de la séquence et lors de l’inversion du sens. | `seeked` et `readyState` ne suffisaient pas à établir que la nouvelle image avait été remise au compositeur. L’ancienne logique pouvait réafficher le poster pendant une recherche d’image. | `requestVideoFrameCallback` contrôle la remise d’une image cohérente avec le temps courant avant de retirer le poster. Une erreur ou un changement de source le rétablit. Un chemin de repli utilise `seeked` et les données disponibles si l’API manque. |
| Lors d’un geste brusque, le masque et la vidéo pouvaient présenter des instants différents. | La progression était continue côté GSAP et la vidéo recevait des positions fractionnaires. Une relance de 300 ms pouvait se déclencher pendant une recherche en cours. | Une même progression de scroll positionne la timeline et la cible vidéo. Les cibles sont quantifiées aux images des clips à 30 i/s. Le moteur ne conserve que la dernière position demandée et reprend sur les événements natifs du média. La dernière image de germination est tenue pendant la sortie du texte. |

Le masque de germination et le sticky restent actifs sur ordinateur compatible. Sur mobile et avec `prefers-reduced-motion`, la géométrie de raccord respecte les modes déjà prévus par le site. Les routes, contenus, photographies et métadonnées restent hors du périmètre.

## Protocole

`scripts/audit-cinematic-transition.mjs` rejoue le même déplacement dans Chrome avec les contenus RTL `/` et LTR `/en`. Le scénario inclut une avance progressive, des pauses, des sauts, une inversion et le retour à l’origine. Le rapport JSON contient les intervalles de `requestAnimationFrame`, les échantillons de géométrie et les temps des images signalées par le compositeur. Un passage séparé active l’enregistrement WebM. Les cadences d’enregistrement ne servent pas de mesure de fluidité.

Les mesures sont des observations sur le poste de test, avec le compositeur GPU et le décodeur matériel signalés comme actifs par Chrome. Les intervalles `requestAnimationFrame` mesurent les rappels du navigateur. Le clip source est encodé à 30 images/s et sa progression s’inscrit dans une interface qui vise 60 images/s.

## Résultats à 1 280 × 800

| Profil | FPS moyens avant → après | 95e centile avant → après | Plus long intervalle avant → après |
| --- | ---: | ---: | ---: |
| AR / RTL | 58,5 → 59,7 | 16,8 → 16,9 ms | 117 → 50 ms |
| EN / LTR | 14,6 → 49,5 | 17,0 → 16,9 ms | 6 436 → 917 ms |

Chrome a signalé Intel UHD Graphics via Direct3D 11 avec la composition GPU activée. Le passage LTR de référence a subi une interruption isolée de plus de six secondes. Les mesures ne permettent pas d’attribuer ces interruptions au site. La version finale s’approche de 60 FPS en RTL sur ce passage. Les interruptions LTR abaissent encore la moyenne malgré un intervalle typique de 16,7 ms.

Sur la version finale, les cinq vérifications de position vidéo passent par langue. Elles couvrent des positions intermédiaires, une inversion, le franchissement du sticky et le retour à la première image. Les quatre contrôles d’affiche couvrent le décodage, la reprise après erreur, les changements de taille et la préférence de réduction de mouvement. Les rapprochements vidéo côte à côte et les données brutes sont disponibles dans `out/cinematic-transition/index.html`.
