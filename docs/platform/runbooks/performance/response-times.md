---
last-verified: 2026-12-26
---

# Temps de réponse

À ouvrir quand le couple trouve l'app lente : lire, dans les journaux de la VM, combien de temps prennent l'API et le serveur de la PWA ([décision plateforme 0023](../../decisions/0023-temps-de-reponse-dans-les-journaux.md)).

Niveau de preuve : commandes `jq` essayées le 2026-12-26 sur des lignes d'essai locales (E2E de l'API et `next start`), pas encore sur la VM.

## Quand l'utiliser

L'app met du temps à s'ouvrir, à changer d'onglet ou à enregistrer, de temps en temps ou tout le temps.

## Impact

Aucun : la lecture des journaux ne change rien en production.

## Diagnostic

Sur la VM (`ssh cadence`), depuis `~/cocooning`. Les journaux de Docker ne gardent que la vie du conteneur : une release (`up -d`) recrée `api` et `web` et efface les lignes d'avant. Pour les garder, les copier avant la release : `docker compose -f infrastructure/compose/docker-compose.prod.yml logs --no-log-prefix api > ~/backups/api-$(date +%F).log` (et `web`).

```
C="docker compose -f infrastructure/compose/docker-compose.prod.yml"
```

1. **API, par route** : 95e centile, médiane, maximum (en millisecondes), nombre, route ; la plus lente en haut.

    ```
    $C logs --no-log-prefix --since 72h api | grep '"Request finished"' | jq -s -r 'group_by(.method + " " + (.route // "-")) | map((map(.durationMs) | sort) as $d | {r: (.[0].method + " " + (.[0].route // "-")), n: length, p50: $d[(length/2|floor)], p95: $d[(length*0.95|floor)], max: $d[-1]}) | sort_by(-.p95) | .[] | "\(.p95)\t\(.p50)\t\(.max)\t\(.n)\t\(.r)"'
    ```

2. **PWA, par page et par genre** (`DOCUMENT` : page ouverte ; `RSC` : navigation ou relecture après un geste ; `ACTION` : server action ; `ROUTE_HANDLER` : photo ou flux des courses, qui dure tant que la liste est ouverte ; `PREFETCH` : préchargement) :

    ```
    $C logs --no-log-prefix --since 72h web | grep '"Request finished"' | jq -s -r 'group_by(.kind + " " + .method + " " + .path) | map((map(.durationMs) | sort) as $d | {r: (.[0].kind + " " + .[0].method + " " + .[0].path), n: length, p50: $d[(length/2|floor)], p95: $d[(length*0.95|floor)], max: $d[-1]}) | sort_by(-.p95) | .[] | "\(.p95)\t\(.p50)\t\(.max)\t\(.n)\t\(.r)"'
    ```

3. **Les requêtes lentes dans le temps** (heure UTC, durée, requête), pour voir si elles tombent ensemble :

    ```
    $C logs --no-log-prefix --since 72h api web | grep '"Request finished"' | jq -r 'select(.durationMs >= 1000) | "\(.time/1000|floor|todate)\t\(.durationMs)\t\(.method) \(.route // .path)"' | sort
    ```

    `GET /health` (le contrôle de santé de Docker, toutes les 30 secondes) sert de sonde : lent lui aussi, c'est la VM qui était occupée, pas une page.

## Résolution

Lire les résultats ainsi :

1. Une route de l'API lente à chaque fois : sa requête en base ou son appel extérieur (OpenStreetMap, Photon, Gemini) ; regarder son use case.
2. Une page de la PWA lente alors que ses routes de l'API sont rapides : le rendu, ou le nombre de lectures de la page (`RSC` après chaque geste) ; afficher le résultat d'un geste sans attendre la relecture.
3. Tout lent aux mêmes minutes, `/health` compris : la VM est occupée (tâches de fond, sauvegarde de 3 h, Cadence) ; `uptime` et `docker stats --no-stream` au moment où c'est lent.
4. Tout rapide dans les journaux alors que l'app reste lente sur le téléphone : le réseau (Tailscale Funnel) ou l'app rechargée par le téléphone ; mesurer dans le navigateur (risque de la décision plateforme 0023).

## Vérification

Après une correction et une release, relancer les mêmes commandes après quelques jours : le 95e centile de la route ou de la page visée baisse.

## Escalade

Rien à restaurer : la mesure ne change aucune donnée. Si les journaux grossissent trop (`docker system df`), recréer le conteneur concerné par `up -d --force-recreate <service>` après en avoir copié les lignes.
