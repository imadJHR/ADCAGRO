# Diagnostic LCP — polices bloquées (exploratoire, non concluant)

Ce dossier contient 6 runs Lighthouse mobile (3 AR, 3 EN) exécutés avec
`--blocked-url-patterns=*woff2*`, dans l'objectif d'isoler l'écart de LCP
simulé entre AR (4,22 s) et EN (2,99 s) constaté dans `../runs.json`.

**Ce test ne permet pas de conclure.** Deux artefacts le rendent non
comparable à la matrice principale :

- chaque police bloquée reste comptée comme requête en échec (`statusCode = -1`)
  et entre dans le graphe Lantern : 15 requêtes bloquées côté AR, ce qui change
  la concurrence réseau simulée ;
- un run a produit l'avertissement « The tested device appears to have a slower
  CPU than Lighthouse expects », absent des 20 runs de la matrice principale.

Résultats bruts (médiane de 3) :

| Locale | Score | LCP | Requêtes | Transfert |
|---|---:|---:|---:|---:|
| AR, `.woff2` bloqués | 89 | 3 053 ms | 35 | 391 Ko |
| EN, `.woff2` bloqués | 88 | 3 442 ms | 35 | 391 Ko |

AR baisse (4 223 → 3 053 ms) mais EN monte (2 987 → 3 442 ms) : le protocole
modifie les deux profils, il ne démontre donc pas que les polices arabes
expliquent l'écart. Aucune conclusion n'est reprise dans le rapport P4.1 ;
l'écart AR/EN y reste documenté comme non expliqué.
