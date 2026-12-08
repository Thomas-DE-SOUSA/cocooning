---
last-verified: 2026-12-08
---

# Positions des dates

Ce runbook cherche sur la VM la position des dates qui ont une adresse sans position (R15 des [règles des dates](../../../business-rules/outings/rules.md)), pour qu'ils apparaissent sur la carte. À lancer une fois, juste après la mise en production de la version qui cherche la position à l'enregistrement ([décision 0071](../../../decisions/outings/0071-carte-des-dates.md)).

Niveau de preuve : vérifié en E2E contre un Postgres 17 de test, avec un faux Photon (`apps/couple/api/test/commands/locate-outings.e2e-spec.ts`) ; pas encore lancé sur la VM.

## Quand l'utiliser

- Première mise en production de la version qui cherche la position d'un date à l'enregistrement : les dates tapés à la main avant elle n'ont pas de position.
- Après une panne de Photon : les dates enregistrés pendant la panne sont restés sans position.

## Impact

Un date sans position n'a pas de point sur la carte et vient à la fin d'« Autour de moi » (R16). Rien d'autre ne change : la liste, les filtres et la zone « Où » marchent sans position.

## Diagnostic

Sur la VM, depuis `~/cocooning` :

1. `docker compose -f infrastructure/compose/docker-compose.prod.yml ps api` : le service est `healthy`. Sinon, suivre d'abord le [runbook de mise en production](../../../../platform/runbooks/deployment/production.md).
2. Compter les dates à chercher :

   ```sh
   docker compose -f infrastructure/compose/docker-compose.prod.yml exec postgres \
     psql -U cocooning -d cocooning -c "SELECT count(*) FROM outing WHERE deleted_at IS NULL AND address IS NOT NULL AND latitude IS NULL;"
   ```

## Résolution

La commande `locate-outings` ([décision plateforme 0016](../../../../platform/decisions/0016-commandes-d-exploitation-dans-l-api.md)) ne prend aucun argument. Elle lit, pour tous les couples, les dates vivants qui ont une adresse sans position, demande à Photon la position de chaque adresse, un date à la fois avec une pause de 1,1 seconde entre deux appels (`PHOTON_PAUSE_MS`, pour le Photon public), et enregistre chaque position trouvée sous le couple du date. Elle tourne dans un conteneur jetable de l'image `api`, avec l'environnement du service (`PLACE_SEARCH_*`).

1. Lancer la commande :

   ```sh
   docker compose -f infrastructure/compose/docker-compose.prod.yml run --rm --no-deps \
     api node dist/commands/locate-outings/main.js
   ```

2. La commande affiche `Outings located: <trouvés> found, <non trouvés> not found, <en échec> failed` et rend `0`. Elle n'affiche jamais un nom ni une adresse ; un échec de Photon est journalisé avec l'identifiant du date seul.

Elle se relance sans risque : un date qui a reçu sa position n'est plus lu. Relancer après une panne de Photon (`failed` non nul) cherche seulement ceux qui restent. Un date `not found` a une adresse que Photon ne connaît pas : le corriger dans l'app (une nouvelle adresse est cherchée à l'enregistrement) ou choisir le lieu par la recherche.

Codes de sortie (`echo $?` juste après) :

| Code | Sens | Message |
|---|---|---|
| `0` | Recherche faite, même si des dates restent sans position | `Outings located: …` |
| `64` | Un argument a été donné | `Usage: locate-outings` |
| `1` | Panne : base injoignable, environnement invalide, conflit d'écriture avec un partenaire qui modifiait le même date | `Unexpected failure: <classe>` ou `Invalid environment` |

## Vérification

Relancer la requête du diagnostic : le nombre restant est celui des dates `not found` et `failed`. Dans la PWA, les dates trouvés ont un point sur la carte.

## Escalade

- `failed` sur tous les dates : Photon est injoignable depuis la VM. Vérifier `PLACE_SEARCH_PHOTON_URL` dans `~/cocooning/infrastructure/compose/.env` et la recherche de lieux de la PWA, puis relancer plus tard.
- `Unexpected failure` : lire `docker compose -f infrastructure/compose/docker-compose.prod.yml logs api --tail 50` et vérifier que `postgres` est `healthy`. Les positions déjà enregistrées restent ; relancer la commande reprend les autres.
